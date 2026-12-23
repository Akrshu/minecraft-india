import * as THREE from 'three';
import './style.css';

// Minecraft India by Arshiya Sharma — Jammu Valley prototype v0.2
const game = document.querySelector('#game');
const startScreen = document.querySelector('#start-screen');
const playButton = document.querySelector('#play');
const toastEl = document.querySelector('#toast');
const hotbarEl = document.querySelector('#hotbar');
const healthEl = document.querySelector('#health');
const hungerEl = document.querySelector('#hunger');
let started=false,locked=false;
function activateWorld(){
  try{
    started=true;
    if(startScreen) startScreen.style.display='none';
    if(typeof requestLock==='function') requestLock();
    if(typeof toast==='function') toast('Welcome to the Jammu valley. Explore freely!');
  }catch(err){
    console.error('Could not enter the world:',err);
    if(startScreen) startScreen.style.display='none';
    const msg=document.querySelector('#toast');
    if(msg){msg.textContent='World loaded. Click the game view to enable mouse look.';msg.classList.add('show');}
  }
}
if(playButton){
  playButton.addEventListener('click',activateWorld);
  playButton.addEventListener('pointerup',e=>{if(e.pointerType==='touch')activateWorld();});
  playButton.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activateWorld();}});
}


const scene = new THREE.Scene();
const sky = new THREE.Color(0x9bc9e8);
scene.background = sky;
scene.fog = new THREE.FogExp2(0x9bc9e8, 0.0028);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 620);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
game.appendChild(renderer.domElement);

// Natural Himalayan daylight
scene.add(new THREE.HemisphereLight(0xdceeff, 0x53634b, 1.75));
const sun = new THREE.DirectionalLight(0xffedcf, 3.0);
sun.position.set(-42, 68, 32);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -55; sun.shadow.camera.right = 55;
sun.shadow.camera.top = 55; sun.shadow.camera.bottom = -55;
sun.shadow.bias = -0.00025;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xb6d9ff, 0.55);
fill.position.set(35, 24, -35); scene.add(fill);

// Procedural, softly varied voxel materials
function makeTexture(base, speckles, size=128) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = base; ctx.fillRect(0,0,size,size);
  for (let i=0;i<1500;i++) {
    ctx.globalAlpha = 0.08 + Math.random()*0.12;
    ctx.fillStyle = speckles[Math.floor(Math.random()*speckles.length)];
    const s = 1 + Math.random()*5;
    ctx.fillRect(Math.random()*size, Math.random()*size, s, s);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestMipmapLinearFilter;
  return tex;
}
const mats = {
  grass: new THREE.MeshStandardMaterial({map:makeTexture('#628d49',['#8eae62','#456e3a','#b2bd70']), roughness:1}),
  dirt: new THREE.MeshStandardMaterial({map:makeTexture('#806044',['#a27a52','#61452f','#9a7049']), roughness:1}),
  stone: new THREE.MeshStandardMaterial({map:makeTexture('#777e80',['#9ca2a1','#62696b','#b2b7b3']), roughness:0.95}),
  snow: new THREE.MeshStandardMaterial({map:makeTexture('#e6edf0',['#ffffff','#cbd9df','#d9e3e8']), roughness:0.9}),
  wood: new THREE.MeshStandardMaterial({map:makeTexture('#795033',['#9a6a43','#563a28','#b18458']), roughness:1}),
  leaves: new THREE.MeshStandardMaterial({map:makeTexture('#315f3d',['#477b49','#244d35','#699052']), roughness:1}),
  sand: new THREE.MeshStandardMaterial({color:0xc9b078, roughness:1}),
  brick: new THREE.MeshStandardMaterial({map:makeTexture('#a75c43',['#c47b58','#85432f','#d0926d']), roughness:0.95}),
  sandstone: new THREE.MeshStandardMaterial({map:makeTexture('#c49a65',['#dfbd89','#a87d4c','#eed2a0']), roughness:0.96}),
  marble: new THREE.MeshStandardMaterial({map:makeTexture('#e5e0d2',['#ffffff','#c9c5b9','#f4f0e5']), roughness:0.82}),
  red: new THREE.MeshStandardMaterial({map:makeTexture('#874536',['#a85a45','#67352c','#bb7658']), roughness:0.95}),
};
const icons = {grass:'🟩',dirt:'🟫',stone:'⬜',wood:'🪵',brick:'🧱'};
const cube = new THREE.BoxGeometry(1,1,1);
const blocks = new Map(), blockMeshes = new Map(), staticBlocks = [], worldMeshes = [];
let worldReady = false;
const key=(x,y,z)=>`${x},${y},${z}`;

function heightAt(x,z) {
  // Wide green valley with layered, distant Himalayan ridgelines
  const valley = 3.2 + Math.sin(x*.105)*1.05 + Math.cos(z*.12)*0.85 + Math.sin((x+z)*.07)*0.65;
  const rearRidge = Math.max(0,1-Math.hypot(x-2,z+39)/31)*20;
  const leftPeak = Math.max(0,1-Math.hypot(x+35,z+5)/24)*15;
  const rightPeak = Math.max(0,1-Math.hypot(x-37,z-1)/25)*17;
  const farPeak = Math.max(0,1-Math.hypot(x+14,z+49)/23)*22;
  const nearRolling = Math.max(0,1-Math.hypot(x-22,z-26)/22)*5;
  return Math.max(2,Math.floor(valley+rearRidge+leftPeak+rightPeak+farPeak+nearRolling));
}
function addBlock(x,y,z,type) {
  const k=key(x,y,z); if(blocks.has(k)) return;
  blocks.set(k,type);
  if(!worldReady){staticBlocks.push({x,y,z,type});return;}
  const mesh=new THREE.Mesh(cube,mats[type]||mats.stone);
  mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.userData={x,y,z,type}; scene.add(mesh); blockMeshes.set(k,mesh);
}
function finalizeWorld() {
  const groups=new Map();
  for(const b of staticBlocks){if(!groups.has(b.type))groups.set(b.type,[]);groups.get(b.type).push(b);}
  const dummy=new THREE.Object3D();
  for(const [type,list] of groups) {
    const mesh=new THREE.InstancedMesh(cube,mats[type]||mats.stone,list.length);
    mesh.castShadow=true; mesh.receiveShadow=true; mesh.userData.blocks=list;
    list.forEach((b,i)=>{dummy.position.set(b.x,b.y,b.z);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
    mesh.instanceMatrix.needsUpdate=true; scene.add(mesh); worldMeshes.push(mesh);
  }
  worldReady=true; staticBlocks.length=0;
}
function removeHit(hit) {
  const obj=hit.object;
  const b=obj.isInstancedMesh?obj.userData.blocks[hit.instanceId]:obj.userData;
  if(!b)return null;
  blocks.delete(key(b.x,b.y,b.z));
  if(obj.isInstancedMesh){obj.setMatrixAt(hit.instanceId,new THREE.Matrix4().makeScale(0,0,0));obj.instanceMatrix.needsUpdate=true;}
  else {scene.remove(obj);blockMeshes.delete(key(b.x,b.y,b.z));}
  return b.type;
}

// Main terrain: a roomy valley floor, broad mountain slopes and snowy high ridges.
for(let x=-122;x<=122;x++) for(let z=-122;z<=122;z++) {
  const h=heightAt(x,z);
  const lakeDistance=Math.hypot((x-60)/1.35,(z-58)/1.05);
  for(let y=0;y<=h;y++) {
    // Lower the bed inside the Mansar-inspired lake basin so the water surface is unobstructed.
    if(lakeDistance<11.4 && y>=h-1) continue;
    let type=y===h?'grass':(y>h-3?'dirt':'stone');
    if(h>=17 && y===h) type='snow';
    addBlock(x,y,z,type);
  }
}

// Pine trees with separated crowns so the landscape feels open, not crowded.
function pine(x,z,scale=1) {
  const y=heightAt(x,z)+1, trunkH=Math.round(4*scale);
  for(let i=0;i<trunkH;i++) addBlock(x,y+i,z,'wood');
  for(let layer=0;layer<4;layer++) {
    const radius=Math.max(1,Math.round((3-layer*.55)*scale));
    const base=y+trunkH-2+layer*2;
    for(let dx=-radius;dx<=radius;dx++) for(let dz=-radius;dz<=radius;dz++)
      if(Math.abs(dx)+Math.abs(dz)<=radius*1.7) addBlock(x+dx,base,z+dz,'leaves');
  }
}
[
 [-31,10,1.1],[-27,18,.9],[-34,23,1],[-20,27,.85],
 [30,14,1.1],[35,21,.9],[26,27,1],[-19,-4,1],
 [18,4,.9],[-35,-15,1.1],[33,-18,1],[-25,-27,.9],
 [24,-29,1.1],[8,30,.85],[-8,32,1]
].forEach(p=>pine(...p));

// A few distant rock outcrops add scale to the valley.
function boulder(cx,cz,rx,rz) {
  const base=heightAt(cx,cz);
  for(let x=-rx;x<=rx;x++) for(let z=-rz;z<=rz;z++)
    if((x*x)/(rx*rx+0.1)+(z*z)/(rz*rz+0.1)<1.1)
      addBlock(cx+x,base+1+Math.floor(Math.random()*2),cz+z,'stone');
}
boulder(-36,-25,3,2); boulder(34,-30,3,3); boulder(0,-40,4,2);

// Peaceful mountain rest shelter, deliberately away from the spawn view.
function buildShelter(cx,cz) {
  const y=heightAt(cx,cz)+1;
  for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++)addBlock(cx+x,y-1,cz+z,'stone');
  for(const [dx,dz] of [[-2,-1],[2,-1],[-2,1],[2,1]])for(let h=0;h<4;h++)addBlock(cx+dx,y+h,cz+dz,'wood');
  for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++)if(Math.abs(x)===3||Math.abs(z)===2)addBlock(cx+x,y+4,cz+z,'wood');
  for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++)addBlock(cx+x,y+5,cz+z,'brick');
}
buildShelter(17,-29);

// Jammu Heritage Trail: block-built landmark interpretations placed around the valley.
// These are stylized game recreations, not exact architectural surveys.
const landmarks = [];
const discoveredLandmarks = new Set();
function landmark(name,x,z,radius=8){
  landmarks.push({name,x,z,radius});
}
function flatBase(cx,cz,w,d,type='stone'){
  const y=heightAt(cx,cz)+1;
  for(let x=-Math.floor(w/2);x<=Math.floor(w/2);x++)
    for(let z=-Math.floor(d/2);z<=Math.floor(d/2);z++)
      addBlock(cx+x,y,cz+z,type);
  return y+1;
}
function buildBahuFort(cx,cz){
  const y=flatBase(cx,cz,15,11,'sandstone');
  // Fort perimeter and corner bastions.
  for(let x=-7;x<=7;x++)for(let h=0;h<4;h++){
    addBlock(cx+x,y+h,cz-5,'red'); addBlock(cx+x,y+h,cz+5,'red');
  }
  for(let z=-5;z<=5;z++)for(let h=0;h<4;h++){
    addBlock(cx-7,y+h,cz+z,'red'); addBlock(cx+7,y+h,cz+z,'red');
  }
  for(const [dx,dz] of [[-7,-5],[7,-5],[-7,5],[7,5]]){
    for(let h=0;h<7;h++)for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)
      addBlock(cx+dx+x,y+h,cz+dz+z,h>4?'sandstone':'red');
  }
  // Open gate and inner courtyard.
  for(let h=0;h<3;h++) addBlock(cx,y+h,cz-5,'sandstone');
  for(let x=-2;x<=2;x++) addBlock(cx+x,y+4,cz-5,'sandstone');
  landmark('Bahu Fort & Bawe Wali Mata',cx,cz,12);
}
function buildRaghunathTemple(cx,cz){
  const baseY=heightAt(cx,cz)+1.1;
  const group=new THREE.Group();
  const sandstone=new THREE.MeshStandardMaterial({color:0xd7b27b,roughness:.82});
  const ivory=new THREE.MeshStandardMaterial({color:0xf0e5ce,roughness:.72});
  const vermilion=new THREE.MeshStandardMaterial({color:0x9d4c37,roughness:.8});
  const gold=new THREE.MeshStandardMaterial({color:0xc99a3e,metalness:.35,roughness:.48});
  const dark=new THREE.MeshStandardMaterial({color:0x554238,roughness:.9});
  function add(geo,mat,x,y,z,cast=true){
    const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;group.add(m);return m;
  }
  // Large dedicated temple precinct with a broad courtyard and perimeter garden.
  add(new THREE.BoxGeometry(29,.65,27),sandstone,0,0,0);
  add(new THREE.BoxGeometry(24,.16,22),ivory,0,.4,0);
  // Low boundary wall, with a ceremonial opening on the approach side.
  const wallMat=sandstone;
  add(new THREE.BoxGeometry(25,1.25,.65),wallMat,0,1.1,-10.7);
  add(new THREE.BoxGeometry(8,1.25,.65),wallMat,-8.5,1.1,10.7);
  add(new THREE.BoxGeometry(8,1.25,.65),wallMat,8.5,1.1,10.7);
  add(new THREE.BoxGeometry(.65,1.25,20),wallMat,-12,1.1,0);
  add(new THREE.BoxGeometry(.65,1.25,20),wallMat,12,1.1,0);
  // Main mandapa: a wide, open-pillared hall rather than a solid cube.
  add(new THREE.BoxGeometry(13,.7,10),sandstone,0,1.05,-1.5);
  add(new THREE.BoxGeometry(11,.32,8),ivory,0,1.55,-1.5);
  for(const x of [-5,-2.5,0,2.5,5]) for(const z of [-4.5,1.5]){
    add(new THREE.CylinderGeometry(.22,.28,4.2,12),ivory,x,3.55,z-1.5);
    add(new THREE.CylinderGeometry(.42,.42,.22,12),gold,x,5.72,z-1.5);
  }
  // A broad, gently sloped roof with layered cornice.
  add(new THREE.CylinderGeometry(0,7.2,2.8,4,1),vermilion,0,7.05,-1.5).rotation.y=Math.PI/4;
  add(new THREE.CylinderGeometry(0,6.4,2.2,4,1),sandstone,0,8.75,-1.5).rotation.y=Math.PI/4;
  // Garbhagriha / sanctum and the principal shikhara.
  add(new THREE.BoxGeometry(7,4.5,7),sandstone,0,3.5,-5.8);
  add(new THREE.BoxGeometry(6.2,.3,6.2),ivory,0,5.85,-5.8);
  const shikhara=add(new THREE.CylinderGeometry(.45,3.15,9.2,12,5),ivory,0,10.35,-5.8);
  shikhara.scale.z=.92;
  add(new THREE.CylinderGeometry(.18,.3,.9,12),gold,0,15.4,-5.8);
  add(new THREE.SphereGeometry(.42,16,12),gold,0,15.95,-5.8);
  // Four smaller shikharas around the main shrine, clearly visible from a distance.
  for(const [x,z] of [[-7,-7],[7,-7],[-7,2],[7,2]]){
    add(new THREE.CylinderGeometry(.22,1.45,5.8,10,4),vermilion,x,5.1,z);
    add(new THREE.CylinderGeometry(.12,.2,.55,10),gold,x,8.25,z);
    add(new THREE.SphereGeometry(.22,12,8),gold,x,8.62,z);
  }
  // Entrance stairway and a ceremonial gateway with curved arch.
  add(new THREE.BoxGeometry(5,.35,5),sandstone,0,.65,10.5);
  for(let i=0;i<5;i++) add(new THREE.BoxGeometry(5,.22,1),ivory,0,.82+i*.2,12.2+i*.78);
  for(const x of [-3.3,3.3]){
    add(new THREE.CylinderGeometry(.3,.38,4.8,12),vermilion,x,3.1,13.5);
    add(new THREE.SphereGeometry(.48,12,8),gold,x,5.65,13.5);
  }
  add(new THREE.TorusGeometry(3.3,.32,10,32,Math.PI),gold,0,5.2,13.5).rotation.z=Math.PI;
  // Decorative finials and small garden lamps around the precinct.
  for(const [x,z] of [[-10,-9],[10,-9],[-10,9],[10,9]]){
    add(new THREE.CylinderGeometry(.13,.2,1.2,8),dark,x,1.2,z);
    add(new THREE.SphereGeometry(.28,10,8),gold,x,1.95,z);
  }
  group.position.set(cx,baseY,cz);
  scene.add(group);
  landmark('Raghunath Temple',cx,cz,17);
}
function buildMubarakMandi(cx,cz){
  const y=flatBase(cx,cz,17,9,'sandstone');
  // Palace wings and central courtyard facade.
  for(let x=-8;x<=8;x++){
    for(let h=0;h<5;h++){
      if(Math.abs(x)>2 || h>1) addBlock(cx+x,y+h,cz-4,'red');
      addBlock(cx+x,y+h,cz+4,'sandstone');
    }
    if(x%4===0)for(let h=0;h<6;h++)addBlock(cx+x,y+h,cz,'red');
  }
  // Repeated window recesses and parapets.
  for(let x=-6;x<=6;x+=3){
    addBlock(cx+x,y+2,cz-5,'marble');
    addBlock(cx+x,y+2,cz+5,'marble');
  }
  for(let x=-8;x<=8;x++)addBlock(cx+x,y+6,cz-4,'sandstone');
  for(let x=-8;x<=8;x++)addBlock(cx+x,y+6,cz+4,'sandstone');
  landmark('Mubarak Mandi Palace',cx,cz,11);
}
function buildViewpoint(cx,cz){
  const y=flatBase(cx,cz,9,7,'stone');
  for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++)
    if(Math.abs(x)===4||Math.abs(z)===3)addBlock(cx+x,y,cz+z,'wood');
  for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++)addBlock(cx+x,y+3,cz+z,'wood');
  for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++)addBlock(cx+x,y+4,cz+z,'brick');
  landmark('Patnitop Mountain Viewpoint',cx,cz,10);
}
function trailBetween(a,b,options={}){
  const width=options.width||3.6;
  const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2.2);
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
  const nx=-dz/len,nz=dx/len;
  const stonePath=new THREE.MeshStandardMaterial({color:0xb6ad9b,roughness:.94});
  const edgeMat=new THREE.MeshStandardMaterial({color:0x806c55,roughness:.96});
  const lampMat=new THREE.MeshStandardMaterial({color:0xf4c86c,emissive:0x8c5b18,emissiveIntensity:.55});
  for(let i=0;i<steps;i++){
    const t=i/steps;
    const curve=Math.sin(t*Math.PI)*options.bend||0;
    const x=a[0]+dx*t+nx*curve,z=a[1]+dz*t+nz*curve;
    const y=heightAt(Math.round(x),Math.round(z))+.62;
    const slab=new THREE.Mesh(new THREE.BoxGeometry(width,.16,1.15),stonePath);
    slab.position.set(x,y,z);slab.rotation.y=Math.atan2(dx,dz);slab.receiveShadow=true;slab.castShadow=true;scene.add(slab);
    if(i%7===0){
      for(const side of [-1,1]){
        const px=x+nx*side*(width*.72),pz=z+nz*side*(width*.72);
        const post=new THREE.Mesh(new THREE.CylinderGeometry(.12,.17,1.1,8),edgeMat);
        post.position.set(px,y+.48,pz);post.castShadow=true;scene.add(post);
        const glow=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),lampMat);
        glow.position.set(px,y+1.12,pz);scene.add(glow);
      }
    }
  }
}
buildBahuFort(-104,-58);
buildRaghunathTemple(76,-58);
buildMubarakMandi(-103,-112);
buildViewpoint(20,-126);
trailBetween([0,22],[76,-58],{width:5.2,bend:18});
trailBetween([76,-58],[-104,-58],{width:4.4,bend:-18});
trailBetween([76,-58],[-103,-112],{width:4.2,bend:15});
trailBetween([-103,-112],[20,-126],{width:4.0,bend:-12});
trailBetween([0,22],[0,54],{width:5.0,bend:2.5});
trailBetween([0,22],[88,88],{width:5.0,bend:-18});
trailBetween([76,-58],[88,88],{width:4.2,bend:14});

// Mansar Lake: broad open water, a natural shore, fish schools, a wooden jetty and a boatman.
const lakeCenter=new THREE.Vector3(60,heightAt(60,58)-.65,58);
const shoreMat=new THREE.MeshStandardMaterial({color:0xb6a078,roughness:1});
const shore=new THREE.Mesh(new THREE.CircleGeometry(21.5,96),shoreMat);
shore.rotation.x=-Math.PI/2;shore.position.set(lakeCenter.x,lakeCenter.y-.12,lakeCenter.z);
shore.scale.set(1.38,1.08,1);scene.add(shore);
const mansarGeo=new THREE.CircleGeometry(17.2,128);
const mansarMat=new THREE.ShaderMaterial({
  uniforms:{uTime:{value:0},uDeep:{value:new THREE.Color(0x07516a)},uShallow:{value:new THREE.Color(0x53b7c6)}},
  vertexShader:`
    uniform float uTime;
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying float vWave;
    void main(){
      vec3 p=position;
      float w1=sin(p.x*1.25+uTime*1.15)*0.075;
      float w2=cos(p.y*1.65-uTime*0.82)*0.055;
      float w3=sin((p.x+p.y)*2.1+uTime*1.7)*0.025;
      p.z += w1+w2+w3;
      vWave=w1+w2+w3;
      vec4 world=modelMatrix*vec4(p,1.0);
      vWorld=world.xyz;
      vNormal=normalize(mat3(modelMatrix)*normal);
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
  fragmentShader:`
    uniform float uTime;
    uniform vec3 uDeep;
    uniform vec3 uShallow;
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying float vWave;
    void main(){
      vec3 viewDir=normalize(cameraPosition-vWorld);
      float fresnel=pow(1.0-max(dot(normalize(vNormal),viewDir),0.0),3.0);
      float ripple=sin(vWorld.x*1.7+uTime*1.1)*cos(vWorld.z*1.35-uTime*.85);
      float sparkle=smoothstep(.91,1.0,sin(vWorld.x*4.2+uTime*1.8)*cos(vWorld.z*3.7-uTime*1.3));
      vec3 water=mix(uDeep,uShallow,clamp(.48+ripple*.18+vWave*1.5,0.0,1.0));
      water=mix(water,vec3(.72,.91,.94),fresnel*.68);
      water+=vec3(.34,.48,.50)*sparkle*.25;
      float alpha=.88+fresnel*.1;
      gl_FragColor=vec4(water,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  transparent:true,side:THREE.DoubleSide,depthWrite:false
});
const mansarLake=new THREE.Mesh(mansarGeo,mansarMat);
mansarLake.rotation.x=-Math.PI/2;mansarLake.position.copy(lakeCenter);mansarLake.position.y+=.12;
mansarLake.scale.set(1.38,1.08,1);mansarLake.receiveShadow=true;scene.add(mansarLake);
landmark('Mansar Lake',60,58,22);
// Natural lakeside details: reed clusters, lily pads and small waterfowl.
const reedMat=new THREE.MeshStandardMaterial({color:0x668d43,roughness:.95});
const lilyMat=new THREE.MeshStandardMaterial({color:0x3f8e58,roughness:.8,side:THREE.DoubleSide});
const flowerMat=new THREE.MeshStandardMaterial({color:0xf1a6c6,roughness:.7});
for(let i=0;i<34;i++){
  const a=i*2.399,rad=19.5+(i%4)*.9;
  const x=60+Math.cos(a)*rad*1.32,z=58+Math.sin(a)*rad*1.03,y=heightAt(Math.round(x),Math.round(z))+.5;
  for(let j=0;j<3;j++){
    const reed=new THREE.Mesh(new THREE.CylinderGeometry(.035,.06,1.1+(j%2)*.4,5),reedMat);
    reed.position.set(x+(j-1)*.13,y+.55,z+(j%2)*.12);reed.rotation.z=(j-1)*.12;scene.add(reed);
  }
}
for(let i=0;i<13;i++){
  const a=i*2.4,r=5+(i%4)*2.2;
  const x=60+Math.cos(a)*r,z=58+Math.sin(a)*r;
  const pad=new THREE.Mesh(new THREE.CircleGeometry(.72,12,0.25,Math.PI*1.7),lilyMat);
  pad.rotation.x=-Math.PI/2;pad.position.set(x,lakeCenter.y+.19,z);scene.add(pad);
  if(i%3===0){const flower=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),flowerMat);flower.position.set(x,lakeCenter.y+.28,z);scene.add(flower);}
}
const ducks=[];
const duckMat=new THREE.MeshStandardMaterial({color:0xe8e0ca,roughness:.8});
for(let i=0;i<4;i++){
  const duck=new THREE.Group();
  const body=new THREE.Mesh(new THREE.SphereGeometry(.36,10,8),duckMat);body.scale.set(1.25,.65,.8);duck.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),duckMat);head.position.set(.25,.2,0);duck.add(head);
  const beak=new THREE.Mesh(new THREE.ConeGeometry(.08,.22,6),new THREE.MeshStandardMaterial({color:0xd88a36}));beak.rotation.z=-Math.PI/2;beak.position.set(.48,.18,0);duck.add(beak);
  duck.position.set(55+i*2.2,lakeCenter.y+.15,52+i*1.7);scene.add(duck);ducks.push({duck,phase:i*1.7});
}


// Soft concentric ripples give the open lake a little movement.
const rippleMat=new THREE.MeshBasicMaterial({color:0xa8dce8,transparent:true,opacity:.28,side:THREE.DoubleSide});
const ripples=[];
for(let i=0;i<5;i++){
  const ring=new THREE.Mesh(new THREE.RingGeometry(1.2,1.34,48),rippleMat.clone());
  ring.rotation.x=-Math.PI/2;ring.position.set(57+i*1.1,lakeCenter.y+.16,56-i*.65);scene.add(ring);ripples.push(ring);
}

// Fish are visible below the clear water surface and swim in looping schools.
const fish=[];
const fishColors=[0xe6a34d,0xe8d7a1,0xd66d52,0x9fc7cb];
function makeFish(x,z,color,phase,speed,scale=1){
  const g=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color,roughness:.45,metalness:.05});
  const body=new THREE.Mesh(new THREE.SphereGeometry(.32,12,8),mat);
  body.scale.set(1.45,.55,.65);g.add(body);
  const tail=new THREE.Mesh(new THREE.ConeGeometry(.22,.42,4),mat);
  tail.rotation.z=-Math.PI/2;tail.position.x=-.48;g.add(tail);
  const eyeMat=new THREE.MeshBasicMaterial({color:0x17252a});
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,6,6),eyeMat);eye.position.set(.28,.09,.15);g.add(eye);
  g.scale.setScalar(scale);g.position.set(x,lakeCenter.y-.5,z);scene.add(g);
  fish.push({g,phase,speed,x,z,tail});
}
for(let i=0;i<18;i++){
  const a=i*2.399,r=2.2+(i%6)*1.15;
  makeFish(60+Math.cos(a)*r,58+Math.sin(a)*r,fishColors[i%fishColors.length],i*.7,.55+(i%4)*.12,.7+(i%3)*.16);
}

// Jetty extends from the eastern shore into the lake.
const dock=new THREE.Group();
const dockWood=new THREE.MeshStandardMaterial({color:0x795238,roughness:.96});
for(let x=0;x<7;x++){
  const plank=new THREE.Mesh(new THREE.BoxGeometry(1.05,.22,4.4),dockWood);
  plank.position.set(x*.92,0,0);plank.castShadow=true;plank.receiveShadow=true;dock.add(plank);
}
for(const x of [0,5.5])for(const z of [-1.8,1.8]){
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,1.3,8),mats.wood);
  post.position.set(x,-.35,z);dock.add(post);
}
dock.position.set(69.8,lakeCenter.y+.3,58);dock.rotation.y=Math.PI/2;scene.add(dock);

// Boat model: smooth wooden hull, seats and oars.
const boat=new THREE.Group();
const hullMat=new THREE.MeshStandardMaterial({color:0x81502f,roughness:.88});
const innerMat=new THREE.MeshStandardMaterial({color:0xb27a45,roughness:.9});
const hullShape=new THREE.Shape();
hullShape.moveTo(-1.9,-.65);hullShape.quadraticCurveTo(-2.15,0,-1.55,.58);
hullShape.lineTo(1.55,.58);hullShape.quadraticCurveTo(2.15,0,1.9,-.65);
hullShape.quadraticCurveTo(0,-.95,-1.9,-.65);
const hullGeo=new THREE.ExtrudeGeometry(hullShape,{depth:.48,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.08,bevelThickness:.08});
hullGeo.rotateX(-Math.PI/2);
const hullMesh=new THREE.Mesh(hullGeo,hullMat);hullMesh.position.y=-.12;hullMesh.castShadow=true;boat.add(hullMesh);
for(const z of [-.36,.18]){
  const seat=new THREE.Mesh(new THREE.BoxGeometry(2.6,.12,.18),innerMat);seat.position.set(0,.28,z);boat.add(seat);
}
for(const side of [-1,1]){
  const oar=new THREE.Mesh(new THREE.BoxGeometry(2.4,.07,.12),innerMat);
  oar.position.set(0,.18,side*.92);oar.rotation.y=side*.16;boat.add(oar);
}
boat.position.set(61,lakeCenter.y+.38,58);scene.add(boat);

// Boatman uncle: a friendly, recognizable NPC standing beside the jetty.
const boatman=new THREE.Group();
const skin=new THREE.MeshStandardMaterial({color:0xb77d55,roughness:.9});
const kurta=new THREE.MeshStandardMaterial({color:0xe8dfc8,roughness:.95});
const turban=new THREE.MeshStandardMaterial({color:0x8d4937,roughness:.9});
const boatmanTrousers=new THREE.MeshStandardMaterial({color:0x51483f,roughness:.95});
function personPart(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;boatman.add(m);return m;}
personPart(new THREE.CylinderGeometry(.28,.34,.95,10),kurta,0,1.05,0);
personPart(new THREE.SphereGeometry(.28,12,10),skin,0,1.72,0);
personPart(new THREE.SphereGeometry(.31,12,8),turban,0,1.94,0);
personPart(new THREE.CylinderGeometry(.09,.11,.72,8),kurta,-.39,1.12,0);
personPart(new THREE.CylinderGeometry(.09,.11,.72,8),kurta,.39,1.12,0);
personPart(new THREE.CylinderGeometry(.12,.14,.75,8),boatmanTrousers,-.16,.38,0);
personPart(new THREE.CylinderGeometry(.12,.14,.75,8),boatmanTrousers,.16,.38,0);
boatman.position.set(70.5,lakeCenter.y+.45,55.7);scene.add(boatman);
const boatmanLabel=document.createElement('div');
boatmanLabel.id='boatman-label';boatmanLabel.textContent='BOAT UNCLE • PRESS E TO TALK';
document.querySelector('#app').appendChild(boatmanLabel);

// Boat ride state. E boards/disembarks when close to the boatman or boat.
let boating=false;
function boardBoat(){
  boating=true;
  boatmanLabel.textContent='BOAT UNCLE • W/S TO SAIL • E TO GET OFF';
  toast('Boat Uncle: Aao ji! Ticket di lodh nahi, lake di sair karwata hoon!');
}
function leaveBoat(){
  boating=false;boatRideCompleted=true;if(typeof refreshJournal==='function')refreshJournal();
  boatmanLabel.textContent='BOAT UNCLE • PRESS E TO TALK';
  camera.position.set(boat.position.x+2,heightAt(70,58)+player.height+1,boat.position.z+2);
  toast('You stepped back onto the jetty.');
}

// ===================== INDIA EXPLORER TASK JOURNAL =====================
let boatRideCompleted=false;
const explorerTasks=[
 {label:'Visit Bawe Wali Mata and Bahu Fort',done:()=>discoveredLandmarks.has('Bahu Fort & Bawe Wali Mata')},
 {label:'Discover Raghunath Temple',done:()=>discoveredLandmarks.has('Raghunath Temple')},
 {label:'Take a boat ride at Mansar Lake',done:()=>boatRideCompleted},
 {label:'Explore the Jammu Heritage Bazaar Promenade',done:()=>discoveredLandmarks.has('Jammu Heritage Bazaar Promenade')},
 {label:'Find the Heritage Chowk fountain',done:()=>discoveredLandmarks.has('Heritage Chowk Fountain')},
 {label:'Watch the Tawi from the riverside viewpoint',done:()=>discoveredLandmarks.has('Tawi Riverside Viewpoint')},
 {label:'Explore a Jammu neighbourhood market',done:()=>discoveredLandmarks.has('Canal Road Book & Cloth Market')||discoveredLandmarks.has('Jammu Neighbourhood Bazaar')},
 {label:'Travel to Punjab and discover the Golden Temple',done:()=>currentRegion==='Punjab'&&discoveredLandmarks.has('Golden Temple • Punjab')},
 {label:'Visit a Punjab village community hall',done:()=>discoveredLandmarks.has('Punjab village community hall')},
 {label:'Find the Jammu City Park',done:()=>discoveredLandmarks.has('Jammu City Park')},
 {label:'Visit Jallianwala Bagh memorial garden',done:()=>discoveredLandmarks.has('Jallianwala Bagh Memorial Garden')},
 {label:'Explore Amritsar Hall Bazaar',done:()=>discoveredLandmarks.has('Amritsar Hall Bazaar')},
 {label:'Visit the Amritsar Langar Hall',done:()=>discoveredLandmarks.has('Amritsar Langar Hall')},
 {label:'Stand beneath India Gate in Delhi',done:()=>discoveredLandmarks.has('India Gate • Delhi')},
 {label:'Explore the Red Fort',done:()=>discoveredLandmarks.has('Red Fort • Delhi')},
 {label:'Wander through Chandni Chowk',done:()=>discoveredLandmarks.has('Chandni Chowk • Delhi')},
 {label:'Discover Hawa Mahal in Jaipur',done:()=>discoveredLandmarks.has('Hawa Mahal • Jaipur')},
 {label:'Visit Amber Fort',done:()=>discoveredLandmarks.has('Amber Fort • Jaipur')},
 {label:'Join a desert safari',done:()=>discoveredLandmarks.has('Thar Desert Safari Camp • Rajasthan')},
 {label:'Ride the Shimla toy train route',done:()=>discoveredLandmarks.has('Kalka–Shimla Toy Train • Himachal')},
 {label:'Explore Manali market',done:()=>discoveredLandmarks.has('Manali Mountain Market • Himachal')},
 {label:'Take in Dal Lake',done:()=>discoveredLandmarks.has('Dal Lake • Kashmir')},
 {label:'Visit a Kashmir houseboat',done:()=>discoveredLandmarks.has('Dal Lake Houseboats • Kashmir')},
 {label:'Find the Gateway of India in Mumbai',done:()=>discoveredLandmarks.has('Gateway of India • Mumbai')},
 {label:'Walk along Marine Drive',done:()=>discoveredLandmarks.has('Marine Drive • Mumbai')},
 {label:'Explore Mumbai Street Food Lane',done:()=>discoveredLandmarks.has('Mumbai Street Food Lane')}
];
const missionRewards=new Set();
const missionRewardAmount=175;
const journal=document.createElement('div');journal.id='explorer-journal';
journal.innerHTML='<button id="journal-close">×</button><h2>🇮🇳 India Explorer Journal</h2><p>Complete these challenges as you explore.</p><div id="journal-task-list"></div><div id="journal-count"></div>';
document.querySelector('#app').appendChild(journal);
function refreshJournal(){
 const list=journal.querySelector('#journal-task-list');
 list.innerHTML=explorerTasks.map((t,i)=>{const done=t.done(),claimed=missionRewards.has(i);return `<div class="journal-task ${done?'completed':''}"><span>${done?'☑':'◯'}</span><label>${t.label}</label>${done?`<button class="mission-claim" data-mission="${i}" ${claimed?'disabled':''}>${claimed?'CLAIMED':'CLAIM ₹'+missionRewardAmount}</button>`:''}</div>`;}).join('');
 list.querySelectorAll('.mission-claim:not(:disabled)').forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.mission);if(missionRewards.has(i)||!explorerTasks[i].done())return;missionRewards.add(i);player.money+=missionRewardAmount;refreshJournal();toast(`Mission reward +₹${missionRewardAmount}! Balance: ₹${player.money}`);});
 journal.querySelector('#journal-count').textContent=`${explorerTasks.filter(t=>t.done()).length} / ${explorerTasks.length} challenges completed • Rewards claimed: ${missionRewards.size} • ₹${player.money}`;
}
journal.querySelector('#journal-close').onclick=()=>journal.classList.remove('open');

// ===================== PLAYABLE TASK BOARD =====================
const taskBoard=document.createElement('section');taskBoard.id='task-board';
taskBoard.innerHTML=`<button id="task-board-close" aria-label="Close tasks">×</button><div class="task-kicker">INDIA ADVENTURE • YOUR NEXT GOALS</div><h2>📋 Task Board</h2><p>Complete missions, earn cash, and unlock your next adventure.</p><div id="task-board-cards"></div><footer id="task-board-footer"></footer>`;
document.querySelector('#app').appendChild(taskBoard);
const boardTasks=[
 {title:'Jammu Heritage Hunter',desc:'Discover Raghunath Temple or Bahu Fort.',check:()=>discoveredLandmarks.has('Raghunath Temple')||discoveredLandmarks.has('Bahu Fort & Bawe Wali Mata'),reward:300},
 {title:'Market Helper',desc:'Complete a shopkeeper job at a market stall.',check:()=>player.completedStallJobs.length>0,reward:250},
 {title:'Lake Day',desc:'Take a boat ride at Mansar Lake.',check:()=>boatRideCompleted,reward:350},
 {title:'Punjab Road Trip',desc:'Travel to Punjab and discover the Golden Temple.',check:()=>currentRegion==='Punjab'&&discoveredLandmarks.has('Golden Temple • Punjab'),reward:500},
 {title:'Landmark Collector',desc:'Discover any 5 named landmarks across India.',check:()=>discoveredLandmarks.size>=5,reward:400}
];
const boardClaims=new Set();
function refreshTaskBoard(){
 const cards=taskBoard.querySelector('#task-board-cards');
 cards.innerHTML=boardTasks.map((t,i)=>{const done=t.check(),claimed=boardClaims.has(i);return `<article class="board-task ${done?'task-done':''}"><div class="board-task-icon">${done?'✓':'🎯'}</div><div class="board-task-copy"><strong>${t.title}</strong><span>${t.desc}</span><small>${done?'MISSION COMPLETE':'MISSION IN PROGRESS'} • REWARD ₹${t.reward}</small></div><button class="board-claim" data-task="${i}" ${!done||claimed?'disabled':''}>${claimed?'CLAIMED':done?'CLAIM REWARD':'LOCKED'}</button></article>`;}).join('');
 cards.querySelectorAll('.board-claim:not(:disabled)').forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.task);if(boardClaims.has(i)||!boardTasks[i].check())return;boardClaims.add(i);player.money+=boardTasks[i].reward;updateWallet();refreshTaskBoard();toast(`🎉 ${boardTasks[i].title}: +₹${boardTasks[i].reward}`);});
 taskBoard.querySelector('#task-board-footer').textContent=`${boardTasks.filter(t=>t.check()).length}/${boardTasks.length} missions complete • ₹${player.money} wallet • Rewards claimed ${boardClaims.size}`;
}
taskBoard.querySelector('#task-board-close').onclick=()=>taskBoard.classList.remove('open');

