import * as T from 'three';
import {createPet} from './character.js';
import {createRoom} from './room.js';
import {animator} from './animation.js';
const scene=new T.Scene(),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),cam=new T.OrthographicCamera(-4.144,4.144,2.55,-2.55,.1,40);
r.setSize(innerWidth,innerHeight);document.body.appendChild(r.domElement);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
cam.position.set(0,4.25,10);cam.lookAt(0,1.54,0);
let room=createRoom(scene),pet=createPet(),anim=animator(pet);scene.add(pet.root);
window.draw=(a,d)=>{anim.play(a);for(let i=0;i<d*60;i++)anim.update(i/60,1/60);room(d);r.render(scene,cam);console.log(JSON.stringify(r.info.render))}
