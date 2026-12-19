import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Miniature bedroom. All pieces of each interactive prop are baked together.
export function createRoom(scene) {
  const pi = Math.PI, tau=pi*2, sin=Math.sin, cos=Math.cos
  let seed=127
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const milk=0xffeed7,silk=0xfff8ed,pink=0xee83a0,pale=0xffb6c9,rose=0xc25e79,
        maple=0xd68c68,honey=0xffbe62,lilac=0xb498e2,grape=0x916aba,mint=0x81cdb8,ink=0x63364d
  const root=new T.Group()
  root.name='Petal bedroom'
  scene.add(root)
  const add=(parent,obj,x,y,z)=>{
    parent.add(obj)
    obj.position.set(x,y,z)
    return obj
  }
  const group=(p,x=0,y=0,z=0,part='')=>{
    let g=add(p,new T.Group(),x,y,z)
    if(part)g.userData.part=part
    return g
  }
  function tex(w,h,fn) {
    const a=document.createElement('canvas')
    a.width=w;a.height=h
    fn(a.getContext('2d'),w,h)
    const t=new T.CanvasTexture(a)
    t.colorSpace=T.SRGBColorSpace
    t.anisotropy=4
    return t
  }
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.87})
  const flat=new T.MeshBasicMaterial({vertexColors:true})
  const geoBall=new T.SphereGeometry(1,18,12),small=new T.SphereGeometry(1,10,7)
  const shape=(p,color,g,x,y,z,material=cloth)=>{
    const m=add(p,new T.Mesh(g,material),x,y,z)
    m.userData.tint=color
    return m
  }
  function oval(p,c,x,y,z,w,h,d,rot=0,mat){
    const m=shape(p,c,Math.max(w,h,d)>.108?geoBall:small,x,y,z,mat)
    m.scale.set(w,h,d)
    m.rotation.z=rot
    return m
  }
  function box(p,c,x,y,z,w,h,d,r=.036,mat) {
    return shape(p,c,r>0?new RoundedBoxGeometry(w,h,d,r>.08?3:1,r):new T.BoxGeometry(w,h,d),x,y,z,mat)
  }
  const pipe=(p,c,r,pts,mat,closed=false,segments=24)=>shape(p,c,
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)),closed),segments,r,7,closed),0,0,0,mat)
  const ring=(p,c,x,y,z,r,s,mat)=>shape(p,c,new T.TorusGeometry(r,s,8,40),x,y,z,mat)
  function charm(p,c,x,y,z,size,heart=false,mat) {
    const s=new T.Shape()
    if(heart){
      s.moveTo(0,.48)
      s.bezierCurveTo(-.47,1.4,-1.76,.34,0,-.94)
      s.bezierCurveTo(1.76,.34,.47,1.4,0,.48)
    }else{
      for(let j=0;j<10;j++){
        const a=j*pi/5,r=j%2?.48:.9
        s[j?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)
      }
      s.closePath()
    }
    const m=shape(p,c,new T.ExtrudeGeometry(s,{depth:.12,bevelThickness:.12,bevelSize:.09,bevelSegments:3,curveSegments:10}),x,y,z,mat)
    m.scale.setScalar(size)
    return m
  }
  function card(p,material,x,y,z,w,h,onFloor=false) {
    const m=add(p,new T.Mesh(new T.PlaneGeometry(w,h),material),x,y,z)
    if(onFloor)m.rotation.x=-pi/2
    return m
  }
  const soft=tex(128,128,c=>{
    let g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'white');g.addColorStop(.55,'rgba(255,255,255,.57)');g.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const shade=new T.MeshBasicMaterial({map:soft,color:0x6b234c,transparent:true,opacity:.25,depthWrite:false})
  function shadow(p,x,z,w,d,h=.006) {card(p,shade,x,h,z,w,d,true)}

  const wall=tex(512,512,(c,w,h)=>{
    c.fillStyle='#ffcfda';c.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      c.fillStyle='#f9bacb';c.fillRect(j*128,0,60,512)
      for(let k=0;k<2;k++){
        c.fillStyle='#ffe1e6'
        c.beginPath();c.arc(j*128+30,k*256+60+j%2*128,9,0,tau);c.fill()
      }
    }
  })
  wall.wrapS=wall.wrapT=T.RepeatWrapping
  wall.repeat.set(12,4)
  card(root,new T.MeshStandardMaterial({map:wall}),0,3.9,-3.31,24,8)
  box(root,0xe6a1aa,0,.33,-3.26,24,.7,.08,0)
  for(let x=-8;x<8;x+=.48)box(root,0xf3b3be,x,.34,-3.2,.033,.65,.04,.01)
  box(root,milk,0,.67,-3.2,24,.11,.17)
  box(root,0xffddc3,0,.085,-3.19,24,.17,.18)
  const wood=tex(1024,1024,(c,w,h)=>{
    c.fillStyle='#da9185';c.fillRect(0,0,w,h)
    for(let j=0;j<6;j++){
      let y=j*h/6
      for(let k=-1;k<2;k++){
        let x=(k+.5*(j%2))*w
        c.fillStyle=['#f7c397','#f7bf9c','#ffcfa7','#fbcdac'][Math.floor(rand()*4)]
        c.beginPath();c.roundRect(x,y,w-2,h/6-3,5);c.fill()
      }
      for(let k=0;k<24;k++){
        const x=rand()*w, v=y+rand()*h/6
        c.fillStyle=rand()<.5?'#c7725121':'#ffefe121'
        c.beginPath();c.ellipse(x,v,rand()*160,rand()*2,0,0,tau);c.fill()
      }
    }
  })
  wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(10,8)
  card(root,new T.MeshStandardMaterial({map:wood}),0,-.001,11.5,48,30,true).receiveShadow=true

  // A softly scalloped pile rug with a double loop border and embroidered dots.
  const rug=tex(1024,1024,(c,w,h)=>{
    c.translate(512,512)
    const disk=(x,y,r,color)=>{
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
    }
    for(let i=0;i<42;i++){
      const a=tau*i/42
      disk(454*sin(a),454*cos(a),48,'#ff96ae')
    }
    disk(0,0,465,'#ff96ae')
    disk(0,0,445,'#fff0da')
    disk(0,0,424,'#ffadbd')
    disk(0,0,384,'#ffe1dc')
    disk(0,0,369,'#ffcbce')
    for(let i=0;i<64;i++){
      const a=tau*i/64
      disk(404*sin(a),404*cos(a),8,'#fff6e8')
    }
    for(let i=0;i<80000;i++){
      const x=rand()*900-450,y=rand()*900-450
      if(x*x+y*y<194000)disk(x,y,1.8,rand()<.5?'#ffffff1d':'#cf495211')
    }
  })
  shadow(root,0,.1,6.15,5.5)
  card(root,new T.MeshStandardMaterial({map:rug,alphaTest:.45}),0,.016,.14,5.46,4.7,true).receiveShadow=true
  shadow(root,0,.05,2.45,1.48,.019)
  shadow(root,0,.04,1.68,1.01,.021)
  shadow(root,.74,-.18,1.6,.93,.022)

  // Bay window with a tiny painted landscape behind folded fabric.
  const windowFrame=group(root,-1.47,0,-3.10)
  const sky=tex(768,768,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,0,h)
    gradient.addColorStop(0,'#72c9ff');gradient.addColorStop(.58,'#acebfa');gradient.addColorStop(1,'#fff8d6')
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    function dot(x,y,r,col){
      c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
    }
    dot(515,323,87,'#fffbd1')
    for(let [x,y,s] of [[50,240,1.3],[456,427,1.1],[235,483,.68],[650,155,.7]]){
      for(let [dx,dy,r] of [[0,0,40],[49,-19,57],[112,4,36],[69,8,33]])dot(x+dx*s,y+dy*s,r*s,'#fffef9')
    }
    for(let k=0;k<2;k++)for(let j=0;j<15;j++)
      dot(j*60,647+rand()*67+70*k,120+rand()*43,k?'#9edfc6':'#c3ead2')
  })
  card(windowFrame,new T.MeshBasicMaterial({map:sky}),0,2.46,0,3.28,3.05)
  for(let side of [-1,1])box(windowFrame,milk,side*1.61,2.44,.04,.17,3.2,.23)
  box(windowFrame,milk,0,2.44,.04,.09,3.05,.11)
  box(windowFrame,milk,0,2.28,.04,3.16,.095,.115)
  box(windowFrame,milk,0,3.99,.065,3.54,.145,.22)
  box(windowFrame,maple,0,4.27,.34,4.04,.088,.105)
  for(let dir of [-1,1])oval(windowFrame,honey,dir*2.02,4.27,.34,.105,.105,.105)
  box(windowFrame,milk,0,.936,.085,3.72,.138,.41)
  box(windowFrame,maple,0,.836,.034,3.38,.092,.22)
  for(let dir of [-1,1]){
    const fabric=new T.PlaneGeometry(1,1,40,32)
    const pos=fabric.attributes.position
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)+.5,v=pos.getY(i)+.5
      const grip=Math.abs(v-.25), wave=sin(tau*u*4.5)
      pos.setXYZ(i,dir*(1.65-.67*grip*grip)+(u-.5)*(.32+grip*1.1),.72+3.55*v+.044*wave,.31+.082*wave+.16*grip)
    }
    fabric.computeVertexNormals()
    shape(windowFrame,lilac,fabric,0,0,0)
    oval(windowFrame,honey,dir*1.65,1.61,.36,.236,.083,.133)
    charm(windowFrame,0xffe98d,dir*1.61,1.60,.5,.124)
  }
  // Glowing star garland
  const wires=group(root,0,0,0,'stars')
  const lights=[]
  function garland(start,length,height,sag,n){
    const path=u=>[start+length*u,height-sag*sin(u*pi),-2.49]
    pipe(wires,0xb26c5f,.013,Array.from({length:11},(_,i)=>path(i/10)))
    for(let j=0;j<n;j++){
      const [x,y,z]=path((j+.5)/n),star=j%2===0
      if(star){
        box(wires,maple,x,y-.075,z,.011,.15,.011,0)
        charm(wires,0xffd565,x,y-.19,z,.155,false,flat)
        charm(wires,0xfff5ab,x,y-.19,z+.031,.12,false,flat)
      }else oval(wires,0xfff5ba,x,y-.035,z,.054,.067,.054,0,flat)
      const sprite=add(wires,new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffb64b,blending:T.AdditiveBlending,transparent:true,depthWrite:false})),x,y-(star?.19:.035),z+.09)
      sprite.scale.setScalar(star?.68:.44)
      lights.push(sprite)
    }
  }
  garland(-.15,5.32,2.96,.62,13)
  garland(-6,3.08,3.01,.65,7)

  const bed=group(root,-2.86,0,-1.32,'sleep')
  bed.rotation.y=.13
  shadow(bed,0,0,3.6,4.4,.023)
  for(let a of [-1,1])for(let b of [-1,1]){
    const x=a*1.01,z=b*1.36,h=b<0?1.36:.68
    box(bed,milk,x,h/2,z,.17,h,.17,.063)
    oval(bed,honey,x,h,z,.117,.119,.117)
    shadow(bed,x,z,.58,.52,.023)
  }
  box(bed,milk,0,.298,0,2.1,.22,2.87,.086)
  box(bed,milk,0,.89,-1.36,2,.95,.165,.076)
  for(let j=-2;j<=2;j++)oval(bed,milk,.368*j,1.25-.043*j*j,-1.36,.30,.39,.089)
  box(bed,pale,0,.88,-1.276,1.82,.76,.1,.05)
  charm(bed,pink,0,1.401,-1.253,.145,true)
  box(bed,silk,0,.51,0,2.01,.35,2.7,.17)
  box(bed,lilac,0,.589,.48,2.09,.296,1.84,.137)
  box(bed,0xe5cdfc,0,.713,-.328,2.115,.152,.36,.07)
  for(let j=-5;j<=5;j++)oval(bed,0xe5cdfc,j*.183,.711,-.156,.13,.064,.119)
  for(let j=-2;j<=2;j++)for(let k=0;k<3;k++){
    const motif=charm(bed,0xfde6d4,j*.365,.739,.19+.417*k,.085)
    motif.rotation.x=-pi/2
    motif.rotation.z=.26*j
  }
  for(let dir of [-1,1]){
    box(bed,silk,dir*.456,.907,-.921,.91,.636,.34,.168).rotation.set(-.34,0,dir*.094)
    oval(bed,0xffdac6,dir*.469,.94,-.745,.09,.077,.028)
  }
  charm(bed,pink,0,.993,-.602,.379,true).rotation.set(-.14,0,-.17)
  box(bed,milk,0,.414,1.356,2,.164,.147)

  function plant(p,x,y,z,s,color){
    const pot=group(p,x,y,z)
    pot.scale.setScalar(s)
    shape(pot,color,new T.CylinderGeometry(.26,.18,.37,22),0,.185,0)
    ring(pot,color,0,.36,0,.24,.044).rotation.x=pi/2
    oval(pot,ink,0,.361,0,.22,.034,.22)
    for(let j=0;j<10;j++){
      const leaf=group(pot)
      leaf.rotation.y=2.4*j
      oval(leaf,[0x74b783,0x5aa58d,0x9ecd88][j%3],.135,.525+j*.021,0,.123,.297,.058,.98-j*.096)
    }
  }
  plant(root,-1.37,0,-1.79,1.29,pale)
  shadow(root,-1.37,-1.79,1.06,.75)
  // Lacquered maple bookcase and keepsakes.
  const shelf=group(root,2.98,0,-2.41)
  shelf.rotation.y=-.07
  shadow(shelf,0,0,3.8,1.62)
  for(let s of [-1,1]){
    box(shelf,maple,s*1.04,.108,.32,.152,.22,.16)
    box(shelf,milk,s*1.136,.738,0,.136,1.08,.91)
    shadow(shelf,s*1.04,.32,.62,.48)
  }
  box(shelf,0xc07769,0,.7,-.43,2.21,1.04,.084)
  for(let h of [.22,.653,1.24])box(shelf,milk,0,h,0,2.47,.128,.98,.057)
  box(shelf,milk,.06,.88,0,.08,.657,.87)
  for(let j=-1;j<=1;j++){
    box(shelf,pale,j*.706,.436,.343,.683,.285,.216)
    oval(shelf,honey,j*.706,.436,.462,.061,.061,.057)
  }
  for(let i=0;i<5;i++){
    let h=[.39,.372,.434,.39,.425][i],b=group(shelf,-.94+i*.186,.715+h/2,.195)
    if(i===4)b.rotation.z=.25
    box(b,[lilac,pink,mint,milk,honey][i],0,0,0,.17,h,.42,.018)
    for(let k of [-1,1])box(b,silk,0,h*k*.31,.211,.145,.023,.008,0)
  }
  box(shelf,lilac,.58,.866,.13,.719,.301,.54,.041)
  box(shelf,0xe5cdfc,.58,1.02,.13,.762,.079,.57,.027)
  charm(shelf,milk,.58,.882,.418,.089,true)
  shadow(shelf,-.72,.11,.86,.6,1.305)
  plant(shelf,-.72,1.305,.09,.94,0xffa469)
  const lamp=group(shelf,.676,1.306,.076,'stars')
  shadow(lamp,0,0,.9,.78,.002)
  oval(lamp,honey,0,.049,0,.31,.068,.31)
  oval(lamp,0xffefb6,0,.305,0,.302,.282,.236,0,flat)
  for(let d of [-1,1]){
    oval(lamp,0xffefb6,.133*d,.59,0,.07,.19,.09,-d*.2,flat)
    oval(lamp,ink,.1*d,.326,.207,.019,.03,.017)
    oval(lamp,pink,.158*d,.29,.196,.046,.025,.014)
  }
  oval(lamp,rose,0,.296,.233,.026,.018,.015)
  const side=group(root,-4.65,0,-2.19)
  shadow(side,0,0,1.44,1.29)
  box(side,milk,0,.478,0,.86,.92,.79,.08)
  box(side,pale,0,.643,.399,.765,.369,.09)
  oval(side,honey,0,.643,.46,.08,.08,.055)
  oval(side,0xffa776,0,.975,0,.257,.08,.257)
  box(side,maple,0,1.14,0,.06,.31,.06)
  shape(side,0xffd68d,new T.CylinderGeometry(.211,.366,.43,26),0,1.463,0,flat)
  ring(side,milk,0,1.248,0,.363,.022).rotation.x=pi/2
  for(let d of [-1,1]){
    const frame=group(root,d*4.46,2.19,-3.153)
    frame.rotation.z=.1*d
    box(frame,milk,0,0,0,.906,1.04,.12,.058)
    box(frame,d>0?mint:lilac,0,0,.062,.731,.849,.021,.01)
    charm(frame,d>0?milk:0xffe585,0,0,.089,.268,d>0)
  }

  const toy=group(root,2.92,0,-.371,'toy')
  toy.rotation.y=-.43
  shadow(toy,0,.12,1.54,1.2,.024)
  const fur=0xdf8d54
  oval(toy,fur,0,.376,0,.334,.354,.28)
  oval(toy,0xffdba5,0,.356,.191,.239,.247,.11)
  oval(toy,fur,0,.847,0,.429,.368,.349)
  oval(toy,milk,0,.773,.314,.176,.122,.082)
  oval(toy,ink,0,.808,.387,.067,.045,.032)
  for(let d of [-1,1]){
    oval(toy,fur,d*.307,1.106,0,.153,.164,.097)
    oval(toy,pale,d*.307,1.106,.073,.087,.099,.04)
    oval(toy,ink,d*.156,.891,.321,.031,.046,.025)
    oval(toy,pink,d*.232,.802,.292,.065,.036,.016)
    oval(toy,fur,d*.299,.428,.098,.116,.22,.128,d*.64)
    oval(toy,fur,d*.238,.164,.236,.155,.165,.173)
    oval(toy,milk,d*.238,.164,.37,.105,.103,.047)
    oval(toy,pink,d*.083,.555,.28,.096,.067,.049,d*.17)
  }
  oval(toy,rose,0,.552,.309,.048,.047,.041)
  const ball=group(root,2.376,.28,.486,'toy')
  shadow(ball,0,0,.81,.68,-.255)
  oval(ball,lilac,0,0,0,.269,.269,.269)
  for(let j=0;j<3;j++)ring(ball,j===1?pale:milk,0,0,0,.257,.016).rotation.set(pi*j/3,.49,.34)
  charm(ball,milk,0,.008,.273,.114)
  for(let [x,y,z,c] of [[3.79,.203,-.482,mint],[4.2,.203,-.47,pink],[3.995,.596,-.49,honey],[-2.78,.215,.66,pale],[-3.31,.205,.515,mint]]){
    let block=group(root,x,y,z,'toy')
    block.rotation.y=x>0?-.02:.16+rand()*.41
    box(block,c,0,0,0,.397,.397,.397,.056)
    charm(block,milk,0,0,.199,.114,c===mint)
    if(y<.3)shadow(block,0,0,.74,.648,.025-y)
  }

  // Batch by interaction and shading. Preserve the original tags for picking.
  root.updateMatrixWorld(true)
  const batches=new Map(),remove=[]
  root.traverse(m=>{
    if(m.userData.tint==null)return
    let owner=m
    while(owner!==root&&!owner.userData.part)owner=owner.parent
    const part=owner.userData.part||'',key=part+m.material.uuid
    if(!batches.has(key))batches.set(key,{part,mat:m.material,list:[]})
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
    g.applyMatrix4(m.matrixWorld)
    const pos=g.attributes.position,color=new T.Color(m.userData.tint),rgb=new Float32Array(pos.count*3)
    for(let i=0;i<pos.count;i++){
      const ao=m.material===flat?1:.78+.22*Math.min(1,Math.max(pos.getY(i),0)*2)
      rgb[i*3]=color.r*ao;rgb[i*3+1]=color.g*ao;rgb[i*3+2]=color.b*ao
    }
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    g.deleteAttribute('uv')
    batches.get(key).list.push(g)
    remove.push(m)
  })
  remove.forEach(m=>m.removeFromParent())
  for(const {part,mat,list} of batches.values()){
    const m=new T.Mesh(mergeGeometries(list),mat)
    m.userData.part=part
    m.name=part||'Bedroom furniture'
    m.castShadow=part==='sleep'||part==='toy'
    m.receiveShadow=mat===cloth
    root.add(m)
  }
  add(root,new T.HemisphereLight(0xfff7fd,0xffbcc8,1.64),0,5,0)
  const key=add(root,new T.DirectionalLight(0xffefdb,1.85),-4.5,7,4)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.5,far:21})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias=.025
  key.shadow.bias=-.00035
  key.shadow.radius=3
  add(root,new T.DirectionalLight(0xffe4f3,1.62),1,3,-4)
  add(root,new T.DirectionalLight(0xe5e4ff,.48),4,2,3)
  const dust=new T.BufferGeometry()
  dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:56},()=>[(rand()-.5)*9,rand()*3.95,-.7-1.5*rand()]).flat(),3))
  const motes=new T.Points(dust,new T.PointsMaterial({map:soft,color:0xfff8be,transparent:true,opacity:.74,size:.047,depthWrite:false}))
  root.add(motes)
  return t=>{
    for(let i=0;i<lights.length;i++)lights[i].material.opacity=.38+.23*sin(i*1.8+2*t)
    motes.position.set(.118*sin(t*.49),.192*cos(t*.41),0)
  }
}
