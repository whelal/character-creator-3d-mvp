export const State={catalog:null,choices:{},seed:'',bodyScale:{x:1,y:1,z:1},colors:{skin:'#d7b39a',hair:'#2b2b2b',outfit:'#556cd6'}};
export function setCatalog(c){State.catalog=c} export function setChoice(c,o){State.choices[c]=o}
export function getChoice(c){return State.choices[c]} export function setSeed(s){State.seed=s}
export function setBodyScale(a,v){State.bodyScale[a]=v} export function setColor(k,v){State.colors[k]=v}
export function savePreset(){const p={version:'0.1.0',seed:State.seed,choices:State.choices,bodyScale:State.bodyScale,colors:State.colors};const b=new Blob([JSON.stringify(p,null,2)],{type:'application/json'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='character-3d-preset.json';a.click();URL.revokeObjectURL(u)}
export async function loadPresetFile(file){const t=await file.text();const o=JSON.parse(t);State.seed=o.seed||'';State.choices=o.choices||{};State.bodyScale=o.bodyScale||{x:1,y:1,z:1};State.colors=o.colors||State.colors;return o}
