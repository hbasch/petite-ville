import * as THREE from 'three';

/**
 * Uniformes partagés par TOUS les shaders de la scène.
 * Changer l'ambiance (matin / doré / soir) met simplement à jour ces objets
 * en place : 0 allocation, 0 recompilation de shader.
 */
export const SHARED_UNIFORMS = {
  uTime:       { value: 0 },
  uSunDir:     { value: new THREE.Vector3(0.55, 0.78, 0.35).normalize() },
  uSunColor:   { value: new THREE.Color('#fff3da') },
  uSkyColor:   { value: new THREE.Color('#b6dff7') },
  uSkyZenith:  { value: new THREE.Color('#6fb4e8') },
  uSkyHorizon: { value: new THREE.Color('#f7e8d0') },
  uGroundColor:{ value: new THREE.Color('#d8b896') },
  uFogColor:   { value: new THREE.Color('#f5e5cd') },
  uRimColor:   { value: new THREE.Color('#ffe9c6') },
  uEmissiveCol:{ value: new THREE.Color('#ffc46b') },
  uFogNear:    { value: 34.0 },
  uFogFar:     { value: 82.0 },
  uNight:      { value: 0.0 },
  uCityStyle:  { value: 0.0 },
  uBendOrigin: { value: new THREE.Vector2(0, 0) },
  uBendK:      { value: 0.010 },
};

export const MOODS = [
  {
    name: 'Matin',
    icon: '☀️',
    bg: '#cde6f7',
    sunDir: [0.55, 0.78, 0.38],
    sunColor: '#fff2d2',
    skyColor: '#98ccf0',
    skyZenith: '#5ea4de',
    skyHorizon: '#f8e6c8',
    groundColor: '#c49f82',
    fogColor: '#f4e3c8',
    rimColor: '#ffeed0',
    night: 0.0,
  },
  {
    name: 'Doré',
    icon: '🌇',
    bg: '#f2c19b',
    sunDir: [-0.72, 0.40, 0.45],
    sunColor: '#ffba73',
    skyColor: '#f4b58f',
    skyZenith: '#7d6fa8',
    skyHorizon: '#f8b98a',
    groundColor: '#9e7463',
    fogColor: '#f3c39b',
    rimColor: '#ffd494',
    night: 0.48,
  },
  {
    name: 'Soir',
    icon: '🌙',
    bg: '#232e54',
    sunDir: [-0.35, 0.72, -0.45],
    sunColor: '#9eb8f0',
    skyColor: '#485d94',
    skyZenith: '#161e3d',
    skyHorizon: '#374878',
    groundColor: '#2d304c',
    fogColor: '#2b3861',
    rimColor: '#a8c2fa',
    night: 1.0,
  },
];

/**
 * Shader unifié "Pâte à modeler cozy" :
 * - 1 seule passe opaque, AUCUN discard (Early-Z 100% préservé sur iPhone)
 * - Compatible géométries fusionnées (vertex colors), instancing, ET modèles Meshy texturés (map)
 * - Courbure Animal Crossing + éclairage enveloppant + reflet satiné pâte à modeler + micro-grain ultra léger
 * - Fenêtres et lampadaires lumineux via attribut aEmissive (0 lumière dynamique)
 */
