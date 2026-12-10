import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, TorusGeometry, CylinderGeometry, CapsuleGeometry, MeshStandardMaterial, AmbientLight, DirectionalLight, SRGBColorSpace } from 'three';
import { animate } from 'motion';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let renderer, rig, camera, world, slot, observer, tilt, card, attempted=false;
function draw(){if(renderer&&slot?.isConnected)renderer.render(world,camera);}
function size(){
 if(!slot||!renderer)return;
 const w=slot.clientWidth,h=slot.clientHeight;
 if(!w||!h)return;
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
}
function init(){
 if(renderer)return true;
 if(attempted)return false;attempted=true;
 try{const canvas=document.createElement("canvas");const context=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});if(!context)return false;renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:"low-power"});}catch{return false;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=SRGBColorSpace;renderer.setClearColor(0,0);
 renderer.domElement.addEventListener('webglcontextlost',()=>{slot?.classList.remove('has-3d');renderer.domElement.remove();});
 world=new Scene();camera=new PerspectiveCamera(36,1,.1,30);camera.position.set(0,0,7.2);
 rig=new Group();rig.rotation.set(-.3,-.35,-.13);world.add(rig);
 const gold=new MeshStandardMaterial({color:0xd59942,metalness:.56,roughness:.32});
 const satin=new MeshStandardMaterial({color:0x3d3831,metalness:.48,roughness:.45});
 const face=new MeshStandardMaterial({color:0x222222,metalness:.05,roughness:.6});
 const edge=new Mesh(new TorusGeometry(1.03,.11,16,72),gold);rig.add(edge);
 const back=new Mesh(new CylinderGeometry(1.05,1.06,.26,72),satin);back.rotateX(Math.PI/2);rig.add(back);
 const dial=new Mesh(new CylinderGeometry(.925,.925,.07,72),face);dial.rotateX(Math.PI/2);dial.position.z=.145;rig.add(dial);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  const mark=new Mesh(new CapsuleGeometry(.017,i%3===0?.105:.048,3,7),gold);
  mark.position.set(Math.sin(a)*.76,Math.cos(a)*.76,.19);mark.rotation.z=-a;rig.add(mark);
 }
 const hand=new Mesh(new CapsuleGeometry(.029,.41,4,9),gold);hand.position.set(.125,.19,.21);hand.rotation.z=-.57;rig.add(hand);
 const pin=new Mesh(new CylinderGeometry(.075,.075,.038,20),gold);pin.rotateX(Math.PI/2);pin.position.z=.23;rig.add(pin);
 world.add(new AmbientLight(0xffebd7,1.65));
 for(const [rgb,power,x,y,z] of [[0xffddb1,4,0,4,5],[0xa7bcda,2.5,-4,1,3],[0xffbd69,1.5,3,-2,1]]){
  const light=new DirectionalLight(rgb,power);light.position.set(x,y,z);world.add(light);
 }
 observer=new ResizeObserver(size);return true;
}
function lean(x,y){
 tilt?.stop();if(reduced.matches)return;
 const fromX=rig.rotation.x,fromY=rig.rotation.y;
 tilt=animate(0,1,{duration:.32,ease:[.2,.75,.25,1],onUpdate:p=>{rig.rotation.x=fromX+(x-fromX)*p;rig.rotation.y=fromY+(y-fromY)*p;draw();}});
}
function update(){
 const next=document.querySelector('.scene-slot');
 if(!next){observer?.disconnect();slot=null;return;}
 if(slot===next)return;
 if(!init()){
  slot=next;
  const fallback=slot.querySelector(".fallback-dial");
  const parent=slot.closest(".timer-card");
  parent.addEventListener("pointermove",e=>{
   if(reduced.matches||e.pointerType==="touch")return;
   const r=parent.getBoundingClientRect();
   fallback.style.setProperty("--tilt-x",(8+(e.clientY-r.top-r.height/2)/r.height*24)+"deg");
   fallback.style.setProperty("--tilt-y",(-15+(e.clientX-r.left-r.width/2)/r.width*30)+"deg");
  });
  parent.addEventListener("pointerleave",()=>{fallback.style.removeProperty("--tilt-x");fallback.style.removeProperty("--tilt-y");});
  return;
 }
 slot=next;slot.append(renderer.domElement);slot.classList.add('has-3d');observer.disconnect();observer.observe(slot);
 card=slot.closest('.timer-card');
 card.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=card.getBoundingClientRect();lean(-.3+(e.clientY-r.top-r.height/2)/r.height*.42,-.35+(e.clientX-r.left-r.width/2)/r.width*.65);});
 card.addEventListener('pointerleave',()=>lean(-.3,-.35));size();
}
function enter(){
 if(!reduced.matches){const panel=document.querySelector('#view .metrics, #view>.panel, #view>.list-grid');if(panel)animate(panel,{opacity:[.55,1],y:[5,0]},{duration:.23,ease:[.2,.75,.25,1]});}
}
document.addEventListener('nexus:render',update);
window.addEventListener('hashchange',()=>queueMicrotask(enter));
update();enter();