// ===================== SANDBOX CRAFTING LOOP (v1.27) =====================
const craftingPanel=document.createElement('section');craftingPanel.id='crafting-panel';
craftingPanel.innerHTML=`<button id="craft-close" aria-label="Close crafting">×</button><div class="task-kicker">SURVIVAL • COLLECT • CREATE</div><h2>🛠️ Crafting Bench</h2><p>Mine blocks, gather materials, and turn them into useful building supplies and gear.</p><div id="craft-recipes"></div><footer id="craft-footer"></footer>`;
document.querySelector('#app').appendChild(craftingPanel);
const craftRecipes=[
 {name:'Plank Bundle',icon:'🪵',desc:'Turn timber into extra building blocks.',cost:{wood:3},gain:{wood:6},item:'Plank Bundle'},
 {name:'Brick Bundle',icon:'🧱',desc:'Shape stone into a small brick supply.',cost:{stone:4},gain:{brick:3},item:'Brick Bundle'},
 {name:'Farm Starter Kit',icon:'🌱',desc:'A starter kit for your future farm plot.',cost:{grass:5,wood:2},gain:{},item:'Farm Starter Kit'},
 {name:'Crafting Bench',icon:'🔨',desc:'Unlock a crafted workstation for your sandbox journey.',cost:{wood:5,stone:2},gain:{},item:'Crafting Bench'},
 {name:'Explorer Supply Pack',icon:'🎒',desc:'Prepare a small pack for your next trip.',cost:{wood:2,brick:2},gain:{},item:'Explorer Supply Pack'}
];
function refreshCrafting(){
 const list=craftingPanel.querySelector('#craft-recipes');
 list.innerHTML=craftRecipes.map((r,i)=>{const can=Object.entries(r.cost).every(([k,v])=>(inventory[k]||0)>=v);const cost=Object.entries(r.cost).map(([k,v])=>`${icons[k]||k} ${v}`).join(' • ');return `<article class="craft-recipe"><div class="craft-icon">${r.icon}</div><div class="craft-copy"><strong>${r.name}</strong><span>${r.desc}</span><small>REQUIRES ${cost}</small></div><button data-craft="${i}" ${can?'':'disabled'}>${can?'CRAFT':'NEED MATERIALS'}</button></article>`;}).join('');
 list.querySelectorAll('[data-craft]').forEach(btn=>btn.onclick=()=>{const r=craftRecipes[Number(btn.dataset.craft)];if(!Object.entries(r.cost).every(([k,v])=>(inventory[k]||0)>=v)){refreshCrafting();return;}Object.entries(r.cost).forEach(([k,v])=>inventory[k]-=v);Object.entries(r.gain).forEach(([k,v])=>inventory[k]=(inventory[k]||0)+v);player.inventory.push(r.item);drawHotbar();refreshCrafting();craftingPanel.querySelector('#craft-footer').textContent=`Crafted: ${player.inventory.filter(x=>craftRecipes.some(r=>r.item===x)).join(', ')}`;toast(`✨ Crafted ${r.item}!`);});
 craftingPanel.querySelector('#craft-footer').textContent=`Materials: 🟩 Grass ${inventory.grass} • 🟫 Dirt ${inventory.dirt} • 🪨 Stone ${inventory.stone} • 🪵 Wood ${inventory.wood} • 🧱 Brick ${inventory.brick}`;
}
craftingPanel.querySelector('#craft-close').onclick=()=>craftingPanel.classList.remove('open');


// ===================== v1.28 FARMING, DAILY GOALS & PLAYER PROGRESSION =====================
const farmPanel=document.createElement('section');farmPanel.id='farm-panel';
farmPanel.innerHTML=`<button id="farm-close" aria-label="Close farm">×</button><div class="task-kicker">JAMMU VILLAGE • FARMER'S GUIDE</div><h2>🌾 Your Farm & Daily Goals</h2><p>Start at the fenced village farm near the farmhouse. Talk to the turbaned farmer with <b>N</b> to get starter seeds and rupees. Use this panel to buy more seeds and track your harvest.</p><div class="farm-howto"><h3>🌱 How to farm in the world</h3><ol><li>Press <b>F</b> to open this Farm panel.</li><li>Buy 3 seed packets for <b>₹150</b> or talk to the farmer for starter seeds.</li><li>Go to a clear patch of ground, aim ahead and press <b>P</b>. A real soil bed appears where you plant.</li><li>Stand near your bed and press <b>K</b> to water it. Watered crops grow faster.</li><li>Wait for the crops to become golden and tall, then stand close and press <b>H</b> to harvest.</li><li>Return here and press <b>Sell harvested crops</b> to earn rupees.</li></ol><p class="farm-tip">Tip: Your planted crop beds stay visible in the 3D world. Avoid roads, buildings and steep slopes when planting.</p></div><div class="farm-stats" id="farm-stats"></div><div class="farm-plots" id="farm-plots"></div><div class="farm-actions"><button id="farm-buy-seeds">🌱 Buy 3 seed packets • ₹150</button><button id="farm-sell-crops">🧺 Sell harvested crops</button></div><div class="farm-goals" id="farm-goals"></div><footer id="farm-footer">F farm panel • P plant • K water • H harvest • G feed nearby cow/chicken • N talk to farmer</footer>`;
document.querySelector('#app').appendChild(farmPanel);
let farmSeeds=0,farmCrops=0,farmXP=0;const farmPlots=[{state:'empty',plantedAt:0},{state:'empty',plantedAt:0},{state:'empty',plantedAt:0}];
// v1.29: physical in-world farming. Seed patches are real Three.js meshes placed in front of the player.
const worldFarmPatches=[];
const farmSoilMat=new THREE.MeshStandardMaterial({color:0x5b3822,roughness:1});
const farmSeedMat=new THREE.MeshStandardMaterial({color:0x8a633b,roughness:1});
const farmLeafMat=new THREE.MeshStandardMaterial({color:0x4d9b38,roughness:.85});
const farmCropMat=new THREE.MeshStandardMaterial({color:0xb7a83c,roughness:.8});
function createWorldFarmPatch(x,z){
  const group=new THREE.Group();const groundY=heightAt(Math.round(x),Math.round(z));
  const soil=new THREE.Mesh(new THREE.BoxGeometry(2.4,.12,2.4),farmSoilMat);soil.position.y=groundY+.06;soil.receiveShadow=true;group.add(soil);
  for(let r=0;r<3;r++){const row=new THREE.Mesh(new THREE.BoxGeometry(1.85,.035,.08),farmSeedMat);row.position.set(0,groundY+.13,(r-1)*.55);group.add(row);}
  group.position.set(x,0,z);scene.add(group);worldFarmPatches.push({group,x,z,plantedAt:Date.now(),stage:0,watered:false,harvested:false});
  toast('🌱 Seeds planted in the world! You can see your soil patch right here.');return group;
}
function updateWorldFarm(){const now=Date.now();worldFarmPatches.forEach(p=>{if(p.harvested)return;const growMs=p.watered?45000:90000;const stage=Math.min(3,Math.floor((now-p.plantedAt)/ (growMs/3)));if(stage===p.stage)return;p.stage=stage;while(p.group.children.length>4)p.group.remove(p.group.children[p.group.children.length-1]);const y=heightAt(Math.round(p.x),Math.round(p.z))+.22;for(let i=0;i<9;i++){const x=(i%3-1)*.62,z=(Math.floor(i/3)-1)*.62;const h=.10+stage*.24;const stem=new THREE.Mesh(new THREE.BoxGeometry(.07,h,.07),stage>=3?farmCropMat:farmLeafMat);stem.position.set(x,y+h/2,z);stem.castShadow=true;p.group.add(stem);if(stage>0){for(let side of [-1,1]){const leaf=new THREE.Mesh(new THREE.BoxGeometry(.28,.07,.12),farmLeafMat);leaf.position.set(x+side*.13,y+h*.65,z+side*.06);leaf.rotation.z=side*.25;p.group.add(leaf);}if(stage>=3){const grain=new THREE.Mesh(new THREE.BoxGeometry(.12,.24,.12),farmCropMat);grain.position.set(x,y+h+.1,z);p.group.add(grain);}}}if(p.watered&&!p.waterVisual){const water=new THREE.Mesh(new THREE.BoxGeometry(2.15,.025,2.15),new THREE.MeshStandardMaterial({color:0x3c9ed0,transparent:true,opacity:.22,roughness:.25}));water.position.y=y-.08;p.group.add(water);p.waterVisual=water;}});}
function waterWorldFarm(){const p=nearestWorldFarmPatch(5);if(!p){toast('💧 Stand beside a planted patch (within 5 blocks) and press K to water.');return;}if(p.watered){toast('💧 This patch is already watered.');return;}p.watered=true;p.plantedAt=Date.now()-Math.max(0,p.stage)*15000;const water=new THREE.Mesh(new THREE.BoxGeometry(2.15,.025,2.15),new THREE.MeshStandardMaterial({color:0x3c9ed0,transparent:true,opacity:.22,roughness:.25}));water.position.y=heightAt(Math.round(p.x),Math.round(p.z))+.12;p.group.add(water);p.waterVisual=water;toast('💧 Farm patch watered! Crop growth is faster now.');}
function nearestWorldFarmPatch(maxDist=4){let best=null,dist=maxDist;worldFarmPatches.forEach(p=>{if(p.harvested)return;const d=Math.hypot(camera.position.x-p.x,camera.position.z-p.z);if(d<dist){dist=d;best=p;}});return best;}
function plantInWorld(){if(farmSeeds<1){toast('🌱 Open Farm with F and buy seeds first (₹150 for 3).');return;}const dir=new THREE.Vector3();camera.getWorldDirection(dir);const x=Math.round((camera.position.x+dir.x*3)/2)*2,z=Math.round((camera.position.z+dir.z*3)/2)*2;if(worldFarmPatches.some(p=>Math.hypot(p.x-x,p.z-z)<2.5)){toast('There is already a planted patch nearby. Move a little and try again.');return;}farmSeeds--;createWorldFarmPatch(x,z);const packet=new THREE.Group();const pouch=new THREE.Mesh(new THREE.BoxGeometry(.22,.12,.16),new THREE.MeshStandardMaterial({color:0xe1bf4f,roughness:.85}));packet.add(pouch);const label=new THREE.Mesh(new THREE.BoxGeometry(.1,.025,.02),new THREE.MeshStandardMaterial({color:0x4b7837}));label.position.set(0,.07,.085);packet.add(label);packet.position.set(x,heightAt(x,z)+.35,z);packet.rotation.x=-.25;scene.add(packet);setTimeout(()=>scene.remove(packet),1400);refreshFarm();toast('🌱 Seed packet planted! Soil bed is visible ahead—water with K and harvest with H.');}
function harvestWorldFarm(){const p=nearestWorldFarmPatch();if(!p){toast('Walk close to your planted crop patch to harvest (within 4 blocks).');return;}if(p.stage<3){toast('🌿 Crops are still growing. Come back later!');return;}p.harvested=true;scene.remove(p.group);farmCrops+=5;farmXP+=100;updateWallet();refreshFarm();toast('🌾 Harvested 5 crops from your real world patch! +100 XP');}

// v1.31 LIVING VILLAGE: simple visible farm animals + farmer interaction.
let animalProducts=0,feedStock=0,farmNpcRewardClaimed=false;
const villageAnimals=[];
const animalMat=new THREE.MeshStandardMaterial({color:0xf0e7d5,roughness:.9});
const cowMat=new THREE.MeshStandardMaterial({color:0xeee4d4,roughness:1});
const darkAnimalMat=new THREE.MeshStandardMaterial({color:0x45372b,roughness:1});

function makeVillageAnimal(kind,x,z){
 const g=new THREE.Group();
 const cow=kind==='cow';
 const coat=cow?0x8b5b3d:0xf1eee4;
 const dark=cow?0x33251d:0x4a3428;
 const mat=new THREE.MeshStandardMaterial({color:coat,roughness:.92});
 const darkMat=new THREE.MeshStandardMaterial({color:dark,roughness:.94});
 const cream=new THREE.MeshStandardMaterial({color:cow?0xc7a78a:0xe2d9ca,roughness:.92});
 const black=new THREE.MeshStandardMaterial({color:0x241d19,roughness:.95});
 const pink=new THREE.MeshStandardMaterial({color:0x9c645b,roughness:.9});
 const eyeMat=new THREE.MeshStandardMaterial({color:0x17130f});
 function part(geo,m,px,py,pz){const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 // Smooth-ish low-poly torso with tapered shoulder/hip proportions, not a cube.
 part(new THREE.SphereGeometry(cow?0.72:0.43,12,8),mat,0,.72,0).scale.set(cow?1.28:1.15,.78, cow?0.72:.88);
 if(cow){
  // Distinct irregular coat patches laid over the body
  const patchMat=new THREE.MeshStandardMaterial({color:0xf0e5d5,roughness:.95});
  part(new THREE.SphereGeometry(.27,8,6),patchMat,-.38,1.03,.35).scale.set(1.1,.65,.22);
  part(new THREE.SphereGeometry(.19,8,6),patchMat,.42,.82,-.38).scale.set(1.1,.75,.22);
  // Neck and sloping shoulders
  part(new THREE.SphereGeometry(.43,10,8),mat,.56,.93,0).scale.set(.82,1.08,.78);
  // Head and muzzle facing forward (+X)
  part(new THREE.SphereGeometry(.34,10,8),mat,.93,1.22,0).scale.set(1.05,.95,.85);
  part(new THREE.SphereGeometry(.22,10,8),cream,1.18,1.08,0).scale.set(.95,.62,.78);
  // Ears
  part(new THREE.SphereGeometry(.16,8,6),mat,.79,1.36,.34).scale.set(.95,.35,1.2);
  part(new THREE.SphereGeometry(.16,8,6),mat,.79,1.36,-.34).scale.set(.95,.35,1.2);
  // Small horns
  part(new THREE.ConeGeometry(.075,.22,6),cream,.76,1.57,.19).rotation.z=-.28;
  part(new THREE.ConeGeometry(.075,.22,6),cream,.76,1.57,-.19).rotation.z=-.28;
  // Eyes on both sides
  part(new THREE.SphereGeometry(.045,6,5),eyeMat,1.02,1.32,.27);
  part(new THREE.SphereGeometry(.045,6,5),eyeMat,1.02,1.32,-.27);
  // Udder
  part(new THREE.SphereGeometry(.19,8,6),pink,-.28,.36,0).scale.set(1,.7,.9);
  for(const zz of [-.1,.1])part(new THREE.CylinderGeometry(.035,.04,.16,6),pink,-.38,.25,zz);
  // Four legs, rounded upper joints and tapered lower legs
  for(const xx of [-.48,.48])for(const zz of [-.38,.38]){
    part(new THREE.CylinderGeometry(.105,.075,.48,7),mat,xx,.31,zz);
    part(new THREE.SphereGeometry(.105,7,5),darkMat,xx,.075,zz).scale.set(1,.55,1);
  }
  // Tail with tuft
  const tail=part(new THREE.CylinderGeometry(.035,.025,.48,6),mat,-.82,.82,0);tail.rotation.z=.7;
  part(new THREE.SphereGeometry(.09,7,5),darkMat,-1.02,.61,0);
 }else{
  // Chicken: oval body, neck, head, beak, comb, wings and thin feet
  part(new THREE.SphereGeometry(.28,10,8),cream,.12,.52,0).scale.set(1.18,.95,.9);
  part(new THREE.SphereGeometry(.14,9,7),cream,.34,.75,0);
  part(new THREE.SphereGeometry(.16,9,7),cream,.42,.88,0);
  part(new THREE.ConeGeometry(.055,.16,5),pink,.58,.86,0).rotation.z=-Math.PI/2;
  part(new THREE.SphereGeometry(.035,6,5),eyeMat,.46,.93,.105);
  part(new THREE.SphereGeometry(.035,6,5),eyeMat,.46,.93,-.105);
  part(new THREE.SphereGeometry(.07,7,5),pink,.4,1.02,0).scale.set(.8,1.3,.7);
  part(new THREE.SphereGeometry(.19,8,6),mat,-.03,.58,.27).scale.set(.9,.65,.18);
  part(new THREE.SphereGeometry(.19,8,6),mat,-.03,.58,-.27).scale.set(.9,.65,.18);
  for(const zz of [-.12,.12]){
    part(new THREE.CylinderGeometry(.025,.025,.17,5),pink,.12,.22,zz);
    part(new THREE.CylinderGeometry(.02,.035,.12,5),pink,.16,.12,zz).rotation.z=Math.PI/2;
  }
 }
 g.position.set(x,heightAt(x,z),z);
 g.userData={kind,homeX:x,homeZ:z,phase:Math.random()*Math.PI*2};
 scene.add(g);villageAnimals.push(g);return g;
}

function createVillageFarmLife(){
 // Small fenced paddock, shed and water trough near the Jammu starting region.
 const cx=82,cz=28,gy=heightAt(cx,cz);const wood=new THREE.MeshStandardMaterial({color:0x8a633c,roughness:1});
 const shed=new THREE.Group();const walls=new THREE.Mesh(new THREE.BoxGeometry(5,2.4,4),new THREE.MeshStandardMaterial({color:0xc5a77b,roughness:1}));walls.position.y=1.2;shed.add(walls);const roof=new THREE.Mesh(new THREE.BoxGeometry(5.5,.35,4.5),new THREE.MeshStandardMaterial({color:0x7d4930,roughness:1}));roof.position.y=2.55;shed.add(roof);shed.position.set(cx,gy,cz);scene.add(shed);
 for(let i=0;i<4;i++){const fence=new THREE.Mesh(new THREE.BoxGeometry(18,.18,.18),wood);fence.position.set(cx,gy+.65,cz-7+i*14);scene.add(fence);const side=new THREE.Mesh(new THREE.BoxGeometry(.18,.18,14),wood);side.position.set(cx-9,gy+.65,cz);scene.add(side);const side2=side.clone();side2.position.x=cx+9;scene.add(side2)}
 const trough=new THREE.Mesh(new THREE.BoxGeometry(2,.42,1),new THREE.MeshStandardMaterial({color:0x5795b5,roughness:.4}));trough.position.set(cx+5,gy+.22,cz+3);scene.add(trough);
 makeVillageAnimal('cow',cx+3,cz-2);makeVillageAnimal('cow',cx-3,cz+3);makeVillageAnimal('chicken',cx+6,cz-3);makeVillageAnimal('chicken',cx-5,cz-2);
 const farmer=new THREE.Group();const shirt=new THREE.Mesh(new THREE.BoxGeometry(.52,.85,.32),new THREE.MeshStandardMaterial({color:0x2c8051}));shirt.position.y=1.05;farmer.add(shirt);const head=new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.34),new THREE.MeshStandardMaterial({color:0xb98258}));head.position.y=1.68;farmer.add(head);const turban=new THREE.Mesh(new THREE.BoxGeometry(.4,.16,.4),new THREE.MeshStandardMaterial({color:0xd7bd68}));turban.position.y=1.9;farmer.add(turban);farmer.position.set(cx+7,gy,cz+6);scene.add(farmer);window.jammuFarmerNPC={group:farmer,x:cx+7,z:cz+6};
}
createVillageFarmLife();
function nearestVillageAnimal(maxDist=4){let best=null,d0=maxDist;villageAnimals.forEach(a=>{const d=Math.hypot(camera.position.x-a.group.position.x,camera.position.z-a.group.position.z);if(d<d0){d0=d;best=a}});return best}
function feedVillageAnimal(){const a=nearestVillageAnimal(4);if(!a){toast('🐄 Go near a cow or chicken in the Jammu farm paddock and press G.');return}if(farmCrops<1&&farmSeeds<1){toast('🌾 Feed an animal with 1 harvested crop or seed packet.');return}if(farmCrops>0)farmCrops--;else farmSeeds--;a.fed=true;a.group.rotation.y+=.25;animalProducts+=a.type==='cow'?2:1;refreshFarm();toast(a.type==='cow'?'🥛 Cow fed! +2 milk products added to your farm stock.':'🥚 Chicken fed! +1 egg added to your farm stock.')}
function talkToFarmer(){const n=window.jammuFarmerNPC;if(!n||Math.hypot(camera.position.x-n.x,camera.position.z-n.z)>5){toast('👨‍🌾 Find the farmer beside the small Jammu village farm and press N to talk.');return}if(!farmNpcRewardClaimed){farmNpcRewardClaimed=true;player.money+=250;farmSeeds+=2;updateWallet();refreshFarm();toast('👨‍🌾 Farmer: Welcome! Here are ₹250 and 2 seed packets to get your village farm started.');}else{toast('👨‍🌾 Farmer: Feed the animals with crops or seeds using G. Sell your harvest and expand your farm!');}}
function updateVillageAnimals(){const now=Date.now();villageAnimals.forEach(a=>{if(now>a.nextMove){a.x=a.homeX+(Math.random()-.5)*4;a.z=a.homeZ+(Math.random()-.5)*4;a.nextMove=now+3500+Math.random()*5000;a.group.rotation.y=Math.atan2(a.x-a.group.position.x,a.z-a.group.position.z)}a.group.position.x+=(a.x-a.group.position.x)*.012;a.group.position.z+=(a.z-a.group.position.z)*.012;a.group.position.y=heightAt(Math.round(a.group.position.x),Math.round(a.group.position.z));a.group.position.y+=Math.sin(now/450+(a.x))*0.025;});}
const farmGoals=[{name:'First harvest',desc:'Harvest crops from any plot',reward:200,done:false},{name:'Market seller',desc:'Sell at least 3 crops',reward:300,done:false},{name:'Green fingers',desc:'Plant seeds in all 3 plots',reward:150,done:false}];
function farmLevel(){return Math.floor(farmXP/250)+1}
function refreshFarm(){const now=Date.now();farmPlots.forEach(p=>{if(p.state==='growing'&&now-p.plantedAt>=45000)p.state='ready'});farmPanel.querySelector('#farm-stats').innerHTML=`<span>💰 Wallet <b>₹${player.money}</b></span><span>🌱 Seeds <b>${farmSeeds}</b></span><span>🥕 Crops <b>${farmCrops}</b></span><span>🥛🥚 Animal goods <b>${animalProducts}</b></span><span>⭐ Level <b>${farmLevel()}</b> • ${farmXP} XP</span>`;farmPanel.querySelector('#farm-plots').innerHTML=farmPlots.map((p,i)=>`<article class="farm-plot"><div class="farm-visual">${p.state==='empty'?'🟫':p.state==='growing'?'🌱':'🌾'}</div><div><b>Farm Plot ${i+1}</b><small>${p.state==='empty'?'Empty soil':p.state==='growing'?'Growing • '+Math.max(0,Math.ceil((45000-(now-p.plantedAt))/1000))+'s left':'Ready to harvest!'}</small></div><button data-plot="${i}" ${p.state==='empty'&&farmSeeds<1||p.state==='growing'?'disabled':''}>${p.state==='empty'?'PLANT':p.state==='growing'?'GROWING':'HARVEST'}</button></article>`).join('');farmPanel.querySelectorAll('[data-plot]').forEach(b=>b.onclick=()=>{const p=farmPlots[Number(b.dataset.plot)];if(p.state==='empty'&&farmSeeds>0){farmSeeds--;p.state='growing';p.plantedAt=Date.now();if(farmPlots.every(x=>x.state!=='empty')&&!farmGoals[2].done){farmGoals[2].done=true;player.money+=farmGoals[2].reward;farmXP+=50;updateWallet();toast('🌱 All plots planted! Green Fingers goal +₹150 +50 XP')}else toast('🌱 Seeds planted! Come back after they grow.')}else if(p.state==='ready'){p.state='empty';farmCrops+=2;farmXP+=50;if(!farmGoals[0].done){farmGoals[0].done=true;player.money+=farmGoals[0].reward;farmXP+=50;updateWallet();toast('🏆 First Harvest goal! +₹200 +50 XP')}else toast('🌾 Harvest collected! +2 crops • +50 XP')}refreshFarm()});farmPanel.querySelector('#farm-goals').innerHTML=`<h3>Today's goals</h3>`+farmGoals.map(g=>`<div class="farm-goal"><span>${g.done?'✅':'🎯'} <b>${g.name}</b><small>${g.desc}</small></span><em>${g.done?'CLAIMED':'₹'+g.reward+' • XP'}</em></div>`).join('');}
farmPanel.querySelector('#farm-buy-seeds').onclick=()=>{if(player.money<150){toast('Not enough rupees for seeds!');return}player.money-=150;farmSeeds+=3;updateWallet();refreshFarm();toast('🌱 3 seed packets added to your farm bag')};
farmPanel.querySelector('#farm-sell-crops').onclick=()=>{if(farmCrops<3&&animalProducts<1){toast('Harvest at least 3 crops or collect animal goods before selling!');return}const sold=farmCrops,goods=animalProducts;farmCrops=0;animalProducts=0;player.money+=sold*100+goods*80;farmXP+=sold*25+goods*20;updateWallet();if(!farmGoals[1].done&&sold>=3){farmGoals[1].done=true;player.money+=farmGoals[1].reward;farmXP+=75;toast('🏆 Market Seller goal complete! Bonus ₹300 + 75 XP')}refreshFarm();toast(`🧺 Sold ${sold} crops and ${goods} animal goods for ₹${sold*100+goods*80}`)};
farmPanel.querySelector('#farm-close').onclick=()=>farmPanel.classList.remove('open');
function openFarm(){farmPanel.classList.toggle('open');refreshFarm();if(document.pointerLockElement)document.exitPointerLock()}

// ===================== v1.36 JAMMU VILLAGE WORK & LOCAL ECONOMY =====================
const villageJobsPanel=document.createElement('section');
villageJobsPanel.id='village-jobs-panel';
villageJobsPanel.innerHTML=`<button id="village-jobs-close" aria-label="Close village jobs">×</button>
<div class="job-kicker">JAMMU VALLEY • VILLAGE COOPERATIVE</div><h2>🧺 Village Work Board</h2>
<p class="jobs-intro">Local shopkeepers and the village dairy need your help. Grow or gather goods, bring them to the cooperative, and earn rupees for your next seed packet or adventure.</p>
<div class="jobs-scene-note"><span>📍</span><div><b>Village Cooperative</b><small>Jobs are handled here in the board. These are local village errands—not real-world deliveries.</small></div></div>
<div id="village-job-cards"></div><footer>Press <b>B</b> to open jobs • <b>F</b> to manage your farm • Harvest and animal goods are counted from your farm stock.</footer>`;
document.querySelector('#app').appendChild(villageJobsPanel);
const villageJobClaims=new Set();
const villageJobs=[
 {title:'Fresh produce for the bazaar',desc:'Deliver 3 harvested crops to the village market.',icon:'🥕',need:()=>farmCrops>=3,consume:()=>{farmCrops-=3},reward:350,xp:75,stock:()=>`${farmCrops}/3 crops`},
 {title:'Morning dairy collection',desc:'Bring 2 animal goods to the village dairy counter.',icon:'🥛',need:()=>animalProducts>=2,consume:()=>{animalProducts-=2},reward:280,xp:60,stock:()=>`${animalProducts}/2 goods`},
 {title:'Farm cooperative bulk order',desc:'Deliver 5 crops and 2 animal goods for a bigger village order.',icon:'🧺',need:()=>farmCrops>=5&&animalProducts>=2,consume:()=>{farmCrops-=5;animalProducts-=2},reward:700,xp:150,stock:()=>`${farmCrops}/5 crops • ${animalProducts}/2 goods`}
];
function refreshVillageJobs(){
 const cards=villageJobsPanel.querySelector('#village-job-cards');
 cards.innerHTML=villageJobs.map((j,i)=>{const done=j.need(),claimed=villageJobClaims.has(i);return `<article class="village-job-card ${done?'ready-job':''}"><div class="village-job-icon">${j.icon}</div><div class="village-job-copy"><b>${j.title}</b><span>${j.desc}</span><small>${claimed?'ORDER COMPLETED':done?'GOODS READY FOR DELIVERY':'NEEDS MORE GOODS'} • ${j.stock()}</small><em>Reward ₹${j.reward} + ${j.xp} XP</em></div><button data-vjob="${i}" ${claimed||!done?'disabled':''}>${claimed?'DELIVERED ✓':done?'DELIVER GOODS':'IN PROGRESS'}</button></article>`}).join('');
 cards.querySelectorAll('[data-vjob]:not(:disabled)').forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.vjob),j=villageJobs[i];if(villageJobClaims.has(i)||!j.need())return;j.consume();villageJobClaims.add(i);player.money+=j.reward;farmXP+=j.xp;updateWallet();refreshVillageJobs();refreshFarm();toast(`🧺 Village order delivered! +₹${j.reward} • +${j.xp} farm XP`);});
 villageJobsPanel.querySelector('footer').innerHTML=`Village orders completed <b>${villageJobClaims.size}/3</b> • Press <b>B</b> to close/open • <b>F</b> farm panel`;
}
villageJobsPanel.querySelector('#village-jobs-close').onclick=()=>villageJobsPanel.classList.remove('open');
function openVillageJobs(){villageJobsPanel.classList.toggle('open');refreshVillageJobs();if(document.pointerLockElement)document.exitPointerLock();}


document.querySelector('#task-board-button')?.addEventListener('click',()=>{taskBoard.classList.toggle('open');refreshTaskBoard();if(document.pointerLockElement)document.exitPointerLock();});

// v1.39: persistent paddock waypoint HUD, visible during normal gameplay.
let paddockWaypointHud=null;
function createPaddockWaypointHud(){
 if(paddockWaypointHud)return;
 paddockWaypointHud=document.createElement('aside');
 paddockWaypointHud.id='paddock-waypoint-hud';
 paddockWaypointHud.innerHTML=`<div class="waypoint-label">🐄 VILLAGE PADDOCK</div><div class="waypoint-main"><span id="waypoint-arrow">↗</span><strong id="waypoint-distance">Finding paddock…</strong></div><div id="waypoint-bearing">Walk toward the gold waypoint</div><small>Live direction • Press M for full map</small>`;
 document.body.appendChild(paddockWaypointHud);
 updatePaddockWaypointHud();
}
function updatePaddockWaypointHud(){
 if(!paddockWaypointHud||!camera)return;
 const px=camera.position.x,pz=camera.position.z,fx=82,fz=28;
 const dx=fx-px,dz=fz-pz,dist=Math.hypot(dx,dz);
 const bearing=(Math.atan2(dx,-dz)*180/Math.PI+360)%360;
 const compass=['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing/45)%8];
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][Math.round(bearing/45)%8];
 const d=document.querySelector('#waypoint-distance'),b=document.querySelector('#waypoint-bearing'),a=document.querySelector('#waypoint-arrow');
 if(d)d.textContent=dist<5?'Paddock nearby!':`${dist.toFixed(0)} blocks away`;
 if(b)b.textContent=`${compass} • X 82, Z 28`;
 if(a)a.textContent=arrow;
 paddockWaypointHud.classList.toggle('nearby',dist<5);
}
createPaddockWaypointHud();

document.addEventListener('keydown',e=>{
  if(e.code==='KeyF'&&started&&!travelBusy){openFarm();return;}if(e.code==='KeyB'&&started&&!travelBusy){openVillageJobs();return;}if(e.code==='KeyG'&&started&&!travelBusy){feedVillageAnimal();return;}if(e.code==='KeyN'&&started&&!travelBusy){talkToFarmer();return;}if(e.code==='KeyP'&&started&&!travelBusy){plantInWorld();return;}if(e.code==='KeyH'&&started&&!travelBusy){harvestWorldFarm();return;}if(e.code==='KeyK'&&started&&!travelBusy){waterWorldFarm();return;}if(e.code==='KeyV'&&!e.repeat&&!travelBusy&&!drivingCar&&!boating){thirdPerson=!thirdPerson;toast(thirdPerson?'👤 Third-person view':'👁 First-person view');}
  if(e.code==='KeyJ'&&started&&!travelBusy){journal.classList.toggle('open');refreshJournal();}if(e.code==='KeyT'&&started&&!travelBusy){taskBoard.classList.toggle('open');refreshTaskBoard();if(document.pointerLockElement)document.exitPointerLock();}});

function updateLake(dt,time){
  mansarMat.uniforms.uTime.value=time;
  ducks.forEach(d=>{d.duck.position.x+=Math.sin(time*.22+d.phase)*.003;d.duck.position.z+=Math.cos(time*.19+d.phase)*.003;d.duck.rotation.y=Math.sin(time*.2+d.phase)*.25;});
  ripples.forEach((r,i)=>{const pulse=1+Math.sin(time*1.6+i*1.4)*.22;r.scale.set(pulse,pulse,1);r.material.opacity=.12+(.16*(.5+.5*Math.sin(time*1.8+i)));});
  fish.forEach(f=>{
    const t=time*f.speed+f.phase;
    f.g.position.set(f.x+Math.sin(t)*1.25,lakeCenter.y-.5+Math.sin(t*2)*.12,f.z+Math.cos(t*.7)*.8);
    f.g.rotation.y=Math.atan2(Math.cos(t*.7)*.56,Math.cos(t)*1.25);
    f.tail.rotation.y=Math.sin(t*8)*.45;
  });
  boat.position.y=lakeCenter.y+.38+Math.sin(time*1.5)*.045;
  if(boating){
    const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
    const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    const move=new THREE.Vector3();
    if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);
    if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
    if(move.lengthSq()>0){
      move.normalize();boat.position.addScaledVector(move,dt*3.2);
      boat.position.x=THREE.MathUtils.clamp(boat.position.x,48,76);
      boat.position.z=THREE.MathUtils.clamp(boat.position.z,45,76);
      boat.rotation.y=Math.atan2(-move.x,-move.z);
    }
    camera.position.set(boat.position.x,boat.position.y+2.25,boat.position.z+4.8);
    camera.lookAt(boat.position.x,boat.position.y+.5,boat.position.z-2.5);
    yaw=boat.rotation.y;
  }
}
// Small destination markers beside each landmark help players recognize the heritage trail.
function makeMarker(x,z,color=0xe8c36e){
  const group=new THREE.Group();
  const pole=new THREE.Mesh(new THREE.BoxGeometry(.12,2.2,.12),mats.wood);
  pole.position.y=1.1;group.add(pole);
  const flag=new THREE.Mesh(new THREE.BoxGeometry(.95,.48,.08),new THREE.MeshStandardMaterial({color,roughness:.8}));
  flag.position.set(.48,1.85,0);group.add(flag);
  group.position.set(x,heightAt(x,z)+1,z);scene.add(group);
}
[[-30,-17],[27,-18],[-18,-34],[4,-39],[28,29]].forEach((p,i)=>makeMarker(p[0]+3,p[1]+3,[0xd7a84b,0xc86b4e,0xe3d7b8,0x75a9c0,0x6eaa91][i]));

// Small alpine lake in a natural-looking clearing.
const lakeGeo=new THREE.CircleGeometry(8,48);
const lakeMat=new THREE.MeshPhysicalMaterial({color:0x4e9eb5, roughness:.22, metalness:.08, transparent:true, opacity:.88, clearcoat:.8});
const lake=new THREE.Mesh(lakeGeo,lakeMat); lake.rotation.x=-Math.PI/2; lake.position.set(-2,4.15,-15); lake.scale.set(1.45,.72,1); lake.receiveShadow=true; scene.add(lake);

// Soft voxel-like clouds in the far sky.
const cloudMat=new THREE.MeshLambertMaterial({color:0xf4f7f8,transparent:true,opacity:.88});
function cloud(x,y,z,s=1) {
  const group=new THREE.Group();
  [[0,0,0,3.2,1,1.8],[2,0.5,0,2.4,1.1,1.7],[-2,.25,.2,2.1,.9,1.5],[.6,1,.1,2,1,1.5]].forEach(([a,b,c,sx,sy,sz])=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),cloudMat);m.position.set(a,b,c);group.add(m);
  });
  group.position.set(x,y,z);group.scale.setScalar(s);group.userData.isDriftingCloud=true;group.userData.drift=.45+Math.random()*.28;scene.add(group);
}

cloud(-24,35,-42,1.2);cloud(22,39,-48,1.35);cloud(42,32,-10,.85);cloud(-43,30,3,.9);

// A full day/night cycle: sun, moon and stars share one simple world clock.
const skyDay = new THREE.Color(0x9bc9e8);
const skySunset = new THREE.Color(0xf0a16d);
const skyNight = new THREE.Color(0x101d3b);
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(2.2,16,12),
  new THREE.MeshBasicMaterial({color:0xf1f0d8})
);
scene.add(moon);
const starPositions=new Float32Array(420*3);
for(let i=0;i<420;i++){
  const a=Math.random()*Math.PI*2, h=18+Math.random()*42, r=65+Math.random()*35;
  starPositions[i*3]=Math.cos(a)*r;
  starPositions[i*3+1]=h;
  starPositions[i*3+2]=Math.sin(a)*r-20;
}
const starGeo=new THREE.BufferGeometry();
starGeo.setAttribute('position',new THREE.BufferAttribute(starPositions,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:.22,transparent:true,opacity:0}));
scene.add(stars);

