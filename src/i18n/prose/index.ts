import keys from './keys.json';
import hi from './hi.json';import ta from './ta.json';import kn from './kn.json';
import ml from './ml.json';import mr from './mr.json';import bn from './bn.json';
import gu from './gu.json';import pa from './pa.json';import or from './or.json';
export const proseKeys:readonly string[]=keys;
export const proseCatalogs:Record<string,readonly string[]>={hi,ta,kn,ml,mr,bn,gu,pa,or};
export function proseTerms(lang:string):Record<string,string>{const values=proseCatalogs[lang];if(!values)return {};if(values.length!==keys.length)throw new Error(`Incomplete explanatory catalog: ${lang}`);return Object.fromEntries(keys.map((key,i)=>[key,values[i]]));}
