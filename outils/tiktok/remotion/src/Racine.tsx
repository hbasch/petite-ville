import {Composition} from 'remotion';
import {Short, dureeShort, schemaShort} from './Short';
import plans from '../plans.json';

// Un Short vertical 1080×1920 à 60 im/s, décrit par plans.json (plans, cartons, voix).
export const Racine = () => (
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
);