// Fireflies glow softly near the valley floor after dusk.
const fireflyPositions=new Float32Array(34*3);
for(let i=0;i<34;i++){
  fireflyPositions[i*3]=(Math.random()-.5)*48;
  fireflyPositions[i*3+1]=5+Math.random()*8;
  fireflyPositions[i*3+2]=(Math.random()-.5)*48;
}
const fireflyGeo=new THREE.BufferGeometry();
fireflyGeo.setAttribute('position',new THREE.BufferAttribute(fireflyPositions,3));
const fireflies=new THREE.Points(fireflyGeo,new THREE.PointsMaterial({color:0xffe89a,size:.32,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
scene.add(fireflies);
const clockLabel=document.querySelector('#clock-label');
const DAY_LENGTH=240; // one complete in-game day in four real minutes
let weatherDim=1;
function updateSky(elapsed){
  const phase=(elapsed%DAY_LENGTH)/DAY_LENGTH;
  const angle=phase*Math.PI*2-Math.PI/2;
  const sunHeight=Math.sin(angle);
  const daylight=THREE.MathUtils.smoothstep(sunHeight,-.16,.22);
  const sunsetGlow=Math.max(0,1-Math.abs(sunHeight)/.24);
  const night=1-daylight;
  const skyColor=skyNight.clone().lerp(skyDay,daylight).lerp(skySunset,sunsetGlow*.72);
  if(weatherMode==='rain') skyColor.lerp(new THREE.Color(0x718797),.38);
  scene.background.copy(skyColor);
  scene.fog.color.copy(skyColor);
  scene.fog.density=(weatherMode==='rain'?.006:.0024)+night*.001;
  sun.position.set(Math.cos(angle)*55,Math.max(-8,sunHeight*75),Math.sin(angle)*45);
  sun.intensity=(.12+daylight*2.9+sunsetGlow*.35)*weatherDim;
  sun.color.set(sunsetGlow>.2?0xffb36e:0xffedcf);
  fill.intensity=.12+daylight*.5+night*.12;
  moon.position.set(-Math.cos(angle)*48,Math.max(7,-sunHeight*65),-Math.sin(angle)*42);
  moon.visible=night>.18;
  stars.material.opacity=THREE.MathUtils.smoothstep(night,.18,.82);
  fireflies.material.opacity=THREE.MathUtils.smoothstep(night,.35,.85)*.9;
  const totalMinutes=Math.floor(phase*24*60);
  const hours=String(Math.floor(totalMinutes/60)).padStart(2,'0');
  const minutes=String(totalMinutes%60).padStart(2,'0');
  const label=hours>5&&hours<18?'☀ DAY':hours<20&&hours>=18?'🌇 SUNSET':hours>=5&&hours<=6?'🌅 DAWN':'🌙 NIGHT';
  if(clockLabel) clockLabel.textContent=`${label} • ${hours}:${minutes}`;
  // Subtle firefly drift.
  const fp=fireflyGeo.attributes.position;
  for(let i=0;i<34;i++) fp.array[i*3+1]=5+Math.sin(elapsed*1.2+i)*1.7+(i%5);
  fp.needsUpdate=true;
}


// Ambient life: small voxel birds flying in loose, looping paths.
const birds = [];
const birdBodyMat = new THREE.MeshLambertMaterial({color:0x263b35});
const birdWingMat = new THREE.MeshLambertMaterial({color:0x344d45});
function makeBird(x,y,z,phase,speed,scale=1) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(.48,.16,.22),birdBodyMat);
  group.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.18,.18,.18),birdBodyMat);
  head.position.set(.25,.06,0); group.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.07,.18,4),new THREE.MeshBasicMaterial({color:0xd5a34e}));
  beak.rotation.z=-Math.PI/2; beak.position.set(.39,.04,0); group.add(beak);
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(.38,.045,.48),birdWingMat);
  leftWing.position.set(-.02,.08,.24); group.add(leftWing);
  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(.38,.045,.48),birdWingMat);
  rightWing.position.set(-.02,.08,-.24); group.add(rightWing);
  group.scale.setScalar(scale); group.position.set(x,y,z);
  scene.add(group);
  birds.push({group,leftWing,rightWing,phase,speed,origin:new THREE.Vector3(x,y,z)});
}
makeBird(-15,19,-5,0,.75,1.05);
makeBird(-12,20,-8,1.4,.68,.8);
makeBird(18,24,-20,2.7,.58,.95);
makeBird(21,25,-17,4,.62,.72);
makeBird(2,29,-36,5,.48,.9);

// Rain particles are kept lightweight and only animated during rainy weather.
const rainCount=650;
const rainPositions=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){
  rainPositions[i*3]=(Math.random()-.5)*95;
  rainPositions[i*3+1]=Math.random()*38+3;
  rainPositions[i*3+2]=(Math.random()-.5)*95;
}
const rainGeometry=new THREE.BufferGeometry();
rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
const rainMaterial=new THREE.PointsMaterial({color:0xd7e9f2,size:.085,transparent:true,opacity:0,depthWrite:false});
const rain=new THREE.Points(rainGeometry,rainMaterial);
scene.add(rain);
let weatherMode='clear',weatherTimer=0;
function setWeather(mode){
  weatherMode=mode;
  const rainy=mode==='rain';
  rainMaterial.opacity=rainy?.72:0;
  scene.fog.color.set(rainy?0x829ba8:0x9bc9e8);
  scene.fog.density=rainy?.014:.0085;
  weatherDim=rainy?.52:1;
  toast(rainy?'🌧 Rain is moving through the valley':'☀ The skies are clearing');
}
function updateAmbient(dt,time){
  // Clouds drift slowly across the valley and wrap around the play area.
  scene.children.forEach(obj=>{
    if(obj.userData.isDriftingCloud){
      obj.position.x+=dt*obj.userData.drift;
      if(obj.position.x>58)obj.position.x=-58;
    }
  });
  for(const b of birds){
    const t=time*b.speed+b.phase;
    b.group.position.set(
      b.origin.x+Math.sin(t)*8,
      b.origin.y+Math.sin(t*2.1)*.7,
      b.origin.z+Math.cos(t*.75)*5
    );
    b.group.rotation.y=Math.sin(t*.75)*.28;
    const flap=Math.sin(time*10+b.phase)*.55;
    b.leftWing.rotation.x=flap;
    b.rightWing.rotation.x=-flap;
  }
  if(weatherMode==='rain'){
    const p=rainGeometry.attributes.position;
    for(let i=0;i<rainCount;i++){
      p.array[i*3+1]-=dt*25;
      p.array[i*3]-=dt*2.1;
      if(p.array[i*3+1]<0){
        p.array[i*3+1]=35+Math.random()*8;
        p.array[i*3]=(Math.random()-.5)*95;
        p.array[i*3+2]=(Math.random()-.5)*95;
      }
    }
    p.needsUpdate=true;
  }
  weatherTimer+=dt;
  // Gentle weather changes: mostly clear, with occasional short showers.
  if(weatherTimer>95){
    weatherTimer=0;
    setWeather(weatherMode==='clear'?'rain':'clear');
  }
}

finalizeWorld();

// Player starts at a scenic overlook, looking toward the snowy ridge and lake.
const player={height:1.72,velocity:new THREE.Vector3(),onGround:false,health:5,hunger:5,money:2500,thirst:5,foodInventory:[],inventory:[],completedStallJobs:[]};
// Ambient original game soundtrack: soft sustained Indian-inspired pentatonic pads (Web Audio, no external files).
let musicContext=null,musicMaster=null,musicNodes=[],musicEnabled=false;
function startAmbientMusic(){
 if(!musicContext){const AC=window.AudioContext||window.webkitAudioContext;if(!AC){toast('Audio is not supported by this browser.');return;}musicContext=new AC();}
 musicContext.resume();
 if(musicEnabled)return;
 musicEnabled=true;musicMaster=musicContext.createGain();musicMaster.gain.value=.0001;musicMaster.connect(musicContext.destination);
 musicMaster.gain.setTargetAtTime(.075,musicContext.currentTime,.9);
 const chords=[[146.83,220,293.66],[130.81,196,261.63],[164.81,246.94,329.63],[110,164.81,220]];
 chords.forEach((chord,i)=>chord.forEach((hz,j)=>{
   const osc=musicContext.createOscillator(),gain=musicContext.createGain(),filter=musicContext.createBiquadFilter();
   osc.type=j===0?'sine':'triangle';osc.frequency.value=hz*(i%2?1:.5);filter.type='lowpass';filter.frequency.value=850;
   gain.gain.value=j===0?.20:.075;osc.connect(filter);filter.connect(gain);gain.connect(musicMaster);
   osc.start();musicNodes.push(osc,gain,filter);
 }));
 const lfo=musicContext.createOscillator(),lfoGain=musicContext.createGain();lfo.frequency.value=.07;lfoGain.gain.value=.018;lfo.connect(lfoGain);lfoGain.connect(musicMaster.gain);lfo.start();musicNodes.push(lfo,lfoGain);
 document.querySelector('#music-button')?.classList.add('playing');document.querySelector('#music-button').textContent='♫ MUSIC ON';
}
function stopAmbientMusic(){
 if(!musicContext||!musicEnabled)return;
 musicEnabled=false;musicMaster.gain.setTargetAtTime(.0001,musicContext.currentTime,.25);
 setTimeout(()=>{musicNodes.forEach(n=>{try{if(n.stop)n.stop();if(n.disconnect)n.disconnect();}catch(e){}});musicNodes=[];},1200);
 const b=document.querySelector('#music-button');if(b){b.classList.remove('playing');b.textContent='♫ MUSIC OFF';}
}


// ===================== PUNJAB REGION & INTER-STATE TRANSPORT =====================
const punjabX=190,punjabZ=12;

const punjabGroundMat=new THREE.MeshStandardMaterial({color:0x719b4d,roughness:1});
const punjabGround=new THREE.Mesh(new THREE.PlaneGeometry(210,170,1,1),punjabGroundMat);
punjabGround.rotation.x=-Math.PI/2;punjabGround.position.set(punjabX+20,3,punjabZ+8);punjabGround.receiveShadow=true;scene.add(punjabGround);
const fieldMat=new THREE.MeshStandardMaterial({color:0x9aaf50,roughness:1});
for(let i=0;i<16;i++){
  const field=new THREE.Mesh(new THREE.PlaneGeometry(10,7),fieldMat);
  field.rotation.x=-Math.PI/2;field.position.set(150+(i%4)*19,3.04,-28+Math.floor(i/4)*22);scene.add(field);
}

// ===================== JAMMU PLAINS, CANAL ROAD & NEIGHBOURHOODS =====================
const cityGroundMat=new THREE.MeshStandardMaterial({color:0x91a96b,roughness:1});
const cityGround=new THREE.Mesh(new THREE.PlaneGeometry(145,116),cityGroundMat);
cityGround.rotation.x=-Math.PI/2;cityGround.position.set(78,3.12,-13);cityGround.receiveShadow=true;scene.add(cityGround);
const asphaltMat=new THREE.MeshStandardMaterial({color:0x343b3c,roughness:.96});
const roadLineMat=new THREE.MeshBasicMaterial({color:0xf3e8c4});
const sidewalkMat=new THREE.MeshStandardMaterial({color:0xbdb7a8,roughness:1});
const roadLampMat=new THREE.MeshStandardMaterial({color:0x292f30,metalness:.45,roughness:.6});
const roadGlowMat=new THREE.MeshBasicMaterial({color:0xffd88b});
function roadRoute(points,width=7,flat=false){
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const angle=Math.atan2(dx,dz),midX=(a[0]+b[0])/2,midZ=(a[1]+b[1])/2;
    const y=flat?3.35:Math.max(3.35,heightAt(Math.round(midX),Math.round(midZ))+.34);
    const road=new THREE.Mesh(new THREE.BoxGeometry(width,.22,len+1),asphaltMat);
    road.position.set(midX,y,midZ);road.rotation.y=angle;road.receiveShadow=true;road.castShadow=true;scene.add(road);
    const sideOffset=width*.5+.75;
    for(const side of [-1,1]){
      const sidewalk=new THREE.Mesh(new THREE.BoxGeometry(1,.18,len+1),sidewalkMat);
      sidewalk.position.set(midX-Math.cos(angle)*sideOffset*side,y-.01,midZ+Math.sin(angle)*sideOffset*side);
      sidewalk.rotation.y=angle;scene.add(sidewalk);
    }
    const dashCount=Math.max(2,Math.floor(len/8));
    for(let k=0;k<dashCount;k++){
      const t=(k+.5)/dashCount;
      const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.025,2.2),roadLineMat);
      dash.position.set(a[0]+dx*t,y+.13,a[1]+dz*t);dash.rotation.y=angle;scene.add(dash);
    }
  }
}
function addRoadLamp(x,z,y=3.5){
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,4.5,8),roadLampMat);pole.position.set(x,y+2.25,z);pole.castShadow=true;scene.add(pole);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.95,.12,.12),roadLampMat);arm.position.set(x+.38,y+4.35,z);scene.add(arm);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.19,8,8),roadGlowMat);bulb.position.set(x+.78,y+4.22,z);scene.add(bulb);
}
function makeCityBuilding(x,z,w,d,h,wallColor,shopName=null,opts={}){
  const g=new THREE.Group();
  const wall=new THREE.MeshStandardMaterial({color:wallColor,roughness:.92});
  const roof=new THREE.MeshStandardMaterial({color:opts.roof||0x75685c,roughness:.9});
  const glass=new THREE.MeshStandardMaterial({color:0x6e9eaa,metalness:.1,roughness:.25});
  const trim=new THREE.MeshStandardMaterial({color:opts.trim||0xe6d5b8,roughness:.8});
  const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wall);body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
  const roofMesh=new THREE.Mesh(new THREE.BoxGeometry(w+.35,.35,d+.35),roof);roofMesh.position.y=h+.15;g.add(roofMesh);
  // street-facing windows and doors
  const frontZ=d/2+.015;
  for(let px=-w/2+w*.23;px<w/2;px+=Math.max(2.2,w*.38)){
    const win=new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.5,w*.22),1.35,.07),glass);win.position.set(px,h*.65,frontZ);g.add(win);
    const sill=new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.8,w*.25),.12,.12),trim);sill.position.set(px,h*.65-.72,frontZ);g.add(sill);
  }
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.15,2.2,.12),new THREE.MeshStandardMaterial({color:0x65432f}));door.position.set(0,1.1,frontZ+.03);g.add(door);
  if(shopName){
    const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');
    ctx.fillStyle='#17463b';ctx.fillRect(0,0,512,128);ctx.fillStyle='#f7d47b';ctx.font='bold 38px Arial';ctx.textAlign='center';ctx.fillText(shopName,256,82);
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w,8),1.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));
    sign.position.set(0,h-1.1,frontZ+.1);g.add(sign);
  }
  g.position.set(x,3.15,z);scene.add(g);return g;
}
function makeHouseRow(){
  const houses=[
    [42,-20,10,9,7,0xd9b88d],[57,-20,11,9,8,0xe1d1b4],[72,-20,10,9,7,0xc99b79],
    [42,-43,11,10,8,0xe7d9bd],[59,-43,12,10,9,0xc7a68b],[77,-43,10,10,7,0xd9c7a6],
    [98,-15,12,10,8,0xd5b98d],[112,-15,11,10,7,0xe0d1b7],[98,-39,12,10,8,0xc9a27e]
  ];
  houses.forEach((v,i)=>makeCityBuilding(...v,null,{roof:i%2?0x8b5a43:0x766b5c}));
}
function makeMarketStall(x,z,name,color){
  const g=new THREE.Group();
  const counter=new THREE.Mesh(new THREE.BoxGeometry(5.2,1.15,2.4),new THREE.MeshStandardMaterial({color:0x795039}));counter.position.y=.65;g.add(counter);
  const canopy=new THREE.Mesh(new THREE.BoxGeometry(5.8,.25,3),new THREE.MeshStandardMaterial({color,roughness:.8}));canopy.position.y=3.1;g.add(canopy);
  for(const dx of [-2.5,2.5])for(const dz of [-1.2,1.2]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,3,7),new THREE.MeshStandardMaterial({color:0x4d4134}));post.position.set(dx,1.55,dz);g.add(post);}
  const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#203e34';ctx.fillRect(0,0,512,128);ctx.fillStyle='#f7d47b';ctx.font='bold 43px Arial';ctx.textAlign='center';ctx.fillText(name,256,82);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.8,1.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sign.position.set(0,2.45,-1.56);g.add(sign);
  g.position.set(x,3.2,z);scene.add(g);
}
function makeConstructionSite(x,z,label){
  const g=new THREE.Group();
  const concrete=new THREE.MeshStandardMaterial({color:0x9b9b8e,roughness:1});
  const steel=new THREE.MeshStandardMaterial({color:0x76543b,metalness:.35,roughness:.7});
  const unfinished=new THREE.Mesh(new THREE.BoxGeometry(15,5,12),concrete);unfinished.position.y=2.5;g.add(unfinished);
  // open facade bays, exposed columns and rebar
  for(let px=-6;px<=6;px+=4){
    const col=new THREE.Mesh(new THREE.BoxGeometry(.38,8,.38),steel);col.position.set(px,4,6.2);g.add(col);
    for(let k=0;k<3;k++){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.1,5),steel);bar.position.set(px,6.8+k*.1,6.1);g.add(bar);}
  }
  for(const [dx,dz] of [[-5,-4],[5,-4],[-5,4],[5,4]]){const post=new THREE.Mesh(new THREE.BoxGeometry(.35,8,.35),steel);post.position.set(dx,4,dz);g.add(post);}
  const cranePole=new THREE.Mesh(new THREE.BoxGeometry(.28,14,.28),steel);cranePole.position.set(9,7,0);g.add(cranePole);
  const craneArm=new THREE.Mesh(new THREE.BoxGeometry(8,.25,.25),steel);craneArm.position.set(5,13,0);g.add(craneArm);
  const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const c=signCanvas.getContext('2d');
  c.fillStyle='#f1c85b';c.fillRect(0,0,512,128);c.fillStyle='#342b20';c.font='bold 32px Arial';c.textAlign='center';c.fillText(label,256,80);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(8,1.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(signCanvas)}));sign.position.set(0,4,6.35);g.add(sign);
  g.position.set(x,3.2,z);scene.add(g);
}
makeHouseRow();
// Market strip evoking the Jammu Canal Road / Mohinder Nagar side of town.
roadRoute([[18,-2],[43,-2],[70,-2],[99,-2],[127,-2]],10,true);
for(let i=0;i<6;i++)addRoadLamp(25+i*18,-9,3.5);
makeCityBuilding(34,10,13,10,9,0xd5b48c,'KIRANA STORE');
makeCityBuilding(51,10,13,10,10,0xd7c5a7,'BAKERY & SWEETS');
makeCityBuilding(68,10,13,10,9,0xd0a07c,'MEDICAL STORE');
makeCityBuilding(85,10,13,10,10,0xdac99e,'CANAL ROAD CAFE');
makeCityBuilding(102,10,13,10,9,0xc9a68a,'MOBILE SHOP');
makeMarketStall(42,24,'FRUIT & VEG',0xd66b49);
makeMarketStall(60,24,'TEA & SNACKS',0xd4a64c);
makeMarketStall(78,24,'KASHMIRI CRAFTS',0x5c8d7c);
makeCityBuilding(96,24,14,10,11,0xd5c7a6,'LOCAL BAZAAR');
makeCityBuilding(116,24,12,10,8,0xbba28a,'PHARMACY');
makeConstructionSite(115,-36,'NEW HOUSING • WORK IN PROGRESS');
makeConstructionSite(133,5,'JAMMU ROADWORKS • UNDER CONSTRUCTION');
// long inter-city road corridor Jammu plains to Punjab
roadRoute([[0,54],[28,52],[55,43],[83,31],[112,29],[140,35],[165,46],[190,48],[220,44]],9,true);
for(let i=0;i<10;i++){const x=10+i*22,z=52-Math.sin(i/9*Math.PI)*17;addRoadLamp(x,z-8,3.5);}
landmark('Canal Road Market • Jammu',78,13,20);
landmark('Jammu residential neighbourhood',67,-31,18);
landmark('Jammu construction district',124,-31,14);

function makeTerminal(x,z,title,accent=0xc99b45){
  const g=new THREE.Group();
  const wall=new THREE.MeshStandardMaterial({color:0xe0d5bd,roughness:.9});
  const roof=new THREE.MeshStandardMaterial({color:0x647c82,roughness:.85});
  const glass=new THREE.MeshStandardMaterial({color:0x77b8c7,metalness:.12,roughness:.2});
  const gold=new THREE.MeshStandardMaterial({color:accent,roughness:.6,metalness:.12});
  function part(geo,mat,px,py,pz){const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
  part(new THREE.BoxGeometry(24,5,12),wall,0,3,0);
  part(new THREE.BoxGeometry(25,.8,13),roof,0,5.8,0);
  part(new THREE.BoxGeometry(15,2.7,.2),glass,0,3,-6.12);
  for(let px=-10;px<=10;px+=5)part(new THREE.BoxGeometry(.22,4,.22),gold,px,3,-6.3);
  part(new THREE.BoxGeometry(7,1.3,.35),gold,0,7,-6.5);
  const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=180;
  const ctx=signCanvas.getContext('2d');ctx.fillStyle='#173b35';ctx.fillRect(0,0,1024,180);
  ctx.fillStyle='#f3d27c';ctx.font='bold 58px Arial';ctx.textAlign='center';ctx.fillText(title,512,112);
  const signTexture=new THREE.CanvasTexture(signCanvas);
  const signFace=new THREE.Mesh(new THREE.PlaneGeometry(17,3),new THREE.MeshBasicMaterial({map:signTexture}));
  signFace.position.set(0,7.1,-6.72);g.add(signFace);
  // Wider terminal apron, entrance canopy, glass doors and visible check-in hall.
  part(new THREE.BoxGeometry(31,.45,17),wall,0,.15,1.5);
  part(new THREE.BoxGeometry(29,.35,5),roof,0,6.45,-8.3);
  for(const px of [-13,-7,7,13])part(new THREE.CylinderGeometry(.18,.22,6.2,10),gold,px,3.25,-8.2);
  for(const px of [-5,-2.5,0,2.5,5]){
    part(new THREE.BoxGeometry(2.25,2.8,.14),glass,px,3,-6.25);
    part(new THREE.BoxGeometry(.08,3.1,.18),gold,px-1.12,3,-6.3);
  }
  // Check-in desks inside the concourse.
  for(const px of [-8,-3,3,8]){
    part(new THREE.BoxGeometry(3.6,1.1,1.35),new THREE.MeshStandardMaterial({color:0x76513a,roughness:.8}),px,1.05,2.1);
    part(new THREE.BoxGeometry(2.5,.12,.12),gold,px,1.72,1.4);
    part(new THREE.BoxGeometry(1.3,.9,.08),new THREE.MeshStandardMaterial({color:0x243e48,emissive:0x10252a}),px,2.55,1.8);
  }
  // Departure board above the hall.
  const boardMat=new THREE.MeshStandardMaterial({color:0x182d2a,emissive:0x0b1b17});
  part(new THREE.BoxGeometry(12,2.1,.35),boardMat,0,5.05,5.65);
  for(let row=0;row<3;row++)part(new THREE.BoxGeometry(8,.12,.05),new THREE.MeshBasicMaterial({color:row===0?0xf0cf78:0x9ec6ae}),0,5.75-row*.48,5.43);
  // Security arches beside the concourse entrance.
  for(const px of [-11,11]){
    part(new THREE.BoxGeometry(1.4,3.3,.18),gold,px,1.8,-2.4);
    part(new THREE.BoxGeometry(1.65,.22,.55),gold,px,3.48,-2.4);
  }
  // Arrival/departure forecourt.
  part(new THREE.BoxGeometry(35,.16,8),new THREE.MeshStandardMaterial({color:0x9b9a8d,roughness:1}),0,.02,-13);
  g.position.set(x,3,z);scene.add(g);
  return g;
}
function makeRunway(x,z){
  const asphalt=new THREE.MeshStandardMaterial({color:0x454b50,roughness:.95});
  const runway=new THREE.Mesh(new THREE.PlaneGeometry(100,13),asphalt);
  runway.rotation.x=-Math.PI/2;runway.position.set(x,3.08,z);scene.add(runway);
  const stripeMat=new THREE.MeshBasicMaterial({color:0xf5f0d9});
  for(let i=-45;i<=45;i+=8){
    const stripe=new THREE.Mesh(new THREE.PlaneGeometry(4,.18),stripeMat);
    stripe.rotation.x=-Math.PI/2;stripe.position.set(x+i,3.1,z);scene.add(stripe);
  }
}
function makeTicketDesk(x,z,label){
  const group=new THREE.Group();
  const counterMat=new THREE.MeshStandardMaterial({color:0x80573c,roughness:.9});
  const signMat=new THREE.MeshStandardMaterial({color:0x183b3d,roughness:.85});
  const counter=new THREE.Mesh(new THREE.BoxGeometry(5,1.2,1.4),counterMat);counter.position.y=.7;group.add(counter);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(5.2,1.15,.18),signMat);sign.position.set(0,2,-.55);group.add(sign);
  const glassMat=new THREE.MeshPhysicalMaterial({color:0xa9d6d7,transparent:true,opacity:.28,roughness:.12});
  const glassPanel=new THREE.Mesh(new THREE.BoxGeometry(4.7,1.05,.06),glassMat);glassPanel.position.set(0,1.55,-.22);group.add(glassPanel);
  const ticketMat=new THREE.MeshStandardMaterial({color:0xfff0ce,roughness:.92});
  const paper=new THREE.Mesh(new THREE.BoxGeometry(1.18,.045,.62),ticketMat);paper.position.set(.9,1.39,.12);paper.rotation.y=-.12;paper.castShadow=true;group.add(paper);
  const ticketInk=new THREE.MeshBasicMaterial({color:0x183b55});
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(.78,.014,.055),ticketInk);stripe.position.set(0,.028,-.12);paper.add(stripe);
  for(let k=0;k<4;k++){const line=new THREE.Mesh(new THREE.BoxGeometry(.48,.012,.025),ticketInk);line.position.set(-.1,.028,.02+k*.09);paper.add(line);}
  const ticketStack=new THREE.Mesh(new THREE.BoxGeometry(.9,.12,.58),new THREE.MeshStandardMaterial({color:0xe8d8b6,roughness:1}));ticketStack.position.set(-.85,1.36,.16);group.add(ticketStack);
  const ticketLabel=document.createElement('canvas');ticketLabel.width=512;ticketLabel.height=128;
  const tc=ticketLabel.getContext('2d');tc.fillStyle='#173b35';tc.fillRect(0,0,512,128);tc.fillStyle='#f4d27c';tc.font='bold 52px Arial';tc.textAlign='center';tc.fillText('TICKETS',256,82);
  const ticketSign=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.58),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(ticketLabel)}));ticketSign.position.set(0,2.02,-.66);group.add(ticketSign);
  const letters=document.createElement('div');letters.className='travel-sign';letters.textContent=label;group.userData.sign=letters;
  // Friendly ticket clerk behind the counter.
  const clerk=new THREE.Group();
  const skin=new THREE.MeshStandardMaterial({color:0xb77d55,roughness:.9});
  const uniform=new THREE.MeshStandardMaterial({color:0xd9e0d6,roughness:.9});
  const cap=new THREE.MeshStandardMaterial({color:0x294b45,roughness:.8});
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,.95,10),uniform);torso.position.y=1.05;clerk.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),skin);head.position.y=1.7;clerk.add(head);
  const hat=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.16,12),cap);hat.position.y=1.94;clerk.add(hat);
  for(const side of [-1,1]){
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.65,8),uniform);arm.position.set(side*.36,1.05,-.02);arm.rotation.z=side*-.25;clerk.add(arm);
    const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,.55,.18),new THREE.MeshStandardMaterial({color:0x35443f}));leg.position.set(side*.13,.25,0);clerk.add(leg);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.025,6,6),new THREE.MeshBasicMaterial({color:0x201b17}));eye.position.set(side*.085,1.73,-.22);clerk.add(eye);
  }
  clerk.position.set(0,0,-.95);group.add(clerk);
  group.position.set(x,3,z);scene.add(group);return group;
}
const jammuTerminal=makeTerminal(0,54,'JAMMU TRANSIT');
const punjabAirport=makeTerminal(punjabX+12,punjabZ-18,'SRI GURU RAM DASS JI INTERNATIONAL AIRPORT');
makeRunway(punjabX+12,punjabZ+12);
const jammuDesk=makeTicketDesk(15,54,'JAMMU TICKETS');
const punjabDesk=makeTicketDesk(punjabX-18,punjabZ+12,'PUNJAB TICKETS');
const regionalTicketDesks=[makeTicketDesk(405,-96,'DELHI TICKETS'),makeTicketDesk(585,-96,'JAIPUR TICKETS'),makeTicketDesk(365,120,'SHIMLA TICKETS'),makeTicketDesk(560,111,'SRINAGAR TICKETS')];

// Parked transport models at the Jammu departure concourse.
const busGroup=new THREE.Group();
const busBodyMat=new THREE.MeshStandardMaterial({color:0xc6a34e,roughness:.75});
const busWindowMat=new THREE.MeshStandardMaterial({color:0x5e9aa6,metalness:.1,roughness:.22});
// Open passenger cabin: floor, side walls, front windscreen and visible seat rows.
const busFloor=new THREE.Mesh(new THREE.BoxGeometry(9.7,.35,3.0),busBodyMat);busFloor.position.y=.45;busGroup.add(busFloor);
for(const side of [-1,1]){
  const wall=new THREE.Mesh(new THREE.BoxGeometry(.28,2.8,3.0),busBodyMat);wall.position.set(side*4.8,1.95,0);busGroup.add(wall);
  const pane=new THREE.Mesh(new THREE.BoxGeometry(.035,1.15,2.65),busWindowMat);pane.position.set(side*4.64,2.25,0);busGroup.add(pane);
}
const busFrontGlass=new THREE.Mesh(new THREE.BoxGeometry(8.9,1.65,.08),new THREE.MeshPhysicalMaterial({color:0x7eb6c3,transparent:true,opacity:.28,roughness:.12}));busFrontGlass.position.set(0,2.35,-1.48);busGroup.add(busFrontGlass);
const busFront=new THREE.Mesh(new THREE.BoxGeometry(9.7,.75,.28),busBodyMat);busFront.position.set(0,.9,-1.48);busGroup.add(busFront);
const busRear=new THREE.Mesh(new THREE.BoxGeometry(9.7,2.8,.28),busBodyMat);busRear.position.set(0,1.85,1.48);busGroup.add(busRear);
const busRoof=new THREE.Mesh(new THREE.BoxGeometry(9.8,.22,3.1),busBodyMat);busRoof.position.y=3.45;busGroup.add(busRoof);
for(const z of [-.85,-.05,.75]){
  for(const x of [-2.9,0,2.9]){
    const seat=new THREE.Mesh(new THREE.BoxGeometry(1.45,.32,.72),new THREE.MeshStandardMaterial({color:0x8b4f39,roughness:.85}));seat.position.set(x,1.05,z);busGroup.add(seat);
    const back=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.05,.22),new THREE.MeshStandardMaterial({color:0x8b4f39,roughness:.85}));back.position.set(x,1.65,z+.28);busGroup.add(back);
  }
}
for(const x of [-3.4,3.4])for(const z of [-1.25,1.25]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.32,12),new THREE.MeshStandardMaterial({color:0x202528}));wheel.rotation.x=Math.PI/2;wheel.position.set(x,.72,z);busGroup.add(wheel);
}
busGroup.position.set(-15,3,65);scene.add(busGroup);
const trainGroup=new THREE.Group();
const trainPaint=new THREE.MeshStandardMaterial({color:0x477d76,roughness:.7});
const trainFloor=new THREE.Mesh(new THREE.BoxGeometry(11.8,.35,3.1),trainPaint);trainFloor.position.y=.45;trainGroup.add(trainFloor);
for(const side of [-1,1]){
  const wall=new THREE.Mesh(new THREE.BoxGeometry(.25,3.1,3.1),trainPaint);wall.position.set(side*5.75,1.95,0);trainGroup.add(wall);
  const pane=new THREE.Mesh(new THREE.BoxGeometry(.04,1.3,2.6),busWindowMat);pane.position.set(side*5.58,2.45,0);trainGroup.add(pane);
}
const trainRoof=new THREE.Mesh(new THREE.BoxGeometry(11.8,.25,3.2),trainPaint);trainRoof.position.y=3.55;trainGroup.add(trainRoof);
const trainFrontGlass=new THREE.Mesh(new THREE.BoxGeometry(11.5,1.8,.06),busWindowMat);trainFrontGlass.position.set(0,2.3,-1.55);trainGroup.add(trainFrontGlass);
for(const z of [-.8,.25]){
  for(const x of [-3.6,-1.2,1.2,3.6]){
    const seat=new THREE.Mesh(new THREE.BoxGeometry(1.15,.3,.75),new THREE.MeshStandardMaterial({color:0x315b55}));seat.position.set(x,1.05,z);trainGroup.add(seat);
    const back=new THREE.Mesh(new THREE.BoxGeometry(1.15,.95,.2),new THREE.MeshStandardMaterial({color:0x315b55}));back.position.set(x,1.55,z+.32);trainGroup.add(back);
  }
}
trainGroup.position.set(15,3,65);scene.add(trainGroup);
const planeGroup=new THREE.Group();
const fuselage=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,11,12),new THREE.MeshStandardMaterial({color:0xe8e7df,roughness:.55}));fuselage.rotation.z=Math.PI/2;fuselage.position.y=3;planeGroup.add(fuselage);
const wings=new THREE.Mesh(new THREE.BoxGeometry(2, .18,12),new THREE.MeshStandardMaterial({color:0xd7d8d5,roughness:.6}));wings.position.set(0,3,0);planeGroup.add(wings);
const tail=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,3),busBodyMat);tail.position.set(-4.8,3,0);planeGroup.add(tail);
planeGroup.position.set(0,3,78);scene.add(planeGroup);

// Flight cabin interior: window-side seats, broad viewing windows and seated passengers.
const cabinFloor=new THREE.Mesh(new THREE.BoxGeometry(10.4,.22,2.55),new THREE.MeshStandardMaterial({color:0x34384a,roughness:.95}));cabinFloor.position.set(0,.55,0);planeGroup.add(cabinFloor);
const cabinCeiling=new THREE.Mesh(new THREE.BoxGeometry(10.4,.18,2.55),new THREE.MeshStandardMaterial({color:0xe7e1d4,roughness:.8}));cabinCeiling.position.set(0,4.35,0);planeGroup.add(cabinCeiling);
const cabinWallMat=new THREE.MeshStandardMaterial({color:0xe8e4dc,roughness:.8});
for(const side of [-1,1]){
  const lowerWall=new THREE.Mesh(new THREE.BoxGeometry(10.4,1.15,.18),cabinWallMat);lowerWall.position.set(0,1.15,side*1.35);planeGroup.add(lowerWall);
  const upperWall=new THREE.Mesh(new THREE.BoxGeometry(10.4,.58,.18),cabinWallMat);upperWall.position.set(0,4.05,side*1.35);planeGroup.add(upperWall);
  for(let x=-4.1;x<=4.1;x+=2.05){
    const win=new THREE.Mesh(new THREE.PlaneGeometry(1.55,1.05),new THREE.MeshPhysicalMaterial({color:0x9ed4f2,transparent:true,opacity:.22,roughness:.08,metalness:.08,side:THREE.DoubleSide}));
    win.position.set(x,3.05,side*1.255);planeGroup.add(win);
    const frameMat=new THREE.MeshStandardMaterial({color:0xb6b4ad,roughness:.55});
    for(const dx of [-.82,.82]){const frame=new THREE.Mesh(new THREE.BoxGeometry(.12,1.25,.12),frameMat);frame.position.set(x+dx,3.05,side*1.28);planeGroup.add(frame);}
    for(const dy of [-.62,.62]){const frame=new THREE.Mesh(new THREE.BoxGeometry(1.75,.12,.12),frameMat);frame.position.set(x,3.05+dy,side*1.28);planeGroup.add(frame);}
  }
}
const passengerSkin=[0xb77c57,0x986747,0xd09a70,0x754d3a].map(c=>new THREE.MeshStandardMaterial({color:c}));
const passengerShirts=[0x375d82,0xb65e42,0x678b64,0x9b7191,0xc4a35c,0xe2ded4].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9}));
const passengerGroups=[];
function addPlanePassenger(x,z,i){
  const g=new THREE.Group();
  const seatMat=new THREE.MeshStandardMaterial({color:i%2?0x263c69:0x344f7c,roughness:.9});
  const seat=new THREE.Mesh(new THREE.BoxGeometry(.95,1.25,.82),seatMat);seat.position.set(0,1.25,0);g.add(seat);
  const cushion=new THREE.Mesh(new THREE.BoxGeometry(.95,.18,.85),seatMat);cushion.position.set(0,.68,.08);g.add(cushion);
  const body=new THREE.Mesh(new THREE.BoxGeometry(.55,.72,.38),passengerShirts[i%passengerShirts.length]);body.position.set(0,1.85,.18);g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),passengerSkin[i%passengerSkin.length]);head.position.set(0,2.38,.18);g.add(head);
  const hair=new THREE.Mesh(new THREE.BoxGeometry(.4,.13,.38),new THREE.MeshStandardMaterial({color:i%2?0x28211d:0x47362b}));hair.position.set(0,2.55,.18);g.add(hair);
  const armMat=passengerShirts[i%passengerShirts.length];
  for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.38,3,6),armMat);arm.position.set(side*.35,1.8,.22);arm.rotation.z=side*.2;g.add(arm);}
  g.position.set(x,0,z);planeGroup.add(g);passengerGroups.push(g);
}
let passengerIndex=0;
for(const x of [-3.9,-1.3,1.3,3.9]){
  addPlanePassenger(x,-.72,passengerIndex++);
  addPlanePassenger(x,.72,passengerIndex++);
}

