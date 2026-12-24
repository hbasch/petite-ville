import {Composition} from 'remotion';
import {Short, dureeShort, schemaShort} from './Short';
import plans from '../plans.json';
import {Histoire, dureeHistoire, type PropsHistoire} from './Histoire';
import cliente from '../plans-cliente.json';

// Un Short vertical 1080×1920 à 60 im/s, décrit par plans.json (plans, cartons, voix).
export const Racine = () => (
  <>
  <Composition
    id="Histoire"
    component={Histoire}
    width={1080}
    height={1920}
    fps={60}
    durationInFrames={dureeHistoire(cliente as PropsHistoire)}
    calculateMetadata={({props}) => ({durationInFrames: dureeHistoire(props)})}
    defaultProps={cliente as PropsHistoire}
  />
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={60}
    durationInFrames={dureeShort(plans)}
    calculateMetadata={({props}) => ({durationInFrames: dureeShort(props)})}
    schema={schemaShort}
    defaultProps={plans}
  />
  </>
);
