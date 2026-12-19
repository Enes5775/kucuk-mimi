import * as T from 'three'
import {createRoom} from './room'
import {createPet} from './character'
import {animator} from './animation'
const scene=new T.Scene();createRoom(scene)
const pet=createPet(),anim=animator(pet);scene.add(pet.root)
for(let [key,v] of Object.entries(pet))if(v?.isObject3D)v.name=key;else if(Array.isArray(v))v.forEach((o,i)=>o.name=key+'.'+(i?'R':'L'))
let props=pet.body.children.slice(-5)
props.forEach((o,i)=>o.name=['Flower','Berry','Ball','Gesture','Heart'][i])
const nodes=[],objects=[],shapes={},mats={},maps={},clips=[]
function pose(o){return [...o.position,...o.quaternion,...o.scale,+o.visible]}
function add(o,parent=-1){
if(o.isLight||o.isPoints||o.isSprite)return;
let n={name:o.name||o.userData.part||o.type,parent,t:pose(o)}
const idx=objects.push(o)-1;nodes.push(n)
if(o.isMesh){
const g=o.geometry,m=o.material
n.g=g.id;n.m=m.id
if(!shapes[g.id])shapes[g.id]={p:Array.from(g.attributes.position.array),i:g.index?Array.from(g.index.array):null,c:g.attributes.color?Array.from(g.attributes.color.array):null,uv:g.attributes.uv?Array.from(g.attributes.uv.array):null}
mats[m.id]={rgb:m.color.toArray(),alpha:m.opacity,map:m.map?.id,lit:m.isMeshBasicMaterial,repeat:m.map?.repeat.toArray(),vc:m.vertexColors}
if(m.map&&!maps[m.map.id])maps[m.map.id]=m.map.image.toDataURL().split(',')[1]
}
for(const c of o.children)add(c,idx)
}
add(scene)
let f=1
for(const [a,len] of Object.entries({idle:2,flower:6,heart:5.5,kiss:3.2,dance:6,toy:4.5,eat:3.6,tail:3.4,pet:2.4,tickle:2.3,nose:2,funny:3.1,sleep:4})){
clips.push([a,f]);anim.play(a)
for(let i=0;i<Math.ceil(len*12);i++,f+=2){
anim.update(f/24,1/12)
objects.forEach((o,j)=>{
if(o===scene||!o.isDescendantOf&&!o.parent)return
let n=nodes[j],t=pose(o)
if(t.some((v,k)=>Math.abs(v-n.t[k])>.00001)||n.frames){
if(!n.frames)n.frames=[[Math.max(1,f-2),n.t]]
const prev=n.frames.at(-1)
if(prev[0]===f)return
n.frames.push([f,t])
}
})
}
}
window.packed=JSON.stringify({nodes,shapes,mats,maps,clips,f},(k,v)=>typeof v==='number'?Math.round(v*100000)/100000:v)