for(const x of [-4.55,4.55]){
 const crew=new THREE.Group();
 const uniform=new THREE.MeshStandardMaterial({color:0x243f65,roughness:.85});
 const scarf=new THREE.MeshStandardMaterial({color:0xb84b3f,roughness:.8});
 const skin=new THREE.MeshStandardMaterial({color:0xb77c57});
 const torso=new THREE.Mesh(new THREE.BoxGeometry(.58,.82,.34),uniform);torso.position.y=1.25;crew.add(torso);
 const neckScarf=new THREE.Mesh(new THREE.BoxGeometry(.2,.42,.08),scarf);neckScarf.position.set(0,1.35,-.2);crew.add(neckScarf);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),skin);head.position.y=1.88;crew.add(head);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.12,10),uniform);cap.position.y=2.1;crew.add(cap);
 crew.position.set(x,0,0);planeGroup.add(crew);
}

// A few extra cabin details and overhead luggage bins.
const binMat=new THREE.MeshStandardMaterial({color:0xd2cec4,roughness:.8});
for(const side of [-1,1]){const bin=new THREE.Mesh(new THREE.BoxGeometry(10,.38,.38),binMat);bin.position.set(0,4.0,side*.92);planeGroup.add(bin);}




// Living terminal crowds: small traveller groups wander around the concourses.
const terminalPeople=[];
const peopleSkin=[0xb77c57,0x986747,0xd09a70,0x754d3a].map(c=>new THREE.MeshStandardMaterial({color:c}));
const peopleClothes=[0x456e7a,0xc58a45,0x9b6a82,0x5c805b,0xe0d2b4].map(c=>new THREE.MeshStandardMaterial({color:c}));
function makeTraveller(x,z,i){
  const g=new THREE.Group(),shirt=peopleClothes[i%peopleClothes.length],skin=peopleSkin[i%peopleSkin.length];
  const torso=new THREE.Mesh(new THREE.BoxGeometry(.58,.82,.34),shirt);torso.position.y=1.25;g.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),skin);head.position.y=1.85;g.add(head);
  const hair=new THREE.Mesh(new THREE.BoxGeometry(.45,.16,.42),new THREE.MeshStandardMaterial({color:0x29231f}));hair.position.y=2.04;g.add(hair);
  for(const side of [-1,1]){
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.43,3,6),skin);arm.position.set(side*.38,1.28,0);g.add(arm);
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,3,6),new THREE.MeshStandardMaterial({color:0x333c3b}));leg.position.set(side*.15,.55,0);g.add(leg);
  }
  const bag=new THREE.Mesh(new THREE.BoxGeometry(.42,.55,.2),new THREE.MeshStandardMaterial({color:0x76533b}));bag.position.set(0,1.3,.27);g.add(bag);
  g.position.set(x,3,z);scene.add(g);terminalPeople.push({g,x,z,phase:i*1.8,r:2.4+i%3});
}
[[-6,48],[7,45],[22,49],[-22,60],[-10,70],[22,68],[4,82],[27,61],
 [punjabX-3,punjabZ-10],[punjabX+15,punjabZ-8],[punjabX+28,punjabZ-10],
 [punjabX+4,punjabZ+18],[punjabX+24,punjabZ+22],[punjabX+55,punjabZ+12]
].forEach((v,i)=>makeTraveller(v[0],v[1],i));


// ===================== SRI HARMANDIR SAHIB • AMRITSAR =====================
// A spacious voxel interpretation: marble parikrama, broad sarovar, causeway,
// gilded sanctum, chhatris, corner towers, Nishan Sahib flags and langar hall.
const punjabTemple=new THREE.Group();
const marble=new THREE.MeshStandardMaterial({color:0xe8dfc9,roughness:.82});
const marbleLight=new THREE.MeshStandardMaterial({color:0xf5eddb,roughness:.78});
const marbleShadow=new THREE.MeshStandardMaterial({color:0xb8b09e,roughness:.88});
const templeGold=new THREE.MeshStandardMaterial({color:0xd7ad45,metalness:.42,roughness:.32});
const goldDark=new THREE.MeshStandardMaterial({color:0x9d7425,metalness:.35,roughness:.42});
const poolMat=new THREE.MeshPhysicalMaterial({color:0x3e9baa,roughness:.12,metalness:.12,transparent:true,opacity:.91,clearcoat:1,clearcoatRoughness:.08});
const redDetail=new THREE.MeshStandardMaterial({color:0x9c493b,roughness:.82});
function templePart(geo,mat,x,y,z,parent=punjabTemple){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const templeX=punjabX+40,templeZ=punjabZ+28;
// Broad white marble parikrama platform and reflecting sarovar.
templePart(new THREE.BoxGeometry(112,.8,78),marble,-0.0,.0,0);
const water=new THREE.Mesh(new THREE.BoxGeometry(62,.16,46),poolMat);water.position.set(0,.52,0);water.receiveShadow=true;punjabTemple.add(water);
// Marble perimeter walkways and low balustrades.
for(const z of [-25,25])templePart(new THREE.BoxGeometry(72,.85,1.15),marbleLight,0,.58,z);
for(const x of [-35,35])templePart(new THREE.BoxGeometry(1.15,.85,50),marbleLight,x,.58,0);
for(let x=-32;x<=32;x+=4){
  for(const z of [-25,25]){
    templePart(new THREE.BoxGeometry(.32,1.15,.32),marbleLight,x,.9,z);
    templePart(new THREE.BoxGeometry(.8,.16,.8),marble,x,1.48,z);
  }
}
for(let z=-22;z<=22;z+=4){
  for(const x of [-35,35]){
    templePart(new THREE.BoxGeometry(.32,1.15,.32),marbleLight,x,.9,z);
    templePart(new THREE.BoxGeometry(.8,.16,.8),marble,x,1.48,z);
  }
}
// Causeway across the sarovar to the sanctum.
templePart(new THREE.BoxGeometry(8,.6,27),marbleLight,0,.72,34);
for(const side of [-1,1]){
  templePart(new THREE.BoxGeometry(.35,.9,27),goldDark,side*3.85,1.05,34);
  for(let z=23;z<=45;z+=4)templePart(new THREE.BoxGeometry(.5,1.2,.5),templeGold,side*3.85,1.45,z);
}
// Raised central sanctum and ornate lower storey.
const sanctum=new THREE.Group();punjabTemple.add(sanctum);
templePart(new THREE.BoxGeometry(15,1.1,13),marbleLight,0,1.2,0,sanctum);
templePart(new THREE.BoxGeometry(12.5,5.4,10.5),templeGold,0,4.35,0,sanctum);
templePart(new THREE.BoxGeometry(13.2,.5,11.2),goldDark,0,7.25,0,sanctum);
templePart(new THREE.BoxGeometry(13.6,.32,11.6),templeGold,0,7.65,0,sanctum);
// Arched entrances and window panels on all four faces.
const archDark=new THREE.MeshStandardMaterial({color:0x76542c,roughness:.7});
for(const side of [-1,1]){
  for(const x of [-3.8,3.8]){
    templePart(new THREE.BoxGeometry(1.7,2.5,.16),archDark,x,3.75,side*5.34,sanctum);
    templePart(new THREE.BoxGeometry(1.95,.22,.22),templeGold,x,5.12,side*5.34,sanctum);
  }
  for(const z of [-3.2,3.2]){
    templePart(new THREE.BoxGeometry(.16,2.5,1.7),archDark,side*6.34,3.75,z,sanctum);
    templePart(new THREE.BoxGeometry(.22,.22,1.95),templeGold,side*6.34,5.12,z,sanctum);
  }
}
// Tiered gilded dome with lotus-like rings and a tall finial.
templePart(new THREE.CylinderGeometry(4.9,5.7,1.0,12),goldDark,0,8.35,0,sanctum);
templePart(new THREE.SphereGeometry(4.6,16,12,0,Math.PI*2,0,Math.PI/2),templeGold,0,8.75,0,sanctum);
templePart(new THREE.CylinderGeometry(2.5,3.6,1.0,12),templeGold,0,11.8,0,sanctum);
templePart(new THREE.ConeGeometry(1.5,3.0,12),templeGold,0,13.7,0,sanctum);
templePart(new THREE.CylinderGeometry(.13,.2,2.2,8),goldDark,0,16.2,0,sanctum);
templePart(new THREE.SphereGeometry(.28,10,8),templeGold,0,17.35,0,sanctum);
// Small corner chhatris around the sanctum.
for(const [x,z] of [[-7,-6],[7,-6],[-7,6],[7,6]]){
  templePart(new THREE.CylinderGeometry(.8,1.05,2.4,10),marbleLight,x,8.6,z);
  templePart(new THREE.CylinderGeometry(1.15,1.15,.28,10),templeGold,x,9.95,z);
  templePart(new THREE.SphereGeometry(.95,12,8,0,Math.PI*2,0,Math.PI/2),templeGold,x,10.05,z);
  templePart(new THREE.ConeGeometry(.28,.9,8),goldDark,x,11.0,z);
}
// Nishan Sahib flag poles and saffron triangular flags.
for(const [x,z] of [[-29,-22],[29,-22],[-29,22],[29,22]]){
  templePart(new THREE.CylinderGeometry(.12,.18,12,8),goldDark,x,6.3,z);
  const flag=templePart(new THREE.ConeGeometry(1.15,2.2,3),new THREE.MeshStandardMaterial({color:0xe49b35,side:THREE.DoubleSide}),x+1.0,10.3,z);
  flag.rotation.z=-Math.PI/2;flag.rotation.y=Math.PI/2;
}
// Langar/community hall in a separate courtyard district beside the sarovar.
const langar=new THREE.Group();punjabTemple.add(langar);
templePart(new THREE.BoxGeometry(23,.8,14),marble,-49,.4,-8,langar);
templePart(new THREE.BoxGeometry(19,6,11),marbleLight,-49,3.7,-8,langar);
templePart(new THREE.BoxGeometry(20,.5,12),redDetail,-49,6.9,-8,langar);
for(const x of [-56,-49,-42]){
  templePart(new THREE.BoxGeometry(1.2,2.2,.18),archDark,x,3.1,-2.42,langar);
}
templePart(new THREE.BoxGeometry(8,.22,.3),templeGold,-49,7.45,-8,langar);
punjabTemple.position.set(templeX,3.2,templeZ);scene.add(punjabTemple);
landmark('Golden Temple • Punjab',templeX,templeZ,27);
landmark('Amritsar Langar Hall',templeX-49,templeZ-8,14);
// ===================== JAMMU EXPANSION II: DISTANT CITY DISTRICTS =====================
const jammuParkGrass=new THREE.MeshStandardMaterial({color:0x648b4e,roughness:1});
const parkPathMat=new THREE.MeshStandardMaterial({color:0xc7b99d,roughness:1});
function cityPark(cx,cz){
  const lawn=new THREE.Mesh(new THREE.BoxGeometry(34,.22,26),jammuParkGrass);lawn.position.set(cx,3.3,cz);scene.add(lawn);
  for(let i=0;i<6;i++){
    const x=cx-12+(i%3)*12,z=cz-7+Math.floor(i/3)*14;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.3,.42,3.5,8),new THREE.MeshStandardMaterial({color:0x68452f}));trunk.position.set(x,5,z);scene.add(trunk);
    const crown=new THREE.Mesh(new THREE.DodecahedronGeometry(2.6,1),new THREE.MeshStandardMaterial({color:0x376c43,roughness:1}));crown.position.set(x,7.5,z);scene.add(crown);
  }
  for(const z of [-4,4]){const path=new THREE.Mesh(new THREE.BoxGeometry(30,.12,1.3),parkPathMat);path.position.set(cx,3.48,cz+z);scene.add(path);}
}
function addStreetShop(x,z,name,color=0xd2b28b){
  makeCityBuilding(x,z,13,10,9,color,name,{roof:0x765947});
  const awning=new THREE.Mesh(new THREE.BoxGeometry(13,.28,1.2),new THREE.MeshStandardMaterial({color:0xb34f3f}));awning.position.set(x,7.2,z+5.6);scene.add(awning);
}
cityPark(105,-83);
addStreetShop(92,-112,'JAMMU BOOK HOUSE',0xd9c9a9);
addStreetShop(112,-112,'LOCAL CLOTH MARKET',0xcda77f);
addStreetShop(132,-112,'HARDWARE & TOOLS',0xd7c5a7);
addStreetShop(-8,-100,'NEIGHBOURHOOD GROCERY',0xd8c39c);
addStreetShop(12,-100,'TEA & BREAKFAST',0xc9a27e);
roadRoute([[34,-84],[62,-84],[92,-84],[122,-84],[145,-84]],9,true);
roadRoute([[-30,-96],[0,-96],[30,-96],[60,-96],[90,-96]],8,true);
for(let i=0;i<8;i++)addRoadLamp(40+i*13,-91,3.5);
landmark('Jammu City Park',105,-83,17);
landmark('Canal Road Book & Cloth Market',112,-112,15);
landmark('Jammu Neighbourhood Bazaar',2,-100,14);

// Punjab / Amritsar urban district: streets, homes, shops, fields and active construction.
const punjabStreetMat=new THREE.MeshStandardMaterial({color:0x3c4140,roughness:.96});
function punjabRoad(a,b,width=8){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
  const road=new THREE.Mesh(new THREE.BoxGeometry(width,.2,len+1),punjabStreetMat);road.position.set((a[0]+b[0])/2,3.38,(a[1]+b[1])/2);road.rotation.y=angle;scene.add(road);
  for(let t=.15;t<.95;t+=.18){const dash=new THREE.Mesh(new THREE.BoxGeometry(.15,.025,2),roadLineMat);dash.position.set(a[0]+dx*t,3.51,a[1]+dz*t);dash.rotation.y=angle;scene.add(dash);}
}
punjabRoad([205,-35],[250,-35],8);punjabRoad([205,-10],[250,-10],8);punjabRoad([205,15],[250,15],8);
punjabRoad([215,-48],[215,55],8);punjabRoad([240,-48],[240,55],8);
makeCityBuilding(222,-24,12,9,8,0xd5b58b,'DHABA');
makeCityBuilding(239,-24,12,9,9,0xd7c5a7,'SWEETS');
makeCityBuilding(222,2,12,9,8,0xc99b79,'GENERAL STORE');
makeCityBuilding(239,2,12,9,9,0xe0d1b7,'PHARMACY');
makeCityBuilding(222,29,12,9,8,0xd5c39c,'PUNJABI CAFE');
makeCityBuilding(239,29,12,9,10,0xbca184,'HANDICRAFTS');
makeCityBuilding(205,48,12,10,8,0xd8c9ac,'FAMILY HOME');
makeCityBuilding(222,48,12,10,8,0xd5b58b,'FAMILY HOME');
makeConstructionSite(253,46,'AMRITSAR • NEW MARKET');
makeConstructionSite(255,-17,'PUNJAB • HOUSING PROJECT');
landmark('Amritsar Market Streets • Punjab',230,2,18);
landmark('Punjab neighbourhood homes',222,48,14);

// ===================== INDIA GRAND TOUR • NEW CONNECTED REGIONS =====================
// A scenic road-trip corridor beyond Amritsar. Every district has a distinct palette,
// skyline and landmark silhouette; broad roads and planted edges keep the world legible.
const indiaGrass=new THREE.MeshStandardMaterial({color:0x78965b,roughness:1});
const indiaSand=new THREE.MeshStandardMaterial({color:0xc9a56d,roughness:1});
const indiaPine=new THREE.MeshStandardMaterial({color:0x28553d,roughness:1});
const indiaStone=new THREE.MeshStandardMaterial({color:0xd9c8a7,roughness:.9});
const indiaRed=new THREE.MeshStandardMaterial({color:0x9f4636,roughness:.88});
const indiaGold=new THREE.MeshStandardMaterial({color:0xd6ae5b,metalness:.25,roughness:.45});
const indiaWater=new THREE.MeshPhysicalMaterial({color:0x4c9eae,roughness:.15,transparent:true,opacity:.88,clearcoat:1});
function districtGround(x,z,w,d,mat){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,3.08,z);m.receiveShadow=true;scene.add(m);return m;
}
function districtRoad(points,width=10){
 for(let i=0;i<points.length-1;i++){
  const [ax,az]=points[i],[bx,bz]=points[i+1],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);
  const road=new THREE.Mesh(new THREE.BoxGeometry(width,.22,len+2),asphaltMat);road.position.set((ax+bx)/2,3.4,(az+bz)/2);road.rotation.y=ang;road.receiveShadow=true;scene.add(road);
  const edgeMat=new THREE.MeshBasicMaterial({color:0xe8d7a8});
  for(const side of [-1,1]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.18,.04,len),edgeMat);edge.position.set((ax+bx)/2+Math.cos(ang)*(width/2-.4)*side,3.54,(az+bz)/2-Math.sin(ang)*(width/2-.4)*side);edge.rotation.y=ang;scene.add(edge);}
 }
}
function avenueTrees(x1,z1,x2,z2,count=12){
 for(let i=0;i<count;i++){const t=i/(count-1),x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,3.2,7),new THREE.MeshStandardMaterial({color:0x765039}));trunk.position.set(x,4.7,z);scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.8,9,7),indiaPine);crown.position.set(x,6.8,z);scene.add(crown);
 }
}
function districtSign(x,z,title,sub){
 const c=document.createElement('canvas');c.width=1024;c.height=220;const ctx=c.getContext('2d');
 ctx.fillStyle='#183d32';ctx.fillRect(0,0,1024,220);ctx.strokeStyle='#d7b96d';ctx.lineWidth=8;ctx.strokeRect(12,12,1000,196);
 ctx.fillStyle='#f4d991';ctx.font='bold 72px Georgia';ctx.textAlign='center';ctx.fillText(title,512,100);
 ctx.fillStyle='#e3e8dc';ctx.font='34px Arial';ctx.fillText(sub,512,160);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(22,5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,12,z);scene.add(m);
}
// Main highway spurs from the Punjab corridor to the northern and southern circuits.
districtRoad([[250,15],[270,15],[300,8]],10);
districtRoad([[250,15],[270,45],[285,78],[300,110]],9);
districtRoad([[250,15],[275,65],[300,100],[330,132]],9);
districtRoad([[450,8],[475,8],[500,8]],10);
districtRoad([[650,8],[675,8],[690,25]],9);
// Delhi — broad ceremonial boulevard, India Gate and Red Fort district.
districtGround(365,-4,150,150,indiaGrass);
districtRoad([[270,8],[330,8],[390,8],[450,8],[500,8]],12);
districtRoad([[405,-68],[405,8],[405,72]],9);
districtSign(405,-82,'NEW DELHI','CAPITAL DISTRICT • INDIA');
const gate=new THREE.Group();
function gatePart(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;gate.add(m);}
gatePart(new THREE.BoxGeometry(19,15,4),indiaStone,0,8,0);
gatePart(new THREE.BoxGeometry(7,10,4.5),new THREE.MeshStandardMaterial({color:0x263a36}),0,5,0);
gatePart(new THREE.BoxGeometry(23,1.2,5),indiaGold,0,15.5,0);
gatePart(new THREE.BoxGeometry(1,2,4.5),indiaStone,-8,17,0);gatePart(new THREE.BoxGeometry(1,2,4.5),indiaStone,8,17,0);
gate.position.set(350,3.2,-8);scene.add(gate);
for(let i=0;i<6;i++){const pillar=new THREE.Mesh(new THREE.BoxGeometry(1.1,2.6,1.1),indiaStone);pillar.position.set(350-2.5+i*1,4.6,-11);scene.add(pillar);}
landmark('India Gate • Delhi',350,-8,19);
// Red Fort: long red sandstone curtain wall, bastions, gate and palace pavilions.
const fort=new THREE.Group();
function fortBox(w,h,d,x,y,z,mat=indiaRed){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;fort.add(m);}
fortBox(54,7,2,0,3.5,-18);fortBox(54,7,2,0,3.5,18);
fortBox(2,7,36,-26,3.5,0);fortBox(2,7,36,26,3.5,0);
for(const x of [-26,26])for(const z of [-18,18]){
 const tower=new THREE.Mesh(new THREE.CylinderGeometry(4,4.5,13,8),indiaRed);tower.position.set(x,6.5,z);fort.add(tower);
 const cap=new THREE.Mesh(new THREE.ConeGeometry(4.3,3,8),indiaGold);cap.position.set(x,14.5,z);fort.add(cap);
}
fortBox(10,5,2,0,2.5,-18,new THREE.MeshStandardMaterial({color:0x53352e}));
fortBox(18,1,3,0,7,0,indiaStone);
for(let i=0;i<3;i++)fortBox(8,5,8,-12+i*12,3,3,indiaStone);
fort.position.set(430,3.2,28);scene.add(fort);
landmark('Red Fort • Delhi',430,28,31);
for(let i=0;i<5;i++)makeCityBuilding(300+i*12,47,9,8,7+i%2,0xd2b58e,['DELHI CHAAT','CHANDNI CHOWK','SPICE MARKET','SAREE HOUSE','PARANTHA CAFE'][i]);
landmark('Chandni Chowk • Delhi',324,47,22);
avenueTrees(300,22,340,22,8);

// Rajasthan — Jaipur's pink city and Hawa Mahal, with desert safari outskirts.
districtGround(535,-5,145,150,indiaSand);
districtRoad([[475,8],[530,8],[590,8],[650,8]],11);
districtRoad([[585,-68],[585,8],[585,68]],9);
districtSign(585,-82,'JAIPUR','RAJASTHAN • THE PINK CITY');
const pink=new THREE.MeshStandardMaterial({color:0xc77f68,roughness:.9});
const hawa=new THREE.Group();
const base=new THREE.Mesh(new THREE.BoxGeometry(30,13,5),pink);base.position.y=7;hawa.add(base);
for(let floor=0;floor<4;floor++){
 for(let col=0;col<7;col++){
  const x=-12+col*4,z=-2.65,y=3+floor*3;
  const win=new THREE.Mesh(new THREE.BoxGeometry(1.65,1.65,.16),new THREE.MeshStandardMaterial({color:0x604b43}));win.position.set(x,y,z);hawa.add(win);
  const arch=new THREE.Mesh(new THREE.ConeGeometry(1.15,1.3,4),indiaGold);arch.position.set(x,y+1.1,z);arch.rotation.y=Math.PI/4;hawa.add(arch);
  const balcony=new THREE.Mesh(new THREE.BoxGeometry(2.5,.3,1),indiaStone);balcony.position.set(x,y-.95,z-.3);hawa.add(balcony);
 }
}
for(let col=0;col<7;col++){const dome=new THREE.Mesh(new THREE.SphereGeometry(1.25,10,7,0,Math.PI*2,0,Math.PI/2),indiaGold);dome.position.set(-12+col*4,14,0);hawa.add(dome);}
hawa.position.set(555,3.2,-5);scene.add(hawa);
landmark('Hawa Mahal • Jaipur',555,-5,25);
const amber=new THREE.Group();
const palace=new THREE.Mesh(new THREE.BoxGeometry(32,12,20),indiaStone);palace.position.y=6;amber.add(palace);
for(let i=0;i<4;i++){const tower=new THREE.Mesh(new THREE.BoxGeometry(5,17,5),pink);tower.position.set(-12+i*8,8, -9);amber.add(tower);const dome=new THREE.Mesh(new THREE.SphereGeometry(3,12,8,0,Math.PI*2,0,Math.PI/2),indiaGold);dome.position.set(-12+i*8,16.5,-9);amber.add(dome);}
amber.position.set(625,3.2,32);scene.add(amber);
landmark('Amber Fort • Jaipur',625,32,28);
for(let i=0;i<5;i++)makeCityBuilding(510+i*12,48,9,8,7,0xc98770,['BLOCK PRINTS','BLUE POTTERY','LAC BANGLES','JAIPUR CAFE','HANDICRAFTS'][i]);
landmark('Jaipur Pink City Bazaar',534,48,21);
// Desert safari camp with dunes, tents and camels.
const duneMat=new THREE.MeshStandardMaterial({color:0xd7b16e,roughness:1});
for(let i=0;i<7;i++){const dune=new THREE.Mesh(new THREE.SphereGeometry(18,12,8),duneMat);dune.scale.set(1,.16,.55);dune.position.set(500+i*19,4,94+(i%2)*12);scene.add(dune);}
for(let i=0;i<3;i++){
 const tent=new THREE.Mesh(new THREE.ConeGeometry(5,7,4),new THREE.MeshStandardMaterial({color:i%2?0x9d493b:0xeee0c2}));tent.position.set(530+i*17,7,91);tent.rotation.y=Math.PI/4;scene.add(tent);
 const camel=new THREE.Group();const coat=new THREE.MeshStandardMaterial({color:0xb98550});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.8,1.5,1.2),coat);body.position.y=1.8;camel.add(body);
 const hump=new THREE.Mesh(new THREE.SphereGeometry(.65,9,7),coat);hump.position.set(-.2,2.7,0);camel.add(hump);
 const neck=new THREE.Mesh(new THREE.BoxGeometry(.55,1.8,.55),coat);neck.position.set(1.15,2.6,0);neck.rotation.z=-.25;camel.add(neck);
 for(const x of [-.8,.8])for(const z of [-.35,.35]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.22,1.2,.22),coat);leg.position.set(x,0.7,z);camel.add(leg);}
 camel.position.set(520+i*17,3.3,106);scene.add(camel);
}
landmark('Thar Desert Safari Camp • Rajasthan',550,102,28);

// Himachal — pine slopes, Shimla ridge, colourful hill houses and toy train.
districtGround(365,170,160,140,new THREE.MeshStandardMaterial({color:0x668b62,roughness:1}));
districtRoad([[285,100],[330,132],[365,170],[405,205],[445,230]],9);
districtSign(365,104,'HIMACHAL PRADESH','SHIMLA • MANALI • MOUNTAIN AIR');
for(let i=0;i<65;i++){
 const x=292+(i*37%145),z=112+(i*53%112),h=7+(i%4)*2;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.35,h*.35,7),new THREE.MeshStandardMaterial({color:0x705038}));trunk.position.set(x,3+h*.17,z);scene.add(trunk);
 const pine=new THREE.Mesh(new THREE.ConeGeometry(2.2+(i%3)*.5,h,7),indiaPine);pine.position.set(x,3+h*.7,z);scene.add(pine);
}
for(let i=0;i<8;i++)makeCityBuilding(320+(i%4)*17,142+Math.floor(i/4)*18,9,8,8+i%3,[0xe4c6a0,0xd7a17e,0xc8d3c4,0xb9c5d2][i%4],['HILL CAFE','APPLE HOUSE','WOOL SHOP','MOUNTAIN STAY'][i%4],{roof:0x694d42});
landmark('Shimla Ridge • Himachal',365,158,23);
const station=makeCityBuilding(410,188,24,10,7,0xd8c7a7,'SHIMLA TOY TRAIN STATION',{roof:0x6b5142});
districtRoad([[390,202],[410,188],[432,176],[450,162]],5);
const trainTrackMat=new THREE.MeshStandardMaterial({color:0x494847,roughness:.9});
for(let i=0;i<12;i++){const tie=new THREE.Mesh(new THREE.BoxGeometry(3,.15,.5),trainTrackMat);tie.position.set(389+i*4,3.5,203-i*3);tie.rotation.y=.65;scene.add(tie);}
const toy=new THREE.Group();const toyBody=new THREE.Mesh(new THREE.BoxGeometry(7,2.3,3),new THREE.MeshStandardMaterial({color:0x376b59}));toyBody.position.y=1.8;toy.add(toyBody);const toyRoof=new THREE.Mesh(new THREE.BoxGeometry(7,.4,3.2),indiaGold);toyRoof.position.y=3.15;toy.add(toyRoof);const chimney=new THREE.Mesh(new THREE.CylinderGeometry(.35,.45,1.3,8),indiaRed);chimney.position.set(-2,3.8,0);toy.add(chimney);toy.position.set(410,3.5,188);scene.add(toy);
landmark('Kalka–Shimla Toy Train • Himachal',410,188,18);
districtSign(410,174,'TOY TRAIN','KALKA ↔ SHIMLA • HILL RAILWAY');
districtGround(465,220,80,70,indiaGrass);
for(let i=0;i<5;i++)makeCityBuilding(450+i*10,230,8,8,7,0xd4b18d,['MANALI CAFE','ADVENTURE GEAR','APPLE ORCHARD','HOMESTAY','LOCAL MARKET'][i]);
landmark('Manali Mountain Market • Himachal',470,230,20);

// Kashmir — Dal Lake promenade, houseboats, shikara boats and mountain backdrop.
districtGround(560,170,155,145,new THREE.MeshStandardMaterial({color:0x6c966b,roughness:1}));
districtRoad([[475,230],[520,205],[560,170],[610,135],[665,115]],9);
districtSign(560,95,'KASHMIR VALLEY','DAL LAKE • HOUSEBOATS • SHIKARAS');
const dalLakeWater=new THREE.Mesh(new THREE.PlaneGeometry(92,62),indiaWater);dalLakeWater.rotation.x=-Math.PI/2;dalLakeWater.position.set(570,3.22,175);scene.add(dalLakeWater);
const dalLakeShore=new THREE.Mesh(new THREE.BoxGeometry(104,.35,72),indiaStone);dalLakeShore.position.set(570,3.02,175);scene.add(dalLakeShore);dalLakeWater.position.y=3.28;
function makeHouseboat(x,z,idx){
 const g=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x754a32,roughness:.8}),cream=new THREE.MeshStandardMaterial({color:0xe8d6b6});
 const hull=new THREE.Mesh(new THREE.BoxGeometry(12,1.5,4),wood);hull.position.y=.8;g.add(hull);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(8,3.3,3.6),cream);cabin.position.y=3;g.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(9,.5,4.2),new THREE.MeshStandardMaterial({color:idx%2?0x7d3d32:0x315c4d}));roof.position.y=4.9;g.add(roof);
 for(let x0=-2.5;x0<=2.5;x0+=2.5){const win=new THREE.Mesh(new THREE.BoxGeometry(1,.9,.12),indiaGold);win.position.set(x0,3.1,-1.86);g.add(win);}
 const deck=new THREE.Mesh(new THREE.BoxGeometry(13,.2,5),wood);deck.position.y=1.55;g.add(deck);
 g.position.set(x,3.25,z);scene.add(g);return g;
}
const houseboats=[makeHouseboat(540,158,0),makeHouseboat(575,190,1),makeHouseboat(605,158,2)];
function makeShikara(x,z){
 const g=new THREE.Group(),boatMat=new THREE.MeshStandardMaterial({color:0xb57b43});
 const hull=new THREE.Mesh(new THREE.BoxGeometry(8,.45,1.5),boatMat);hull.position.y=.45;g.add(hull);
 const tip=new THREE.Mesh(new THREE.ConeGeometry(.8,2,4),boatMat);tip.rotation.z=-Math.PI/2;tip.position.set(4,.45,0);g.add(tip);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(1.2,.45,1.3),indiaGold);seat.position.y=.9;g.add(seat);
 g.position.set(x,3.3,z);scene.add(g);return g;
}
const shikaras=[makeShikara(550,180),makeShikara(590,168),makeShikara(580,205)];
landmark('Dal Lake • Kashmir',570,175,35);
landmark('Dal Lake Houseboats • Kashmir',575,190,18);
landmark('Shikara Ghat • Kashmir',550,180,15);
for(let i=0;i<10;i++){const x=500+i*14,z=115+(i%3)*7;const peak=new THREE.Mesh(new THREE.ConeGeometry(15,34,5),new THREE.MeshStandardMaterial({color:0x647d78,roughness:1}));peak.position.set(x,19,z);scene.add(peak);const snow=new THREE.Mesh(new THREE.ConeGeometry(8,13,5),new THREE.MeshStandardMaterial({color:0xe7eee9}));snow.position.set(x,34,z);scene.add(snow);}


// Amritsar heritage quarter: Jallianwala Bagh memorial garden and Hall Bazaar.
const gardenX=285,gardenZ=43;
const gardenBase=new THREE.Mesh(new THREE.BoxGeometry(42,.25,34),new THREE.MeshStandardMaterial({color:0x6d9656,roughness:1}));
gardenBase.position.set(gardenX,3.25,gardenZ);scene.add(gardenBase);
const gardenPathMat=new THREE.MeshStandardMaterial({color:0xc9b995,roughness:1});
for(const [x,z,w,d] of [[gardenX,gardenZ-10,34,1.8],[gardenX,gardenZ+10,34,1.8],[gardenX-15,gardenZ,1.8,20],[gardenX+15,gardenZ,1.8,20]]){
 const path=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),gardenPathMat);path.position.set(x,3.43,z);scene.add(path);
}
const memorialMat=new THREE.MeshStandardMaterial({color:0xb56b4c,roughness:.85});
const memorial=new THREE.Mesh(new THREE.BoxGeometry(5,8,5),memorialMat);memorial.position.set(gardenX,7.3,gardenZ);scene.add(memorial);
const memorialTop=new THREE.Mesh(new THREE.ConeGeometry(3.8,3.4,4),new THREE.MeshStandardMaterial({color:0xe0c39b,roughness:.8}));memorialTop.position.set(gardenX,13,gardenZ);memorialTop.rotation.y=Math.PI/4;scene.add(memorialTop);
for(let i=0;i<10;i++){
 const x=gardenX-16+(i%5)*8,z=gardenZ-12+Math.floor(i/5)*24;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.7,7),new THREE.MeshStandardMaterial({color:0x704a30}));trunk.position.set(x,4.6,z);scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.8,9,7),new THREE.MeshStandardMaterial({color:0x397344,roughness:1}));crown.position.set(x,6.6,z);scene.add(crown);
}
const gardenSign=makeCityBuilding(gardenX+25,gardenZ,8,5,5,0xd6c7a9,'JALLIANWALA BAGH');
punjabRoad([255,15],[285,15],8);punjabRoad([285,15],[285,43],8);
landmark('Jallianwala Bagh Memorial Garden',gardenX,gardenZ,19);

// Hall Bazaar street: continuous shopfronts, colourful awnings and a pedestrian square.
const bazaarX=285,bazaarZ=-42;
punjabRoad([250,-42],[315,-42],9);
for(let i=0;i<6;i++){
 const x=260+i*10;
 makeCityBuilding(x,bazaarZ,8,8,8+i%2, [0xd6b88f,0xc9a17f,0xe0d1b7,0xb98c70][i%4],
   ['PHULKARI','JUTTI HOUSE','SPICE SHOP','SWEETS','TEXTILES','TEA HOUSE'][i%6]);
 const canopy=new THREE.Mesh(new THREE.BoxGeometry(8.4,.28,1.0),new THREE.MeshStandardMaterial({color:[0xb64f3f,0xd19a3f,0x4c8068][i%3]}));
 canopy.position.set(x,7.1,bazaarZ+4.6);scene.add(canopy);
}
const bazaarSquare=new THREE.Mesh(new THREE.BoxGeometry(28,.18,17),new THREE.MeshStandardMaterial({color:0xbda982,roughness:1}));
bazaarSquare.position.set(285,3.35,-62);scene.add(bazaarSquare);
for(let i=0;i<5;i++)makeTraveller(274+i*5,-60,i+30);
landmark('Amritsar Hall Bazaar',bazaarX,bazaarZ,20);


// v1.25 — Mumbai playable coastal district: skyline, Marine Drive, Gateway-inspired landmark and local missions.
districtGround(760,-82,190,165,new THREE.MeshStandardMaterial({color:0x8a9b87,roughness:1}));
const mumbaiRoadMat=new THREE.MeshStandardMaterial({color:0x343b43,roughness:.96});
districtRoad([[680,-82],[760,-82],[840,-82],[900,-82]],13);
districtRoad([[760,-145],[760,-82],[760,-20]],10);
districtSign(760,-153,'MUMBAI','MAHARASHTRA • CITY OF DREAMS');
// Sea edge and Marine Drive promenade
const seaMat=new THREE.MeshStandardMaterial({color:0x267e9c,roughness:.35,metalness:.12});
const sea=new THREE.Mesh(new THREE.BoxGeometry(78,.35,150),seaMat);sea.position.set(850,3.1,-82);scene.add(sea);
const promenade=new THREE.Mesh(new THREE.BoxGeometry(9,.35,145),new THREE.MeshStandardMaterial({color:0xd4c5a4,roughness:.9}));promenade.position.set(805,3.35,-82);scene.add(promenade);
for(let i=0;i<22;i++){const lamp=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,4.2,7),indiaStone);pole.position.y=2.1;lamp.add(pole);const glow=new THREE.Mesh(new THREE.SphereGeometry(.32,8,7),new THREE.MeshStandardMaterial({color:0xffdf9a,emissive:0xffb54d,emissiveIntensity:.75}));glow.position.y=4.25;lamp.add(glow);lamp.position.set(800,3.5,-150+i*6.4);scene.add(lamp);}
// Distinctive Mumbai skyline towers and mixed street-front shops
const skylinePalette=[0x9fb7c4,0xd5b99b,0x8ca6a2,0xe1c5a3,0x8398ad];
for(let i=0;i<18;i++){const x=690+(i%6)*22,z=-132+Math.floor(i/6)*20,h=18+(i*13%38),w=10+(i%3)*2;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,11),new THREE.MeshStandardMaterial({color:skylinePalette[i%skylinePalette.length],roughness:.78}));b.position.set(x,3+h/2,z);b.castShadow=true;b.receiveShadow=true;scene.add(b);for(let floor=0;floor<Math.floor(h/4);floor++){const win=new THREE.Mesh(new THREE.BoxGeometry(w*.68,.65,.12),new THREE.MeshStandardMaterial({color:0x263b4b,metalness:.15,roughness:.4}));win.position.set(x,4+floor*3.6,z-5.56);scene.add(win);}}
for(let i=0;i<7;i++)makeCityBuilding(700+i*15,-48,11,9,8+i%3, [0xd4b39a,0xe1c9a9,0xadc2b1,0xc7a6a0][i%4],['VADA PAV','CUTTING CHAI','BOMBAY BAZAAR','KOLI CRAFTS','STREET CAFE','CLOTH HOUSE','SOUVENIR SHOP'][i]);
// Gateway-inspired waterfront arch monument
const gateway=new THREE.Group();const archMat=new THREE.MeshStandardMaterial({color:0xd4bc91,roughness:.9});
const archL=new THREE.Mesh(new THREE.BoxGeometry(5,15,4),archMat);archL.position.set(-8,7.5,0);gateway.add(archL);const archR=archL.clone();archR.position.x=8;gateway.add(archR);const archTop=new THREE.Mesh(new THREE.BoxGeometry(21,4,4),archMat);archTop.position.y=15;gateway.add(archTop);const archInner=new THREE.Mesh(new THREE.BoxGeometry(9,9,.6),new THREE.MeshStandardMaterial({color:0x344a4c}));archInner.position.set(0,7,2.05);gateway.add(archInner);for(let i=0;i<4;i++){const turret=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.5,2.2,8),indiaGold);turret.position.set(-8+i*5.3,17,0);gateway.add(turret);}gateway.position.set(820,3.2,-30);scene.add(gateway);landmark('Gateway of India • Mumbai',820,-30,24);
landmark('Marine Drive • Mumbai',805,-82,22);landmark('Mumbai Street Food Lane',742,-48,20);landmark('Mumbai Skyline Viewpoint',735,-120,24);

