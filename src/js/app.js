import { rngFromSeed, choice } from './random.js';
import { State, setCatalog, setChoice, getChoice, setSeed, setBodyScale, setColor, savePreset, loadPresetFile } from './state.js';

const WIDTH=1024, HEIGHT=1024;
let renderer, scene, camera, controls;
let body, headNode, hairNode, outfitNode, canvas;

function buildUI(catalog){
  const controlsDiv=document.getElementById('controls'); controlsDiv.innerHTML='';
  for(const cat of catalog.categories){
    const wrap=document.createElement('div'); wrap.className='control';
    const label=document.createElement('label'); label.textContent=cat.label||cat.id;
    const select=document.createElement('select'); select.id='sel_'+cat.id;
    const blank=document.createElement('option'); blank.value=''; blank.textContent='(choose)'; select.appendChild(blank);
    if(cat.options){ for(const opt of cat.options){ const o=document.createElement('option'); o.value=opt.id; o.textContent=opt.label||opt.id; select.appendChild(o);}}
    select.addEventListener('change',()=>{ setChoice(cat.id, select.value||undefined); rebuildHeadHairOutfit(); dumpDebug(); });
    wrap.appendChild(label); wrap.appendChild(select); controlsDiv.appendChild(wrap);
  }
  const sX=document.getElementById('scaleX'); const sY=document.getElementById('scaleY'); const sZ=document.getElementById('scaleZ');
  [sX,sY,sZ].forEach(inp=>inp.addEventListener('input',()=>{ setBodyScale('x', parseFloat(sX.value)); setBodyScale('y', parseFloat(sY.value)); setBodyScale('z', parseFloat(sZ.value)); updateBodyScale(); }));
  document.getElementById('skinColor').addEventListener('input',e=>{ setColor('skin', e.target.value); updateMaterials(); });
  document.getElementById('hairColor').addEventListener('input',e=>{ setColor('hair', e.target.value); updateMaterials(); });
  document.getElementById('outfitColor').addEventListener('input',e=>{ setColor('outfit', e.target.value); updateMaterials(); });
  document.getElementById('randomize').addEventListener('click',()=>{ randomize(); applyChoicesToUI(); rebuildHeadHairOutfit(); dumpDebug(); });
  document.getElementById('savePreset').addEventListener('click',()=>savePreset());
  document.getElementById('loadPreset').addEventListener('change',async e=>{ const f=e.target.files[0]; if(!f)return; await loadPresetFile(f); applyChoicesToUI(); rebuildHeadHairOutfit(); updateBodyScale(); updateMaterials(); dumpDebug(); });
  document.getElementById('snapshot').addEventListener('click',()=>snapshotPNG());
}
function applyChoicesToUI(){ for(const cat of State.catalog.categories){ const sel=document.getElementById('sel_'+cat.id); if(!sel) continue; sel.value=getChoice(cat.id)||''; } }
function dumpDebug(){ document.getElementById('debug').textContent=JSON.stringify({seed:State.seed,choices:State.choices,bodyScale:State.bodyScale,colors:State.colors},null,2); }
function setup3D(){
  canvas=document.getElementById('viewport');
  if (!canvas) {
    console.error('Canvas element not found!');
    return;
  }
  
  renderer=new window.THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, preserveDrawingBuffer:true });
  renderer.setSize(WIDTH,HEIGHT); renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  
  scene=new window.THREE.Scene();
  camera=new window.THREE.PerspectiveCamera(35, WIDTH/HEIGHT, 0.1, 100); camera.position.set(2.5,1.8,3.2);
  controls=new window.OrbitControls(camera, renderer.domElement); controls.target.set(0,1.5,0); controls.enableDamping=true;
  
  const hemi=new window.THREE.HemisphereLight(0xffffff,0x222233,0.9); hemi.position.set(0,3,0); scene.add(hemi);
  const key=new window.THREE.DirectionalLight(0xffffff,0.9); key.position.set(3,4,2); scene.add(key);
  const rim=new window.THREE.DirectionalLight(0x88aaff,0.4); rim.position.set(-3,2,-2); scene.add(rim);
  
  const bodyGeom=new window.THREE.CapsuleGeometry(0.45,1.2,16,32);
  const bodyMat=new window.THREE.MeshStandardMaterial({ color:new window.THREE.Color(State.colors.skin), metalness:0, roughness:0.9 });
  body=new window.THREE.Mesh(bodyGeom, bodyMat); body.position.y=1.3; scene.add(body);
  
  headNode=new window.THREE.Group(); headNode.position.set(0,2.15,0); scene.add(headNode);
  hairNode=new window.THREE.Group(); hairNode.position.set(0,2.25,0); scene.add(hairNode);
  outfitNode=new window.THREE.Group(); outfitNode.position.set(0,1.2,0); scene.add(outfitNode);
  
  rebuildHeadHairOutfit(); updateBodyScale(); updateMaterials(); 
  animate();
}
function primitiveMesh(kind, color){
  const mat=new window.THREE.MeshStandardMaterial({ color:new window.THREE.Color(color), metalness:0.1, roughness:0.7 });
  switch(kind){
    case 'sphere': return new window.THREE.Mesh(new window.THREE.SphereGeometry(0.23,32,16), mat);
    case 'cube': return new window.THREE.Mesh(new window.THREE.BoxGeometry(0.32,0.28,0.28), mat);
    case 'roundedCube': return new window.THREE.Mesh(new window.THREE.BoxGeometry(0.30,0.27,0.27), mat);
    case 'cap': { const g=new window.THREE.SphereGeometry(0.28,32,16,0,Math.PI*2,0,Math.PI/2); return new window.THREE.Mesh(g, mat); }
    case 'band': { const g=new window.THREE.TorusGeometry(0.24,0.05,16,64); const m=new window.THREE.Mesh(g, mat); m.rotation.x=Math.PI/2; return m; }
    case 'curtain': { const g=new window.THREE.CylinderGeometry(0.34,0.36,0.5,24,1,true); const m=new window.THREE.Mesh(g, mat); m.position.y=-0.25; return m; }
    case 'torsoPlate': return new window.THREE.Mesh(new window.THREE.BoxGeometry(0.9,0.9,0.5), mat);
    case 'jacket': { const g=new window.THREE.TorusKnotGeometry(0.35,0.10,64,8); const m=new window.THREE.Mesh(g, mat); m.scale.set(1,0.8,1); return m; }
    case 'poncho': { const g=new window.THREE.ConeGeometry(0.65,0.6,24,1,true); const m=new window.THREE.Mesh(g, mat); m.position.y=0.1; return m; }
    default: return new window.THREE.Mesh(new window.THREE.SphereGeometry(0.25,16,8), mat);
  }
}
function clearGroup(g){ if(!g) return; while(g.children.length){ const c=g.children.pop(); c.geometry?.dispose?.(); c.material?.dispose?.(); g.remove(c);} }
function rebuildHeadHairOutfit(){
  if(!headNode || !hairNode || !outfitNode) {
    console.log('Nodes not ready yet, skipping rebuild');
    return;
  }
  const headOpt=getOption('head'); const hairOpt=getOption('hair_style'); const outfitOpt=getOption('outfit');
  clearGroup(headNode); clearGroup(hairNode); clearGroup(outfitNode);
  const headKind=headOpt?.primitive||'sphere'; const hairKind=hairOpt?.primitive||'cap'; const outfitKind=outfitOpt?.primitive||'torsoPlate';
  const head=primitiveMesh(headKind, State.colors.skin); headNode.add(head);
  const hair=primitiveMesh(hairKind, State.colors.hair); hairNode.add(hair);
  const outfit=primitiveMesh(outfitKind, State.colors.outfit); outfitNode.add(outfit);
}
function updateBodyScale(){ body.scale.set(State.bodyScale.x, State.bodyScale.y, State.bodyScale.z); }
function updateMaterials(){
  body.material.color.set(State.colors.skin);
  headNode.traverse(o=>{ if(o.isMesh && o.parent===headNode) o.material.color.set(State.colors.skin); });
  hairNode.traverse(o=>{ if(o.isMesh && o.parent===hairNode) o.material.color.set(State.colors.hair); });
  outfitNode.traverse(o=>{ if(o.isMesh && o.parent===outfitNode) o.material.color.set(State.colors.outfit); });
}
function getOption(catId){ const cat=State.catalog.categories.find(c=>c.id===catId); if(!cat) return null; const sel=getChoice(catId); if(!sel) return null; return (cat.options||[]).find(o=>o.id===sel)||null; }
function randomize(){
  const seedInput=document.getElementById('seedInput'); const seedStr=seedInput.value.trim()||undefined;
  const { rand, seedString } = rngFromSeed(seedStr||''); seedInput.value=seedString; setSeed(seedString);
  for(const cat of State.catalog.categories){ if(cat.options && cat.options.length){ const pick=choice(rand, cat.options); setChoice(cat.id, pick.id);} }
  setBodyScale('x', 0.8 + Math.random()*0.6);
  setBodyScale('y', 0.9 + Math.random()*0.3);
  setBodyScale('z', 0.8 + Math.random()*0.6);
  const hairColors=['#2b2b2b','#6b4e3d','#b87a4b','#d4b18a','#e0c873','#c2352b','#3b6bd6','#7a3bd6','#e3e3e3'];
  State.colors.skin='#d7b39a'; State.colors.hair=hairColors[Math.floor(Math.random()*hairColors.length)]; State.colors.outfit=hairColors[Math.floor(Math.random()*hairColors.length)];
  updateBodyScale(); updateMaterials();
}
function animate(){ requestAnimationFrame(animate); controls.update(); renderer.render(scene, camera); }
async function snapshotPNG(){ const url=canvas.toDataURL('image/png'); const a=document.createElement('a'); a.href=url; a.download='character3d.png'; a.click(); }
async function waitForModules() {
  while (!window.THREE || !window.OrbitControls) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }
}

async function loadCatalog(){ 
  try {
    const res=await fetch('./src/data/catalog.json'); 
    const json=await res.json(); 
    setCatalog(json); 
  } catch (error) {
    console.error('Failed to load catalog:', error);
  }
}
async function init(){ 
  await waitForModules();
  await loadCatalog(); 
  buildUI(State.catalog); 
  setup3D(); 
  dumpDebug(); 
}
init();
