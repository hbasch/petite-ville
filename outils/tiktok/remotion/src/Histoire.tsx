import React from 'react';
import {AbsoluteFill, Easing, Freeze, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';

// Une petite scène jouée : plans tirés des enregistrements du joueur, répliques du jeu, question au spectateur.
// Tous les temps sont en secondes depuis le début de la vidéo, sauf « debut » (dans le fichier).
type Plan = {fichier: string; debut: number; duree: number; gel?: number; zoom?: {x: number; y: number; k: number; de?: number}};
type Titre = {t: number; d: number; texte: string; petit?: string; y: number};
type Feuille = {t: number; d: number; qui: string; texte: string; aide?: string};
type Choix = {t: number; revele: number; fin: number; a: string; b: string; bon: 'a' | 'b'; taille?: number; y?: number};
type Cercle = {t: number; d: number; x: number; y: number; r: number};
export type PropsHistoire = {
  musique: string; volumeMusique: number;
  plans: Plan[]; titres: Titre[]; feuilles: Feuille[]; choix: Choix[]; cercles: Cercle[];
  sons: {src: string; t: number; v?: number}[];
};
const FONDU = 0.25;
const AMBRE = '#ffc24b';
const NOIR = '#111114';
const police: React.CSSProperties = {fontFamily: 'Inter, sans-serif', fontWeight: 900, color: 'white', whiteSpace: 'pre-line'};
const longueur = (x: Plan) => x.duree + (x.gel ?? 0);
export const dureeHistoire = (p: PropsHistoire) => Math.round(p.plans.reduce((s, x) => s + longueur(x), 0) * 60);

const useApparition = (d: number) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = spring({frame: f, fps, config: {damping: 18, stiffness: 190}});
  const s = interpolate(f, [d * fps - 10, d * fps], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {e, s, f, fps};
};

const PlanVideo: React.FC<{x: Plan; premier: boolean}> = ({x, premier}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const video = <OffthreadVideo src={staticFile(x.fichier)} trimBefore={Math.round(x.debut * fps)} muted />;
  const arret = Math.round(x.duree * fps);
  const k = x.zoom ? interpolate(f, [0, arret + 20], [x.zoom.de ?? 1, x.zoom.k], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) : 1;
  return (
    <AbsoluteFill style={{opacity: premier ? 1 : interpolate(f, [0, FONDU * fps], [0, 1], {extrapolateRight: 'clamp'}), transform: `scale(${k})`, transformOrigin: x.zoom ? `${x.zoom.x}px ${x.zoom.y}px` : undefined}}>
      {x.gel && f >= arret ? <Freeze frame={arret}>{video}</Freeze> : video}
    </AbsoluteFill>
  );
};

const TitreVue: React.FC<{x: Titre}> = ({x}) => {
  const {e, s} = useApparition(x.d);
  return (
    <div style={{position: 'absolute', top: x.y, left: 60, right: 60, display: 'flex', justifyContent: 'center', opacity: s}}>
      <div style={{...police, background: NOIR, borderRadius: 30, padding: '34px 46px 38px', fontSize: 74, lineHeight: 1.12, letterSpacing: '-0.02em', textAlign: 'center', transform: `scale(${0.82 + 0.18 * e})`, opacity: Math.min(1, e * 1.5)}}>
        {x.texte}
        {x.petit ? <div style={{fontSize: 42, fontWeight: 700, color: AMBRE, marginTop: 18, letterSpacing: 0}}>{x.petit}</div> : null}
      </div>
    </div>
  );
};

// La feuille du bas recouvre la bulle du jeu, que le cadrage vertical coupe.
const FeuilleVue: React.FC<{x: Feuille; suite: boolean; reste: boolean}> = ({x, suite, reste}) => {
  const {e, s, f} = useApparition(x.d);
  const monte = suite ? 1 : interpolate(f, [0, 9], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const bas = reste ? 1 : s;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 560, background: NOIR, borderRadius: '44px 44px 0 0', transform: `translateY(${(1 - monte * bas) * 580}px)`}}>
      <div style={{position: 'absolute', top: 36, left: 64, right: 140, opacity: e}}>
        <div style={{...police, fontSize: 40, fontWeight: 800, color: AMBRE}}>{x.qui}</div>
        <div style={{...police, fontSize: 66, lineHeight: 1.16, letterSpacing: '-0.015em', marginTop: 12}}>{x.texte}</div>
        {x.aide ? <div style={{...police, fontSize: 46, fontWeight: 700, lineHeight: 1.2, color: '#d5d5da', marginTop: 16}}>{x.aide}</div> : null}
      </div>
    </div>
  );
};