// National travel network: Jammu, Punjab, Delhi, Rajasthan, Himachal and Kashmir.
let currentRegion='Jammu',travelTicket=null,travelPanel=null,travelBusy=false;
let ticketPurchased=false,issuedTicket=null;
const travelRegions={
 Jammu:{station:'Jammu Tawi',x:0,z:65,heading:'CANAL ROAD & TRIKUTA'},
 Punjab:{station:'Amritsar Junction',x:punjabX,z:punjabZ+35,heading:'AMRITSAR • PUNJAB'},
 Delhi:{station:'New Delhi Railway Station',x:405,z:-82,heading:'NEW DELHI • CAPITAL DISTRICT'},
 Rajasthan:{station:'Jaipur Junction',x:585,z:-82,heading:'JAIPUR • RAJASTHAN'},
 Himachal:{station:'Shimla Railway Station',x:365,z:104,heading:'SHIMLA • HIMACHAL PRADESH'},
 Kashmir:{station:'Srinagar Railway Station',x:560,z:95,heading:'KASHMIR VALLEY • DAL LAKE'}
};
const indiaDestinationCatalog = [{"name": "Andhra Pradesh", "capital": "Amaravati", "city": "Visakhapatnam", "vibe": "Andhra coast • temples and beaches", "food": "Pulihora", "festival": "Ugadi", "key": "Andhra Pradesh"}, {"name": "Arunachal Pradesh", "capital": "Itanagar", "city": "Tawang", "vibe": "Eastern Himalayas • monasteries and valleys", "food": "Thukpa", "festival": "Losar", "key": "Arunachal Pradesh"}, {"name": "Assam", "capital": "Dispur", "city": "Guwahati", "vibe": "Brahmaputra riverfront and tea gardens", "food": "Assam Laksa", "festival": "Bihu", "key": "Assam"}, {"name": "Bihar", "capital": "Patna", "city": "Bodh Gaya", "vibe": "Ancient learning and river plains", "food": "Litti Chokha", "festival": "Chhath Puja", "key": "Bihar"}, {"name": "Chhattisgarh", "capital": "Raipur", "city": "Jagdalpur", "vibe": "Waterfalls and forest country", "food": "Chila", "festival": "Bastar Dussehra", "key": "Chhattisgarh"}, {"name": "Goa", "capital": "Panaji", "city": "Margao", "vibe": "Coastal lanes and Portuguese-era quarters", "food": "Goan fish curry", "festival": "Carnival", "key": "Goa"}, {"name": "Gujarat", "capital": "Gandhinagar", "city": "Ahmedabad", "vibe": "Stepwells, craft markets and salt desert", "food": "Dhokla", "festival": "Navratri", "key": "Gujarat"}, {"name": "Haryana", "capital": "Chandigarh", "city": "Kurukshetra", "vibe": "Farms, lakes and historic sites", "food": "Bajra khichdi", "festival": "Teej", "key": "Haryana"}, {"name": "Jharkhand", "capital": "Ranchi", "city": "Deoghar", "vibe": "Plateaus, waterfalls and forests", "food": "Dhuska", "festival": "Sarhul", "key": "Jharkhand"}, {"name": "Karnataka", "capital": "Bengaluru", "city": "Mysuru", "vibe": "Palaces, gardens and technology city", "food": "Bisi Bele Bath", "festival": "Mysuru Dasara", "key": "Karnataka"}, {"name": "Kerala", "capital": "Thiruvananthapuram", "city": "Kochi", "vibe": "Backwaters, spice lanes and beaches", "food": "Appam & stew", "festival": "Onam", "key": "Kerala"}, {"name": "Madhya Pradesh", "capital": "Bhopal", "city": "Indore", "vibe": "Central India • forts and heritage", "food": "Poha", "festival": "Khajuraho Dance Festival", "key": "Madhya Pradesh"}, {"name": "Maharashtra", "capital": "Mumbai", "city": "Pune", "vibe": "Coastal skyline and hill stations", "food": "Vada Pav", "festival": "Ganesh Chaturthi", "key": "Maharashtra"}, {"name": "Manipur", "capital": "Imphal", "city": "Loktak Lake", "vibe": "Floating islands and valley culture", "food": "Eromba", "festival": "Yaoshang", "key": "Manipur"}, {"name": "Meghalaya", "capital": "Shillong", "city": "Cherrapunji", "vibe": "Cloud forests and living root bridges", "food": "Jadoh", "festival": "Wangala", "key": "Meghalaya"}, {"name": "Mizoram", "capital": "Aizawl", "city": "Lunglei", "vibe": "Green ridges and hillside towns", "food": "Bai", "festival": "Chapchar Kut", "key": "Mizoram"}, {"name": "Nagaland", "capital": "Kohima", "city": "Dimapur", "vibe": "Mountain villages and craft markets", "food": "Smoked pork", "festival": "Hornbill Festival", "key": "Nagaland"}, {"name": "Odisha", "capital": "Bhubaneswar", "city": "Puri", "vibe": "Temple architecture and Bay of Bengal coast", "food": "Dalma", "festival": "Rath Yatra", "key": "Odisha"}, {"name": "Sikkim", "capital": "Gangtok", "city": "Pelling", "vibe": "Himalayan monasteries and mountain views", "food": "Momos", "festival": "Losar", "key": "Sikkim"}, {"name": "Tamil Nadu", "capital": "Chennai", "city": "Madurai", "vibe": "Temple towers, beaches and heritage streets", "food": "Pongal", "festival": "Pongal", "key": "Tamil Nadu"}, {"name": "Telangana", "capital": "Hyderabad", "city": "Warangal", "vibe": "Charminar lanes and Deccan heritage", "food": "Hyderabadi Biryani", "festival": "Bonalu", "key": "Telangana"}, {"name": "Tripura", "capital": "Agartala", "city": "Udaipur", "vibe": "Palaces, lakes and bamboo craft", "food": "Mui Borok", "festival": "Kharchi Puja", "key": "Tripura"}, {"name": "Uttar Pradesh", "capital": "Lucknow", "city": "Agra", "vibe": "Riverfronts, old bazaars and Mughal heritage", "food": "Tunday Kebab", "festival": "Holi", "key": "Uttar Pradesh"}, {"name": "Uttarakhand", "capital": "Dehradun", "city": "Nainital", "vibe": "Himalayan foothills, lakes and pilgrimage towns", "food": "Kafuli", "festival": "Kumbh Mela", "key": "Uttarakhand"}, {"name": "West Bengal", "capital": "Kolkata", "city": "Darjeeling", "vibe": "Colonial avenues, hills and river ghats", "food": "Kathi Roll", "festival": "Durga Puja", "key": "West Bengal"}, {"name": "Ladakh", "capital": "Leh", "city": "Nubra Valley", "vibe": "High-altitude desert and monasteries", "food": "Skyu", "festival": "Hemis Festival", "key": "Ladakh"}, {"name": "Chandigarh", "capital": "Chandigarh", "city": "Sukhna Lake", "vibe": "Garden city and modernist architecture", "food": "Chole Bhature", "festival": "Rose Festival", "key": "Chandigarh"}, {"name": "Dadra and Nagar Haveli and Daman and Diu", "capital": "Daman", "city": "Silvassa", "vibe": "Coastal forts and forested union territory", "food": "Ubadiyu", "festival": "Nariyal Poornima", "key": "Dadra and Nagar Haveli and Daman and Diu"}, {"name": "Lakshadweep", "capital": "Kavaratti", "city": "Agatti", "vibe": "Coral islands and turquoise lagoons", "food": "Tuna curry", "festival": "Eid celebrations", "key": "Lakshadweep"}, {"name": "Puducherry", "capital": "Puducherry", "city": "Auroville", "vibe": "French quarter, cafés and seaside promenade", "food": "Pondicherry fish curry", "festival": "Masi Magam", "key": "Puducherry"}, {"name": "Andaman and Nicobar Islands", "capital": "Port Blair", "city": "Havelock Island", "vibe": "Island rainforest and clear-water beaches", "food": "Seafood curry", "festival": "Island Tourism Festival", "key": "Andaman and Nicobar Islands"}, {"name": "Delhi", "capital": "New Delhi", "city": "Old Delhi", "vibe": "Historic avenues, forts and vibrant markets", "food": "Chole Bhature", "festival": "Diwali", "key": "Delhi"}, {"name": "Jammu & Kashmir", "capital": "Srinagar", "city": "Jammu", "vibe": "Valley gardens, lakes and heritage bazaars", "food": "Kahwa", "festival": "Tulip Festival", "key": "Kashmir"}, {"name": "Himachal Pradesh", "capital": "Shimla", "city": "Manali", "vibe": "Pine forests, mountain towns and toy trains", "food": "Siddu", "festival": "Kullu Dussehra", "key": "Himachal"}, {"name": "Punjab", "capital": "Chandigarh", "city": "Amritsar", "vibe": "Golden sarovar, village fields and bazaars", "food": "Amritsari Kulcha", "festival": "Baisakhi", "key": "Punjab"}, {"name": "Rajasthan", "capital": "Jaipur", "city": "Udaipur", "vibe": "Pink city streets, forts and desert landscapes", "food": "Dal Baati Churma", "festival": "Teej", "key": "Rajasthan"}, {"name": "Jammu", "capital": "Jammu", "city": "Katra", "vibe": "Temple lanes, foothills and lakes", "food": "Rajma Chawal", "festival": "Lohri", "key": "Jammu"}];

travelRegions["Andhra Pradesh"]={station:"Amaravati Junction",x:20,z:-185,heading:"VISAKHAPATNAM \u2022 ANDHRA PRADESH"};
travelRegions["Arunachal Pradesh"]={station:"Itanagar Junction",x:135,z:-185,heading:"TAWANG \u2022 ARUNACHAL PRADESH"};
travelRegions["Assam"]={station:"Dispur Junction",x:250,z:-185,heading:"GUWAHATI \u2022 ASSAM"};
travelRegions["Bihar"]={station:"Patna Junction",x:365,z:-185,heading:"BODH GAYA \u2022 BIHAR"};
travelRegions["Chhattisgarh"]={station:"Raipur Junction",x:480,z:-185,heading:"JAGDALPUR \u2022 CHHATTISGARH"};
travelRegions["Goa"]={station:"Panaji Junction",x:595,z:-185,heading:"MARGAO \u2022 GOA"};
travelRegions["Gujarat"]={station:"Gandhinagar Junction",x:710,z:-185,heading:"AHMEDABAD \u2022 GUJARAT"};
travelRegions["Haryana"]={station:"Chandigarh Junction",x:20,z:-95,heading:"KURUKSHETRA \u2022 HARYANA"};
travelRegions["Jharkhand"]={station:"Ranchi Junction",x:135,z:-95,heading:"DEOGHAR \u2022 JHARKHAND"};
travelRegions["Karnataka"]={station:"Bengaluru Junction",x:250,z:-95,heading:"MYSURU \u2022 KARNATAKA"};
travelRegions["Kerala"]={station:"Thiruvananthapuram Junction",x:480,z:-95,heading:"KOCHI \u2022 KERALA"};
travelRegions["Madhya Pradesh"]={station:"Bhopal Junction",x:710,z:-95,heading:"INDORE \u2022 MADHYA PRADESH"};
travelRegions["Maharashtra"]={station:"Mumbai Junction",x:20,z:-5,heading:"PUNE \u2022 MAHARASHTRA"};
travelRegions["Manipur"]={station:"Imphal Junction",x:135,z:-5,heading:"LOKTAK LAKE \u2022 MANIPUR"};
travelRegions["Meghalaya"]={station:"Shillong Junction",x:365,z:-5,heading:"CHERRAPUNJI \u2022 MEGHALAYA"};
travelRegions["Mizoram"]={station:"Aizawl Junction",x:480,z:-5,heading:"LUNGLEI \u2022 MIZORAM"};
travelRegions["Nagaland"]={station:"Kohima Junction",x:595,z:-5,heading:"DIMAPUR \u2022 NAGALAND"};
travelRegions["Odisha"]={station:"Bhubaneswar Junction",x:710,z:-5,heading:"PURI \u2022 ODISHA"};
travelRegions["Sikkim"]={station:"Gangtok Junction",x:135,z:85,heading:"PELLING \u2022 SIKKIM"};
travelRegions["Tamil Nadu"]={station:"Chennai Junction",x:250,z:85,heading:"MADURAI \u2022 TAMIL NADU"};
travelRegions["Telangana"]={station:"Hyderabad Junction",x:480,z:85,heading:"WARANGAL \u2022 TELANGANA"};
travelRegions["Tripura"]={station:"Agartala Junction",x:710,z:85,heading:"UDAIPUR \u2022 TRIPURA"};
travelRegions["Uttar Pradesh"]={station:"Lucknow Junction",x:20,z:175,heading:"AGRA \u2022 UTTAR PRADESH"};
travelRegions["Uttarakhand"]={station:"Dehradun Junction",x:135,z:175,heading:"NAINITAL \u2022 UTTARAKHAND"};
travelRegions["West Bengal"]={station:"Kolkata Junction",x:250,z:175,heading:"DARJEELING \u2022 WEST BENGAL"};
travelRegions["Ladakh"]={station:"Leh Junction",x:365,z:175,heading:"NUBRA VALLEY \u2022 LADAKH"};
travelRegions["Chandigarh"]={station:"Chandigarh Junction",x:480,z:175,heading:"SUKHNA LAKE \u2022 CHANDIGARH"};
travelRegions["Dadra and Nagar Haveli and Daman and Diu"]={station:"Daman Junction",x:595,z:175,heading:"SILVASSA \u2022 DADRA AND NAGAR HAVELI AND DAMAN AND DIU"};
travelRegions["Lakshadweep"]={station:"Kavaratti Junction",x:710,z:175,heading:"AGATTI \u2022 LAKSHADWEEP"};
travelRegions["Puducherry"]={station:"Puducherry Junction",x:20,z:265,heading:"AUROVILLE \u2022 PUDUCHERRY"};
travelRegions["Andaman and Nicobar Islands"]={station:"Port Blair Junction",x:135,z:265,heading:"HAVELOCK ISLAND \u2022 ANDAMAN AND NICOBAR ISLANDS"};

// Destination arrival plazas: every state/UT has a named, selectable arrival point.
const destinationHubMaterial=new THREE.MeshStandardMaterial({color:0x2c6650,roughness:.92});
const destinationTrimMaterial=new THREE.MeshStandardMaterial({color:0xd9bd78,metalness:.18,roughness:.62});
const destinationSignMaterial=new THREE.MeshStandardMaterial({color:0x183a30,roughness:.85});
const destinationHubLabels=[];
function createDestinationHub(item){
 const route=travelRegions[item.key];if(!route)return;
 const x=route.x,z=route.z,y=heightAt(Math.round(x),Math.round(z));
 const g=new THREE.Group();g.position.set(x,y+.03,z);scene.add(g);
 const plinth=new THREE.Mesh(new THREE.CylinderGeometry(7.2,7.8,.38,24),destinationHubMaterial);plinth.position.y=.19;plinth.receiveShadow=true;g.add(plinth);
 const inner=new THREE.Mesh(new THREE.CylinderGeometry(5.9,6.1,.08,24),destinationTrimMaterial);inner.position.y=.42;g.add(inner);
 const post=new THREE.Mesh(new THREE.BoxGeometry(.28,3.4,.28),destinationTrimMaterial);post.position.set(0,2.05,-3.7);post.castShadow=true;g.add(post);
 const board=new THREE.Mesh(new THREE.BoxGeometry(5.9,1.75,.22),destinationSignMaterial);board.position.set(0,3.45,-3.7);board.castShadow=true;g.add(board);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=320;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#17382e';ctx.fillRect(0,0,1024,320);
 ctx.strokeStyle='#dfc27d';ctx.lineWidth=10;ctx.strokeRect(14,14,996,292);
 ctx.fillStyle='#f5e7bf';ctx.textAlign='center';ctx.font='bold 54px Georgia';ctx.fillText(item.name.toUpperCase(),512,132);
 ctx.fillStyle='#d9c38d';ctx.font='bold 30px Arial';ctx.fillText(item.capital.toUpperCase()+' • INDIA',512,205);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const signFace=new THREE.Mesh(new THREE.PlaneGeometry(5.55,1.42),new THREE.MeshBasicMaterial({map:tex}));signFace.position.set(0,3.45,-3.575);g.add(signFace);
 for(const side of [-1,1]){
  const pillar=new THREE.Mesh(new THREE.BoxGeometry(.34,2.6,.34),destinationTrimMaterial);pillar.position.set(side*4.6,1.45,0);g.add(pillar);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),new THREE.MeshStandardMaterial({color:0xffdf9a,emissive:0x6b4a1c,emissiveIntensity:.45}));lamp.position.set(side*4.6,2.85,0);g.add(lamp);
 }
 destinationHubLabels.push({name:item.name,key:item.key,x,z});
}
indiaDestinationCatalog.forEach(item=>{
 if(!['Jammu','Punjab','Delhi','Rajasthan','Himachal Pradesh','Jammu & Kashmir','Maharashtra'].includes(item.name))createDestinationHub(item);
});

function showTravelPanel(preferredDestination=null){
 if(travelPanel)return;if(document.pointerLockElement)document.exitPointerLock();
 const from=currentRegion,choices=Object.keys(travelRegions).filter(r=>r!==from);let to=preferredDestination&&travelRegions[preferredDestination]&&preferredDestination!==from?preferredDestination:(from==='Jammu'?'Punjab':choices[0]);
 travelPanel=document.createElement('div');travelPanel.id='travel-panel';
 travelPanel.innerHTML=`<div class="travel-card ticket-office"><button id="travel-close" class="travel-close">×</button>
 <div class="travel-kicker">MINECRAFT INDIA • NATIONAL TRAVEL NETWORK</div><h2>Where shall we go next?</h2>
 <p>Choose a destination, book your ticket and enjoy the scenery on the way.</p>
 <div class="travel-route-select"><label>DEPARTING FROM</label><b>${travelRegions[from].station}</b><label>YOUR DESTINATION</label>
 <select id="travel-destination">${choices.map(r=>`<option value="${r}" ${r===to?'selected':''}>${r} — ${travelRegions[r].station}</option>`).join('')}</select></div>
 <div class="route-board"><span>${from}</span><b>→</b><span id="route-to">${to}</span></div>
 <div class="travel-options"><button data-mode="Bus"><span class="transport-emoji">🚌</span><b>BUS</b><small>Road trip • scenic windows</small><em>₹180</em></button>
 <button data-mode="Train"><span class="transport-emoji">🚆</span><b>TRAIN</b><small>Rail journey • window seat</small><em>₹260</em></button>
 <button data-mode="Flight"><span class="transport-emoji">✈️</span><b>FLIGHT</b><small>Domestic flight • sky views</small><em>₹1,450</em></button></div>
 <div class="travel-postcard"><img src="/india-journey-window.png" alt="Scenic voxel India from a train window"><span>THE VIEW IS PART OF THE JOURNEY ✨</span></div>
 <div id="ticket-status">1. Select a travel option.</div><button id="buy-ticket" disabled>BUY TICKET</button>
 <div id="printed-ticket" class="printed-ticket hidden"></div><button id="board-trip" disabled>BOARD VEHICLE</button></div>`;
 document.body.appendChild(travelPanel);travelTicket=null;ticketPurchased=false;issuedTicket=null;
 travelPanel.querySelector('#travel-close').onclick=()=>{travelPanel.remove();travelPanel=null;};
 travelPanel.querySelector('#travel-destination').onchange=e=>{to=e.target.value;travelPanel.querySelector('#route-to').textContent=to;travelTicket=null;ticketPurchased=false;
 travelPanel.querySelectorAll('[data-mode]').forEach(b=>b.classList.remove('chosen'));travelPanel.querySelector('#buy-ticket').disabled=true;
 travelPanel.querySelector('#board-trip').disabled=true;travelPanel.querySelector('#printed-ticket').classList.add('hidden');
 travelPanel.querySelector('#ticket-status').textContent=`Route updated: ${from} → ${to}. Choose your transport.`;};
 travelPanel.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{if(ticketPurchased)return;travelTicket=btn.dataset.mode;
 travelPanel.querySelectorAll('[data-mode]').forEach(q=>q.classList.toggle('chosen',q===btn));
 travelPanel.querySelector('#ticket-status').textContent=`Selected ${travelTicket} for ${from} → ${to}. Purchase your ticket.`;
 travelPanel.querySelector('#buy-ticket').disabled=false;});
 travelPanel.querySelector('#buy-ticket').onclick=()=>{if(!travelTicket||ticketPurchased)return;ticketPurchased=true;
 const fares={Bus:'₹180',Train:'₹260',Flight:'₹1,450'},codes={Jammu:'JMU',Punjab:'ASR',Delhi:'DEL',Rajasthan:'JAI',Himachal:'SML',Kashmir:'SXR',Maharashtra:'BOM'};
 const routeCode=name=>codes[name]||(String(name).replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()||'IND');
 issuedTicket={mode:travelTicket,from,to,seat:travelTicket==='Flight'?'14A':travelTicket==='Train'?'S2-36':'12',fare:fares[travelTicket],id:`MI-${routeCode(from)}-${routeCode(to)}-0428`};
 travelPanel.querySelector('#ticket-status').textContent='✓ Payment accepted • Your ticket is ready.';
 const paper=travelPanel.querySelector('#printed-ticket');paper.classList.remove('hidden');
 paper.innerHTML=`<div class="ticket-top"><b>🇮🇳 MINECRAFT INDIA</b><span>${travelTicket==='Flight'?'BOARDING PASS':'TRAVEL TICKET'}</span></div>
 <div class="ticket-route"><div><small>FROM</small><b>${from}</b></div><strong>➜</strong><div><small>TO</small><b>${to}</b></div></div>
 <div class="ticket-details"><span>MODE <b>${travelTicket}</b></span><span>SEAT <b>${issuedTicket.seat}</b></span><span>FARE <b>${issuedTicket.fare}</b></span><span>PNR <b>${issuedTicket.id}</b></span></div>
 <div class="ticket-perforation">✂ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄</div><small>SIMULATED GAME TICKET • Show at boarding</small>`;
 travelPanel.querySelector('#buy-ticket').disabled=true;travelPanel.querySelector('#board-trip').disabled=false;toast('Ticket issued! Your India journey is ready.');};
 travelPanel.querySelector('#board-trip').onclick=()=>{if(!ticketPurchased||!issuedTicket)return;travelPanel.remove();travelPanel=null;toast(`Ticket scanned. Boarding ${issuedTicket.mode.toLowerCase()}!`);beginTrip();};
}
let journeyCameraActive=false,journeyYawControl=0,journeyPitchControl=0;
function beginTrip(){
 if(!ticketPurchased||!issuedTicket||travelBusy)return;travelBusy=true;
 const mode=issuedTicket.mode,vehicle=mode==='Bus'?busGroup:mode==='Train'?trainGroup:planeGroup;
 const origin=travelRegions[issuedTicket.from],dest=travelRegions[issuedTicket.to];
 const trainWasVisible=trainGroup.visible;
 const startPos=new THREE.Vector3(origin.x,mode==='Flight'?24:3,origin.z),destinationPos=new THREE.Vector3(dest.x,mode==='Flight'?24:3,dest.z);
 const routeDirection=new THREE.Vector3(dest.x-origin.x,0,dest.z-origin.z).normalize();
 vehicle.position.copy(startPos);if(mode==='Train'){vehicle.rotation.y=Math.atan2(-routeDirection.x,-routeDirection.z);vehicle.position.y=-.18;trainGroup.visible=false;}if(mode==='Bus'){vehicle.rotation.y=Math.atan2(-routeDirection.x,-routeDirection.z);}if(mode==='Flight'){fuselage.visible=false;wings.visible=false;tail.visible=false;}
 const overlay=document.createElement('div');overlay.id='journey-overlay';
 overlay.innerHTML=`<div class="journey-card flight-card"><div class="journey-hud-top"><span>${mode==='Flight'?'✈️':mode==='Train'?'🚆':'🚌'} ${mode.toUpperCase()}</span><span>WINDOW VIEW</span></div>
 <h2>${issuedTicket.from} → ${issuedTicket.to}</h2><p>Seat ${issuedTicket.seat} • ${issuedTicket.id}</p>
 <div class="journey-progress"><span></span></div><small>Welcome aboard. Please take your seat…</small>
 <div class="journey-view-note">Fields • villages • rivers • cities • mountains</div></div>`;
 document.body.appendChild(overlay);
 const duration=mode==='Flight'?22000:mode==='Train'?25000:21000,departure=mode==='Flight'?2600:1900,start=performance.now();
 const scenery=[],treeMat=new THREE.MeshStandardMaterial({color:0x397348}),trunkMat=new THREE.MeshStandardMaterial({color:0x765039});
 const railway=[];
 // Train travel temporarily switches to a dedicated rail corridor instead of showing the city map underneath.
 const savedSceneVisibility=scene.children.map(o=>({o,visible:o.visible}));
 if(mode==='Train'){scene.children.forEach(o=>{if(!(o.isLight||o===trainGroup||o===busGroup||o===planeGroup))o.visible=false;});}
 if(mode==='Train'){
   const railGroup=new THREE.Group();scene.add(railGroup);railway.push(railGroup);
   const ballastMat=new THREE.MeshStandardMaterial({color:0x69665e,roughness:1}),sleeperMat=new THREE.MeshStandardMaterial({color:0x4c382b,roughness:1}),railMat=new THREE.MeshStandardMaterial({color:0x9da5a7,metalness:.72,roughness:.28});
   const totalDistance=Math.max(120,startPos.distanceTo(destinationPos));
   const railYaw=Math.atan2(-routeDirection.x,-routeDirection.z);railGroup.rotation.y=railYaw;
   const ballast=new THREE.Mesh(new THREE.BoxGeometry(3.5,.22,totalDistance+50),ballastMat);ballast.position.set(0,-.05,-totalDistance/2);railGroup.add(ballast);
   for(let d=-18;d<=totalDistance+18;d+=1.8){const sleeper=new THREE.Mesh(new THREE.BoxGeometry(3.15,.16,.62),sleeperMat);sleeper.position.set(0,.08,-d);railGroup.add(sleeper);}
   for(const side of [-.78,.78]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.16,.24,totalDistance+50),railMat);rail.position.set(side,.24,-totalDistance/2);railGroup.add(rail);}
   railGroup.position.set(startPos.x,0,startPos.z);
   // Continuous land corridor, green fields, distant village blocks and trackside trees along the route.
   const corridorMat=new THREE.MeshStandardMaterial({color:0x729b4e,roughness:1}),fieldMat=new THREE.MeshStandardMaterial({color:0x9bb45d,roughness:1}),villageMat=new THREE.MeshStandardMaterial({color:0xcbb18b,roughness:1}),roofMat=new THREE.MeshStandardMaterial({color:0x8d5540,roughness:1});
   const corridor=new THREE.Mesh(new THREE.BoxGeometry(34,.35,totalDistance+70),corridorMat);corridor.position.set(0,-.35,-totalDistance/2);railGroup.add(corridor);
   for(let d=20;d<totalDistance;d+=48){for(const side of [-1,1]){const field=new THREE.Mesh(new THREE.BoxGeometry(24,.18,36),fieldMat);field.position.set(side*20,-.12,-d);railGroup.add(field);if(d%96<25){const house=new THREE.Mesh(new THREE.BoxGeometry(5,3.4,5),villageMat);house.position.set(side*34,1.65,-d-8);railGroup.add(house);const roof=new THREE.Mesh(new THREE.ConeGeometry(4,1.8,4),roofMat);roof.position.set(side*34,4.2,-d-8);roof.rotation.y=Math.PI/4;railGroup.add(roof);}const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,3,6),trunkMat);trunk.position.set(side*13,1.5,-d);railGroup.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.7,7,6),treeMat);crown.position.set(side*13,3.6,-d);railGroup.add(crown);}}
 }
 const fieldMats=[0xd6b34c,0x6f9b45,0x9aa64c,0x4f8c62].map(c=>new THREE.MeshStandardMaterial({color:c}));
 const houseMats=[0xd8b88b,0xc97855,0xd7d4c5,0x9c9c7b].map(c=>new THREE.MeshStandardMaterial({color:c}));
 function block(g,x,y,z,sx,sy,sz,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);g.add(m);}
 const sideDirection=new THREE.Vector3(-routeDirection.z,0,routeDirection.x);
 for(let i=0;i<34;i++){const along=(i/33-.5)*170,side=(i%2?1:-1)*(9+(i%4)*3),g=new THREE.Group();scene.add(g);scenery.push({g,along,side});
 block(g,0,-1,0,12,.25,17,fieldMats[i%4]);block(g,0,1.3,0,.55,2.6,.55,trunkMat);
 const crown=new THREE.Mesh(new THREE.ConeGeometry(2.2,4.4,5),treeMat);crown.position.y=4.4;g.add(crown);
 if(i%3===0){block(g,3,1.2,2,4,2.4,4,houseMats[i%4]);block(g,3,2.9,2,4.5,.55,4.5,trunkMat);}
 g.position.set(startPos.x+routeDirection.x*along+sideDirection.x*side,mode==='Flight'?-8:0,startPos.z+routeDirection.z*along+sideDirection.z*side);}
 const flightBaseYaw=Math.atan2(-routeDirection.x,-routeDirection.z);
 let journeyYaw=flightBaseYaw,journeyPitch=mode==='Flight'?-0.04:0;
 journeyCameraActive=mode==='Flight';journeyYawControl=journeyYaw;journeyPitchControl=journeyPitch;
 const journeyClouds=[];
 if(mode==='Flight'){
   const cloudMat=new THREE.MeshStandardMaterial({color:0xf5f7f4,roughness:1,transparent:true,opacity:.88});
   for(let i=0;i<48;i++){
     const cloud=new THREE.Group();
     for(let j=0;j<4;j++){
       const puff=new THREE.Mesh(new THREE.SphereGeometry(2.4+(j%2)*.9,8,6),cloudMat);
       puff.position.set((j-1.5)*2.1,Math.sin(j*1.8)*.45,(j%2)*1.5);cloud.add(puff);
     }
     cloud.position.set(startPos.x+routeDirection.x*((i/48-.5)*220)+sideDirection.x*((i%4-1.5)*19),14+(i%5)*5,startPos.z+routeDirection.z*((i/48-.5)*220)+sideDirection.z*((i%4-1.5)*19));
     scene.add(cloud);journeyClouds.push(cloud);
   }
 }
 const cabinWindow=new THREE.Group();
 if(mode==='Flight'){
   const rim=new THREE.Mesh(new THREE.TorusGeometry(2.05,.18,10,48),new THREE.MeshStandardMaterial({color:0x263e43,metalness:.45,roughness:.35}));
   rim.position.set(0,0,-3.05);cabinWindow.add(rim);
   const inner=new THREE.Mesh(new THREE.TorusGeometry(1.83,.055,8,48),new THREE.MeshStandardMaterial({color:0xb9d8d7,metalness:.3,roughness:.25}));
   inner.position.set(0,0,-3.08);cabinWindow.add(inner);
   // Cabin side panels and sill create a readable passenger-window frame without blocking the view.
   const panelMat=new THREE.MeshStandardMaterial({color:0x344b4b,roughness:.85});
   const sill=new THREE.Mesh(new THREE.BoxGeometry(4.8,.22,.55),panelMat);sill.position.set(0,-2.05,-2.95);cabinWindow.add(sill);
   const side1=new THREE.Mesh(new THREE.BoxGeometry(.22,4.4,.55),panelMat);side1.position.set(-2.25,0,-2.95);cabinWindow.add(side1);
   const side2=side1.clone();side2.position.x=2.25;cabinWindow.add(side2);
   // A section of the aircraft wing is visible outside the window.
   const wingMat=new THREE.MeshStandardMaterial({color:0xd9dedb,metalness:.28,roughness:.55});
   const wing=new THREE.Mesh(new THREE.BoxGeometry(5.5,.16,1.0),wingMat);
   wing.position.set(2.0,-1.25,-5.6);wing.rotation.y=-.12;cabinWindow.add(wing);
   const wingTip=new THREE.Mesh(new THREE.BoxGeometry(.7,.32,1.05),new THREE.MeshStandardMaterial({color:0x315c72,roughness:.6}));
   wingTip.position.set(4.65,-1.1,-5.6);cabinWindow.add(wingTip);
   camera.add(cabinWindow);
 }
 const landingCity=[];
 if(mode==='Flight'){
   const cityMats=[0xc7b08c,0xd9d1bd,0xc97858,0x8fa39a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
   for(let i=0;i<30;i++){
     const h=3+(i%6)*1.2,w=2.8+(i%3)*.8,d=2.8+(i%4)*.7;
     const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),cityMats[i%cityMats.length]);
     b.position.set(dest.x+((i%6)-2.5)*10,h/2-7,dest.z+(Math.floor(i/6)-2)*11);
     scene.add(b);b.visible=false;landingCity.push(b);
   }
 }
 function passengerView(){
   if(mode==='Flight'){
     const windowSide=sideDirection.clone().multiplyScalar(1.45);
     const desired=vehicle.position.clone().add(windowSide).add(new THREE.Vector3(0,2.1,0));
     camera.position.lerp(desired,.28);
     camera.rotation.set(journeyPitchControl,journeyYawControl,0);
   }else if(mode==='Train'){
     // Passenger window camera: keep it outside opaque train mesh and aim diagonally forward across the countryside.
     const windowSide=sideDirection.clone().multiplyScalar(4.2);
     const desired=vehicle.position.clone().add(windowSide).add(routeDirection.clone().multiplyScalar(2.5)).add(new THREE.Vector3(0,4.2,0));
     camera.position.lerp(desired,.24);
     const viewTarget=vehicle.position.clone().add(windowSide.clone().multiplyScalar(2.8)).add(routeDirection.clone().multiplyScalar(24)).add(new THREE.Vector3(0,1.8,0));
     camera.lookAt(viewTarget);
   }else{
     const desired=vehicle.position.clone().add(new THREE.Vector3(0,2.3,1.05));
     camera.position.lerp(desired,.42);
     camera.lookAt(vehicle.position.clone().add(routeDirection.clone().multiplyScalar(18)).add(new THREE.Vector3(0,1.5,0)));
   }
 }
 const animateJourney=()=>{const elapsed=performance.now()-start,t=Math.min(1,Math.max(0,(elapsed-departure)/(duration-departure)));
 if(elapsed<departure){vehicle.position.copy(startPos);overlay.querySelector('small').textContent='Please take your seat. Departure soon…';}
 else{const x=startPos.x+(destinationPos.x-startPos.x)*t,z=startPos.z+(destinationPos.z-startPos.z)*t;
 vehicle.position.set(x,mode==='Flight'?24+Math.sin(t*Math.PI)*13:mode==='Train'?.0+Math.sin(t*Math.PI)*.06:3+Math.sin(t*Math.PI)*.25,z);
 // Track and countryside remain fixed along the complete route; only the train advances on them.
 const msgs=mode==='Flight'?['Take-off complete • North India below','Cruising above rivers, fields and city lights','Captain: Look outside for the mountain views','Beginning our descent']
 :mode==='Train'?['Train rolling past mustard fields and villages','Crossing a river bridge • Keep watching the window','Small towns and green farmland ahead','Approaching the destination station']
 :['Road trip through villages and open fields','Passing farms, roadside dhabas and small towns','Beautiful hills and river crossings ahead','Approaching the bus terminal'];
 overlay.querySelector('small').textContent=msgs[Math.min(3,Math.floor(t*4))];
 overlay.querySelector('.journey-view-note').textContent=mode==='Flight'?'Aerial view • clouds • rivers • city grids':mode==='Train'?'Window view • proper rails • sleepers • stations • village life':'Window view • farms • dhabas • roadside towns';}
 scenery.forEach(o=>o.g.position.set(vehicle.position.x+routeDirection.x*(o.along-t*170)+sideDirection.x*(o.side+Math.sin(t*5+o.along)*1.2),mode==='Flight'?-8:0,vehicle.position.z+routeDirection.z*(o.along-t*170)+sideDirection.z*(o.side+Math.sin(t*5+o.along)*1.2)));
 landingCity.forEach(b=>{b.visible=t>.68;});
 journeyClouds.forEach((c,i)=>{const drift=(t*180);c.position.set(vehicle.position.x+routeDirection.x*((i/48-.5)*220-drift)+sideDirection.x*((i%4-1.5)*19),14+(i%5)*5,vehicle.position.z+routeDirection.z*((i/48-.5)*220-drift)+sideDirection.z*((i%4-1.5)*19));});
 passengerView();if(elapsed<duration)requestAnimationFrame(animateJourney);else arrive();};
 function arrive(){journeyCameraActive=false;if(mode==='Train'){trainGroup.visible=trainWasVisible;savedSceneVisibility.forEach(({o,visible})=>o.visible=visible);}scenery.forEach(o=>scene.remove(o.g));journeyClouds.forEach(c=>scene.remove(c));landingCity.forEach(b=>scene.remove(b));railway.forEach(g=>scene.remove(g));if(mode==='Flight'){camera.remove(cabinWindow);}if(mode==='Flight'){fuselage.visible=true;wings.visible=true;tail.visible=true;}
 currentRegion=issuedTicket.to;vehicle.position.copy(destinationPos);camera.position.set(dest.x+10,heightAt(Math.round(dest.x+10),Math.round(dest.z+9))+2.2,dest.z+9);yaw=Math.PI/4;
 ownCar.position.set(dest.x-4,3,dest.z+24);camera.rotation.set(pitch,yaw,0);
 const hud=document.querySelector('#region');if(hud)hud.textContent=`📍 ${currentRegion.toUpperCase()} • ${travelRegions[currentRegion].heading}`;
 document.title=`Minecraft India — ${currentRegion}`;overlay.querySelector('h2').textContent=`Welcome to ${currentRegion}!`;
 overlay.querySelector('p').textContent='You have arrived. Please exit the vehicle.';overlay.querySelector('small').textContent='Journey complete • Ticket checked successfully';
 setTimeout(()=>{overlay.remove();travelBusy=false;ticketPurchased=false;travelTicket=null;issuedTicket=null;toast(`Welcome to ${currentRegion}!`);},1800);}
 requestAnimationFrame(animateJourney);
}
function nearbyTravelDesk(){
  const desks={Jammu:jammuDesk,Punjab:punjabDesk,Delhi:regionalTicketDesks[0],Rajasthan:regionalTicketDesks[1],Himachal:regionalTicketDesks[2],Kashmir:regionalTicketDesks[3],Maharashtra:regionalTicketDesks[0]};
  const desk=desks[currentRegion]||jammuDesk;
  return Math.hypot(camera.position.x-desk.position.x,camera.position.z-desk.position.z)<34;
}

