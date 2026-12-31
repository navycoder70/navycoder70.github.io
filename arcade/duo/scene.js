import * as T from "./three.module.min.js";

// Keep the orthographic camera and accessible button grid on one projection.
const width=8.8, height=8.2, tilt=.88;
const picker = new T.Raycaster();
const targets = [];
let inFlight = false;
export function pickSquare(stage, x, y) {
  if(stage !== current || inFlight) return;
  const rect = renderer.domElement.getBoundingClientRect();
  picker.setFromCamera({
    x:2*(x-rect.left)/rect.width-1,
    y:1-2*(y-rect.top)/rect.height
  },camera);
  const hit=picker.intersectObjects(targets,true)[0];
  if(hit) return hit.object.parent.userData.square;
}
const model = new Map(), pool = [], tiles = [];
let renderer, scene, camera, frame;
const material = (color, roughness=.42, metalness=.06) =>
  new T.MeshStandardMaterial({color,roughness,metalness});
const brass = material(0xe0a34d,.3,.5);
const ink = material(0x13202e);
const stone = {w:material(0xffebc6,.32),b:material(0x25394b,.31,.14)};
function part(parent, geometry, mat, x=0, y=0, z=0) {
  const obj = new T.Mesh(geometry,mat);
  obj.position.set(x,y,z);
  obj.castShadow = obj.receiveShadow = true;
  parent.add(obj);
  return obj;
}
function piece(kind,color) {
  const key = color + kind;
  if (model.has(key)) return model.get(key).clone();
  const g = new T.Group(), body = stone[color];
  const lathe = (profile,m=body) => part(g,new T.LatheGeometry(
    profile.map(([height,radius])=>new T.Vector2(radius,height)),40),m);
  const ball = (y,r,x=0,z=0,m=body) => part(g,new T.SphereGeometry(r,28,18),m,x,y,z);
  const box = (x,y,z,w,h,d,m=body) => part(g,new T.BoxGeometry(w,h,d),m,x,y,z);
  const ring = (y,r,t,m=brass) => {
    const o=part(g,new T.TorusGeometry(r,t,8,40),m,0,y);
    o.rotation.x=Math.PI/2;
  };
  lathe([[0,0],[0,.33],[.035,.375],[.085,.375],[.115,.36],[.15,.32],[.175,.34],[.21,.32],[.24,.255],[.25,0]]);
  ring(.105,.357,.016);
  if(kind==="n"){
    // A carved mane, sloped nose and two ears in side profile.
    const shape=new T.Shape();
    const contour=[[-.26,.22],[-.3,.51],[-.24,.83],[-.1,1.01],[.02,1.14],[.06,.99],[.16,.94],[.35,.68],[.31,.58],[.23,.56],[.08,.65],[.01,.58],[.19,.36],[.24,.22]];
    contour.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
    part(g,new T.ExtrudeGeometry(shape,{depth:.21,bevelThickness:.045,bevelSize:.035,bevelSegments:3}),body,0,0,-.105);
    for(const z of [-.154,.154])ball(.86,.041,.093,z,color==="w"?ink:brass);
    for(let i=0;i<5;i++)box(-.25+.014*i*i,.52+.11*i,0,.12,.058,.35,brass).rotation.z=-.18*i;
    g.rotation.y=color==="w"?-.34:Math.PI-.34;
  }else if(kind==="r"){
    lathe([[.21,.29],[.29,.27],[.62,.237],[.69,.295],[.73,.313],[.79,.313],[.8,0]]);
    ring(.66,.278,.021);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      box(.241*Math.sin(a),.855,.241*Math.cos(a),.177,.15,.127).rotation.y=a;
    }
    lathe([[.798,0],[.798,.152],[.81,.152],[.81,0]],color==="b"?ink:brass);
  }else{
    const h={p:.52,b:.72,k:.82,q:.75}[kind];
    lathe([[.215,.28],[.27,.245],[.32,.195],[.42,.153],[h-.07,.129],[h,.18],[h+.03,.258],[h+.074,.258],[h+.1,.17],[h+.1,0]]);
    ring(h+.024,.23,.021);
    if(kind==="p")ball(h+.245,.216);
    if(kind==="b"){
      lathe([[.8,.12],[.9,.21],[.97,.218],[1.08,.16],[1.23,0]]);
      ball(1.22,.067,0,0,brass);
      box(.045,1.065,.16,.037,.25,.055,color==="w"?ink:brass).rotation.z=-.45;
    }
    if(kind==="q"){
      lathe([[.83,.15],[.89,.23],[.96,.247],[1.035,.27],[1.035,0]]);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        const spike=part(g,new T.ConeGeometry(.095,.215,6),body,.236*Math.sin(a),1.05,.236*Math.cos(a));
        spike.rotation.x=Math.cos(a)*.45;spike.rotation.z=-Math.sin(a)*.45;
        ball(1.16,.044,.28*Math.sin(a),.28*Math.cos(a),brass);
      }
      ball(1.07,.118,0,0,brass);
    }
    if(kind==="k"){
      lathe([[.9,.155],[1,.25],[1.075,.27],[1.15,.19],[1.17,0]]);
      ring(1.03,.251,.023);
      box(0,1.31,0,.105,.39,.105,brass);box(0,1.338,0,.347,.1,.105,brass);
      box(0,1.34,.056,.074,.074,.025,brass);
    }
  }
  if(kind==="p")g.scale.setScalar(.79);
  g.scale.y *= .85;
  model.set(key,g);
  return g.clone();
}
function init() {
  const canvas=document.createElement("canvas");
  const gl=canvas.getContext("webgl2",{antialias:true,alpha:true,preserveDrawingBuffer:true});
  if(!gl)throw Error("WebGL2");
  renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true,preserveDrawingBuffer:true});
  canvas.setAttribute("aria-hidden","true");
  scene=new T.Scene();
  camera=new T.OrthographicCamera(-width/2,width/2,height/2,-height/2,.1,50);
  camera.position.set(0,20*tilt,20*Math.sqrt(1-tilt*tilt));
  camera.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(0xfff7ef,0xcab8ab,1.67));
  const sun=new T.DirectionalLight(0xffefd8,2.16);
  sun.position.set(-4,10,3);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:26});
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;sun.shadow.bias=-.0003;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.add(sun);
  const rim=new T.DirectionalLight(0xb6dcff,2.2);
  rim.position.set(2,3,-5);
  scene.add(rim);
  // Laminated walnut frame with two narrow brass inlays.
  for (const [size,y,h,m] of [[8.48,-.34,.14,ink],[8.55,-.248,.045,brass],[8.6,-.139,.19,material(0x663923)],[8.4,-.045,.02,brass],[8.34,-.036,.015,material(0x432619)],[8.07,-.027,.018,brass]])
    part(scene,new T.BoxGeometry(size,h,size),m,0,y);
  const tile=new T.BoxGeometry(.999,.06,.999);
  const shade=document.createElement("canvas");shade.width=shade.height=96;
  const ctx=shade.getContext("2d"),grad=ctx.createRadialGradient(48,48,15,48,48,48);
  grad.addColorStop(0,"#000b");grad.addColorStop(.5,"#0006");grad.addColorStop(1,"#0000");
  ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false});
  const ground=new T.PlaneGeometry(1.03,1.03);
  for(let i=0;i<64;i++){
    const cell=part(scene,tile,material(0xffffff,.67),i%8-3.5,-.03,(i>>3)-3.5);
    cell.castShadow=false;
    tiles.push(cell);
    const shadow=new T.Mesh(ground,mat);shadow.rotation.x=-Math.PI/2;
    const slot=new T.Group();slot.add(shadow);scene.add(slot);pool.push(slot);
  }
}
let current;
const resize=new ResizeObserver(()=>{if(current?.isConnected)draw()});
function draw(){
  const w=Math.min(1550,Math.ceil(current.clientWidth*Math.min(2,window.devicePixelRatio+0.5)));
  if(!w)return;
  if(renderer.domElement.width!==w)renderer.setSize(w,Math.round(w*height/width),false);
  renderer.render(scene,camera);
}
export function paint(stage, move, motion, onLoss){
  if(!renderer)init();
  if(renderer.getContext().isContextLost())throw Error("Context lost");
  renderer.domElement.onwebglcontextlost=onLoss;
  cancelAnimationFrame(frame);
  resize.disconnect();current=stage;
  stage.style.aspectRatio = width+" / "+height;
  stage.style.setProperty("--files", (50-400/width)+"%");
  stage.style.setProperty("--ranks", (50-400*tilt/height)+"%");
  targets.length=0;
  stage.append(renderer.domElement);
  stage.classList.add("volume");
  const squares=[...stage.querySelectorAll("[data-sq]")];
  let moving=0;
  const flights=[];
  for(const [i,el] of squares.entries()){
    const c=el.classList;
    tiles[i].material.color.setHex(c.contains("danger")?0xd85440:c.contains("selected")?0xffb636:
      c.contains("dark")?0x885334:0xe4cc9d);
    const icon=el.querySelector(".piece");
    if(!icon)continue;
    const slot=pool[moving++], color=icon.classList.contains("w")?"w":"b";
    const key=color+icon.dataset.kind;
    if(slot.name!==key){
      if(slot.children[1])slot.remove(slot.children[1]);
      slot.name=key;slot.add(piece(icon.dataset.kind,color));
    }
    slot.visible=true;
    slot.children[1].userData.square=el.dataset.sq;
    targets.push(slot.children[1]);
    const end=tiles[i].position.clone();end.y=.006;slot.position.copy(end);
    slot.children[1].position.y=0;
    if(!motion || !move)continue;
    const to=el.dataset.sq;
    let from=to===move.to?move.from:null;
    if(move.piece==="k" && move.from[0]==="e" && to[1]===move.to[1]){
      if(move.to[0]==="g" && to[0]==="f")from="h"+to[1];
      if(move.to[0]==="c" && to[0]==="d")from="a"+to[1];
    }
    if(from){
      const origin=tiles[squares.findIndex(el=>el.dataset.sq===from)].position;
      flights.push({slot,end,origin});
    }
  }
  for(let i=moving;i<pool.length;i++)pool[i].visible=false;
  resize.observe(stage);
  inFlight=flights.length>0;
  if(!inFlight){draw();return}
  const start=performance.now();
  function tick(now){
    if(!stage.isConnected)return;
    const u=Math.min(1,Math.max(0,(now-start)/240));
    for(const {slot,end,origin} of flights){
      slot.position.lerpVectors(origin,end,u*u*(3-2*u));slot.position.y=.006;
      slot.children[1].position.y=4*u*(1-u)*(move.piece==="n" ? .48 : .21);
    }
    draw();
    if(u<1)frame=requestAnimationFrame(tick);
    else inFlight=false;
  }
  tick(start);
}
