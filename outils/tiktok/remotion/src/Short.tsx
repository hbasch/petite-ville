import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {z} from 'zod';

const plan = z.object({
  fichier: z.string(), // vidéo verticale dans public/
  debut: z.number(), // secondes coupées au début du fichier
  duree: z.number(), // secondes montrées (fondus compris)
  carton: z.string(), // texte TikTok (\n = retour à la ligne)
  y: z.number(), // hauteur du haut du carton en pixels (jamais sur la tête des personnages)
  voix: z.array(z.object({src: z.string(), t: z.number(), d: z.number()})), // t = secondes depuis le début du fichier, d = durée
});
export const schemaShort = z.object({
  fps: z.number(),
  fondu: z.number(), // secondes de fondu enchaîné
  musique: z.string(),
  volumeMusique: z.number(),
  plans: z.array(plan),
});
type Props = z.infer<typeof schemaShort>;

export const dureeShort = (p: Props) =>
  Math.round(p.plans.reduce((s, x) => s + x.duree, 0) * p.fps - (p.plans.length - 1) * p.fondu * p.fps);

// Carton façon TikTok : texte blanc très gras, contour noir épais, sans fond, apparition « pop ».
const Carton: React.FC<{texte: string; y: number}> = ({texte, y}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12, stiffness: 160}});
  const sortie = interpolate(f, [durationInFrames - 12, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: y}}>
      <div
        style={{
          maxWidth: 900,
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 900,
          fontSize: 72,
          letterSpacing: 1,
          wordSpacing: 14,
          lineHeight: 1.12,
          color: 'white',
          WebkitTextStroke: '12px black',
          paintOrder: 'stroke fill',
          textShadow: '0 6px 18px rgba(0,0,0,.55)',
          whiteSpace: 'pre-line',
          transform: `scale(${0.6 + 0.4 * pop})`,
          opacity: Math.min(pop, sortie),
        }}
      >
        {texte}
      </div>
    </AbsoluteFill>
  );
};

export const Short: React.FC<Props> = (p) => {
  const fps = p.fps;
  const fondu = Math.round(p.fondu * fps);
  // début de chaque plan sur la timeline (pour placer les voix sur une seule piste)
  const debuts: number[] = [];
  let t = 0;
  for (const x of p.plans) { debuts.push(t); t += Math.round(x.duree * fps) - fondu; }
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <TransitionSeries>
        {p.plans.flatMap((x, i) => {
          const d = Math.round(x.duree * fps);
          const seq = (
            <TransitionSeries.Sequence key={'p' + i} name={'Plan ' + (i + 1)} durationInFrames={d}>
              {/* OffthreadVideo : chaque image extraite exactement par FFmpeg (le lecteur <Video> a produit une image corrompue) */}
              <OffthreadVideo src={staticFile(x.fichier)} trimBefore={Math.round(x.debut * fps)} muted />
              <Sequence from={i === 0 ? 10 : fondu} durationInFrames={d - (i === 0 ? 10 : fondu) - (i === p.plans.length - 1 ? 0 : fondu)}>
                <Carton texte={x.carton} y={x.y} />
              </Sequence>
            </TransitionSeries.Sequence>
          );
          return i === 0 ? [seq] : [<TransitionSeries.Transition key={'f' + i} presentation={fade()} timing={linearTiming({durationInFrames: fondu})} />, seq];
        })}
      </TransitionSeries>
      {/* Une seule piste son : musique du jeu + voix d'origine du jeu, chacune une seule fois */}
      <Audio src={staticFile(p.musique)} volume={(f) => p.volumeMusique * interpolate(f, [0, 20, dureeShort(p) - 60, dureeShort(p)], [0, 1, 1, 0], {extrapolateRight: 'clamp'})} />
      {p.plans.flatMap((x, i) =>
        x.voix
          .filter((v) => v.t >= x.debut && v.t + v.d <= x.debut + x.duree - p.fondu) // réplique gardée seulement si elle tient entière dans le plan
          .map((v, k) => (
            <Sequence key={`v${i}-${k}`} from={debuts[i] + Math.round((v.t - x.debut) * fps)} durationInFrames={Math.ceil(v.d * fps) + 2}>
              <Audio src={staticFile(v.src)} />
            </Sequence>
          )),
      )}
    </AbsoluteFill>
  );
};