// ===================== AIRPORT EXPERIENCE: CHECK-IN, SECURITY & BOARDING =====================
let airportPanel=null;
function showAirportExperience(){
 if(airportPanel)return;
 if(document.pointerLockElement)document.exitPointerLock();
 const origin=currentRegion==='Jammu'?'Jammu Airport':'Sri Guru Ram Dass Jee International Airport';
 const destination=currentRegion==='Jammu'?'Sri Guru Ram Dass Jee International Airport':'Jammu Airport';
 let stage=0,mapOpen=false,selectedSeat='14A • Window';
 airportPanel=document.createElement('div');airportPanel.id='airport-experience';
 airportPanel.innerHTML=`
 <div class="airport-shell">
  <button class="airport-close" id="airport-close">×</button>
  <div class="airport-topline"><span>🇮🇳 MINECRAFT INDIA AIRPORTS</span><span>✈ FLIGHT SERVICES</span></div>
  <h2>${origin}</h2><p class="airport-sub">Welcome, traveller. Complete the airport journey before boarding.</p>
  <div class="airport-route"><div><small>FROM</small><b>${origin}</b></div><div class="airport-plane">✈</div><div><small>TO</small><b>${destination}</b></div></div>
  <div class="airport-steps">
   <div class="airport-step active" data-step="0"><b>01</b><span>Check-in</span></div>
   <div class="airport-step" data-step="1"><b>02</b><span>Security</span></div>
   <div class="airport-step" data-step="2"><b>03</b><span>Boarding pass</span></div>
   <div class="airport-step" data-step="3"><b>04</b><span>Boarding gate</span></div>
  </div>
  <div class="airport-main" id="airport-main"></div>
  <div class="airport-map-wrap ${mapOpen?'open':''}" id="airport-map-wrap">
   <h3>Live flight route map</h3>
   <svg viewBox="0 0 620 190" role="img" aria-label="Flight route from Jammu to Amritsar">
    <path d="M58 125 C180 5 395 20 560 115" fill="none" stroke="#e1bd66" stroke-width="4" stroke-dasharray="8 7"/>
    <path d="M58 125 C180 5 395 20 560 115" fill="none" stroke="#fff2c9" stroke-width="1.4"/>
    <circle cx="58" cy="125" r="10" fill="#e9c36d"/><circle cx="560" cy="115" r="10" fill="#e9c36d"/>
    <g fill="#f8f0dd" font-size="14" font-weight="700"><text x="35" y="155">${currentRegion==='Jammu'?'JAMMU':'AMRITSAR'}</text><text x="500" y="148">${currentRegion==='Jammu'?'AMRITSAR':'JAMMU'}</text></g>
    <g fill="#d8e8e0" font-size="11"><text x="240" y="55">NORTH INDIA • FLIGHT PATH</text><text x="260" y="75">Cruising altitude • simulated</text></g>
    <path d="M280 58 l18 -8 -3 8 12 5 -2 4 -13 -3 -5 8 -3 -1 1 -9 -7 -1z" fill="#fff2c9"/>
   </svg>
   <p>Interactive route preview • This is a simulated in-game route, not live flight tracking.</p>
  </div>
  <div class="airport-announcement" id="airport-announcement">🔊 Welcome to the airport. Please proceed to check-in.</div>
 </div>`;
 document.body.appendChild(airportPanel);
 const main=airportPanel.querySelector('#airport-main');
 const announce=msg=>{
  const box=airportPanel.querySelector('#airport-announcement');
  box.innerHTML=`<span>🔊 ${msg}</span> <button class="airport-speak">▶ LISTEN</button>`;
  box.querySelector('.airport-speak').onclick=()=>{if('speechSynthesis' in window){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(msg));}else toast('Audio announcements are not supported in this browser.');};
};
 function setStage(n){
  stage=n;
  airportPanel.querySelectorAll('.airport-step').forEach((el,i)=>{el.classList.toggle('active',i===n);el.classList.toggle('done',i<n);});
  render();
 }
 function render(){
  if(stage===0){
   main.innerHTML=`<div class="airport-service-icon">🧳</div><h3>Passenger check-in</h3><p>Confirm your traveller details and choose your seat.</p>
    <div class="airport-form-grid"><label>Passenger name<input value="Arshiya Sharma" readonly></label><label>Flight number<input value="MI 204" readonly></label><label>From<input value="${origin}" readonly></label><label>To<input value="${destination}" readonly></label></div>
    <label class="airport-seat-label">Choose your seat<select id="airport-seat"><option>14A • Window</option><option>14B • Middle</option><option>14C • Aisle</option><option>15A • Window</option><option>15C • Aisle</option></select></label>
    <button class="airport-action" id="airport-next">CONFIRM CHECK-IN</button>`;
   main.querySelector('#airport-seat').onchange=e=>{selectedSeat=e.target.value;};
   main.querySelector('#airport-next').onclick=()=>{selectedSeat=main.querySelector('#airport-seat').value;setStage(1);announce('Check-in complete. Please keep your cabin baggage ready for security screening.');};
  }else if(stage===1){
   main.innerHTML=`<div class="airport-service-icon">🛂</div><h3>Security screening</h3><p>Walk through the scanner and place your cabin bag on the screening belt.</p>
    <div class="security-scene"><div class="security-arch">SECURITY<br/>SCANNER</div><div class="security-belt">▰ ▰ ▰ ▰ ▰</div><div class="security-bag">🧳</div></div>
    <div class="airport-check-row"><span>✓ Identity verified</span><span>✓ Cabin baggage screened</span><span>✓ Security cleared</span></div>
    <button class="airport-action" id="airport-next">COMPLETE SECURITY</button>`;
   main.querySelector('#airport-next').onclick=()=>{setStage(2);announce('Security cleared. Your boarding pass is ready at the gate.');};
  }else if(stage===2){
   const seat=selectedSeat;
   main.innerHTML=`<div class="boarding-pass-large"><div class="bp-head"><b>🇮🇳 MINECRAFT INDIA</b><span>BOARDING PASS</span></div><div class="bp-route"><div><small>FROM</small><b>${origin}</b></div><strong>✈</strong><div><small>TO</small><b>${destination}</b></div></div><div class="bp-grid"><span>PASSENGER<b>ARSHIYA SHARMA</b></span><span>FLIGHT<b>MI 204</b></span><span>SEAT<b>${seat.split(' ')[0]}</b></span><span>GATE<b>A${currentRegion==='Jammu'?'3':'2'}</b></span><span>BOARDING<b>10:25 AM</b></span><span>CLASS<b>ECONOMY</b></span></div><div class="bp-barcode">▌▌ ▌ ▌▌▌ ▌▌ ▌ ▌▌▌▌ ▌▌ ▌</div><small>SIMULATED GAME PASS • NOT VALID FOR REAL TRAVEL</small></div>
    <button class="airport-action" id="airport-next">PROCEED TO BOARDING GATE</button>`;
   main.querySelector('#airport-next').onclick=()=>{setStage(3);announce('Final call for flight MI 204. Passengers are requested to board at gate A'+(currentRegion==='Jammu'?'3':'2')+'.');};
  }else{
   main.innerHTML=`<div class="airport-service-icon">🛫</div><h3>Gate ${currentRegion==='Jammu'?'A3':'A2'} • Boarding now</h3><p>Cabin crew are ready to welcome you. Please keep your boarding pass ready.</p><div class="gate-scene"><div class="gate-display">MI 204 • ${destination.toUpperCase()}<small>NOW BOARDING</small></div><div class="gate-counter">GATE A${currentRegion==='Jammu'?'3':'2'}　　✈</div><div class="gate-crew">👩‍✈️　👨‍✈️</div></div><button class="airport-action" id="airport-board">SCAN PASS & BOARD AIRCRAFT</button>`;
   main.querySelector('#airport-board').onclick=()=>{
    const seat=selectedSeat;
    issuedTicket={mode:'Flight',from:currentRegion==='Jammu'?'Jammu Tawi':'Amritsar',to:currentRegion==='Jammu'?'Amritsar':'Jammu Tawi',seat:seat.split(' ')[0],fare:'₹1,450',id:'MI-'+(currentRegion==='Jammu'?'JMU':'ASR')+'-204'};
    ticketPurchased=true;airportPanel.remove();airportPanel=null;
    toast('Boarding pass scanned. Welcome aboard flight MI 204!');
    beginTrip();
   };
  }
 }
 airportPanel.querySelector('#airport-close').onclick=()=>{airportPanel.remove();airportPanel=null;};
 airportPanel.querySelector('#airport-map-wrap').classList.toggle('open',mapOpen);
 airportPanel.querySelectorAll('#airport-map-wrap circle').forEach((node,i)=>node.addEventListener('click',()=>announce(i===0?`Departure airport: ${origin}. Check-in and security complete before boarding.`:`Arrival airport: ${destination}. Your journey ends here.`)));
 const mapButton=document.createElement('button');mapButton.className='airport-map-toggle';mapButton.textContent='🗺 SHOW FLIGHT MAP';
 airportPanel.querySelector('.airport-shell').insertBefore(mapButton,airportPanel.querySelector('.airport-announcement'));
 mapButton.onclick=()=>{mapOpen=!mapOpen;airportPanel.querySelector('#airport-map-wrap').classList.toggle('open',mapOpen);
 airportPanel.querySelectorAll('#airport-map-wrap circle').forEach((node,i)=>node.addEventListener('click',()=>announce(i===0?`Departure airport: ${origin}. Check-in and security complete before boarding.`:`Arrival airport: ${destination}. Your journey ends here.`)));mapButton.textContent=mapOpen?'HIDE FLIGHT MAP':'🗺 SHOW FLIGHT MAP';};
 render();
}

function nearbyAirport(){
  const target=currentRegion==='Jammu'?jammuTerminal:punjabAirport;
  return Math.hypot(camera.position.x-target.position.x,camera.position.z-target.position.z)<17;
}


// REAL JAMMU FOOD STOP — inspired by the real Sharma Ji Baggar Wale at Dogra Chowk.
const rajmaStall=new THREE.Group();
const stallBaseY=heightAt(91,11)+.2;
const stallMats={
 wood:new THREE.MeshStandardMaterial({color:0x79503a,roughness:.92}),
 red:new THREE.MeshStandardMaterial({color:0x9e3f32,roughness:.82}),
 cream:new THREE.MeshStandardMaterial({color:0xe9d8b6,roughness:.9}),
 brass:new THREE.MeshStandardMaterial({color:0xc79b45,metalness:.42,roughness:.4}),
 steel:new THREE.MeshStandardMaterial({color:0x9ba7a5,metalness:.65,roughness:.3}),
 rice:new THREE.MeshStandardMaterial({color:0xf5ead0,roughness:1}),
 rajma:new THREE.MeshStandardMaterial({color:0x713022,roughness:.9})
};
function stallBox(parent,mat,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
stallBox(rajmaStall,stallMats.wood,0,.65,0,7.5,1.3,3.2);
stallBox(rajmaStall,stallMats.cream,0,1.35,0,7.7,.18,3.35);
for(const x of [-3.2,3.2])for(const z of [-1.2,1.2])stallBox(rajmaStall,stallMats.wood,x,.2,z,.25,1.2,.25);
stallBox(rajmaStall,stallMats.red,0,3.4,-.4,8,.25,3.9);
for(const x of [-3.8,3.8])stallBox(rajmaStall,stallMats.wood,x,2.55,-.4,.18,1.7,.18);
stallBox(rajmaStall,stallMats.cream,0,2.65,-.42,8.2,.15,4.1);
const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=256;
const signCtx=signCanvas.getContext('2d');signCtx.fillStyle='#7e2f25';signCtx.fillRect(0,0,1024,256);
signCtx.strokeStyle='#e8cb87';signCtx.lineWidth=12;signCtx.strokeRect(10,10,1004,236);
signCtx.fillStyle='#fff1cf';signCtx.font='bold 76px Georgia';signCtx.textAlign='center';signCtx.fillText('SHARMA HOTEL BAGGAR WALE',512,112);
signCtx.font='bold 40px Arial';signCtx.fillText('MAIN JEWEL CHOWK • JAMMU',512,184);
const signTex=new THREE.CanvasTexture(signCanvas);signTex.colorSpace=THREE.SRGBColorSpace;
const sign=new THREE.Mesh(new THREE.PlaneGeometry(7.6,1.9),new THREE.MeshBasicMaterial({map:signTex}));sign.position.set(0,4.5,1.65);rajmaStall.add(sign);
for(const x of [-2.3,0,2.3]){
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(.72,.6,.8,16),stallMats.steel);pot.position.set(x,1.85,-.6);rajmaStall.add(pot);
 const lid=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.12,16),stallMats.brass);lid.position.set(x,2.31,-.6);rajmaStall.add(lid);
 const riceBowl=new THREE.Mesh(new THREE.CylinderGeometry(.55,.5,.22,16),stallMats.cream);riceBowl.position.set(x,1.88,.55);rajmaStall.add(riceBowl);
}
function stallPerson(parent,x,z,shirt,apron=false){
 const p=new THREE.Group();
 const skin=new THREE.MeshStandardMaterial({color:0xb9825e,roughness:1});
 const cloth=new THREE.MeshStandardMaterial({color:shirt,roughness:.9});
 const body=stallBox(p,cloth,0,1.25,0,.68,1.0,.38);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),skin);head.position.set(0,2.02,0);p.add(head);
 const hair=stallBox(p,stallMats.wood,0,2.25,0,.52,.16,.48);
 if(apron)stallBox(p,stallMats.cream,0,1.25,.21,.48,.72,.06);
 p.position.set(x,0,z);parent.add(p);return p;
}
const stallVendor=stallPerson(rajmaStall,0,1.2,0x365b48,true);
const stallCustomers=[
 stallPerson(rajmaStall,-4.8,3.2,0x4f7590),
 stallPerson(rajmaStall,4.8,3.4,0xb86c42),
 stallPerson(rajmaStall,-5.1,-2.5,0x8b638f)
];
rajmaStall.position.set(91,stallBaseY,11);scene.add(rajmaStall);
landmark('Sharma Ji Baggar Wale • Dogra Chowk Rajma Chawal',91,11,13);
// Jammu food economy: purchases use wallet balance and restore hunger.
const jammuFoodShops=[
 {id:'rajma',name:'Sharma Hotel Baggar Wale',short:'RAJMA CHAWAL',x:91,z:11,address:'Main Jewel Chowk, Prem Nagar',items:[['Rajma Chawal Plate',90,2],['Paneer Add-on',30,1],['Extra Desi Ghee',20,0],['Sweet Lassi',45,0,2],['Water Bottle',20,0,2]]},
 {id:'kaladi',name:'Pandit Kaladi Kulcha',short:'KALADI KULCHA',x:69,z:-49,address:'Moti Bazar Road, Old Heritage City',items:[['Kaladi Kulcha',60,2],['Double Cheese Kulcha',90,3],['Chutney Plate',15,0],['Cold Lassi',45,0,2],['Water Bottle',20,0,2]]},
 {id:'chai',name:'Jammu Chai & Snacks',short:'CHAI CORNER',x:79,z:-39,address:'Old City market lane',items:[['Masala Chai',20,1],['Samosa',20,1],['Kulhad Chai + Samosa',35,2],['Nimbu Pani',25,0,2],['Water Bottle',20,0,2]]}
];

jammuFoodShops.push(
 {id:'grocery',kind:'grocery',name:'Dogra Daily Needs',short:'GROCERY & DAILY NEEDS',x:112,z:-37,address:'Jammu Market Promenade',items:[['Milk carton',45,0,0],['Fresh apples',70,0,0],['Atta bag',110,0,0],['Rice packet',95,0,0],['Tea leaves',85,0,0],['Household soap',35,0,0]]},
 {id:'clothing',kind:'clothing',name:'Pahadi Threads Boutique',short:'CLOTHING BOUTIQUE',x:112,z:-55,address:'Jammu Market Promenade',items:[['Cotton kurta',450,0,0],['Phulkari dupatta',550,0,0],['Winter shawl',800,0,0],['Everyday sneakers',650,0,0],['Casual jacket',950,0,0]]}
);
let activeFoodShop=null;
function updateWallet(){const el=document.querySelector('#wallet-balance');if(el)el.textContent=`₹${player.money}`;}

function showStallCooking(shop,itemName){
 const baseY=heightAt(shop.x,shop.z)+1.8;
 const fx=new THREE.Group();fx.position.set(shop.x,baseY,shop.z-.45);scene.add(fx);
 const steamMat=new THREE.MeshBasicMaterial({color:0xf5eee1,transparent:true,opacity:.55});
 const steam=[];
 for(let i=0;i<9;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.11+Math.random()*.12,8,7),steamMat.clone());puff.position.set((Math.random()-.5)*1.3,Math.random()*.5,(Math.random()-.5)*.6);fx.add(puff);steam.push(puff);}
 const food=new THREE.Mesh(new THREE.CylinderGeometry(.48,.42,.16,16),new THREE.MeshStandardMaterial({color:itemName.toLowerCase().includes('kulcha')?0xd69b4c:0x873c2c,roughness:.8}));food.position.set(0,.35,.1);fx.add(food);
 toast(`🔥 ${shop.short}: preparing ${itemName} fresh!`);
 let ticks=0;const id=setInterval(()=>{ticks++;steam.forEach((p,i)=>{p.position.y+=.045;p.material.opacity=Math.max(0,.55-ticks*.045);p.scale.multiplyScalar(1.015);});if(ticks>12){clearInterval(id);scene.remove(fx);fx.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}},120);
}

function openFoodShop(shop){
 if(document.pointerLockElement)document.exitPointerLock();
 activeFoodShop=shop;
 const old=document.getElementById('food-shop-panel');if(old)old.remove();
 const panel=document.createElement('div');panel.id='food-shop-panel';
 panel.innerHTML=`<div class="food-shop-card"><button class="food-shop-close">×</button>
 <div class="food-kicker">JAMMU MARKET • ${shop.short}</div><h2>${shop.name}</h2><p>${shop.address}, Jammu</p>
 <div class="food-wallet">YOUR WALLET <b>₹${player.money}</b></div>
 <div class="food-menu">${shop.items.map((it,i)=>`<div class="food-menu-item"><div><b>${it[0]}</b><small>${it[3]?'Refreshing drink • restores '+it[3]+' thirst':it[2]?'Restores '+it[2]+' hunger points':'A little treat for your inventory'}</small></div><strong>₹${it[1]}</strong><button data-buy="${i}" ${player.money<it[1]?'disabled':''}>BUY</button></div>`).join('')}</div>
 <button class="stall-job-button" ${player.completedStallJobs.includes(shop.id)?"disabled":""}>${shop.kind==='grocery'?'HELP RESTOCK SHELVES':shop.kind==='clothing'?'HELP ORGANISE THE BOUTIQUE':'HELP THE VENDOR'} • EARN ₹100</button><div class="food-shop-note">Freshly prepared • In-game prices • Not real-world menu prices</div>
 <div class="food-inventory">Your shopping bag: ${player.inventory.length?player.inventory.slice(-6).join(', '):'Nothing yet'}</div></div>`;
 document.body.appendChild(panel);
 panel.querySelector('.food-shop-close').onclick=()=>panel.remove();
 panel.querySelector('.stall-job-button').onclick=()=>{if(player.completedStallJobs.includes(shop.id))return;player.completedStallJobs.push(shop.id);player.money+=100;updateWallet();panel.querySelector('.food-wallet b').textContent=`₹${player.money}`;panel.querySelector('.stall-job-button').textContent='SHIFT COMPLETED ✓';panel.querySelector('.stall-job-button').disabled=true;toast('🪙 Thanks for helping! You earned ₹100.');};
 panel.querySelectorAll('[data-buy]').forEach(btn=>btn.onclick=()=>{
   const item=shop.items[Number(btn.dataset.buy)];
   if(player.money<item[1]){toast('Not enough rupees! Explore and complete challenges.');return;}
   player.money-=item[1];player.inventory.push(item[0]);if(shop.kind!=='grocery'&&shop.kind!=='clothing')player.foodInventory.push(item[0]);if(shop.kind!=='grocery'&&shop.kind!=='clothing')showStallCooking(shop,item[0]);
   if(item[2])player.hunger=Math.min(5,player.hunger+item[2]);if(item[3])player.thirst=Math.min(5,player.thirst+item[3]);updateStats();
   updateWallet();panel.querySelector('.food-wallet b').textContent=`₹${player.money}`;
   btn.disabled=true;btn.textContent='BOUGHT ✓';
   panel.querySelector('.food-shop-note').textContent=`Purchased ${item[0]} • ₹${item[1]} deducted from your wallet`;
   panel.querySelector('.food-inventory').textContent=`Your shopping bag: ${player.inventory.slice(-6).join(', ')}`;
   toast(`🥘 ${item[0]} purchased! ₹${item[1]} spent.`);
 });
}

const npcDialogues={
 rajma:["Sat sri akal ji! Our rajma simmers slowly, just like home-style Jammu cooking.","Try a plate with rice and a little desi ghee. Freshly served!"],
 kaladi:["Namaste! Kaladi is our Dogra favourite — crisp outside, soft and cheesy inside.","Want it plain, with extra cheese, or with chutney?"],
 chai:["Aao ji, take a little break. Chai is always better with good company.","Masala chai, kulhad chai or nimbu pani today?"],
 grocery:["Welcome! Need fresh apples, atta, rice or everyday essentials?","Everything for your little home kitchen is on these shelves."],
 clothing:["Namaste! Have a look at our cotton kurtas and colourful phulkari dupattas.","Need something warm? We have shawls for the Jammu winter."]
};
function openNpcConversation(shop){
 const key=shop.id==='rajma'?'rajma':shop.id==='kaladi'?'kaladi':shop.id==='chai'?'chai':shop.id;
 const lines=npcDialogues[key]||["Welcome to the Jammu market! Have a lovely day."];
 const panel=document.createElement('div');panel.id='npc-dialogue';
 panel.innerHTML=`<div class="npc-dialogue-card"><small>LOCAL SHOPKEEPER • JAMMU</small><button class="npc-close">×</button><h2>${shop.name}</h2><p class="npc-line">${lines[0]}</p><button class="npc-next">ASK / CONTINUE</button><button class="npc-shop">BROWSE SHOP ↗</button></div>`;
 document.body.appendChild(panel);let line=0;
 panel.querySelector('.npc-close').onclick=()=>panel.remove();
 panel.querySelector('.npc-next').onclick=()=>{line=(line+1)%lines.length;panel.querySelector('.npc-line').textContent=lines[line];};
 panel.querySelector('.npc-shop').onclick=()=>{panel.remove();openFoodShop(shop);};
}


function openChangingRoom(){
 if(document.pointerLockElement)document.exitPointerLock();
 const owned=player.inventory.filter(v=>/kurta|dupatta|shawl|jacket|sneakers/i.test(v));
 const panel=document.createElement('div');panel.id='changing-room-panel';
 panel.innerHTML=`<div class="npc-dialogue-card"><small>PAHADI THREADS • FITTING ROOM</small><button class="npc-close">×</button><h2>Try your new look</h2><p>${owned.length?'Choose an outfit you own.':'You have no clothes in your shopping bag yet. Visit the boutique to shop first.'}</p>${owned.map((item,i)=>`<button class="outfit-choice" data-outfit="${i}">${item.toUpperCase()} • WEAR</button>`).join('')}</div>`;
 document.body.appendChild(panel);panel.querySelector('.npc-close').onclick=()=>panel.remove();
 panel.querySelectorAll('[data-outfit]').forEach(btn=>btn.onclick=()=>{player.currentOutfit=owned[Number(btn.dataset.outfit)];avatarTop.color.set(/kurta/i.test(player.currentOutfit)?0x9b6b4e:/dupatta/i.test(player.currentOutfit)?0x9a5368:/shawl/i.test(player.currentOutfit)?0x527b78:0x547d91);toast(`✨ Outfit changed: ${player.currentOutfit}`);panel.remove();});
}
function interactChangingRoom(){
 if(!changingRoom)return false;
 if(Math.hypot(camera.position.x-changingRoom.x,camera.position.z-changingRoom.z)<5){openChangingRoom();return true;}
 return false;
}

function interactRajmaStall(){
 for(const shop of jammuFoodShops){if(Math.hypot(camera.position.x-shop.x,camera.position.z-shop.z)<9){openNpcConversation(shop);return true;}}
 return false;
}
function makeFoodCounter(shop,color,subtitle){
 const g=new THREE.Group(),y=heightAt(shop.x,shop.z)+.15;
 const bodyMat=new THREE.MeshStandardMaterial({color,roughness:.9}),creamMat=new THREE.MeshStandardMaterial({color:0xf0dfbd,roughness:.95}),metalMat=new THREE.MeshStandardMaterial({color:0x9da7a6,metalness:.5,roughness:.4});
 stallBox(g,stallMats.wood,0,.65,0,6.5,1.3,3);stallBox(g,creamMat,0,1.35,0,6.8,.18,3.2);stallBox(g,bodyMat,0,3.05,-.3,7.1,.22,3.5);
 for(const x of [-3.25,3.25])stallBox(g,stallMats.wood,x,2.2,-.3,.18,1.7,.18);
 for(const x of [-1.8,0,1.8]){const pan=new THREE.Mesh(new THREE.CylinderGeometry(.6,.55,.22,16),metalMat);pan.position.set(x,1.65,-.45);g.add(pan);}
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192;const c=canvas.getContext('2d');
 c.fillStyle='#7e3328';c.fillRect(0,0,768,192);c.strokeStyle='#e6cb8e';c.lineWidth=9;c.strokeRect(8,8,752,176);c.fillStyle='#fff0d0';c.textAlign='center';c.font='bold 52px Georgia';c.fillText(shop.short,384,82);c.font='bold 26px Arial';c.fillText(subtitle,384,140);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const signMesh=new THREE.Mesh(new THREE.PlaneGeometry(6.7,1.65),new THREE.MeshBasicMaterial({map:tex}));signMesh.position.set(0,4.1,1.57);g.add(signMesh);
 g.position.set(shop.x,y,shop.z);scene.add(g);stallPerson(g,0,1.95,color,true);landmark(shop.name,shop.x,shop.z,12);
}
makeFoodCounter(jammuFoodShops[1],0x9b4c39,'MOTI BAZAR • JAMMU');

makeFoodCounter(jammuFoodShops[2],0x355e50,'CHAI • SAMOSA • KULHAD');
makeFoodCounter(jammuFoodShops[3],0x8b7046,'GROCERIES • DAILY ESSENTIALS');
makeFoodCounter(jammuFoodShops[4],0x75516c,'KURTAS • SHAWLS • PHULKARI');
// Open-air café seating: benches, little tables, stools and warm lanterns beside each stall.
const cafeSeats=[];
function makeCafeSeating(cx,cz){
 const group=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x70462f,roughness:.9}),cream=new THREE.MeshStandardMaterial({color:0xe6d4b1,roughness:.8}),iron=new THREE.MeshStandardMaterial({color:0x334c43,metalness:.35,roughness:.6});
 function box(mat,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
 for(let i=0;i<3;i++){
  const x=(i-1)*5.4;
  box(wood,x,.72,0,2.5,.18,.72);box(wood,x,.42,-.28,2.5,.16,.16);box(wood,x,.42,.28,2.5,.16,.16);
  for(const dx of [-1,1])box(iron,x+dx*1.02,.34,0,.13,.7,.13);
  const tableX=x+2.0;box(cream,tableX,.9,-1.9,1.35,.12,1.0);
  for(const dx of [-.5,.5])for(const dz of [-.32,.32])box(iron,tableX+dx,.43,-1.9+dz,.09,.85,.09);
  cafeSeats.push({x:cx+x,z:cz+1.4,group,used:false});
 }
 // Planters and warm decorative lantern posts make the lane feel like a café courtyard.
 for(const x of [-9,9]){
  box(cream,x,.38,2.8,1.15,.75,1.15);
  const post=box(iron,x,2.0,2.8,.13,3.1,.13);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),new THREE.MeshStandardMaterial({color:0xffd58a,emissive:0xffb34d,emissiveIntensity:1.2}));lamp.position.set(x,3.7,2.8);group.add(lamp);
  const light=new THREE.PointLight(0xffc77d,.65,13);light.position.copy(lamp.position);group.add(light);
 }
 group.position.set(cx,heightAt(cx,cz)+.12,cz);scene.add(group);
}
makeCafeSeating(91,11);makeCafeSeating(69,-49);makeCafeSeating(79,-39);

makeCafeSeating(79,-39);
// SPACIOUS JAMMU MARKET DISTRICT — pedestrian plaza, broad roads and clear sidewalks.
const marketPaving=new THREE.MeshStandardMaterial({color:0xb8ad91,roughness:1});
const marketRoad=new THREE.MeshStandardMaterial({color:0x454b4a,roughness:1});
const curbMat=new THREE.MeshStandardMaterial({color:0xe2d9c4,roughness:1});
function marketSlab(mat,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;scene.add(m);return m;}
const marketY=heightAt(72,-20)+.04;
// Broad pedestrian promenade between the food lane and the main road.
marketSlab(marketPaving,82,marketY, -20,42,.16,78);
// Main two-way road runs along the west edge; sidewalks and curbs are separated.
marketSlab(marketRoad,43,marketY-.02,-20,13,.12,88);
marketSlab(curbMat,35.8,marketY+.04,-20,1.1,.22,88);
marketSlab(curbMat,50.2,marketY+.04,-20,1.1,.22,88);
marketSlab(marketPaving,31.8,marketY+.02,-20,6,.16,88);
marketSlab(marketPaving,54.2,marketY+.02,-20,6,.16,88);
// Painted broken centre line.
for(let z=-60;z<22;z+=10)marketSlab(new THREE.MeshStandardMaterial({color:0xe6d9a9}),43,marketY+.06,z, .16,.025,4.5);
// Street trees and benches along the wide promenade.
for(let z=-54;z<=16;z+=14){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,2.3,7),stallMats.wood);trunk.position.set(105,marketY+1.2,z);scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.65,7,6),new THREE.MeshStandardMaterial({color:0x376847,roughness:1}));crown.scale.set(1.25,.75,1);crown.position.set(105,marketY+3,z);scene.add(crown);
}
// Small animated traffic vehicles on the road, with visible wheels and headlights.
const trafficCars=[];
function makeTrafficCar(color,z,speed,lane){
 const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color,roughness:.55,metalness:.15}),glass=new THREE.MeshStandardMaterial({color:0x9dc3ca,roughness:.25,metalness:.1}),tire=new THREE.MeshStandardMaterial({color:0x202323,roughness:1}),lampMat=new THREE.MeshStandardMaterial({color:0xffe3a0,emissive:0xffc45c,emissiveIntensity:.8});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.25,.75,4.0),paint);body.position.y=.85;g.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.75,.8,1.9),glass);cabin.position.set(0,1.55,-.15);g.add(cabin);
 for(const x of [-1,1])for(const zz of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),tire);w.rotation.z=Math.PI/2;w.position.set(x,.48,zz);g.add(w);}
 for(const x of [-.72,.72]){const l=new THREE.Mesh(new THREE.BoxGeometry(.36,.18,.08),lampMat);l.position.set(x,.92,-2.03);g.add(l);}
 g.position.set(43,marketY,z);g.rotation.y=lane>0?0:Math.PI;scene.add(g);trafficCars.push({g,speed,lane});
}
makeTrafficCar(0xc45d43,-56,8,1);makeTrafficCar(0xd8d0b8,-20,6,-1);makeTrafficCar(0x4c7890,18,7,1);
const marketWalkers=[];
function makeMarketWalker(x,z,color,phase){
 const g=new THREE.Group(),skin=new THREE.MeshStandardMaterial({color:0xc99370}),cloth=new THREE.MeshStandardMaterial({color,roughness:.9});
 const body=new THREE.Mesh(new THREE.BoxGeometry(.48,.85,.28),cloth);body.position.y=1.15;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.23,8,7),skin);head.position.y=1.8;g.add(head);
 const legs=[];for(const dx of [-.14,.14]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,.65,.18),stallMats.wood);leg.position.set(dx,.45,0);g.add(leg);legs.push(leg);}
 g.position.set(x,marketY,z);scene.add(g);marketWalkers.push({g,x,z,phase,legs});
}
makeMarketWalker(59,-49,0x8d5b79,0);makeMarketWalker(60,-17,0x557c8c,1.8);makeMarketWalker(96,-4,0xb77b45,3.2);makeMarketWalker(92,-55,0x6b8762,4.4);

function addCafeCustomer(seatIndex,shirtColor){
 const seat=cafeSeats[seatIndex];if(!seat)return;seat.used=true;
 const g=new THREE.Group(),skin=new THREE.MeshStandardMaterial({color:0xc99270}),shirt=new THREE.MeshStandardMaterial({color:shirtColor,roughness:.9});
 const torso=new THREE.Mesh(new THREE.BoxGeometry(.48,.78,.3),shirt);torso.position.y=1.05;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.22,9,8),skin);head.position.y=1.62;g.add(head);
 const customerHair=new THREE.MeshStandardMaterial({color:0x30241f,roughness:1});
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.23,9,7),customerHair);hair.scale.set(1,.55,1);hair.position.set(0,1.78,0);g.add(hair);
 g.position.set(seat.x,marketY,seat.z);scene.add(g);
 const cupMat=new THREE.MeshStandardMaterial({color:0xf0e7d5,roughness:.8});
 const cup=new THREE.Mesh(new THREE.CylinderGeometry(.12,.1,.2,10),cupMat);cup.position.set(seat.x+.55,marketY+.92,seat.z-.35);scene.add(cup);
}
addCafeCustomer(0,0x8d5b79);addCafeCustomer(6,0xb77b45);

// Proper shopping-street displays: grocery shelves, produce crates and clothing rails.
const displayWood=new THREE.MeshStandardMaterial({color:0x765037,roughness:.95});
const displayCream=new THREE.MeshStandardMaterial({color:0xe8d7b5,roughness:.9});
const produceMats=[0xc94e3e,0xe5b84d,0x6b9b55,0xb76b39].map(color=>new THREE.MeshStandardMaterial({color,roughness:.8}));
function displayBox(mat,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function buildGroceryDisplay(){
 const x=112,z=-37,y=heightAt(x,z);
 for(let level=0;level<3;level++){
  displayBox(displayWood,x+5,y+.55+level*1.05,z-1,3.8,.12,.8);
  for(let k=0;k<5;k++){
   const crate=displayBox(displayCream,x+3.55+k*.72,y+.88+level*1.05,z-1,.58,.52,.65);
   const produce=displayBox(produceMats[(k+level)%produceMats.length],x+3.55+k*.72,y+1.18+level*1.05,z-1,.42,.22,.42);
  }
 }
 for(let i=0;i<3;i++)displayBox(displayWood,x+7.3,y+.45+i*.9,z-4,.7,.78,.7);
}
function buildClothingDisplay(){
 const x=112,z=-55,y=heightAt(x,z);
 // Timber rail with hanging colourful garments and folded shawls.
 displayBox(displayWood,x+5,y+2.7,z-1,5.4,.16,.18);
 for(let i=0;i<6;i++){
  const xx=x+2.9+i*.82,cloth=new THREE.MeshStandardMaterial({color:[0x9a5368,0x4d7d72,0xd1a75d,0x7a6b9b,0xb65d45,0x52708a][i],roughness:.95});
  displayBox(displayWood,xx,y+1.75,z-1,.08,1.8,.08);
  displayBox(cloth,xx,y+1.95,z-1,.62,1.25,.12);
 }
 displayBox(displayWood,x+5,y+.7,z-3,4.8,.9,1.1);
 for(let i=0;i<4;i++)displayBox(produceMats[i],x+3.3+i*.95,y+1.2,z-3,.78,.18,.65);
 // Fitting-room cubicle with curtain and a clear entry opening.
 const cx=x+10.2,cz=z-1.2;
 displayBox(displayWood,cx,y+1.45,cz,2.8,2.9,.16);
 displayBox(displayWood,cx-1.4,y+1.45,cz-1.2,.16,2.9,2.4);
 displayBox(displayWood,cx+1.4,y+1.45,cz-1.2,.16,2.9,2.4);
 const curtain=new THREE.MeshStandardMaterial({color:0xb76e78,roughness:1});
 displayBox(curtain,cx-.7,y+1.4,cz-1.15,1.15,2.7,.12);
 const sign=document.createElement('canvas');sign.width=512;sign.height=128;const c=sign.getContext('2d');c.fillStyle='#4d3d43';c.fillRect(0,0,512,128);c.fillStyle='#fff0d0';c.font='bold 48px Georgia';c.textAlign='center';c.fillText('TRY • STYLE • SMILE',256,78);
 const tex=new THREE.CanvasTexture(sign);const board=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.85),new THREE.MeshBasicMaterial({map:tex}));board.position.set(cx,y+3.25,cz+.1);scene.add(board);
 changingRoom={x:cx,z:cz};
}
let changingRoom=null;
buildGroceryDisplay();buildClothingDisplay();
// Extra shoppers carrying visible colourful paper bags along the promenade.
function makeBagShopper(x,z,shirtColor,bagColor,phase){
 const g=new THREE.Group(),skin=new THREE.MeshStandardMaterial({color:0xc99270}),shirt=new THREE.MeshStandardMaterial({color:shirtColor,roughness:.9}),bagmat=new THREE.MeshStandardMaterial({color:bagColor,roughness:.8});
 const torso=new THREE.Mesh(new THREE.BoxGeometry(.5,.85,.3),shirt);torso.position.y=1.15;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.22,9,8),skin);head.position.y=1.8;g.add(head);
 const bag=new THREE.Mesh(new THREE.BoxGeometry(.32,.42,.2),bagmat);bag.position.set(.43,1.0,0);g.add(bag);
 const handle=new THREE.Mesh(new THREE.TorusGeometry(.11,.025,6,10,Math.PI),displayWood);handle.position.set(.43,1.25,0);g.add(handle);
 const legs=[];for(const dx of [-.14,.14]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.15,.65,.17),displayWood);leg.position.set(dx,.43,0);g.add(leg);legs.push(leg);}
 g.position.set(x,marketY,z);scene.add(g);marketWalkers.push({g,x,z,phase,legs});
}
makeBagShopper(88,-43,0x6d8a78,0xb85e47,1.1);
makeBagShopper(101,-13,0x87627f,0xd1a24c,2.7);
makeBagShopper(66,-59,0x597b91,0x547c63,4.0);


