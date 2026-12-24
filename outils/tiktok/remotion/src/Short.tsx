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
  y: z.number(),
  h: z.number().optional(), // hauteur minimale de la boîte du carton (pour cacher l'encadré objectif) // hauteur du haut du carton en pixels (jamais sur la tête des personnages)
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

// Carton façon TikTok : boîte noire arrondie, texte blanc très gras, apparition « pop ».
// La boîte (largeur fixe, hauteur minimale « h ») recouvre aussi l'encadré « objectif » du jeu coupé par le recadrage vertical.
const Carton: React.FC<{texte: string; y: number; h?: number}> = ({texte, y, h}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 14, stiffness: 170}});
  const sortie = interpolate(f, [durationInFrames - 12, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: y}}>
      <div
        style={{
          width: 1020,
          minHeight: h ?? 0,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 44px',
          borderRadius: 32,
          background: 'rgba(12,12,14,.92)',
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 900,
          fontSize: 74,
          lineHeight: 1.14,
          color: 'white',
          whiteSpace: 'pre-line',
        }}
      >
        <span style={{display: 'inline-block', transform: `scale(${0.7 + 0.3 * pop})`, opacity: Math.min(pop, sortie)}}>{texte}</span>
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
                <Carton texte={x.carton} y={x.y} h={x.h} />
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