const ChoixVue: React.FC<{x: Choix}> = ({x}) => {
  const {e, s, f, fps} = useApparition(x.fin - x.t);
  const r = (x.revele - x.t) * fps;
  const rebond = spring({frame: f - r, fps, config: {damping: 11, stiffness: 200}});
  const reste = interpolate(f, [0, r], [1, 0], {extrapolateRight: 'clamp'});
  const carte = (id: 'a' | 'b', texte: string) => {
    const bon = f >= r && id === x.bon;
    const faux = f >= r && id !== x.bon;
    return (
      <div style={{...police, flex: 1, height: 170, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, fontSize: x.taille ?? 82, letterSpacing: '-0.02em', background: bon ? '#138a4b' : NOIR, opacity: faux ? 0.45 : 1, transform: `scale(${bon ? 1 + 0.07 * rebond : 1})`}}>
        <span style={{color: bon ? 'white' : AMBRE, fontSize: 60}}>{bon ? '✓' : id.toUpperCase()}</span>{texte}
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', top: x.y ?? 1112, left: 56, right: 130, opacity: Math.min(e, s)}}>
      <div style={{display: 'flex', gap: 24, transform: `translateY(${(1 - e) * 60}px)`}}>{carte('a', x.a)}{carte('b', x.b)}</div>
      <div style={{height: 16, borderRadius: 8, marginTop: 24, background: 'rgba(17,17,20,.45)', opacity: f < r ? 1 : 0}}>
        <div style={{height: 16, borderRadius: 8, width: `${reste * 100}%`, background: AMBRE}} />
      </div>
    </div>
  );
};

const CercleVue: React.FC<{x: Cercle}> = ({x}) => {
  const {f, s} = useApparition(x.d);
  const c = 2 * Math.PI * x.r;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: s}}>
      <circle cx={x.x} cy={x.y} r={x.r} fill="none" stroke="#ff3b30" strokeWidth={16} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={interpolate(f, [0, 20], [c, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})} transform={`rotate(-90 ${x.x} ${x.y})`} />
    </svg>
  );
};

export const Histoire: React.FC<PropsHistoire> = (p) => {
  const {fps} = useVideoConfig();
  const i = (s: number) => Math.round(s * fps);
  const total = dureeHistoire(p);
  let t = 0;
  const debuts = p.plans.map((x) => { const d = t; t += longueur(x); return d; });
  const proche = (a: number, b: number) => Math.abs(a - b) < 0.02;
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {p.plans.map((x, n) => (
        <Sequence key={n} name={`Plan ${n + 1}`} from={i(debuts[n])} durationInFrames={i(longueur(x)) + (n < p.plans.length - 1 ? i(FONDU) : 0)}><PlanVideo x={x} premier={n === 0} /></Sequence>
      ))}
      {p.cercles.map((x, n) => <Sequence key={n} from={i(x.t)} durationInFrames={i(x.d)}><CercleVue x={x} /></Sequence>)}
      {p.feuilles.map((x, n) => (
        <Sequence key={n} from={i(x.t)} durationInFrames={i(x.d)}>
          <FeuilleVue x={x} suite={p.feuilles.some((y) => proche(y.t + y.d, x.t))} reste={p.feuilles.some((y) => proche(x.t + x.d, y.t))} />
        </Sequence>
      ))}
      {p.choix.map((x, n) => <Sequence key={n} from={i(x.t)} durationInFrames={i(x.fin - x.t)}><ChoixVue x={x} /></Sequence>)}
      {p.titres.map((x, n) => <Sequence key={n} from={i(x.t)} durationInFrames={i(x.d)}><TitreVue x={x} /></Sequence>)}
      <Audio src={staticFile(p.musique)} volume={(f) => p.volumeMusique * interpolate(f, [0, 12, total - 50, total], [0, 1, 1, 0], {extrapolateRight: 'clamp'})} />
      {p.sons.map((x, n) => <Sequence key={n} from={i(x.t)}><Audio src={staticFile(x.src)} volume={x.v ?? 1} /></Sequence>)}
    </AbsoluteFill>
  );
};