// v1.20 — Jammu city-life beautification: heritage promenade, garden court and Tawi ghat.
const jammuWarmStone=new THREE.MeshStandardMaterial({color:0xd7c4a0,roughness:.92});
const jammuIvory=new THREE.MeshStandardMaterial({color:0xf0e8d8,roughness:.86});
const jammuTerracotta=new THREE.MeshStandardMaterial({color:0xa95f49,roughness:.9});
const jammuGreen=new THREE.MeshStandardMaterial({color:0x356b49,roughness:1});
const jammuLeaf=new THREE.MeshStandardMaterial({color:0x6d9b62,roughness:1});
const jammuGold=new THREE.MeshStandardMaterial({color:0xd5b36c,metalness:.25,roughness:.55});
const jammuLampGlass=new THREE.MeshStandardMaterial({color:0xffe2a3,emissive:0xffc66b,emissiveIntensity:1.35});
function jammuBox(parent,mat,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function jammuCylinder(parent,mat,x,y,z,rt,rb,h,n=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
function makeJammuStreetLamp(x,z,y=marketY){
 const g=new THREE.Group();g.position.set(x,y,z);
 jammuCylinder(g,jammuGold,0,1.65,0,.09,.13,3.3,8);
 jammuBox(g,jammuGold,0,3.2,0,.72,.12,.72);
 const lantern=new THREE.Mesh(new THREE.BoxGeometry(.42,.58,.42),jammuLampGlass);lantern.position.y=3.58;g.add(lantern);
 const cap=new THREE.Mesh(new THREE.ConeGeometry(.38,.32,8),jammuTerracotta);cap.position.y=4.02;g.add(cap);
 const light=new THREE.PointLight(0xffd38a,.48,13);light.position.y=3.6;g.add(light);scene.add(g);return g;
}
function makeJammuPlanter(x,z,y=marketY){
 const g=new THREE.Group();g.position.set(x,y,z);
 jammuBox(g,jammuWarmStone,0,.42,0,2.5,.82,2.5);
 jammuBox(g,new THREE.MeshStandardMaterial({color:0x5c4634}),0,.86,0,2.2,.12,2.2);
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5,flower=new THREE.Group();
  const stem=jammuCylinder(flower,jammuGreen,0,.72,0,.045,.06,1.45,6);
  const bloom=new THREE.Mesh(new THREE.SphereGeometry(.3,8,7),new THREE.MeshStandardMaterial({color:[0xe6a5a0,0xf0d28b,0xd4b1d8,0xf4e8d1,0xc77f74][i],roughness:.85}));
  bloom.position.set(0,1.5,0);flower.add(bloom);flower.position.set(Math.cos(a)*.65,.9,Math.sin(a)*.65);g.add(flower);
 }
 scene.add(g);return g;
}
// A broad, softly lit bazaar gateway, inspired by Jammu's warm Dogra-era palette.
{
 const x=82,z=-61,y=heightAt(x,z),g=new THREE.Group();g.position.set(x,y,z);
 jammuBox(g,jammuTerracotta,-6,2.5,0,1.15,5,.9);jammuBox(g,jammuTerracotta,6,2.5,0,1.15,5,.9);
 jammuBox(g,jammuWarmStone,0,4.85,0,14,1.1,1.15);
 jammuBox(g,jammuGold,0,5.55,0,13.2,.13,.3);
 const arch=new THREE.Mesh(new THREE.TorusGeometry(5.2,.2,8,32,Math.PI),jammuGold);arch.position.set(0,3.2,.5);arch.rotation.z=Math.PI;g.add(arch);
 const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=256;
 const c=signCanvas.getContext('2d');c.fillStyle='#783f32';c.fillRect(0,0,1024,256);c.strokeStyle='#e6cb8c';c.lineWidth=12;c.strokeRect(12,12,1000,232);
 c.fillStyle='#fff0d1';c.textAlign='center';c.font='bold 78px Georgia';c.fillText('JAMMU HERITAGE BAZAAR',512,112);
 c.font='bold 34px Arial';c.fillStyle='#e8cc91';c.fillText('DOGRA CULTURE • FOOD • CRAFT',512,180);
 const tex=new THREE.CanvasTexture(signCanvas);tex.colorSpace=THREE.SRGBColorSpace;
 const face=new THREE.Mesh(new THREE.PlaneGeometry(10.5,2.3),new THREE.MeshBasicMaterial({map:tex}));face.position.set(0,4.75,.62);g.add(face);scene.add(g);
}
// Warm lanterns and flower planters define the pedestrian promenade edges without narrowing the walkway.
for(const z of [-52,-34,-16,2,20]){makeJammuStreetLamp(60,z);makeJammuStreetLamp(101,z);}
for(const [x,z] of [[58,-12],[58,6],[98,-12],[98,6],[72,16]])makeJammuPlanter(x,z);
// A small central chowk fountain with a carved stone rim and a softly glowing water bowl.
{
 const x=61,z=14,y=heightAt(x,z)+.08,g=new THREE.Group();g.position.set(x,y,z);
 jammuCylinder(g,jammuWarmStone,0,.35,0,2.7,2.9,.7,16);
 jammuCylinder(g,new THREE.MeshStandardMaterial({color:0x7ab7c0,metalness:.15,roughness:.22,transparent:true,opacity:.88}),0,.73,0,2.15,2.2,.08,16);
 jammuCylinder(g,jammuGold,0,1.05,0,.38,.55,.62,10);
 const jet=new THREE.Mesh(new THREE.ConeGeometry(.16,.85,10),new THREE.MeshStandardMaterial({color:0xc4e9e8,transparent:true,opacity:.72}));jet.position.y=1.7;g.add(jet);
 const light=new THREE.PointLight(0x9edee2,.55,10);light.position.y=1.1;g.add(light);scene.add(g);
}
// Pergola tea garden: shaded tables and benches make the market feel like a place to linger.
{
 const x=101,z=17,y=heightAt(x,z),g=new THREE.Group();g.position.set(x,y,z);
 for(const dx of [-4,4])for(const dz of [-3,3]){
  jammuBox(g,jammuTerracotta,dx,1.8,dz,.24,3.6,.24);
  const ivy=new THREE.Mesh(new THREE.SphereGeometry(.55,8,7),jammuLeaf);ivy.position.set(dx,3.55,dz);g.add(ivy);
 }
 for(let xx=-4;xx<=4;xx+=1)jammuBox(g,jammuWarmStone,xx,3.65,0,.13,.18,6.2);
 for(let zz=-3;zz<=3;zz+=1)jammuBox(g,jammuWarmStone,0,3.65,zz,8.2,.18,.13);
 jammuBox(g,displayWood||jammuTerracotta,0,.72,0,5.6,.18,.9);
 jammuBox(g,displayWood||jammuTerracotta,0,.42,-.35,5.6,.14,.16);
 scene.add(g);
}
// A riverside Tawi viewpoint with steps, railings, flags and a quiet evening lamp court.
{
 const x=-151,z=82,y=heightAt(x,z),g=new THREE.Group();g.position.set(x,y,z);
 const stone=new THREE.MeshStandardMaterial({color:0xc9b99a,roughness:1}),river=new THREE.MeshStandardMaterial({color:0x438e9b,roughness:.24,metalness:.12});
 jammuBox(g,stone,0,.12,0,30,.24,20);
 for(let i=0;i<5;i++)jammuBox(g,stone,0,-.16-i*.34,7+i*2,28-i*2,.22,2);
 jammuBox(g,river,0,-1.35,17,25,.12,6);
 for(const xx of [-13,-9,-5,-1,3,7,11,13]){
  jammuBox(g,jammuGold,xx,1.25,-8,.16,2.5,.16);
 }
 jammuBox(g,jammuGold,0,2.45,-8,27,.18,.18);
 for(const xx of [-11,11]){
  jammuCylinder(g,jammuTerracotta,xx,2.1,-7,.16,.2,4,8);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),jammuLampGlass);lamp.position.set(xx,4.2,-7);g.add(lamp);
 }
 scene.add(g);landmark('Tawi Riverside Viewpoint',x,z,15);
 for(const xx of [-12,12])makeJammuStreetLamp(x+xx,z-5,y);
}
landmark('Jammu Heritage Bazaar Promenade',82,-20,18);
landmark('Heritage Chowk Fountain',61,14,10);
landmark('Dogra Garden Tea Pergola',101,17,9);

// More everyday foot traffic, deliberately spread along the wider pedestrian paths.
makeMarketWalker(58,-4,0x9b6b50,5.2);
makeMarketWalker(92,7,0x557e75,6.4);
makeBagShopper(70,7,0x8a668e,0xd3a54d,7.1);





let sittingAt=null,sitReturnPosition=null;
function interactSeat(){
 if(sittingAt){
   sittingAt.used=false;sittingAt=null;
   if(sitReturnPosition)camera.position.copy(sitReturnPosition);
   sitReturnPosition=null;toast('You got up from the café seat.');return true;
 }
 let nearest=null,best=3.3;
 for(const seat of cafeSeats){const d=Math.hypot(camera.position.x-seat.x,camera.position.z-seat.z);if(d<best&&!seat.used){best=d;nearest=seat;}}
 if(!nearest)return false;
 nearest.used=true;sittingAt=nearest;sitReturnPosition=camera.position.clone();
 camera.position.set(nearest.x,heightAt(nearest.x,nearest.z)+player.height*.78,nearest.z);
 toast('☕ You are seated. Press E to stand up.');return true;
}

// PLAYER'S HOME — enter, cook, eat and sleep in a furnished Jammu home.
const homeGroup=new THREE.Group();
const homeX=-29,homeZ=24,homeY=heightAt(homeX,homeZ)+.15;
const homeMats={wall:new THREE.MeshStandardMaterial({color:0xe1cba5,roughness:1}),trim:new THREE.MeshStandardMaterial({color:0x80563b,roughness:1}),roof:new THREE.MeshStandardMaterial({color:0x9a5140,roughness:1}),glass:new THREE.MeshStandardMaterial({color:0x8fc6d1,roughness:.25,metalness:.1}),floor:new THREE.MeshStandardMaterial({color:0x9b7958,roughness:1}),white:new THREE.MeshStandardMaterial({color:0xf0eadc}),blue:new THREE.MeshStandardMaterial({color:0x557f9a}),metal:new THREE.MeshStandardMaterial({color:0x9da8a8,metalness:.55,roughness:.35}),green:new THREE.MeshStandardMaterial({color:0x537b4c})};
function homeBox(parent,mat,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
// A compact two-room house with a front doorway, windows and pitched voxel roof.
homeBox(homeGroup,homeMats.floor,0,.15,0,15,.3,13);
homeBox(homeGroup,homeMats.wall,0,2.0,-6.25,15,3.7,.5);
homeBox(homeGroup,homeMats.wall,-7.25,2,0,.5,3.7,13);
homeBox(homeGroup,homeMats.wall,7.25,2,0,.5,3.7,13);
homeBox(homeGroup,homeMats.wall,-3.9,2,6.25,7.2,3.7,.5);
homeBox(homeGroup,homeMats.wall,4.1,2,6.25,6.2,3.7,.5);
homeBox(homeGroup,homeMats.trim,0,3.95,-6.25,15,.22,.65);
// Door swings open so the player can walk inside.
const homeDoor=new THREE.Group();homeDoor.position.set(-.35,0,6.0);homeGroup.add(homeDoor);
homeBox(homeDoor,homeMats.trim,.35,1.65,0,.72,3.2,.18);
homeBox(homeDoor,homeMats.roof,.35,1.65,.12,.48,2.7,.06);
const knob=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),homeMats.metal);knob.position.set(.62,1.6,.16);homeDoor.add(knob);
// Roof slabs form a peaked red roof.
const roofL=homeBox(homeGroup,homeMats.roof,-3.8,4.25,0,8.5,.45,14);roofL.rotation.z=-.28;
const roofR=homeBox(homeGroup,homeMats.roof,3.8,4.25,0,8.5,.45,14);roofR.rotation.z=.28;
// Front windows and flower boxes.
for(const x of [-5.4,4.8]){homeBox(homeGroup,homeMats.trim,x,2.35,6.52,2.2,1.65,.2);homeBox(homeGroup,homeMats.glass,x,2.4,6.65,1.85,1.25,.08);homeBox(homeGroup,homeMats.trim,x,1.55,6.78,2.4,.18,.45);}
// Interior living room: rug, sofa, table, lamp and wall art.
homeBox(homeGroup,homeMats.blue,-3.4,.48,-1.8,4.2,.5,1.4);homeBox(homeGroup,homeMats.blue,-3.4,1.15,-2.35,4.2,1.2,.35);
homeBox(homeGroup,homeMats.trim,0,.62,-1.3,2.2,.25,1.5);homeBox(homeGroup,homeMats.white,0,.82,-1.3,1.7,.18,1.1);
homeBox(homeGroup,homeMats.trim,5.4,1.8,-4.9,.15,1.3,1.5);homeBox(homeGroup,homeMats.green,5.3,2.05,-4.9,.1,.8,1.1);
// Kitchen counter, sink, stove and fridge (right-hand room).
homeBox(homeGroup,homeMats.trim,4.8,1.05,1.3,3.6,1.7,1.1);homeBox(homeGroup,homeMats.white,4.8,1.95,1.3,3.8,.16,1.2);
homeBox(homeGroup,homeMats.metal,3.9,2.08,1.25,.8,.12,.7);homeBox(homeGroup,homeMats.metal,5.45,2.08,1.25,.8,.12,.7);
// Clear kitchen details: glowing hob, burners, utensils, shelves and tiled backsplash.
for(const x of [4.55,5.45])for(const z of [1.0,1.48]){
 const burner=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.055,16),new THREE.MeshStandardMaterial({color:0x252a2a,metalness:.55,roughness:.4}));
 burner.position.set(x,2.17,z);homeGroup.add(burner);
}
homeBox(homeGroup,homeMats.white,4.8,2.55,.62,3.5,.65,.16);
for(let j=0;j<3;j++){
 const jar=new THREE.Mesh(new THREE.CylinderGeometry(.16,.17,.42,12),new THREE.MeshStandardMaterial({color:[0xd6b58b,0x9eaa87,0xc58a66][j],roughness:.8}));
 jar.position.set(3.7+j*.72,2.95,.5);homeGroup.add(jar);
}
const kitchenGlow=new THREE.PointLight(0xffe2ad,.38,8);kitchenGlow.position.set(4.8,3.3,1.5);homeGroup.add(kitchenGlow);

const fridge=new THREE.Group();fridge.position.set(6.1,0,3.6);homeGroup.add(fridge);
homeBox(fridge,homeMats.white,0,1.45,0,1.25,2.8,1.15);
const fridgeDoor=new THREE.Group();fridgeDoor.position.set(-.6,2.05,.62);fridge.add(fridgeDoor);
homeBox(fridgeDoor,homeMats.white,.3,-.6,0,.6,1.2,.12);homeBox(fridgeDoor,homeMats.metal,.52,-.55,.1,.06,.55,.08);
// Bedroom: bed, pillow and bedside lamp.
homeBox(homeGroup,homeMats.trim,-4.4,.55,3.4,3.3,.45,4.1);homeBox(homeGroup,homeMats.blue,-4.4,.85,3.4,3.1,.35,3.9);
homeBox(homeGroup,homeMats.white,-4.4,1.12,1.95,2.6,.25,.9);homeBox(homeGroup,homeMats.trim,-6.6,.9,1.5,.5,1.6,.5);

// Soft woven bedside rug, folded throw and little nightstand details.
const bedroomRug=new THREE.Mesh(new THREE.BoxGeometry(4.4,.07,5.1),new THREE.MeshStandardMaterial({color:0x9c765f,roughness:1}));
bedroomRug.position.set(-4.4,.12,3.4);homeGroup.add(bedroomRug);
const rugBorder=new THREE.Mesh(new THREE.BoxGeometry(4.15,.075,4.85),new THREE.MeshStandardMaterial({color:0xd8bd8d,roughness:1}));
rugBorder.position.set(-4.4,.16,3.4);homeGroup.add(rugBorder);
const nightstandBook=new THREE.Mesh(new THREE.BoxGeometry(.55,.09,.72),new THREE.MeshStandardMaterial({color:0x6f536f,roughness:1}));
nightstandBook.position.set(-6.6,1.82,1.5);homeGroup.add(nightstandBook);
const clockFace=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.08,20),new THREE.MeshStandardMaterial({color:0xe6d7b9,roughness:.8}));
clockFace.rotation.x=Math.PI/2;clockFace.position.set(-6.6,1.95,1.12);homeGroup.add(clockFace);
const lamp=new THREE.PointLight(0xffd99a,.7,12);lamp.position.set(-6.5,2.3,1.5);homeGroup.add(lamp);
// A proper bedroom wardrobe, full-length mirror and soft ambient lighting.
homeBox(homeGroup,homeMats.trim,-5.95,1.85,-4.72,1.65,3.5,2.15);
homeBox(homeGroup,homeMats.roof,-5.95,3.65,-4.72,1.85,.22,2.3);
homeBox(homeGroup,homeMats.white,-6.38,1.85,-3.61,.72,3.05,.08);
homeBox(homeGroup,homeMats.white,-5.52,1.85,-3.61,.72,3.05,.08);
for(const x of [-6.18,-5.72]){const handle=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),homeMats.metal);handle.position.set(x,1.85,-3.5);homeGroup.add(handle);}
homeBox(homeGroup,homeMats.trim,-2.55,1.65,-4.5,.12,2.5,1.2);
homeBox(homeGroup,homeMats.glass,-2.48,1.68,-4.5,.08,2.15,.9);
const bedroomGlow=new THREE.PointLight(0xffdca8,.42,10);bedroomGlow.position.set(-4.2,3.1,2.5);homeGroup.add(bedroomGlow);
const bedroomPlantPot=new THREE.Mesh(new THREE.CylinderGeometry(.28,.35,.5,12),homeMats.roof);bedroomPlantPot.position.set(-1.8,.45,4.8);homeGroup.add(bedroomPlantPot);
for(let j=0;j<3;j++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),homeMats.green);leaf.scale.set(.55,1.8,.55);leaf.position.set(-1.8+(j-1)*.18,.95,4.8);homeGroup.add(leaf);}

homeGroup.position.set(homeX,homeY,homeZ);scene.add(homeGroup);

// Visible player character used for third-person sleep/eating moments.
const playerAvatar=new THREE.Group();playerAvatar.scale.setScalar(.76);
const avatarSkin=new THREE.MeshStandardMaterial({color:0xd9a47f,roughness:.9});
const avatarHair=new THREE.MeshStandardMaterial({color:0x30241f,roughness:1});
const avatarTop=new THREE.MeshStandardMaterial({color:0x547d91,roughness:.9});
const avatarBottom=new THREE.MeshStandardMaterial({color:0x34445a,roughness:.9});
function avatarPart(mat,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;playerAvatar.add(m);return m;}
const avatarTorso=avatarPart(avatarTop,0,1.25,0,.72,.9,.38);
const avatarHead=avatarPart(avatarSkin,0,1.95,0,.42,.48,.42);
// Friendly face details so the avatar reads as a character, not a faceless block.
const eyeMat=new THREE.MeshStandardMaterial({color:0x241c19,roughness:.8});
const eyeWhite=new THREE.MeshStandardMaterial({color:0xf7eee0,roughness:.7});
const avatarFace=new THREE.Group();avatarFace.position.set(0,1.95,0);playerAvatar.add(avatarFace);
for(const x of [-.105,.105]){
 const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),eyeWhite);eye.position.set(x,.05,.216);avatarFace.add(eye);
 const pupil=new THREE.Mesh(new THREE.SphereGeometry(.018,8,8),eyeMat);pupil.position.set(x,.045,.246);avatarFace.add(pupil);
}
const smile=new THREE.Mesh(new THREE.BoxGeometry(.105,.018,.018),eyeMat);smile.position.set(0,-.07,.22);avatarFace.add(smile);

const avatarHairCap=avatarPart(avatarHair,0,2.22,-.02,.45,.16,.45);
const longHair=new THREE.Group();playerAvatar.add(longHair);
for(const side of [-1,1]){const strand=new THREE.Mesh(new THREE.BoxGeometry(.16,.72,.2),avatarHair);strand.position.set(side*.2,1.83,-.02);strand.castShadow=true;longHair.add(strand);}
const bun=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),avatarHair);bun.position.set(0,2.25,-.27);bun.castShadow=true;playerAvatar.add(bun);
const fringe=new THREE.Mesh(new THREE.BoxGeometry(.46,.14,.18),avatarHair);fringe.position.set(.08,2.1,.18);fringe.rotation.z=-.22;fringe.castShadow=true;playerAvatar.add(fringe);
const shoesMat=new THREE.MeshStandardMaterial({color:0x34383b,roughness:.85});
const shoeL=new THREE.Mesh(new THREE.BoxGeometry(.3,.18,.46),shoesMat),shoeR=shoeL.clone();
shoeL.position.set(-.2,.08,.04);shoeR.position.set(.2,.08,.04);playerAvatar.add(shoeL,shoeR);
const glasses=new THREE.Group();playerAvatar.add(glasses);
const frameMat=new THREE.MeshStandardMaterial({color:0x292b2c,metalness:.45,roughness:.35});
for(const x of [-.13,.13]){const lens=new THREE.Mesh(new THREE.TorusGeometry(.105,.018,6,16),frameMat);lens.position.set(x,2.0,.225);glasses.add(lens);}
const bridge=new THREE.Mesh(new THREE.BoxGeometry(.1,.025,.025),frameMat);bridge.position.set(0,2.0,.23);glasses.add(bridge);
const scarf=new THREE.Mesh(new THREE.BoxGeometry(.82,.2,.46),new THREE.MeshStandardMaterial({color:0xc58a66,roughness:1}));scarf.position.set(0,1.64,0);playerAvatar.add(scarf);
const cap=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.16,16),new THREE.MeshStandardMaterial({color:0x416a60,roughness:1}));cap.position.set(0,2.34,0);playerAvatar.add(cap);
const shoeBootL=new THREE.Mesh(new THREE.BoxGeometry(.34,.3,.48),new THREE.MeshStandardMaterial({color:0x65462f,roughness:1})),shoeBootR=shoeBootL.clone();shoeBootL.position.set(-.2,.1,0);shoeBootR.position.set(.2,.1,0);playerAvatar.add(shoeBootL,shoeBootR);
const sandalL=new THREE.Mesh(new THREE.BoxGeometry(.32,.09,.45),new THREE.MeshStandardMaterial({color:0x98704a})),sandalR=sandalL.clone();sandalL.position.set(-.2,.06,.02);sandalR.position.set(.2,.06,.02);playerAvatar.add(sandalL,sandalR);
longHair.visible=false;bun.visible=false;fringe.visible=false;glasses.visible=false;scarf.visible=false;cap.visible=false;shoeBootL.visible=shoeBootR.visible=false;sandalL.visible=sandalR.visible=false;
const avatarArmL=avatarPart(avatarSkin,-.48,1.35,0,.2,.72,.22),avatarArmR=avatarPart(avatarSkin,.48,1.35,0,.2,.72,.22);
const avatarLegL=avatarPart(avatarBottom,-.2,.48,0,.25,.8,.3),avatarLegR=avatarPart(avatarBottom,.2,.48,0,.25,.8,.3);
const sleepQuilt=new THREE.Mesh(new THREE.BoxGeometry(1.08,1.55,.14),new THREE.MeshStandardMaterial({color:0x7897a6,roughness:1}));
sleepQuilt.position.set(0,.78,.28);sleepQuilt.castShadow=true;sleepQuilt.visible=false;playerAvatar.add(sleepQuilt);
const quiltFold=new THREE.Mesh(new THREE.BoxGeometry(1.1,.16,.17),new THREE.MeshStandardMaterial({color:0xe4d2ad,roughness:1}));
quiltFold.position.set(0,1.48,.3);quiltFold.visible=false;playerAvatar.add(quiltFold);
const sleepBreathBase=avatarTorso.scale.y;
const zzzCanvas=document.createElement('canvas');zzzCanvas.width=256;zzzCanvas.height=128;
const zctx=zzzCanvas.getContext('2d');zctx.clearRect(0,0,256,128);zctx.font='bold 76px Georgia';zctx.fillStyle='#f3dfaa';zctx.shadowColor='#2b4b4b';zctx.shadowBlur=8;zctx.fillText('Z z z',22,88);
const zzzTexture=new THREE.CanvasTexture(zzzCanvas);
const sleepZzz=new THREE.Sprite(new THREE.SpriteMaterial({map:zzzTexture,transparent:true,depthWrite:false}));
sleepZzz.scale.set(1.35,.68,1);sleepZzz.visible=false;scene.add(sleepZzz);

playerAvatar.visible=false;scene.add(playerAvatar); // Avatar hidden by request: first-person world only, avoids buggy character rendering.
let thirdPerson=false;

const characterPanel=null;
const characterButton=null;
function setAvatarColor(material,inputId){const input=document.getElementById(inputId);if(input)material.color.set(input.value);}
function applyCharacterColors(){
 setAvatarColor(avatarSkin,'skin-color');setAvatarColor(avatarHair,'hair-color');
 setAvatarColor(avatarTop,'top-color');setAvatarColor(avatarBottom,'bottom-color');
}
function openCharacterPanel(open=true){
 if(!characterPanel)return;
 characterPanel.classList.toggle('open',open);characterPanel.setAttribute('aria-hidden',String(!open));
 if(open&&document.pointerLockElement)document.exitPointerLock();
}
characterButton?.addEventListener('click',()=>openCharacterPanel(true));
document.getElementById('character-close')?.addEventListener('click',()=>openCharacterPanel(false));
['skin-color','hair-color','top-color','bottom-color'].forEach(id=>document.getElementById(id)?.addEventListener('input',applyCharacterColors));
const avatarPresets={
 classic:['#d9a47f','#30241f','#547d91','#34445a'],
 sunshine:['#e2b18d','#3a241b','#e0a64e','#42516d'],
 lavender:['#d9a47f','#30241f','#9a7ab5','#4b426b'],
 forest:['#c98f6d','#241c19','#557b58','#4b5141']
};

function updateAvatarStyle(){
 const hair=document.getElementById('hair-style')?.value||'classic';
 avatarHairCap.visible=hair==='classic';longHair.visible=hair==='long';bun.visible=hair==='bun';fringe.visible=hair==='fringe';
 const shoes=document.getElementById('shoe-style')?.value||'sneakers';
 shoeL.visible=shoeR.visible=shoes==='sneakers';shoeBootL.visible=shoeBootR.visible=shoes==='boots';sandalL.visible=sandalR.visible=shoes==='sandals';
 const accessory=document.getElementById('accessory-style')?.value||'none';
 glasses.visible=accessory==='glasses';scarf.visible=accessory==='scarf';cap.visible=accessory==='cap';
}
['hair-style','shoe-style','accessory-style'].forEach(id=>document.getElementById(id)?.addEventListener('change',updateAvatarStyle));
updateAvatarStyle();
document.querySelectorAll('[data-preset]').forEach(btn=>btn.addEventListener('click',()=>{
 const values=avatarPresets[btn.dataset.preset];if(!values)return;
 ['skin-color','hair-color','top-color','bottom-color'].forEach((id,i)=>{const input=document.getElementById(id);if(input)input.value=values[i];});
 applyCharacterColors();toast('✨ Outfit updated!');
}));

let playerAction='idle',actionTimer=null,sleepCameraReturn=null,actionCameraQuaternion=null;
function showAvatarAt(x,y,z,rotation=0){playerAvatar.position.set(x,y,z);playerAvatar.rotation.y=rotation;playerAvatar.visible=false;}
function hideAvatar(){playerAvatar.visible=false;playerAction='idle';}
function resetAvatarPose(){
 playerAvatar.rotation.set(0,0,0);
 avatarTorso.position.set(0,1.25,0);avatarTorso.rotation.set(0,0,0);avatarTorso.scale.set(1,1,1);
 avatarHead.position.set(0,1.95,0);avatarFace.position.set(0,1.95,0);avatarFace.rotation.set(0,0,0);avatarHead.rotation.set(0,0,0);
 avatarArmL.position.set(-.48,1.35,0);avatarArmR.position.set(.48,1.35,0);
 avatarArmL.rotation.set(0,0,0);avatarArmR.rotation.set(0,0,0);
 avatarLegL.position.set(-.2,.48,0);avatarLegR.position.set(.2,.48,0);
 avatarLegL.rotation.set(0,0,0);avatarLegR.rotation.set(0,0,0);
 avatarArmL.rotation.x=avatarArmR.rotation.x=0;
 sleepQuilt.visible=false;quiltFold.visible=false;sleepZzz.visible=false;
 sleepQuilt.rotation.set(0,0,0);sleepQuilt.scale.set(1,1,1);quiltFold.rotation.set(0,0,0);
 avatarHairCap.position.set(0,2.22,-.02);avatarHairCap.rotation.set(0,0,0);
 avatarTorso.scale.y=sleepBreathBase;updateAvatarStyle();
}
function sleepInBed(){
 if(actionTimer)clearTimeout(actionTimer);
 if(document.pointerLockElement)document.exitPointerLock();
 // Bed is in the back-left bedroom: place the avatar directly on the mattress.
 const bx=homeX-4.4,bz=homeZ+3.4,bedTop=homeY+1.025;
 const old=camera.position.clone();sleepCameraReturn=old;actionCameraQuaternion=camera.quaternion.clone();
 showAvatarAt(bx,bedTop+.04,bz,0);playerAction='sleep';
 // A horizontal pose along the bed: head toward the pillow, feet toward the footboard.
 avatarTorso.position.set(0,.34,-.12);avatarTorso.rotation.set(Math.PI/2,0,0);
 avatarHead.position.set(0,.43,-.92);avatarHead.rotation.set(0,0,0);avatarFace.position.copy(avatarHead.position);avatarFace.rotation.copy(avatarHead.rotation);
 avatarHairCap.position.set(0,.69,-.92);avatarHairCap.rotation.set(Math.PI/2,0,0);
 longHair.visible=false;bun.visible=false;fringe.visible=false;glasses.visible=false;cap.visible=false;scarf.visible=false;
 avatarArmL.position.set(-.48,.31,-.08);avatarArmR.position.set(.48,.31,-.08);
 avatarArmL.rotation.set(0,0,-.25);avatarArmR.rotation.set(0,0,.25);
 avatarLegL.position.set(-.2,.28,.78);avatarLegR.position.set(.2,.28,.78);
 avatarLegL.rotation.set(Math.PI/2,0,0);avatarLegR.rotation.set(Math.PI/2,0,0);
 sleepQuilt.position.set(0,.48,.36);sleepQuilt.rotation.set(Math.PI/2,0,0);sleepQuilt.scale.set(.82,.82,.68);sleepQuilt.visible=true;
 quiltFold.position.set(0,.55,-.48);quiltFold.rotation.set(Math.PI/2,0,0);quiltFold.visible=true;
 sleepZzz.visible=true;sleepZzz.position.set(bx+.8,bedTop+1.25,bz-.9);
 camera.position.set(bx+4.8,bedTop+3.6,bz+5.0);camera.lookAt(bx,bedTop+.32,bz);
 player.hunger=5;player.health=5;updateStats();
 toast('🌙 Good night! Your character is tucked in. Press E to wake up.');
 actionTimer=setTimeout(()=>wakeFromBed(true),8500);
}
function wakeFromBed(natural=false){
 if(actionTimer)clearTimeout(actionTimer);actionTimer=null;
 hideAvatar();resetAvatarPose();
 if(sleepCameraReturn)camera.position.copy(sleepCameraReturn);
 if(actionCameraQuaternion)camera.quaternion.copy(actionCameraQuaternion);
 sleepCameraReturn=null;actionCameraQuaternion=null;
 if(natural)toast('☀️ Good morning! You slept well and feel refreshed.');
 else toast('You woke up. Good morning!');
}
function openMealPicker(){
 if(document.pointerLockElement)document.exitPointerLock();
 const old=document.getElementById('meal-picker');if(old)old.remove();
 const meals=[['Rajma Chawal','A warm bowl of Jammu comfort food',2],['Kaladi Kulcha','Golden, crisp Dogra-style kulcha',2],['Paneer Paratha','Stuffed paratha with curd',2],['Vegetable Pulao','Light rice meal',1]];
 const panel=document.createElement('div');panel.id='meal-picker';
 panel.innerHTML=`<div class="meal-card"><button class="meal-close">×</button><small>HOME KITCHEN • MEAL TIME</small><h2>What would you like to eat?</h2><p>Choose a meal. Your character will visibly prepare and eat it.</p>${meals.map((m,i)=>`<button class="meal-choice" data-meal="${i}"><span>🍽️</span><div><b>${m[0]}</b><small>${m[1]}</small></div><em>COOK ↗</em></button>`).join('')}</div>`;
 document.body.appendChild(panel);panel.querySelector('.meal-close').onclick=()=>panel.remove();
 panel.querySelectorAll('[data-meal]').forEach(btn=>btn.onclick=()=>{const meal=meals[Number(btn.dataset.meal)];panel.remove();cookAndEatMeal(meal);});
}
function cookAndEatMeal(meal){
 if(document.pointerLockElement)document.exitPointerLock();const savedCam=camera.position.clone(),savedQuat=camera.quaternion.clone();
 const kitchenX=homeX+4.8,kitchenZ=homeZ+1.3;
 showAvatarAt(kitchenX,homeY+.2,kitchenZ,Math.PI);camera.position.set(kitchenX+4,homeY+3.2,kitchenZ+4);camera.lookAt(kitchenX,homeY+1,kitchenZ);
 playerAction='cooking';toast(`👩‍🍳 Preparing ${meal[0]}…`);
 const steam=new THREE.Group();scene.add(steam);
 for(let i=0;i<7;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.12+i*.025,8,8),new THREE.MeshBasicMaterial({color:0xf5f0e6,transparent:true,opacity:.35}));puff.position.set(kitchenX+(Math.random()-.5)*.6,homeY+2.2+i*.18,kitchenZ);steam.add(puff);}
 if(actionTimer)clearTimeout(actionTimer);
 actionTimer=setTimeout(()=>{
   playerAction='eating';playerAvatar.position.set(homeX-1.7,homeY+.2,homeZ-.8);playerAvatar.rotation.y=0;camera.position.set(homeX+3.5,homeY+3.0,homeZ+3.2);camera.lookAt(homeX-1.7,homeY+1,homeZ-.8);
   toast(`🥘 ${meal[0]} is ready! Your character is eating…`);
   const plate=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.06,16),homeMats.white);plate.position.set(homeX-1.7,homeY+1.0,homeZ-.1);scene.add(plate);
   const food=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),new THREE.MeshStandardMaterial({color:meal[0]==='Rajma Chawal'?0x873d29:0xd8a64d}));food.position.set(homeX-1.7,homeY+1.14,homeZ-.1);scene.add(food);
   avatarArmR.rotation.z=-.8;
   actionTimer=setTimeout(()=>{scene.remove(steam,plate,food);playerAvatar.visible=false;camera.position.copy(savedCam);camera.quaternion.copy(savedQuat);avatarArmR.rotation.z=0;avatarTorso.position.set(0,1.25,0);avatarHead.position.set(0,1.95,0);avatarArmL.position.set(-.48,1.35,0);avatarArmR.position.set(.48,1.35,0);avatarLegL.position.set(-.2,.48,0);avatarLegR.position.set(.2,.48,0);player.hunger=Math.min(5,player.hunger+meal[2]);updateStats();toast(`😋 Enjoyed ${meal[0]}! Hunger restored.`);},4200);
 },2800);
}

