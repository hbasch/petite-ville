import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';

// « Le jeu en trente secondes » : des plans du jeu, sa vraie interface reposée par-dessus (photos transparentes de film-interface.js), une étape par écran.
// Tous les temps sont en secondes depuis le début de la vidéo.
type Plan = {fichier: string; duree: number};
type Couche = {src: string; t: number; d: number; monte?: boolean; sec?: boolean /* apparaît d'un coup */; coupe?: boolean /* disparaît d'un coup */};
type Titre = {t: number; d: number; texte: string; petit?: string; y: number; taille?: number};
export type PropsExplication = {
  musique: string; volumeMusique: number;
  plans: Plan[]; couches: Couche[]; titres: Titre[]; doigts: {t: number; x: number; y: number}[]; sons: {src: string; t: number; v?: number}[];
};
const FONDU = 0.25;
export const dureeExplication = (p: PropsExplication) => Math.round(p.plans.reduce((s, x) => s + x.duree, 0) * 60);

const PlanVue: React.FC<{x: Plan; premier: boolean}> = ({x, premier}) => {
  const f = useCurrentFrame();
  const style = {width: 1080, height: 1920};
  return (
    <AbsoluteFill style={{opacity: premier ? 1 : interpolate(f, [0, FONDU * 60], [0, 1], {extrapolateRight: 'clamp'})}}>
      {/\.mp4$/.test(x.fichier) ? <OffthreadVideo src={staticFile(x.fichier)} muted style={style} /> : <Img src={staticFile(x.fichier)} style={style} />}
    </AbsoluteFill>
  );
};

const CoucheVue: React.FC<{x: Couche}> = ({x}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = x.sec ? 1 : spring({frame: f, fps, config: {damping: 17, stiffness: 170}});
  const s = x.coupe ? 1 : interpolate(f, [x.d * fps - 9, x.d * fps], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <Img src={staticFile(x.src)} style={{position: 'absolute', width: 1080, height: 1920, opacity: Math.min(1, e * 1.4) * s, transform: x.monte ? `translateY(${(1 - e) * 260}px)` : undefined}} />;
};

const TitreVue: React.FC<{x: Titre}> = ({x}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = spring({frame: f, fps, config: {damping: 18, stiffness: 190}});
  const s = interpolate(f, [x.d * fps - 10, x.d * fps], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: x.y, left: 40, right: 40, display: 'flex', justifyContent: 'center', opacity: s}}>
      <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, color: 'white', whiteSpace: 'pre', background: '#111114', borderRadius: 28, padding: '28px 42px 32px', fontSize: x.taille ?? 66, lineHeight: 1.14, letterSpacing: '-0.02em', textAlign: 'center', transform: `scale(${0.84 + 0.16 * e})`, opacity: Math.min(1, e * 1.5)}}>
        {x.texte}
        {x.petit ? <div style={{fontSize: 42, fontWeight: 700, color: '#ffc24b', marginTop: 16, letterSpacing: 0}}>{x.petit}</div> : null}
      </div>
    </div>
  );
};

// Le doigt : un rond blanc qui appuie, puis une onde.
const DoigtVue: React.FC<{x: number; y: number}> = ({x, y}) => {
  const f = useCurrentFrame();
  const la = interpolate(f, [0, 10, 40, 52], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
  const k = interpolate(f, [0, 18, 26, 34], [1.5, 1.15, 0.85, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const onde = interpolate(f, [25, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: la}}>
      <circle cx={x} cy={y} r={56 + 110 * onde} fill="none" stroke="#ff4d2e" strokeWidth={14} opacity={onde > 0 ? 1 - onde : 0} />
      <circle cx={x} cy={y} r={52 * k} fill="rgba(255,255,255,.8)" stroke="#111114" strokeWidth={7} />
    </svg>
  );
};

export const Explication: React.FC<PropsExplication> = (p) => {
  const {fps} = useVideoConfig();
  const i = (s: number) => Math.round(s * fps);
  const total = dureeExplication(p);
  let t = 0;
  const debuts = p.plans.map((x) => { const d = t; t += x.duree; return d; });
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {p.plans.map((x, n) => <Sequence key={n} from={i(debuts[n])} durationInFrames={i(x.duree) + (n < p.plans.length - 1 ? i(FONDU) : 0)}><PlanVue x={x} premier={n === 0} /></Sequence>)}
      {p.couches.map((x, n) => <Sequence key={n} from={i(x.t)} durationInFrames={i(x.d)}><CoucheVue x={x} /></Sequence>)}
      {p.titres.map((x, n) => <Sequence key={n} from={i(x.t)} durationInFrames={i(x.d)}><TitreVue x={x} /></Sequence>)}
      {/* « t » est le moment de l'appui */}
      {p.doigts.map((x, n) => <Sequence key={n} from={i(x.t) - 26} durationInFrames={54}><DoigtVue x={x.x} y={x.y} /></Sequence>)}
      <Audio src={staticFile(p.musique)} volume={(f) => p.volumeMusique * interpolate(f, [0, 12, total - 60, total], [0, 1, 1, 0], {extrapolateRight: 'clamp'})} />
      {p.sons.map((x, n) => <Sequence key={n} from={i(x.t)}><Audio src={staticFile(x.src)} volume={x.v ?? 1} /></Sequence>)}
    </AbsoluteFill>
  );
};
