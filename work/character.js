import * as T from "three";

const tau=2*Math.PI;
const V=(...p)=>new T.Vector3(...p);
function group(parent,x=0,y=0,z=0){
  const obj=new T.Group();
  parent?.add(obj);
  obj.position.set(x,y,z);
  return obj;
}
function paint(color,extra){
  return new T.MeshStandardMaterial({color,roughness:.73,...extra});
}
function mesh(parent,geometry,material,x=0,y=0,z=0){
  const obj=new T.Mesh(geometry,material);
  obj.position.set(x,y,z);
  obj.castShadow=true;
  parent.add(obj);
  return obj;
}
const sphere=new T.SphereGeometry(1,24,16);
function soft(parent,m,x,y,z,w,h,d){
  const obj=mesh(parent,sphere,m,x,y,z);
  obj.scale.set(w,h,d);
  return obj;
}
function line(parent,m,points,r=.018){
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),16,r,8,false),m);
}
// Closed rings with a shared seam. Each vertex returns xyz and optionally UV.
function rings(n,k,fn){
  let vertices=[],uv=[],faces=[];
  for(let j=0;j<=k;j++)for(let i=0;i<n;i++){
    const a=fn(j/k,i*tau/n);
    vertices.push(a[0],a[1],a[2]);
    uv.push(a[3]??i/n,a[4]??j/k);
    const p=j*n+i,q=j*n+(i+1)%n;
    if(j<k)faces.push(p,q,q+n,p,q+n,p+n);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}
// Controls are height, width, depth, center X, center Z.
function profile(parent,m,rows,sides=40,shape=null){
  const controls=rows.map(([y,w,d,x=0,z=0])=>[y,w,d,x,z]);
  const g=rings(sides,(rows.length-1)*5,(t,a)=>{
    let f=t*(controls.length-1),i=Math.min(controls.length-2,Math.floor(f)); f-=i;
    const p=controls[Math.max(0,i-1)],q=controls[i],r=controls[i+1],s=controls[Math.min(controls.length-1,i+2)];
    const [y,w,d,X,Z]=q.map((v,h)=>{
      const a=(r[h]-p[h])*.5,b=(s[h]-v)*.5,c=r[h]-v;
      return v+f*(a+f*(3*c-2*a-b+f*(a+b-2*c)));
    });
    const x=X+Math.sin(a)*w,z=Z+Math.cos(a)*d;
    return shape?shape(x,y,z,a,t):[x,y,z];
  });
  return mesh(parent,g,m);
}
function canvas(w,h,draw){
  const c=document.createElement("canvas"); c.width=w;c.height=h;
  draw(c.getContext("2d"));
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
function gradient(ctx,a,b,...colors){
  const g=ctx.createLinearGradient(0,a,0,b);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function ellipse(ctx,x,y,w,h,fill,r=0){
  ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,tau);ctx.fill();
}
const fur="#aa9090",milk="#fff1d7",charcoal="#4b3542";
function faceMap(){
  return canvas(1536,1024,ctx=>{
    // Unwrap in longitude to let both cheek patches continue around the sides.
    ctx.translate(768,512);ctx.scale(768/Math.PI,-512);
    ctx.fillStyle=gradient(ctx,.93,-.86,"#bcaaa5",fur,"#8e7280");
    ctx.fillRect(-3.2,-1,6.4,2);
    for(let s of [-1,1]){
      ctx.save();ctx.scale(s,1);
      ctx.fillStyle=gradient(ctx,.55,-.7,"#fff8e4","#ffefd9","#efc7b5");
      ctx.fill(new Path2D("M-.01 -.23 C.21 -.13 .25 .42 .55 .46 C.84 .5 .9 .17 1.16 .15 Q1.5 .13 1.66 .26 Q1.6 .15 1.53 .13 Q1.9 .15 2.18 .3 Q2.15 -.24 1.28 -.52 Q.86 -.8 -.01 -.9Z"));
      ctx.fillStyle=gradient(ctx,.28,-.48,"#5b454e","#44303e","#674a55");
      ctx.fill(new Path2D("M-.01 -.145 C.27 -.113 .241 .316 .585 .321 C.86 .32 .957 .058 1.36 .039 L1.25 -.009 Q1.42 .012 1.57 .049 C1.48 -.117 1.22 -.198 1.04 -.218 L1.147 -.232 Q.944 -.284 .87 -.324 Q.63 -.46 .403 -.357 Q.225 -.26 -.01 -.297Z"));
      ctx.save();ctx.translate(.818,-.324);ctx.scale(.235,.098);
      const g=ctx.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,"#ff7186");g.addColorStop(.55,"#ff879ac7");g.addColorStop(1,"#ffa9aa00");
      ellipse(ctx,0,0,1,1,g);ctx.restore();
      for(let k=0;k<3;k++)ellipse(ctx,.758+k*.065,-.326+k*.003,.014,.028,"#ffd2c9",-.52);
      ctx.restore();
    }
    // Fine low contrast flecks make the coat read as plush.
    let seed=463;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<78000;i++){
      ctx.fillStyle=rand()>.5?"#3113240b":"#fffcea10";
      ctx.fillRect((rand()-.5)*6.3,rand()*2-1,.006,.007);
    }
  });
}
function irisMap(){
  return canvas(512,512,c=>{
    c.fillStyle=gradient(c,0,512,"#1b1220","#311e30","#a85536","#fcb966");
    c.fillRect(0,0,512,512);
    for(let k=0;k<96;k++){
      const a=tau*k/96;
      ellipse(c,256+Math.cos(a)*207,256+Math.sin(a)*207,20,3,"#fed58d20",a);
    }
    ellipse(c,256,225,181,192,gradient(c,80,400,"#130f1e","#291528"));
    ellipse(c,243,94,184,61,gradient(c,20,160,"#bba7ec67","#7b518404"),-.06);
    ellipse(c,162,119,57,56,"#fffdfa");
    ellipse(c,350,331,26,26,"#fff2cf");
    ellipse(c,385,282,10,10,"#ffe8be");
    c.strokeStyle="#ffe69d";c.lineWidth=9;c.lineCap="round";
    c.beginPath();c.arc(251,254,209,1.29,1.95);c.stroke();
  });
}
function makeTail(body,dark){
  const tail=group(body,0,.52,-.37);
  tail.userData.part="tail";
  const path=new T.CatmullRomCurve3([[0,0,0],[.59,-.15,-.06],[1.1,-.126,-.02],[1.422,.068,.06],[1.55,.476,.11],[1.416,.86,.13]].map(p=>V(...p)));
  const map=canvas(4,1024,c=>{
    c.fillStyle=charcoal;c.fillRect(0,0,4,1024);
    for(let y of [256,536,814]){
      c.fillStyle=gradient(c,y,y+132,"#b49294","#d3b7a4","#b79496");c.fillRect(0,y,4,132);
    }
  });
  mesh(tail,rings(36,74,(t,a)=>{
    const p=path.getPoint(t),u=path.getTangent(t);
    const v=V(u.y,-u.x,0).normalize(),b=v.clone().cross(u).normalize();
    const r=Math.pow(Math.sin(Math.PI*t),.56)*(.17+.362*t);
    p.addScaledVector(v,Math.sin(a)*r).addScaledVector(b,Math.cos(a)*r*.95);
    return [...p.toArray(),.5,t+.016*Math.sin(a*2+1.4)];
  }),paint(0xffffff,{map}));
  return tail;
}
function ribbon(head){
  const bow=group(head,.655,.70,.427);bow.rotation.z=-.26;bow.rotation.y=.28;
  const m=paint("#ff5788",{roughness:.42}),edge=paint("#ff9caf",{roughness:.37});
  for(let s of [-1,1]){
    const side=group(bow);side.scale.x=s;
    const loop=profile(side,m,[
      [0,.026,.028],[.09,.091,.055],[.22,.164,.096],[.331,.187,.1],[.377,.132,.073],[.39,.001,.001]
    ],32,(x,y,z,a,t)=>[x,y,z+.022*Math.sin(3*a)*Math.sin(t*Math.PI)-.044*t]);
    loop.rotation.z=-1.44;
    const tail=profile(side,m,[[-.278,.001,.001,.285,-.08],[-.236,.095,.038,.197,-.085],[-.166,.088,.04,.152,-.076],[.013,.051,.034,.017,-.04]]);
    line(side,edge,[[.044,.016,.06],[.135,.067,.07],[.201,.086,.084]],.009);
  }
  soft(bow,m,0,0,.043,.101,.118,.099);
  soft(bow,edge,-.027,.045,.131,.03,.033,.009);
  return [bow,m,edge];
}
export function createPet(){
  const root=group(),body=group(root),head=group(body,0,2.14,0);
  body.userData.part="belly";head.userData.part="head";
  const coat=paint(fur),dark=paint(charcoal),cream=paint(milk),pink=paint("#f397a4"),black=paint("#291b29"),gold=paint("#ffbd43",{metalness:.18,roughness:.3}),pearl=paint("#fff6e5",{roughness:.25});
  const tail=makeTail(body,dark);
  profile(body,coat,[[.105,.001,.001],[.149,.297,.251],[.31,.514,.431],[.656,.604,.494],[.991,.548,.453],[1.32,.427,.378],[1.58,.275,.26],[1.66,.001,.001]]);
  soft(body,cream,0,.734,.313,.395,.506,.208);
  const feet=[],arms=[],ears=[],eyes=[],pupils=[],lids=[],roses=[],brows=[];
  const faceMat=paint(0xffffff,{map:faceMap()});
  // Head seam runs down back. Duplicate a seam vertex per row for continuous UVs.
  const face=profile(head,faceMat,[[-.802,.001,.001],[-.758,.447,.336],[-.641,.811,.577],[-.499,1.027,.689],[-.302,1.127,.778],[-.119,1.113,.807],[.067,1.033,.803],[.345,.933,.723],[.583,.798,.609],[.775,.563,.428],[.877,.299,.235],[.911,.001,.001]],96,(x,y,z,a)=>{
    // Atlas repeats once, starting at the center line where the UV seam is split.
    return [x,y,z*(1+.105*Math.sin(a)**2),.5+a/tau,(y+1)/2];
  });
  faceMat.map.wrapS=T.RepeatWrapping;
  // Split last column and interpolate across the duplicated first column.
  {
    const g=face.geometry;
    const n=g.attributes.position.count;
    for(const [key,attr] of Object.entries(g.attributes)){
      const items=Array.from(attr.array);
      for(let j=0;j<n;j+=96){
        const a=Array.from(attr.array.slice(j*attr.itemSize,(j+1)*attr.itemSize));
        if(key==="uv")a[0]+=1;
        items.push(...a);
      }
      g.setAttribute(key,new T.Float32BufferAttribute(items,attr.itemSize));
    }
    for(let i=95*6;i<g.index.count;i+=96*6){
      for(let k of [1,2,4])g.index.setX(i+k,n+g.index.getX(i+k)/96);
    }
  }
  const iris=new T.MeshBasicMaterial({map:irisMap()});
  const blushMat=new T.MeshBasicMaterial({color:"#fb7084",transparent:true,opacity:0,depthWrite:false});
  for(let s of [-1,1]){
    const foot=group(body,s*.295,.183,.132);feet.push(foot);
    soft(foot,dark,0,.03,-.08,.214,.25,.217);
    soft(foot,dark,0,-.014,.114,.237,.17,.30);
    for(let k=-1;k<=1;k++)soft(foot,dark,k*.107,-.047,.329-.026*k*k,.088,.104,.103);
    const arm=group(body,s*.53,1.34,.13);arms.push(arm);
    profile(arm,coat,[[-.54,.001,.001],[-.44,.156,.157],[-.266,.173,.167,s*.015],[-.086,.171,.154],[.049,.137,.139,-s*.04],[.12,.001,.001,-s*.072]],24);
    profile(arm,dark,[[-.726,.001,.001],[-.664,.159,.129],[-.531,.191,.16],[-.415,.178,.161],[-.358,.121,.128],[-.324,.001,.001]],24);
    for(let k=-1;k<=1;k++)soft(arm,dark,k*.105,-.66+.022*k*k,.026,.084,.09,.117);
    soft(arm,pink,0,-.548,.154,.085,.066,.014);
    for(let k=-1;k<=1;k++)soft(arm,pink,k*.078,-.64+.023*k*k,.145,.027,.033,.012);
    const ear=group(head,s*.7,.55,0); ears.push(ear);
    const outer=group(ear);outer.rotation.z=-s*.55;outer.rotation.y=-s*.18;
    profile(outer,dark,[[-.32,.001,.001],[-.145,.369,.17],[.09,.343,.196],[.316,.201,.132],[.418,.11,.079],[.448,.001,.001]]);
    profile(outer,cream,[[-.24,.001,.001,0,.1],[-.096,.294,.113,0,.103],[.084,.269,.102,0,.113],[.271,.153,.067,0,.1],[.35,.001,.001,0,.101]]);
    profile(outer,pink,[[-.17,.001,.001,0,.207],[-.094,.217,.062,0,.191],[.088,.185,.056,0,.181],[.22,.096,.052,0,.15],[.271,.001,.001,0,.155]]);
    // Tapered layered cheek tufts.
    for(let k=0;k<2;k++){
      const tuft=group(head,s*(.948-.051*k),-.242-.142*k,.12);
      tuft.rotation.z=-s*(1.69+.12*k);
      profile(tuft,cream,[[-.172,.001,.001],[0,.15,.219],[.14,.09,.148,s*.005],[.255,.001,.001,-s*.034]],20);
    }
    const socket=group(head,s*.458,.008,.754);socket.rotation.y=s*.273;
    const eye=group(socket);eyes.push(eye);
    soft(eye,black,0,.016,0,.294,.319,.116);
    soft(eye,pearl,0,-.005,.024,.279,.29,.117);
    const pupil=group(eye);pupils.push(pupil);
    soft(pupil,black,-s*.013,.012,.065,.25,.277,.109);
    const lens=rings(52,13,(t,a)=>{
      const f=Math.cos(t*Math.PI/2),x=f*Math.sin(a),y=-f*Math.cos(a);
      return [x*.233-s*.013,y*.258+.01,.127+.054*(1-f*f),.5+x*.5,.5+y*.5];
    });
    mesh(pupil,lens,iris).castShadow=false;
    for(let j=0;j<2;j++){
      const lash=group(eye,s*(.208+j*.037),.19-j*.054,.055);
      lash.rotation.z=-s*(.81+j*.28);
      profile(lash,black,[[-.039,.001,.001],[0,.032,.022],[.06,.021,.014],[.122,.001,.001,-s*.027]],12);
    }
    const lid=group(socket);lids.push(lid);
    line(lid,black,[[-.218,-.025,.102],[0,.057,.102],[.218,-.025,.102]],.024);
    const brow=soft(head,dark,s*.401,.393,.675,.106,.037,.026);brow.rotation.y=s*.32;brows.push(brow);
    const rose=soft(head,blushMat,s*.739,-.32,.623,.139,.062,.016);rose.rotation.y=s*.47;roses.push(rose);
  }
  const muzzle=group(head,0,-.31,.736);
  soft(muzzle,cream,0,-.048,.015,.381,.202,.118);
  for(let s of [-1,1]){
    soft(muzzle,cream,s*.12,.005,.02,.209,.132,.127);
    for(let j=0;j<3;j++)soft(muzzle,coat,s*(.183+.035*(j%2)),.016-.035*j,.139-j*.002,.011,.011,.009);
  }
  const nose=group(muzzle,0,.101,.128);nose.userData.part="nose";
  profile(nose,paint("#392434",{roughness:.31}),[[-.09,.001,.001],[-.067,.066,.059],[-.008,.129,.084],[.047,.123,.071],[.073,.078,.046],[.081,.001,.001]],28);
  soft(nose,paint("#c39d9f"),-.045,.04,.067,.033,.013,.01);
  const mouth=group(muzzle,0,-.09,.16);
  const jaw=group(mouth);
  soft(jaw,black,0,-.053,0,.107,.103,.025);
  soft(jaw,pink,0,-.099,.017,.074,.044,.013);
  const grin=group(mouth);
  for(let s of [-1,1])line(grin,black,[[0,.012,.022],[s*.064,-.019,.02],[s*.115,-.009,.012],[s*.147,.026,-.005]],.014);
  const [bow,ribbonM,ribbonEdge]=ribbon(head);
  for(let s of [-1,1]){
    const tuft=group(head,s*.055,.798,.148);tuft.rotation.z=.54+s*.38;
    profile(tuft,coat,[[-.12,.001,.001],[.016,.129,.139],[.111,.096,.111],[.207,.001,.001,-.051,-.052]],20);
  }
  const crown=group(head,0,.859,.087);crown.rotation.z=0;
  mesh(crown,rings(64,8,(t,a)=>{
    const r=.254+.051*t;
    return [Math.sin(a)*r,(.184+.081*Math.cos(5*a))*t,Math.cos(a)*r];
  }),paint("#ffbd43",{side:T.DoubleSide,roughness:.28,metalness:.28}));
  for(let i=0;i<5;i++)soft(crown,pearl,.303*Math.sin(tau*i/5),.265,.303*Math.cos(tau*i/5),.039,.039,.039);
  soft(crown,pink,0,.103,.303,.056,.075,.031);
  const beret=group(head,-.054,.881,.146);beret.rotation.z=.055;beret.scale.set(.755,1,.85);
  const plum=paint("#bd3d6e");
  profile(beret,plum,[[-.121,.001,.001],[-.082,.536,.472],[.046,.609,.536],[.157,.473,.444],[.209,.001,.001]]);
  soft(beret,plum,0,.208,0,.054,.072,.054);
  const glasses=group(head,0,.018,.923),pearls=group(body);
  for(let s of [-1,1]){
    mesh(glasses,new T.TorusGeometry(.315,.0185,12,64),gold,s*.47,.001,-.033).rotation.y=s*.273;
    line(glasses,gold,[[s*.767,.04,-.116],[s*.86,.046,-.183],[s*1.016,.055,-.565],[s*1.045,.017,-.91]],.014);
  }
  line(glasses,gold,[[-.166,.015,.049],[0,.068,.066],[.166,.015,.049]],.017);
  const neckPath=a=>[.473*Math.sin(a),1.318-.124*Math.cos(a),.492*Math.cos(a)+.063]
  line(pearls,gold,Array.from({length:21},(_,i)=>neckPath((i-10)*.147)),.013)
  for(let i=-10;i<=10;i++){
    const [x,y,z]=neckPath(i*.147),r=i===0?.049:.039
    soft(pearls,i===0?gold:pearl,x,y,z,r,r,r)
  }
  soft(pearls,gold,0,1.133,.568,.019,.033,.019)
  soft(pearls,pearl,0,1.088,.577,.046,.059,.046)
  const cloth=paint("#79dbc5"),outfit=group(body);
  profile(outfit,cloth,[[.267,.001,.001],[.308,.665,.555],[.401,.678,.571],[.676,.625,.541],[.99,.574,.5],[1.313,.479,.432],[1.364,.001,.001]],64,(x,y,z,a)=>{
    const f=1+Math.max(0,.67-y)*.079*Math.cos(12*a);return [x*f,y,z*f+.033];
  });
  for(let i=0;i<30;i++){
    const a=tau*i/30;
    soft(outfit,cream,.662*Math.sin(a),.306,.563*Math.cos(a)+.034,.078,.042,.066);
  }
  const collar=group(outfit)
  for(let s of [-1,1])soft(collar,cream,s*.139,1.233,.467,.154,.106,.057).rotation.z=s*.31;
  soft(collar,gold,0,1.115,.523,.061,.061,.028);
  const garland=group(head),scarf=group(body),daisies=group(outfit)
  const sky=paint('#71cce8'),sage=paint('#6caf86')
  function daisy(p,x,y,z,r){
    const d=group(p,x,y,z)
    for(let i=0;i<7;i++){let a=i*tau/7;soft(d,pearl,r*.61*Math.sin(a),r*.61*Math.cos(a),0,r*.26,r*.45,r*.18).rotation.z=-a}
    soft(d,gold,0,0,.012,r*.38,r*.38,r*.27)
  }
  line(garland,sage,[[-.77,.58,.45],[-.52,.77,.43],[-.21,.868,.33],[.14,.868,.33],[.49,.764,.44]],.031)
  for(let i=-2;i<=1;i++)daisy(garland,i*.278-.04,.87-i*i*.049,.391+i*i*.037,.153)
  for(let i=-2;i<=2;i++)daisy(daisies,i*.219,.477+.025*(i%2),.603-i*i*.035,.065)
  line(scarf,sky,[[-.47,1.29,.18],[-.29,1.24,.47],[0,1.21,.53],[.32,1.26,.45],[.47,1.29,.18]],.086)
  line(scarf,sky,[[.22,1.24,.49],[.266,1.07,.55],[.362,.87,.562]],.09)
  soft(scarf,cream,.355,.88,.562,.092,.035,.092).rotation.z=.4
  soft(scarf,sky,.24,1.23,.524,.125,.113,.1)
  
  const shoePaint=paint('#ed7295'),laces=[],florets=[],bootTops=[],shoesOn=[]
  for(const foot of feet){
    const shoe=group(foot,0,0,.11);shoesOn.push(shoe)
    soft(shoe,cream,0,-.112,.112,.263,.082,.355)
    soft(shoe,shoePaint,0,-.034,.119,.258,.144,.348)
    soft(shoe,shoePaint,0,.032,-.018,.227,.168,.215)
    const lace=group(shoe);laces.push(lace)
    for(let j=0;j<2;j++)line(lace,pearl,[[ -.122,.041-j*.054,.369+j*.033],[0,.054-j*.054,.403+j*.063],[.122,.041-j*.054,.369+j*.033]],.015)
    const flower=group(shoe);florets.push(flower);daisy(flower,0,.038,.428,.09)
    const boot=group(shoe);bootTops.push(boot)
    soft(boot,shoePaint,0,.108,0,.237,.135,.23)
    soft(boot,cream,0,.186,.018,.247,.055,.245)
  }
  const beanie=group(head,0,.802,.094),knit=paint('#6daddb')
  profile(beanie,knit,[[0,.39,.38],[.08,.467,.42],[.22,.398,.372],[.339,.229,.222],[.38,.001,.001]])
  soft(beanie,cream,0,.053,0,.486,.082,.444)
  soft(beanie,cream,0,.429,0,.117,.118,.117)
  const pendant=group(body)
  line(pendant,gold,[[-.419,1.31,.239],[-.326,1.19,.427],[0,1.064,.582],[.326,1.19,.427],[.419,1.31,.239]],.018)
  const ruby=paint('#f24465',{roughness:.23})
  for(let s of [-1,1])soft(pendant,ruby,s*.039,1.004,.602,.058,.091,.046).rotation.z=-s*.65
  soft(pendant,pearl,-.05,1.046,.644,.016,.02,.009)
  const apron=group(outfit),sail=group(outfit),dots=group(outfit),belt=group(outfit)
  const panel=new T.PlaneGeometry(1,1,26,24)
  const verts=panel.attributes.position
  for(let i=0;i<verts.count;i++){
    const u=verts.getX(i)*2,v=verts.getY(i)+.5
    const y=.39+.49*v+.079*u*u*(1-v),a=u*(.415+.24*(1-v))
    const r=.629+.143*(.68-y),d=.561+.14*(.68-y)
    verts.setXYZ(i,r*Math.sin(a),y,.045+d*Math.cos(a))
  }
  panel.computeVertexNormals();mesh(apron,panel,cream)
  
  daisy(apron,0,.643,.618,.114)
  for(let s of [-1,1]){
    line(apron,cream,[[s*.25,1.22,.463],[s*.228,1.03,.529],[s*.188,.83,.562]],.045)
    line(sail,cream,[[s*.401,1.263,.352],[s*.249,1.066,.519],[0,.894,.554]],.039)
    soft(sail,ruby,s*.094,.887,.583,.114,.065,.049).rotation.z=s*.33
  }
  soft(sail,gold,0,.893,.615,.05,.052,.03)
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
    let a=(i+j%2*.45)*.365
    soft(dots,cream,(.67-j*.036)*Math.sin(a),.465+j*.21,.037+(.57-j*.036)*Math.cos(a),.043,.043,.043)
  }
  const sash=mesh(belt,new T.TorusGeometry(.628,.035,10,64),gold,0,.679,.033);sash.rotation.x=Math.PI/2;sash.scale.y=.865
  daisy(belt,0,.682,.619,.105)
  const framesPaint=paint('#f6aa43')
  glasses.traverse(o=>{if(o.isMesh)o.material=framesPaint})
  function dress({bow:b="pink",hat="none",outfit:o="none",accessory="none",shoes="none",frames="none"}={}){
    const hatOn=hat!=='none'
    bow.scale.setScalar(hatOn?.67:1);bow.position.set(hatOn?.706:.655,hatOn?.585:.70,hatOn?.532:.468)
    beanie.visible=hat==='snow'||hat==='peach'
    knit.color.set(hat==='snow'?'#62addd':'#f39596')
    beret.visible=hat==='beret'||hat==='violet'
    plum.color.set(hat==='violet'?'#8f6de2':'#bd3d6e')
    sail.position.y=accessory==='ruby'?-.065:0
    pendant.visible=accessory==='ruby'
    collar.visible=accessory==='none'&&o!=='sail'&&o!=='apron'
    pearls.position.set(0,0,o==='none'?-.091:0);pearls.scale.x=o==='none'?.918:1
    pendant.position.set(0,.057,o==='none'?-.09:.01);pendant.scale.x=o==='none'?.94:1
    scarf.position.set(0,.018,o==='none'?-.062:.016)
    glasses.visible=frames!=='none';framesPaint.color.set(({cherry:'#ec5d81',ink:'#493e56'})[frames]||'#f6aa43')
    apron.visible=o==='apron';sail.visible=o==='sail';dots.visible=o==='dots';belt.visible=o==='golden'
    for(const shoe of shoesOn){
      shoe.visible=shoes!=='none'
      for(const part of shoe.parent.children)if(part!==shoe)part.visible=!shoe.visible
    }
    for(const lace of laces)lace.visible=['berry','aqua'].includes(shoes)
    for(const floret of florets)floret.visible=['ballet','lily'].includes(shoes)
    for(const boot of bootTops)boot.visible=shoes==='boots'
    shoePaint.color.set(({berry:'#ec466c',aqua:'#57bbcd',ballet:'#fa9eb7',lily:'#ab80e3',boots:'#ae6945'})[shoes]||'#fff')

    garland.visible=hat==='garland';scarf.visible=accessory==='scarf';daisies.visible=o==='rose';
    bow.visible=b!=="none";ribbonM.color.set(({pink:"#ff5485",lilac:"#a078ed",red:"#e92e48",lemon:"#ffbf38",aquaBow:"#36c3b8",blue:"#658df3"})[b]||"#ff5485");
    ribbonEdge.color.copy(ribbonM.color).lerp(pearl.color,.34);
    crown.visible=hat==="crown";
    pearls.visible=accessory==="pearls";
    outfit.visible=o!=="none";cloth.color.set(({rose:'#ff85a3',mint:'#62d9b8',sail:'#5378c9',apron:'#ed8262',dots:'#d54466',golden:'#703a8b'})[o]||'#bd93eb');
  }
  function express({blink=0,smile=.3,open=0,blush=0,gazeX=0,gazeY=0}={}){
    blushMat.opacity=blush*.58;
    for(let i=0;i<2;i++){
      const s=i*2-1;
      eyes[i].visible=blink<.91;eyes[i].scale.y=Math.max(.02,1-blink);
      pupils[i].position.set(gazeX*.043,gazeY*.031,0);
      lids[i].visible=blink>=.91;
      lids[i].scale.y=.61+.64*smile;
      brows[i].position.y=.388+.036*open;
      brows[i].position.z=.677-.029*open;
      brows[i].rotation.z=s*(.075-.4*blush);
    }
    jaw.visible=open>.03;
    jaw.scale.set(.54+.55*smile,.12+open,1);
    grin.visible=smile>.1||open<.3;
    grin.scale.set(.73+.35*smile,.54+.77*smile,1);
  }
  express();dress();
  return {root,body,head,tail,arms,feet,ears,eyes,pupils,mouth,dress,express};
}