let homeDoorOpen=false,fridgeOpen=false,homeInside=false;
function homeDistance(x,z){return Math.hypot(camera.position.x-(homeX+x),camera.position.z-(homeZ+z));}
function interactHome(){
 if(homeDistance(0,7)<5.2){homeDoorOpen=!homeDoorOpen;homeDoor.rotation.y=homeDoorOpen?-1.35:0;homeInside=homeDoorOpen;toast(homeDoorOpen?'🏡 Welcome home! Step inside.':'You closed the front door.');return true;}
 // Kitchen: fridge, counter, hob and sink all accept interaction from a comfortable radius.
 if(homeDistance(6.1,3.6)<3.5){fridgeOpen=!fridgeOpen;fridgeDoor.rotation.y=fridgeOpen?1.35:0;toast(fridgeOpen?'🧊 Fridge opened • Fresh ingredients ready':'Fridge closed.');return true;}
 if(homeDistance(4.8,1.3)<4.2||homeDistance(5.4,2.0)<4.2||homeDistance(3.9,1.25)<3.4){openMealPicker();return true;}
 if(homeDistance(-6.0,-4.7)<3.8){openCharacterPanel(true);toast('👗 Wardrobe opened • Style your character!');return true;}
 if(homeDistance(-4.4,3.4)<4.8){sleepInBed();return true;}
 if(homeDistance(-3.4,-1.8)<4.2){toast('🛋️ Living room • Make yourself at home.');return true;}
 return false;
}


// JAMMU CITY MAP — schematic in-game navigation map with food stops and landmarks.
let activeJammuWaypoint=null;
function openJammuMap(){
 if(document.pointerLockElement)document.exitPointerLock();
 const old=document.getElementById('jammu-map-panel');if(old){old.remove();return;}
 const panel=document.createElement('div');panel.id='jammu-map-panel';
 const places=[
  {name:'Your Home',type:'home',x:-29,z:24,px:19,pz:73,desc:'Your personal house'},
  {name:'Sharma Hotel Baggar Wale',type:'food',x:91,z:11,px:76,pz:54,desc:'Rajma chawal • Main Jewel Chowk'},
  {name:'Pandit Kaladi Kulcha',type:'food',x:69,z:-49,px:65,pz:29,desc:'Kaladi kulcha • Moti Bazar Road'},
  {name:'Jammu Chai & Snacks',type:'food',x:79,z:-39,px:70,pz:35,desc:'Chai and samosa • Old City lane'},
  {name:'Dogra Daily Needs',type:'shop',x:112,z:-37,px:83,pz:43,desc:'Groceries and home essentials'},
  {name:'Pahadi Threads Boutique',type:'shop',x:112,z:-55,px:86,pz:27,desc:'Kurtas, shawls and phulkari'},
  {name:'Raghunath Temple',type:'landmark',x:76,z:-58,px:62,pz:23,desc:'Historic temple district'},
  {name:'Bahu Fort',type:'landmark',x:-104,z:-58,px:13,pz:20,desc:'Bahu Fort heritage trail'},
  {name:'Mansar Lake',type:'nature',x:60,z:58,px:58,pz:84,desc:'Lake and boat ride'},
  {name:'Tawi Riverside Viewpoint',type:'nature',x:-151,z:82,px:29,pz:64,desc:'River steps and evening viewpoints'},
  {name:'Jammu Heritage Bazaar Promenade',type:'landmark',x:82,z:-20,px:76,pz:64,desc:'Lantern-lit pedestrian shopping street'},
  {name:'Heritage Chowk Fountain',type:'nature',x:61,z:14,px:56,pz:70,desc:'Stone fountain and garden seating'},
  {name:'Jammu Ticket Counter',type:'travel',x:0,z:65,px:35,pz:89,desc:'Book bus, train or flight'}
 ];
 panel.innerHTML=`<div class="jammu-map-card"><header><div><small>EXPLORER'S CITY GUIDE</small><h2>Jammu Street Map</h2><p>Find food, landmarks, your home and travel services.</p></div><button class="jammu-map-close">×</button></header>
 <div class="map-legend"><span>🍴 Food</span><span>🏛 Landmark</span><span>🏡 Home</span><span>🚉 Travel</span><span>🌿 Nature</span><span>🛍️ Shops</span></div>
 <div class="jammu-map-canvas"><div class="map-river"></div><div class="map-road road-one"></div><div class="map-road road-two"></div><div class="map-district-label label-old">OLD JAMMU</div><div class="map-district-label label-gandhi">GANDHI NAGAR</div><div class="map-district-label label-canal">CANAL ROAD</div>
 ${places.map((p,i)=>`<button class="map-pin ${p.type}" style="left:${p.px}%;top:${p.pz}%" data-place="${i}" title="${p.name}">${p.type==='food'?'🍴':p.type==='home'?'🏡':p.type==='travel'?'🚉':p.type==='nature'?'🌿':p.type==='shop'?'🛍️':'🏛'}</button>`).join('')}
 <div class="map-north">N ↑</div></div>
 <div class="map-place-list">${places.map((p,i)=>`<button data-place="${i}"><span>${p.type==='food'?'🍴':p.type==='home'?'🏡':p.type==='travel'?'🚉':p.type==='nature'?'🌿':p.type==='shop'?'🛍️':'🏛'}</span><div><b>${p.name}</b><small>${p.desc}</small></div><em>WAYPOINT ↗</em></button>`).join('')}</div>
 <footer>Illustrative in-game street layout • shop and landmark placement is approximate, not a surveyed road map.</footer></div>`;
 document.body.appendChild(panel);
 panel.querySelector('.jammu-map-close').onclick=()=>panel.remove();
 panel.querySelectorAll('[data-place]').forEach(btn=>btn.onclick=()=>{
   const p=places[Number(btn.dataset.place)];activeJammuWaypoint=p;
   const dist=Math.round(Math.hypot(p.x-camera.position.x,p.z-camera.position.z));
   toast(`📍 Waypoint set: ${p.name} • about ${dist} blocks away`);panel.remove();
   let guide=document.getElementById('waypoint-guide');
   if(!guide){guide=document.createElement('div');guide.id='waypoint-guide';document.body.appendChild(guide);}
   guide.textContent=`📍 ${p.name} • ${dist} blocks`;
 });
}
document.querySelector('#jammu-map-button')?.addEventListener('click',openIndiaAtlas);
document.querySelector('#music-button')?.addEventListener('click',()=>musicEnabled?stopAmbientMusic():startAmbientMusic());

// Quick return: a direct route to the player's own home.
function goHomeNow(){
 if(document.pointerLockElement)document.exitPointerLock();
 if(travelPanel){travelPanel.remove();travelPanel=null;}
 const homeSpawnX=homeX,homeSpawnZ=homeZ+12;
 currentRegion='Jammu';
 camera.position.set(homeSpawnX,heightAt(homeSpawnX,homeSpawnZ)+2.2,homeSpawnZ);
 yaw=Math.PI;pitch=0;camera.rotation.set(pitch,yaw,0);
 ownCar.position.set(homeX+5,heightAt(homeX+5,homeZ+15),homeZ+15);
 const hud=document.querySelector('#region');if(hud)hud.textContent='📍 JAMMU • YOUR HOME';
 document.title='Minecraft India — Home';
 toast('🏡 Welcome back home! Press E at the door to enter.');
}
document.querySelector('#home-button')?.addEventListener('click',goHomeNow);

// PLAYER'S PERSONAL JEEP — walk close and press E to drive.
let drivingCar=false,carSpeed=0,carFuel=100;
const ownCar=new THREE.Group();
const carPaint=new THREE.MeshStandardMaterial({color:0x315a43,metalness:.18,roughness:.42});
const carDark=new THREE.MeshStandardMaterial({color:0x20282a,roughness:.9});
const carGlass=new THREE.MeshPhysicalMaterial({color:0x8db9bd,transparent:true,opacity:.48,roughness:.12});
const carChrome=new THREE.MeshStandardMaterial({color:0xb9b9ad,metalness:.65,roughness:.28});
function carPart(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;ownCar.add(m);return m;}
carPart(new THREE.BoxGeometry(4.2,.72,6.1),carPaint,0,1.05,0);
carPart(new THREE.BoxGeometry(3.5,1.35,2.7),carPaint,0,2,-.45);
carPart(new THREE.BoxGeometry(3.18,.88,2.48),carGlass,0,2.1,-.5);
carPart(new THREE.BoxGeometry(3.9,.18,1),carPaint,0,2.83,-.45);
for(const x of [-1.95,1.95])for(const z of [-2.05,2.05]){
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,.42,16),carDark);w.rotation.z=Math.PI/2;w.position.set(x,.75,z);w.castShadow=true;ownCar.add(w);
  const h=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.44,12),carChrome);h.rotation.z=Math.PI/2;h.position.copy(w.position);ownCar.add(h);
}
for(const x of [-1.25,1.25]){
  carPart(new THREE.BoxGeometry(.55,.3,.12),new THREE.MeshBasicMaterial({color:0xffe5a4}),x,1.35,-3.12);
  carPart(new THREE.BoxGeometry(.55,.3,.12),new THREE.MeshBasicMaterial({color:0xc84332}),x,1.35,3.12);
}
const driver=new THREE.Group();
const driverBody=new THREE.Mesh(new THREE.BoxGeometry(.72,.9,.42),new THREE.MeshStandardMaterial({color:0xe1b95f}));driverBody.position.y=1.7;driver.add(driverBody);
const driverHead=new THREE.Mesh(new THREE.SphereGeometry(.31,12,10),new THREE.MeshStandardMaterial({color:0xb77c57}));driverHead.position.set(0,2.35,-.05);driver.add(driverHead);
const driverHair=new THREE.Mesh(new THREE.BoxGeometry(.68,.18,.65),new THREE.MeshStandardMaterial({color:0x29231f}));driverHair.position.set(0,2.61,-.05);driver.add(driverHair);
ownCar.add(driver);ownCar.position.set(7,heightAt(7,25),25);scene.add(ownCar);
const carPrompt=document.createElement('div');carPrompt.id='car-prompt';carPrompt.textContent='🚙 YOUR JEEP • PRESS E TO DRIVE';document.querySelector('#app').appendChild(carPrompt);
function enterCar(){drivingCar=true;toast('You are driving your own jeep! W/S accelerate and reverse • A/D steer • E exit');}
function exitCar(){drivingCar=false;camera.position.set(ownCar.position.x+3,ownCar.position.y+2,ownCar.position.z+3);camera.rotation.set(pitch,yaw,0);toast('You stepped out of your jeep.');}

const spawn={x:0,z:22};
camera.position.set(spawn.x,heightAt(spawn.x,spawn.z)+player.height+0.55,spawn.z);
const initialRegionHud=document.querySelector('#region');if(initialRegionHud)initialRegionHud.textContent='📍 JAMMU • TRIKUTA & CANAL ROAD';
camera.rotation.order='YXZ';
let yaw=0,pitch=-0.12,selected='grass';
camera.rotation.set(pitch,yaw,0);
const inventory={grass:31,dirt:20,stone:16,wood:12,brick:8};
const slots=['grass','dirt','stone','wood','brick'];
const raycaster=new THREE.Raycaster();raycaster.far=6;
const keys={};
function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>toastEl.classList.remove('show'),1800);}
function drawHotbar(){
  hotbarEl.innerHTML='';
  slots.forEach((type,i)=>{const el=document.createElement('div');el.className='slot'+(selected===type?' selected':'');el.innerHTML=`<span class="key">${i+1}</span><span class="block-icon">${icons[type]}</span><small>${inventory[type]}</small>`;hotbarEl.appendChild(el);});
}
function updateStats(){healthEl.textContent='❤ '.repeat(player.health).trim();hungerEl.textContent='🍗 '.repeat(player.hunger).trim();const t=document.querySelector('#thirst');if(t)t.textContent='💧 '.repeat(player.thirst).trim();}
drawHotbar();updateStats();
function requestLock(){
  if(!renderer.domElement.requestPointerLock){toast('Click the game area to enable mouse look.');return;}
  try{
    const result=renderer.domElement.requestPointerLock();
    if(result && typeof result.catch==='function') result.catch(()=>toast('Click inside the game to enable mouse look.'));
  }catch(err){toast('Click inside the game to enable mouse look.');}
}
renderer.domElement.addEventListener('click',()=>{
  if(started&&!locked) requestLock();
});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(started&&!locked)toast('Paused — click the world to continue.');});
document.addEventListener('mousemove',e=>{
  if(!locked)return;
  if(travelBusy&&journeyCameraActive){
    journeyYaw-=e.movementX*.0021;journeyPitch-=e.movementY*.0021;
    journeyPitch=Math.max(-1.05,Math.min(1.05,journeyPitch));
    camera.rotation.set(journeyPitchControl,journeyYawControl,0);
    return;
  }
  yaw-=e.movementX*.0021;pitch-=e.movementY*.0021;
  pitch=Math.max(-Math.PI/2+.02,Math.min(Math.PI/2-.02,pitch));
  camera.rotation.set(pitch,yaw,0);
});

// v1.6 — India Atlas: six playable regions, with the wider national state catalogue.
const indiaStates=[
['Andhra Pradesh','Coming soon'],['Arunachal Pradesh','Coming soon'],['Assam','Coming soon'],['Bihar','Coming soon'],['Chhattisgarh','Coming soon'],['Goa','Coming soon'],['Gujarat','Coming soon'],['Haryana','Coming soon'],['Himachal Pradesh','Playable'],['Jharkhand','Coming soon'],['Karnataka','Coming soon'],['Kerala','Coming soon'],['Madhya Pradesh','Coming soon'],['Maharashtra','Playable'],['Manipur','Coming soon'],['Meghalaya','Coming soon'],['Mizoram','Coming soon'],['Nagaland','Coming soon'],['Odisha','Coming soon'],['Punjab','Playable'],['Rajasthan','Playable'],['Sikkim','Coming soon'],['Tamil Nadu','Coming soon'],['Telangana','Coming soon'],['Tripura','Coming soon'],['Uttar Pradesh','Coming soon'],['Uttarakhand','Coming soon'],['West Bengal','Coming soon'],['Delhi','Playable'],['Jammu & Kashmir','Playable'],['Ladakh','Coming soon']];
const regionAtlas={
 Jammu:{tag:'THE CITY OF TEMPLES',food:'Rajma Chawal • Kaladi Kulcha',festival:'Lohri • Bahu Mela',vibe:'Temple lanes, foothills and lakes'},
 Punjab:{tag:'THE LAND OF FIVE RIVERS',food:'Amritsari Kulcha • Chole',festival:'Baisakhi • Lohri',vibe:'Golden sarovar, bazaars and fields'},
 Delhi:{tag:'THE CAPITAL MOSAIC',food:'Chaat • Chole Bhature',festival:'Diwali • Republic Day',vibe:'Historic avenues, forts and markets'},
 Rajasthan:{tag:'THE DESERT HERITAGE',food:'Dal Baati Churma • Ghewar',festival:'Teej • Pushkar Fair',vibe:'Pink city streets, forts and dunes'},
 Himachal:{tag:'THE HIMALAYAN ESCAPE',food:'Dham • Siddu',festival:'Kullu Dussehra • Losar',vibe:'Pine forests, toy trains and peaks'},
 Kashmir:{tag:'PARADISE IN THE VALLEY',food:'Kahwa • Rogan Josh',festival:'Tulip Festival • Navreh',vibe:'Dal Lake, houseboats and mountains'}
};
function openIndiaAtlas(){
 const existing=document.getElementById('india-atlas');if(existing){existing.remove();return;}
 if(document.pointerLockElement)document.exitPointerLock();
 const panel=document.createElement('div');panel.id='india-atlas';
 const featured=['Jammu','Punjab','Delhi','Rajasthan','Himachal','Kashmir','Maharashtra'];
 const getItem=key=>indiaDestinationCatalog.find(d=>d.key===key)||indiaDestinationCatalog.find(d=>d.name===key);
 let selected=getItem(currentRegion)||getItem('Jammu');
 const iconFor=name=>name==='Jammu'?'🏡':['Delhi','Chandigarh'].includes(name)?'🏙️':['Jammu & Kashmir','Ladakh','Himachal Pradesh','Uttarakhand','Sikkim','Arunachal Pradesh'].includes(name)?'🏔️':['Goa','Kerala','Andaman and Nicobar Islands','Lakshadweep','Puducherry'].includes(name)?'🌊':'📍';
 panel.innerHTML=`<div class="atlas-shell atlas-world-shell">
 <header class="atlas-header"><div><div class="atlas-eyebrow">MINECRAFT INDIA • NATIONAL DESTINATION NETWORK</div><h2>India Map <span>✦</span></h2><p>Choose a state or union territory, pick a city and travel there.</p></div><button class="atlas-close" aria-label="Close">×</button></header>
 <div class="atlas-hero"><div class="atlas-map-art"><div class="atlas-map-label">🇮🇳 INDIA</div><div class="atlas-map-sub">ONE COUNTRY • MANY WORLDS</div><div class="atlas-map-dots">✦　✦　✦　✦　✦</div></div><div class="atlas-hero-copy"><small>YOUR NATIONAL MAP</small><b>36 states & union territories</b><span>Every destination is selectable, with a named arrival hub.</span><em>Six regions currently have detailed custom environments; other destinations open their own regional arrival hubs for gradual expansion.</em></div></div>
 <div class="atlas-section-title"><b>FEATURED WORLDS</b><span>Detailed regions</span></div>
 <div class="atlas-region-grid">${featured.map((key,i)=>`<button class="atlas-region ${key===currentRegion?'current':''}" data-feature="${key}"><span class="atlas-number">0${i+1}</span><b>${key}</b><small>${regionAtlas[key].tag}</small><em>${key===currentRegion?'YOU ARE HERE':'VIEW DESTINATION ↗'}</em></button>`).join('')}</div>
 <div class="atlas-detail atlas-selected-detail"><div><small id="atlas-tag">${selected.name.toUpperCase()} • ${selected.capital.toUpperCase()}</small><h3 id="atlas-name">${selected.name}</h3><p id="atlas-vibe">${selected.vibe}</p></div><div class="atlas-facts"><span>🍲 <b id="atlas-food">${selected.food}</b></span><span>🎉 <b id="atlas-festival">${selected.festival}</b></span><span>🏙️ <b id="atlas-city">${selected.city}</b></span></div><button id="atlas-travel">TRAVEL HERE →</button></div>
 <div class="atlas-section-title"><b>ALL STATES & UNION TERRITORIES</b><span>Search and select any destination</span></div>
 <input id="atlas-search" class="atlas-search" type="search" placeholder="Search state, capital or city…">
 <div class="atlas-state-grid" id="atlas-state-grid">${indiaDestinationCatalog.map(d=>`<button class="atlas-state-card ${d.key===currentRegion?'state-current':''}" data-destination="${d.key}"><span class="atlas-state-icon">${iconFor(d.name)}</span><span class="atlas-state-name">${d.name}</span><small>${d.capital} · ${d.city}</small><em>${['Jammu','Punjab','Delhi','Rajasthan','Himachal','Kashmir'].includes(d.key)?'DETAILED WORLD':'ARRIVAL HUB'}</em></button>`).join('')}</div>
 <footer class="atlas-footer">The six featured regions retain their custom builds. Other states and union territories are now selectable travel destinations with named arrival hubs; their detailed cities, borders and culture will be developed in future expansions.</footer>
 </div>`;
 document.body.appendChild(panel);
 panel.querySelector('.atlas-close').onclick=()=>panel.remove();
 const selectDestination=key=>{
  selected=getItem(key);if(!selected)return;
  panel.querySelectorAll('[data-destination]').forEach(b=>b.classList.toggle('selected',b.dataset.destination===key));
  panel.querySelector('#atlas-tag').textContent=`${selected.name.toUpperCase()} • ${selected.capital.toUpperCase()}`;
  panel.querySelector('#atlas-name').textContent=selected.name;
  panel.querySelector('#atlas-vibe').textContent=selected.vibe;
  panel.querySelector('#atlas-food').textContent=selected.food;
  panel.querySelector('#atlas-festival').textContent=selected.festival;
  panel.querySelector('#atlas-city').textContent=selected.city;
 };
 panel.querySelectorAll('[data-destination]').forEach(btn=>btn.onclick=()=>selectDestination(btn.dataset.destination));
 panel.querySelectorAll('[data-feature]').forEach(btn=>btn.onclick=()=>selectDestination(btn.dataset.feature));
 panel.querySelector('#atlas-search').addEventListener('input',e=>{
  const q=e.target.value.trim().toLowerCase();
  panel.querySelectorAll('[data-destination]').forEach(btn=>{
   const d=getItem(btn.dataset.destination);
   btn.hidden=!!q&&!`${d.name} ${d.capital} ${d.city}`.toLowerCase().includes(q);
  });
 });
 panel.querySelector('#atlas-travel').onclick=()=>{
  const key=selected.key;panel.remove();
  if(key===currentRegion){toast(`You're already exploring ${selected.name}!`);return;}
  showTravelPanel(key);
 };
 selectDestination(selected.key);
}

document.querySelector('#atlas-button')?.addEventListener('click',openIndiaAtlas);


// v1.38 hotfix: reliable live Jammu map overlay (M), separate from pause/atlas controls.
let liveMapPanel=null, liveMapCanvas=null;
function toggleJammuLiveMap(){
 if(liveMapPanel){liveMapPanel.remove();liveMapPanel=null;return;}
 liveMapPanel=document.createElement('section');liveMapPanel.id='live-map-panel';liveMapPanel.className='open';
 liveMapPanel.innerHTML=`<button id="live-map-close" aria-label="Close map">×</button><div class="map-eyebrow">JAMMU VALLEY • LIVE WAYFINDER</div><h2>Find the village paddock 🐄</h2><p>Your marker moves with you. The gold marker shows the farmhouse and animal paddock.</p><div class="map-frame"><canvas id="jammu-live-map-canvas" width="420" height="420"></canvas><div class="map-north">N ↑</div></div><div class="map-legend"><span><i class="map-dot you"></i> You</span><span><i class="map-dot farm"></i> Paddock / cows</span></div><div class="map-directions"><strong id="jammu-map-distance">Calculating…</strong><span id="jammu-map-bearing">Move toward the gold marker.</span></div><small>Map is a schematic guide, not a real-world GPS map. Press M or × to close.</small>`;
 document.body.appendChild(liveMapPanel);liveMapCanvas=liveMapPanel.querySelector('canvas');
 liveMapPanel.querySelector('#live-map-close').onclick=()=>{liveMapPanel.remove();liveMapPanel=null;};
 drawJammuLiveMap();
}
function drawJammuLiveMap(){
 if(!liveMapPanel||!liveMapCanvas)return;const c=liveMapCanvas.getContext('2d'),w=420,h=420;
 c.clearRect(0,0,w,h);c.fillStyle='#d8c99d';c.fillRect(0,0,w,h);
 c.strokeStyle='#a4b18a';c.lineWidth=2;for(let i=0;i<7;i++){c.beginPath();c.moveTo(0,45+i*58);c.bezierCurveTo(130,15+i*58,260,85+i*45,420,35+i*55);c.stroke();}
 c.strokeStyle='#789a9a';c.lineWidth=16;c.beginPath();c.moveTo(20,350);c.bezierCurveTo(120,280,180,330,250,205);c.bezierCurveTo(300,140,355,165,400,60);c.stroke();
 c.strokeStyle='#e9dfc2';c.lineWidth=5;c.beginPath();c.moveTo(35,65);c.lineTo(375,355);c.moveTo(45,370);c.lineTo(370,55);c.stroke();
 const px=camera.position.x,pz=camera.position.z,fx=82,fz=28;
 const mapX=(x)=>Math.max(18,Math.min(402,210+x*1.75)),mapY=(z)=>Math.max(18,Math.min(402,210+z*1.75));
 const ax=mapX(px),ay=mapY(pz),bx=mapX(fx),by=mapY(fz);
 c.strokeStyle='#755d38';c.setLineDash([7,6]);c.lineWidth=3;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.setLineDash([]);
 c.fillStyle='#b68a2f';c.beginPath();c.arc(bx,by,12,0,Math.PI*2);c.fill();c.fillStyle='#fff1bf';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText('🐄',bx,by+6);
 c.fillStyle='#1987c7';c.beginPath();c.arc(ax,ay,10,0,Math.PI*2);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
 const dx=fx-px,dz=fz-pz,dist=Math.hypot(dx,dz),bearing=(Math.atan2(dx,-dz)*180/Math.PI+360)%360;
 const compass=['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing/45)%8];
 liveMapPanel.querySelector('#jammu-map-distance').textContent=`${dist.toFixed(1)} blocks to paddock`;
 liveMapPanel.querySelector('#jammu-map-bearing').textContent=`Head ${compass} • target X 82, Z 28 • blue dot is your live position`;
}

document.addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(travelBusy){e.preventDefault();return;}
  if(e.code.startsWith('Digit')){const n=Number(e.code.slice(5))-1;if(slots[n]){selected=slots[n];drawHotbar();}}
  if(e.code==='Space'&&!travelBusy&&player.onGround){player.velocity.y=8.2;player.onGround=false;}
  if(e.code==='KeyC'&&started&&!travelBusy){craftingPanel.classList.toggle('open');refreshCrafting();if(document.pointerLockElement)document.exitPointerLock();return;}
  if(e.code==='KeyM'&&started&&!travelBusy){e.preventDefault();e.stopPropagation();toggleJammuLiveMap();return;}
  if(e.code==='KeyK'&&started&&!travelBusy){openIndiaAtlas();return;}
  if(e.code==='KeyH'&&started&&!travelBusy){goHomeNow();return;}
  if(e.code==='KeyR'&&started&&!travelBusy){setWeather(weatherMode==='clear'?'rain':'clear');weatherTimer=0;}
  if(e.code==='KeyE'&&started){
    if(playerAction==='sleep'){wakeFromBed(false);return;}
    else if(boating){leaveBoat();}
    else if(interactSeat()){}
    else if(interactChangingRoom()){}
    else if(interactRajmaStall()){}
    else if(interactHome()){}
    else if(drivingCar){exitCar();}
    else if(Math.hypot(camera.position.x-ownCar.position.x,camera.position.z-ownCar.position.z)<6){enterCar();}
    else if(nearbyTravelDesk()){showTravelPanel();}
    else if(Math.hypot(camera.position.x-boatman.position.x,camera.position.z-boatman.position.z)<7||Math.hypot(camera.position.x-boat.position.x,camera.position.z-boat.position.z)<6){boardBoat();}
    else if(nearbyAirport()){showAirportExperience();}
    else{toast('Find your jeep, the ticket counter, or the boat uncle.');}
  }
  if(e.code==='Escape'&&started&&!locked)startScreen.style.display='flex';
});
document.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('contextmenu',e=>e.preventDefault());
function hitBlock(){raycaster.setFromCamera(new THREE.Vector2(0,0),camera);const hits=raycaster.intersectObjects([...worldMeshes,...blockMeshes.values()],false);return hits.find(h=>h.object.isInstancedMesh?h.object.userData.blocks[h.instanceId]:h.object.userData)||null;}
function mine(){
  const hit=hitBlock();if(!hit)return;
  const b=hit.object.isInstancedMesh?hit.object.userData.blocks[hit.instanceId]:hit.object.userData;
  if(b.y<=0)return;
  const type=removeHit(hit);
  if(type in inventory){inventory[type]=Math.min(99,inventory[type]+1);drawHotbar();}
  toast(`Collected ${type} block`);
}
function place(){
  const hit=hitBlock();if(!hit)return;
  if(inventory[selected]<=0){toast(`No ${selected} blocks left`);return;}
  const b=hit.object.isInstancedMesh?hit.object.userData.blocks[hit.instanceId]:hit.object.userData;
  const p=new THREE.Vector3(b.x,b.y,b.z).add(hit.face.normal);
  const x=Math.round(p.x),y=Math.round(p.y),z=Math.round(p.z);
  if(camera.position.distanceTo(new THREE.Vector3(x,y,z))<1.8)return;
  addBlock(x,y,z,selected);inventory[selected]--;drawHotbar();
}
document.addEventListener('mousedown',e=>{if(!locked)return;if(e.button===0)mine();if(e.button===2)place();});

let hungerTimer=0,damageTimer=0;
function indiaDistrictAt(x,z){
 const hub=destinationHubLabels.find(p=>Math.hypot(x-p.x,z-p.z)<34);if(hub)return `${hub.name.toUpperCase()} • ${hub.key.toUpperCase()}`;
 if(x>490&&z>115&&z<260)return 'KASHMIR • DAL LAKE';
 if(x>280&&x<485&&z>95&&z<270)return 'HIMACHAL PRADESH • SHIMLA / MANALI';
 if(x>480&&x<690&&z>-100&&z<115)return 'RAJASTHAN • JAIPUR';
 if(x>270&&x<490&&z>-100&&z<100)return 'DELHI • NEW DELHI';
 if(x>175&&x<270&&z>-65&&z<85)return 'PUNJAB • AMRITSAR';
 if(x<175)return 'JAMMU • JAMMU REGION';
 return null;
}
function update(dt){
  if(playerAction==='sleep'){const breathe=1+Math.sin(clock.elapsedTime*1.35)*.012;avatarTorso.scale.y=sleepBreathBase*breathe;sleepQuilt.scale.y=breathe;sleepZzz.position.y=homeY+2.55+Math.sin(clock.elapsedTime*1.2)*.08;}
  // Keep the selected waypoint live every frame, independent of opening the map again.
  if(activeJammuWaypoint){
    const dx=activeJammuWaypoint.x-camera.position.x;
    const dz=activeJammuWaypoint.z-camera.position.z;
    const distance=Math.round(Math.hypot(dx,dz));
    const ns=dz< -2?'N':dz>2?'S':'';
    const ew=dx>2?'E':dx< -2?'W':'';
    const direction=ns+ew||'HERE';
    const guide=document.getElementById('waypoint-guide');
    if(guide)guide.textContent=distance<=3?`📍 ${activeJammuWaypoint.name} • YOU'RE HERE`:`📍 ${activeJammuWaypoint.name} • ${distance} blocks • ${direction}`;
  }
  const district=indiaDistrictAt(camera.position.x,camera.position.z);
  const regionHud=document.querySelector('#region');
  if(regionHud&&district)regionHud.textContent='📍 '+district;
  if(!locked)return;
  if(travelBusy){playerAvatar.visible=false;keys.KeyW=keys.KeyA=keys.KeyS=keys.KeyD=false;return;}
  if(sittingAt){playerAvatar.visible=false;keys.KeyW=keys.KeyA=keys.KeyS=keys.KeyD=false;return;}
  terminalPeople.forEach(p=>{const t=clock.elapsedTime*.28+p.phase;p.g.position.x=p.x+Math.sin(t)*p.r;p.g.position.z=p.z+Math.cos(t*.72)*p.r*.55;p.g.rotation.y=Math.atan2(Math.cos(t),-Math.sin(t*.72)*.4);});
  trafficCars.forEach(car=>{car.g.position.z+=car.speed*dt;if(car.g.position.z>28)car.g.position.z=-68;if(car.g.position.z< -68)car.g.position.z=28;});
  marketWalkers.forEach(w=>{const t=clock.elapsedTime*.42+w.phase;w.g.position.x=w.x+Math.sin(t)*2.1;w.g.position.z=w.z+Math.cos(t*.7)*3.2;w.legs[0].rotation.x=Math.sin(t*3)*.28;w.legs[1].rotation.x=-Math.sin(t*3)*.28;w.g.rotation.y=Math.atan2(Math.cos(t)*2.1,-Math.sin(t*.7)*2.2);});
  if(drivingCar){
    playerAvatar.visible=false;
    const accel=keys.KeyW?13:keys.KeyS?-9:0;
    carSpeed=THREE.MathUtils.damp(carSpeed,accel,keys.KeyW||keys.KeyS?1.5:2.8,dt);
    if(keys.KeyA)ownCar.rotation.y+=dt*1.55*Math.max(.35,Math.abs(carSpeed)/9);
    if(keys.KeyD)ownCar.rotation.y-=dt*1.55*Math.max(.35,Math.abs(carSpeed)/9);
    const f=new THREE.Vector3(Math.sin(ownCar.rotation.y),0,-Math.cos(ownCar.rotation.y));
    ownCar.position.addScaledVector(f,carSpeed*dt);
    ownCar.position.x=THREE.MathUtils.clamp(ownCar.position.x,-78,720);ownCar.position.z=THREE.MathUtils.clamp(ownCar.position.z,-180,300);
    ownCar.position.y=currentRegion==='Punjab'?3:heightAt(Math.round(ownCar.position.x),Math.round(ownCar.position.z));
    carFuel=Math.max(0,carFuel-Math.abs(carSpeed)*dt*.012);
    const follow=new THREE.Vector3(ownCar.position.x-Math.sin(ownCar.rotation.y)*8,ownCar.position.y+4.3,ownCar.position.z+Math.cos(ownCar.rotation.y)*8);
    camera.position.lerp(follow,Math.min(1,dt*5));camera.lookAt(ownCar.position.x,ownCar.position.y+1.6,ownCar.position.z);
    carPrompt.classList.add('visible');carPrompt.textContent=`🚙 JEEP • ${Math.round(Math.abs(carSpeed)*3.6)} KM/H • FUEL ${Math.round(carFuel)}% • E EXIT`;return;
  }
  if(boating){playerAvatar.visible=false;return;}
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const move=new THREE.Vector3();
  if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
  if(move.lengthSq()>0)move.normalize();
  camera.position.addScaledVector(move,(keys.ShiftLeft||keys.ShiftRight?7.2:5.0)*dt);
  player.velocity.y-=21*dt;camera.position.y+=player.velocity.y*dt;
  const ground=heightAt(Math.round(camera.position.x),Math.round(camera.position.z))+player.height+.52;
  if(camera.position.y<ground){camera.position.y=ground;player.velocity.y=0;player.onGround=true;}else player.onGround=false;
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,-122,760);
  
camera.position.z=THREE.MathUtils.clamp(camera.position.z,-210,330);
if(playerAction!=='sleep'&&!characterPanel?.classList.contains('open')){
  playerAvatar.visible=thirdPerson;
  if(thirdPerson){
    // Keep the avatar a little ahead of the first-person camera, but sample
    // ground height at the avatar's exact coordinates to prevent terrain clipping.
    const fwd=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
    const ax=camera.position.x+fwd.x*5.6,az=camera.position.z+fwd.z*5.6;
    const floorY=heightAt(Math.round(ax),Math.round(az));
    playerAvatar.position.set(ax,floorY+.025,az);
    playerAvatar.rotation.set(0,yaw,0);
    const walkPhase=(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD)?clock.elapsedTime*10:0;
    avatarArmL.rotation.x=Math.sin(walkPhase)*.48;avatarArmR.rotation.x=-Math.sin(walkPhase)*.48;
    avatarLegL.rotation.x=-Math.sin(walkPhase)*.38;avatarLegR.rotation.x=Math.sin(walkPhase)*.38;
  }
}

  const seatNear=cafeSeats.some(seat=>Math.hypot(camera.position.x-seat.x,camera.position.z-seat.z)<3.5);
  const shopNear=jammuFoodShops.some(shop=>Math.hypot(camera.position.x-shop.x,camera.position.z-shop.z)<9);
  const changingNear=changingRoom&&Math.hypot(camera.position.x-changingRoom.x,camera.position.z-changingRoom.z)<5;
  if(changingNear){carPrompt.classList.add('visible');carPrompt.textContent='👗 FITTING ROOM • PRESS E TO CHANGE';}
  else if(seatNear&&!sittingAt){carPrompt.classList.add('visible');carPrompt.textContent='🪑 CAFÉ SEATING • PRESS E TO SIT';}
  else if(sittingAt){carPrompt.classList.add('visible');carPrompt.textContent='☕ RELAXING • PRESS E TO STAND';}
  else if(shopNear){carPrompt.classList.add('visible');carPrompt.textContent='🗣️ SHOPKEEPER • PRESS E TO TALK / SHOP';}
  const homeNear=Math.hypot(camera.position.x-homeX,camera.position.z-homeZ)<15;
  carPrompt.classList.toggle('visible',homeNear||Math.hypot(camera.position.x-ownCar.position.x,camera.position.z-ownCar.position.z)<7);
  if(!changingNear&&!seatNear&&!shopNear&&!sittingAt){if(homeNear&&!drivingCar)carPrompt.textContent='🏡 HOME • BED: E SLEEP · WARDROBE: E STYLE · KITCHEN: E COOK / FRIDGE: E OPEN';else if(!drivingCar)carPrompt.textContent='🚙 YOUR JEEP • PRESS E TO DRIVE';}
  const uncleNear=Math.hypot(camera.position.x-boatman.position.x,camera.position.z-boatman.position.z)<9;
  boatmanLabel.classList.toggle('visible',uncleNear||boating);
  const carNear=Math.hypot(camera.position.x-ownCar.position.x,camera.position.z-ownCar.position.z)<7;
  carPrompt.classList.toggle('visible',(carNear||homeNear)&&!drivingCar);
  for(const place of landmarks){
    if(discoveredLandmarks.has(place.name)) continue;
    if(Math.hypot(camera.position.x-place.x,camera.position.z-place.z)<place.radius){
      discoveredLandmarks.add(place.name);
      const discoveryHud=document.querySelector('#discoveries');
      if(discoveryHud) discoveryHud.textContent=`🧭 Heritage trail • ${discoveredLandmarks.size}/${landmarks.length} discovered`;
      toast(`📍 Discovered: ${place.name}`);if(typeof refreshJournal==='function')refreshJournal();
    }
  }
  hungerTimer+=dt;
  if(hungerTimer>45){hungerTimer=0;player.hunger=Math.max(0,player.hunger-1);updateStats();}
  if(player.hunger===0){damageTimer+=dt;if(damageTimer>14){damageTimer=0;player.health=Math.max(0,player.health-1);updateStats();if(player.health===0){player.health=5;player.hunger=5;camera.position.set(spawn.x,heightAt(spawn.x,spawn.z)+player.height+.55,spawn.z);updateStats();toast('You rested at the valley camp and recovered.');}}}
}
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);const elapsed=clock.elapsedTime;update(dt);updateAmbient(dt,elapsed);updateLake(dt,elapsed);updateSky(elapsed);updateWorldFarm();updateVillageAnimals();drawJammuLiveMap();updatePaddockWaypointHud();renderer.render(scene,camera);}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