export function createClayMaterial({
  instanced = false,
  wind = false,
  useVertexColor = true,
  map = null,
  animated = false,
  color = '#ffffff',
} = {}) {
  const defs = [];
  if (instanced) defs.push('#define CLAY_INSTANCED');
  if (wind) defs.push('#define CLAY_WIND');
  if (useVertexColor) defs.push('#define CLAY_VCOLOR');
  if (map) defs.push('#define CLAY_MAP');
  if (animated) defs.push('#define CLAY_ANIM');

  const prefix = defs.join('\n') + '\n';

  const vertexShader = prefix + /* glsl */ `
    attribute float aAo;
    attribute float aEmissive;
    #ifdef CLAY_ANIM
      attribute vec4 aLimb;
      uniform vec4 uAnim;        // x: walkPhase, y: walkAmp, z: wave, w: talk
      uniform vec3 uAnimPivots;  // x: shoulderX, y: shoulderY, z: hipY
    #endif

    uniform float uTime;
    uniform vec2 uBendOrigin;
    uniform float uBendK;

    varying vec3 vNormalW;
    varying vec3 vWorldPos;
    varying vec3 vColor;
    varying vec3 vViewDir;
    varying float vAo;
    varying float vEmissive;
    varying float vFogDist;
    #ifdef CLAY_MAP
      varying vec2 vUv;
    #endif

    #ifdef CLAY_ANIM
      vec3 rotX(vec3 p, float a) {
        float c = cos(a), s = sin(a);
        return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
      }
      vec3 rotZ(vec3 p, float a) {
        float c = cos(a), s = sin(a);
        return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z);
      }
    #endif

    void main() {
      vec3 pos = position;
      vec3 norm = normal;

      #ifdef CLAY_ANIM
        float wPhase = uAnim.x;
        float wAmp   = uAnim.y;
        float wave   = uAnim.z;
        float talk   = uAnim.w;

        // 1. Jambes : foulée bien lisible autour de la hanche (uAnimPivots.z)
        float legAbs = abs(aLimb.y);
        if (legAbs > 0.01 && wAmp > 0.005) {
          float legSign = sign(aLimb.y);
          float legAng = sin(wPhase) * 0.85 * wAmp * legSign * legAbs;
          vec3 p = pos - vec3(0.0, uAnimPivots.z, 0.0);
          pos = rotX(p, legAng) + vec3(0.0, uAnimPivots.z, 0.0);
          norm = rotX(norm, legAng);
        }

        // 2. Bras : baisse nettement la A-pose au repos, balance franchement en marchant, coucou bras droit
        float armAbs = abs(aLimb.x);
        if (armAbs > 0.01) {
          float armSign = sign(aLimb.x);
          vec3 pivot = vec3(armSign * uAnimPivots.x, uAnimPivots.y, 0.0);
          vec3 p = pos - pivot;

          float isRight = step(0.0, aLimb.x);
          float waveLift = isRight * wave;
          // Petit balancement vivant à l'arrêt + baisse naturelle de la A-pose + coucou propre sans déformation
          float idleSway = sin(uTime * 2.1 + armSign) * 0.05 * (1.0 - wAmp);
          float dropZ = armSign * ((-0.52 + idleSway) * (1.0 - waveLift) + (1.05 + sin(uTime * 9.5) * 0.24) * waveLift) * armAbs;
          float swingX = (-sin(wPhase) * 0.82 * wAmp * armSign * (1.0 - waveLift) + sin(uTime * 5.8 + armSign) * 0.20 * talk) * armAbs;

          p = rotZ(p, dropZ);
          p = rotX(p, swingX);
          pos = p + pivot;
          norm = rotX(rotZ(norm, dropZ), swingX);
        }

        // 3. Tête / buste : petit hochement expressif pendant les dialogues
        if (aLimb.w > 0.01 && talk > 0.01) {
          float nod = sin(uTime * 6.8) * 0.09 * talk * aLimb.w;
          vec3 hp = pos - vec3(0.0, uAnimPivots.y, 0.0);
          pos = rotX(hp, nod) + vec3(0.0, uAnimPivots.y, 0.0);
          norm = rotX(norm, nod);
        }
      #endif

      #ifdef CLAY_WIND
        float hMask = clamp(pos.y * 0.45, 0.0, 1.0);
        #ifdef CLAY_INSTANCED
          vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float phase = instPos.x * 0.6 + instPos.z * 0.5;
        #else
          float phase = pos.x * 0.6 + pos.z * 0.5;
        #endif
        pos.x += sin(uTime * 1.9 + phase) * 0.07 * hMask;
        pos.z += cos(uTime * 1.5 + phase * 1.3) * 0.05 * hMask;
      #endif

      vec4 worldPos = vec4(pos, 1.0);
      #ifdef CLAY_INSTANCED
        worldPos = instanceMatrix * worldPos;
        norm = mat3(instanceMatrix) * norm;
      #endif
      worldPos = modelMatrix * worldPos;
      vWorldPos = worldPos.xyz;
      vNormalW = normalize(mat3(modelMatrix) * norm);

      // Courbure douce façon Animal Crossing
      float dz = worldPos.z - uBendOrigin.y;
      float dx = (worldPos.x - uBendOrigin.x) * 0.25;
      worldPos.y -= uBendK * (dz * dz + dx * dx);

      vec4 mvPosition = viewMatrix * worldPos;
      gl_Position = projectionMatrix * mvPosition;

      vViewDir = normalize(cameraPosition - worldPos.xyz);
      vFogDist = -mvPosition.z;

      #ifdef CLAY_MAP
        vUv = uv;
      #endif

      #ifdef CLAY_VCOLOR
        #ifdef USE_INSTANCING_COLOR
          vColor = color * instanceColor;
        #else
          vColor = color;
        #endif
      #else
        #ifdef USE_INSTANCING_COLOR
          vColor = instanceColor;
        #else
          vColor = vec3(1.0);
        #endif
      #endif

      vAo = aAo > 0.001 ? aAo : 1.0;
      vEmissive = aEmissive;
    }
  `;

  const fragmentShader = prefix + /* glsl */ `
    uniform vec3 uBaseColor;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform vec3 uSkyColor;
    uniform vec3 uGroundColor;
    uniform vec3 uFogColor;
    uniform vec3 uRimColor;
    uniform vec3 uEmissiveCol;
    uniform float uFogNear;
    uniform float uFogFar;
    uniform float uNight;
    uniform float uCityStyle;
    #ifdef CLAY_MAP
      uniform sampler2D uMap;
    #endif

    varying vec3 vNormalW;
    varying vec3 vWorldPos;
    varying vec3 vColor;
    varying vec3 vViewDir;
    varying float vAo;
    varying float vEmissive;
    varying float vFogDist;
    #ifdef CLAY_MAP
      varying vec2 vUv;
    #endif

    void main() {
      vec3 N = normalize(vNormalW);
      vec3 V = normalize(vViewDir);
      vec3 albedo = vColor * uBaseColor;

      #ifdef CLAY_MAP
        vec3 texCol = texture2D(uMap, vUv).rgb;
        // Convertit rapidement sRGB -> linéaire pour harmoniser avec le reste de la scène
        albedo *= pow(texCol, vec3(2.1));
      #endif

      // Détails de surface procéduraux ultra-légers (0 texture VRAM, 0 draw call en plus !)
      #ifndef CLAY_MAP
        // 1. Pavés distinctifs : granit écossais oblong à Édimbourg vs dallage carré du Rynek à Wrocław
        if (vWorldPos.y > 0.042 && vWorldPos.y < 0.14 && N.y > 0.85) {
          vec2 scaleXZ = uCityStyle > 0.5 ? vec2(2.45, 2.45) : vec2(1.85, 2.75);
          vec2 puv = vWorldPos.xz * scaleXZ;
          float row = floor(puv.y);
          puv.x += mod(row, 2.0) * (uCityStyle > 0.5 ? 0.25 : 0.5);
          vec2 cell = fract(puv) - 0.5;
          vec2 cid = vec2(floor(puv.x), row);
          float stoneRand = fract(sin(dot(cid, vec2(127.1, 311.7))) * 43758.5453);
          float edge = max(abs(cell.x), abs(cell.y));
          float joint = smoothstep(0.41, 0.49, edge);
          albedo *= mix(0.92 + stoneRand * 0.15, uCityStyle > 0.5 ? 0.78 : 0.74, joint);
        }
        // 2. Herbe picturale douce (y <= 0.042)
        else if (vWorldPos.y <= 0.042 && N.y > 0.85) {
          float patch1 = sin(vWorldPos.x * 0.35 + 0.5) * cos(vWorldPos.z * 0.32 - 0.4);
          float tuft = sin(vWorldPos.x * 6.5) * cos(vWorldPos.z * 6.5);
          albedo *= 1.0 + patch1 * 0.075 + tuft * 0.022;
        }
        // 3. Tuiles / ardoises imbriquées sur les toits en pente
        else if (N.y > 0.32 && N.y < 0.88 && vWorldPos.y > 2.6) {
          float course = fract(vWorldPos.y * (uCityStyle > 0.5 ? 4.4 : 3.4));
          float tileX = fract((vWorldPos.x + vWorldPos.z) * 2.4 + floor(vWorldPos.y * 3.8) * 0.5);
          float shadowBand = smoothstep(0.0, 0.22, course);
          float tileGap = smoothstep(0.44, 0.50, abs(tileX - 0.5));
          albedo *= (0.85 + 0.17 * shadowBand) * (1.0 - tileGap * 0.11);
        }
        // 4. Pierre de taille écossaise (Édimbourg) vs enduit lisse / brique gothique (Wrocław)
        else if (abs(N.y) < 0.35 && vWorldPos.y > 0.32) {
          if (uCityStyle < 0.5) {
            float cy = floor(vWorldPos.y * 2.6);
            float bx = fract((vWorldPos.x + vWorldPos.z) * 1.15 + mod(cy, 2.0) * 0.5);
            float mortar = max(smoothstep(0.46, 0.50, abs(fract(vWorldPos.y * 2.6) - 0.5)), smoothstep(0.46, 0.50, abs(bx - 0.5)));
            float blockVar = fract(sin(cy * 43.1 + floor((vWorldPos.x + vWorldPos.z) * 1.15) * 91.7) * 43758.5);
            albedo *= (0.94 + blockVar * 0.08) * (1.0 - mortar * 0.085);
          } else {
            float plaster = sin(vWorldPos.x * 7.0 + vWorldPos.y * 5.0) * cos(vWorldPos.z * 7.0 - vWorldPos.y * 4.0);
            float vertGrad = clamp((vWorldPos.y - 0.35) * 0.06, 0.0, 0.11);
            albedo *= 0.94 + vertGrad + plaster * 0.026;
          }
        }
      #else
        float grain = sin(vWorldPos.x * 13.0 + vWorldPos.y * 7.0) * sin(vWorldPos.z * 13.0 - vWorldPos.y * 5.0);
        albedo *= 1.0 + grain * 0.014;
      #endif

      // Éclairage hémisphérique contrasté (ombres douces légèrement bleutées / rebond chaud du sol)
      float hemi = N.y * 0.5 + 0.5;
      vec3 shadowTint = mix(uGroundColor, uSkyColor * vec3(0.86, 0.92, 1.06), hemi);
      vec3 ambient = shadowTint * mix(0.56, 0.84, uNight);

      // Soleil chaud enveloppant (contraste chaud/froid façon film d'animation)
      float ndl = dot(N, uSunDir);
      float wrap = clamp((ndl + 0.36) / 1.36, 0.0, 1.0);
      float sunSoft = wrap * wrap * (3.0 - 2.0 * wrap);
      vec3 direct = uSunColor * sunSoft * mix(0.88, 0.44, uNight);

      // Reflet satiné très doux façon pâte polymère / miniature
      vec3 H = normalize(uSunDir + V);
      float spec = pow(max(dot(N, H), 0.0), 22.0) * mix(0.14, 0.06, uNight);

      // Lueur de contour (silhouette miniature tactile)
      float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.6);
      vec3 rimLight = uRimColor * rim * mix(0.26, 0.22, uNight);

      vec3 lit = albedo * (ambient + direct) * vAo + (uSunColor * spec + rimLight) * vAo;

      // Fenêtres, guirlandes et lanternes : s'allument déjà chaleureusement dès l'heure dorée
      float glow = vEmissive * mix(0.18, 1.36, smoothstep(0.05, 0.82, uNight));
      lit = mix(lit, uEmissiveCol * 1.18, clamp(glow, 0.0, 0.94));

      // Brouillard atmosphérique pastel (0 passe de post-traitement)
      float fogF = smoothstep(uFogNear, uFogFar, vFogDist);
      vec3 col = mix(lit, uFogColor, fogF);

      // Tone mapping léger + gamma sRGB rapide
      col = col / (col + vec3(0.76)) * 1.38;
      col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.15));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const uniforms = {
    ...SHARED_UNIFORMS,
    uBaseColor: { value: new THREE.Color(color) },
  };
  if (map) {
    uniforms.uMap = { value: map };
  }
  if (animated) {
    uniforms.uAnim = { value: new THREE.Vector4(0, 0, 0, 0) };
    uniforms.uAnimPivots = { value: new THREE.Vector3(0.22, 0.55, 0.36) };
  }

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    vertexColors: useVertexColor,
  });
}

/**
 * Dôme de ciel dégradé (1 draw call) avec halo solaire/lunaire et étoiles douces la nuit.
 */
export function createSkyMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSkyZenith: SHARED_UNIFORMS.uSkyZenith,
      uSkyHorizon: SHARED_UNIFORMS.uSkyHorizon,
      uSunDir: SHARED_UNIFORMS.uSunDir,
      uSunColor: SHARED_UNIFORMS.uSunColor,
      uNight: SHARED_UNIFORMS.uNight,
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSkyZenith;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uNight;
      varying vec3 vDir;

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y * 1.6 + 0.08, 0.0, 1.0);
        vec3 col = mix(uSkyHorizon, uSkyZenith, pow(h, 0.72));

        // Halo solaire / lunaire doux
        float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 14.0) * mix(0.32, 0.16, uNight);
        col += uSunColor * smoothstep(0.994, 0.998, sunAmt) * 0.55;

        // Petites étoiles discrètes le soir
        if (uNight > 0.25 && d.y > 0.12) {
          vec2 sg = floor(d.xz / (d.y + 0.2) * 28.0);
          float star = fract(sin(dot(sg, vec2(127.1, 311.7))) * 43758.5453);
          float spark = smoothstep(0.985, 0.998, star) * smoothstep(0.12, 0.38, d.y);
          col += vec3(0.95, 0.96, 1.0) * spark * (uNight - 0.25) * 0.95;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

/**
 * Shader d'eau ultra-léger pour la fontaine (ondes concentriques douces).
 */
export function createWaterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: SHARED_UNIFORMS.uTime,
      uNight: SHARED_UNIFORMS.uNight,
      uBendOrigin: SHARED_UNIFORMS.uBendOrigin,
      uBendK: SHARED_UNIFORMS.uBendK,
      uFogColor: SHARED_UNIFORMS.uFogColor,
      uFogNear: SHARED_UNIFORMS.uFogNear,
      uFogFar: SHARED_UNIFORMS.uFogFar,
    },
    vertexShader: /* glsl */ `
      uniform vec2 uBendOrigin;
      uniform float uBendK;
      varying vec2 vUv;
      varying float vFogDist;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float dz = worldPos.z - uBendOrigin.y;
        float dx = (worldPos.x - uBendOrigin.x) * 0.25;
        worldPos.y -= uBendK * (dz * dz + dx * dx);
        vec4 mvPos = viewMatrix * worldPos;
        vFogDist = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uNight;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec2 vUv;
      varying float vFogDist;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float ring = sin(r * 16.0 - uTime * 3.4) * 0.5 + 0.5;
        float foam = smoothstep(0.72, 0.96, ring) * (1.0 - smoothstep(0.65, 1.0, r));
        vec3 base = mix(vec3(0.35, 0.78, 0.88), vec3(0.18, 0.36, 0.56), uNight);
        vec3 col = mix(base, vec3(0.94, 0.99, 1.0), foam * 0.48);
        float fogF = smoothstep(uFogNear, uFogFar, vFogDist);
        col = mix(col, uFogColor, fogF);
        gl_FragColor = vec4(col, 0.92);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * Texture radiale d'ombre de contact (64x64) pour les personnages, arbres et bancs.
 */
export function createBlobShadowMaterial() {
  const size = 64;
  const cvs = document.createElement('canvas');
  cvs.width = size;
  cvs.height = size;
  const ctx = cvs.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(42, 30, 24, 0.34)');
  g.addColorStop(0.55, 'rgba(42, 30, 24, 0.16)');
  g.addColorStop(1.0, 'rgba(42, 30, 24, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(cvs);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;

  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uBendOrigin: SHARED_UNIFORMS.uBendOrigin,
      uBendK: SHARED_UNIFORMS.uBendK,
      uNight: SHARED_UNIFORMS.uNight,
    },
    vertexShader: /* glsl */ `
      uniform vec2 uBendOrigin;
      uniform float uBendK;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
        float dz = worldPos.z - uBendOrigin.y;
        float dx = (worldPos.x - uBendOrigin.x) * 0.25;
        worldPos.y -= uBendK * (dz * dz + dx * dx);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uNight;
      varying vec2 vUv;
      void main() {
        vec4 s = texture2D(uMap, vUv);
        s.a *= mix(1.0, 0.55, uNight);
        gl_FragColor = s;
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * Anneau au sol pour le tap-to-walk, courbé comme le monde (ne flotte jamais au loin).
 */
export function createTapRingMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBendOrigin: SHARED_UNIFORMS.uBendOrigin,
      uBendK: SHARED_UNIFORMS.uBendK,
    },
    vertexShader: /* glsl */ `
      uniform vec2 uBendOrigin;
      uniform float uBendK;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float dz = worldPos.z - uBendOrigin.y;
        float dx = (worldPos.x - uBendOrigin.x) * 0.25;
        worldPos.y -= uBendK * (dz * dz + dx * dx);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      void main() {
        gl_FragColor = vec4(1.0, 0.97, 0.92, 0.88);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * Halos dorés au sol sous les lampadaires et devant les vitrines au crépuscule/soir.
 * Remplace 10 PointLights coûteux par 1 SEUL draw call additif !
 */
export function createGlowPoolMaterial() {
  const size = 64;
  const cvs = document.createElement('canvas');
  cvs.width = size;
  cvs.height = size;
  const ctx = cvs.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255, 206, 120, 0.55)');
  g.addColorStop(0.48, 'rgba(255, 182, 92, 0.22)');
  g.addColorStop(1.0, 'rgba(255, 170, 80, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(cvs);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;

  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uBendOrigin: SHARED_UNIFORMS.uBendOrigin,
      uBendK: SHARED_UNIFORMS.uBendK,
      uNight: SHARED_UNIFORMS.uNight,
    },
    vertexShader: /* glsl */ `
      uniform vec2 uBendOrigin;
      uniform float uBendK;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
        float dz = worldPos.z - uBendOrigin.y;
        float dx = (worldPos.x - uBendOrigin.x) * 0.25;
        worldPos.y -= uBendK * (dz * dz + dx * dx);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uNight;
      varying vec2 vUv;
      void main() {
        vec4 s = texture2D(uMap, vUv);
        s.a *= smoothstep(0.15, 0.95, uNight);
        gl_FragColor = s;
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
