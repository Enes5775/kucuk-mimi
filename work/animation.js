import * as T from 'three';

const {sin,cos,PI,abs,max,min,exp}=Math;
const sat=x=>max(0,min(1,x));
function smooth(a,b,x){
  const n=sat((x-a)/(b-a)); return n*n*(3-2*n);
}
const mix=(a,b,n)=>a+(b-a)*n;
const v=(...args)=>new T.Vector3(...args);
const paint=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.48,...opts});
function add(parent,item,x=0,y=0,z=0){
  parent.add(item); item.position.set(x,y,z);return item;
}
const group=(parent,...pos)=>add(parent,new T.Group(),...pos);
const unit=new T.SphereGeometry(1,20,14);
function oval(p,m,x,y,z,w,h,d){
  const o=add(p,new T.Mesh(unit,m),x,y,z);
  o.scale.set(w,h,d);return o;
}
function cord(p,m,r,points){
  const path=new T.CatmullRomCurve3(points.map(q=>v(...q)));
  return add(p,new T.Mesh(new T.TubeGeometry(path,20,r,10,false),m));
}
// A curved petal with a rolled lip, crimped center and pigment gradient.
function petal(width,length,base,tip,bend){
  const g=new T.PlaneGeometry(1,1,10,12);
  const pos=g.attributes.position, colors=[];
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i)*2, h=pos.getY(i)+.5;
    const arc=Math.pow(max(0,sin(PI*h)),.45);
    const w=width*(.16+.84*h)*arc;
    pos.setXYZ(i,w*u,length*h,bend*h*h+.036*arc*(u*u-.35*cos(5*u)));
    const c=new T.Color(base).lerp(new T.Color(tip),h*h);
    colors.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals(); return g;
}
function makeFlower(p){
  const flower=group(p), green=paint('#549c75'), gold=paint('#ffb228'), pollen=paint('#ffe884');
  cord(flower,green,.029,[[.072,-.27,0],[0,0,0],[-.125,.38,0],[-.55,.56,0]]);
  const gradient=paint('white',{vertexColors:true,side:T.DoubleSide});
  const leaf=petal(.13,.39,'#348266','#aadb67',.06);
  for(const s of [-1,1]){
    const g=group(flower,-.06,.2,0);
    g.rotation.set(.03,s*.4,-s*(s>0?.8:1.3));
    add(g,new T.Mesh(leaf,gradient));
    cord(g,green,.007,[[0,0,.003],[0,.16,.003],[0,.32,.042]]);
  }
  const head=group(flower,-.55,.56,0);
  head.rotation.set(-.28,.16,-.08);
  const outer=petal(.122,.4,'#e42764','#ffb6cb',.035);
  const inner=petal(.114,.31,'#f44546','#ffdab8',.085);
  for(let i=0;i<10;i++){
    const a=i*PI/5;
    const pet=add(head,new T.Mesh(outer,gradient));
    pet.rotation.z=a; pet.scale.y=1+.055*cos(a*3);
    add(head,new T.Mesh(inner,gradient),0,0,.012).rotation.z=a+PI/10;
    oval(head,pollen,.116*cos(a),.116*sin(a),.082,.023,.023,.023);
  }
  oval(head,gold,0,0,.056,.128,.128,.083);
  for(let i=0;i<12;i++){
    const a=i*2.4,r=Math.sqrt(i)*.026;
    oval(head,pollen,r*cos(a),r*sin(a),.143-r*r*3,.014,.014,.012);
  }
  return flower;
}
function makeBerry(p){
  const berry=group(p);
  const curve=[[0,-.27],[.066,-.246],[.156,-.14],[.225,.02],[.217,.132],[.156,.2],[0,.211]];
  const profile=new T.SplineCurve(curve.map(([x,y])=>new T.Vector2(x,y))).getPoints(32);
  add(berry,new T.Mesh(new T.LatheGeometry(profile,32),paint('#f52346',{roughness:.3})));
  const yellow=paint('#ffe196'),leaf=paint('#68b746');
  for(let i=0;i<28;i++){
    const angle=i*2.4;
    const {x:r,y}=profile[7+Math.round(i*.65)];
    oval(berry,yellow,r*sin(angle),y,r*cos(angle),.012,.021,.012);
  }
  for(let i=0;i<7;i++){
    const leafMesh=oval(berry,leaf,.09*cos(i*.9),.2,.09*sin(i*.9),.134,.028,.053);
    leafMesh.rotation.set(0,-i*.9,-.26);
  }
  oval(berry,leaf,0,.235,0,.03,.062,.03).rotation.z=-.4;
  return berry;
}
function makeBall(p){
  const g=group(p);
  const palette=['#f2558a','#ffe4ae','#67d8c7','#ffecdb','#ac80e4','#ffe083'];
  for(let i=0;i<6;i++){
    add(g,new T.Mesh(new T.SphereGeometry(.242,10,20,i*PI/3,PI/3),paint(palette[i],{roughness:.3})));
  }
  for(const s of [-1,1])oval(g,paint('#fff6ee'),0,.228*s,0,.092,.022,.092);
  return g;
}
function makeHeart(p){
  const heart=group(p),s=new T.Shape();
  s.moveTo(0,-.154);
  s.bezierCurveTo(-.05,-.117,-.177,-.042,-.177,.062);
  s.bezierCurveTo(-.176,.163,-.053,.169,0,.089);
  s.bezierCurveTo(.053,.169,.176,.163,.177,.062);
  s.bezierCurveTo(.177,-.042,.05,-.117,0,-.154);
  const geom=new T.ExtrudeGeometry(s,{depth:.031,bevelSize:.028,bevelThickness:.043,bevelSegments:5});
  add(heart,new T.Mesh(geom,paint('#ff245a',{emissive:'#bc002c',emissiveIntensity:.48,roughness:.21})));
  oval(heart,paint('#ffdbd5'),-.102,.085,.074,.041,.018,.01).rotation.z=.62;
  return heart;
}
function makeGesture(p){
  const g=group(p), fur=paint('#4b3542'),pad=paint('#f397a4');
  for(const s of [-1,1]){
    const half=group(g);
    half.scale.x=s;
    const points=[[.003,.135,0],[.145,.223,0],[.272,.178,0],[.299,.024,0],[.225,-.073,0],[0,-.253,0]];
    cord(half,fur,.071,points);
    cord(half,pad,.027,points.map(([x,y])=>[x,y,.058]));
    for(const [x,y,z] of [points[0],points[5]]){
      oval(half,fur,x,y,z,.069,.069,.069);
      oval(half,pad,x,y,z+.058,.028,.028,.028);
    }
  }
  return g;
}

const lengths={pet:2,tickle:2,nose:1.7,tail:3,eat:3.3,toy:4.3,dance:12.8,sleep:Infinity,
  funny:2.8,flower:5.8,heart:5.2,kiss:3,listen:Infinity,talk:4,idle:Infinity};
export function animator(pet,fx=()=>{}){
  const {body,head,tail,arms,feet,ears}=pet;
  const origins=arms.map(a=>a.position.clone()),foot=feet.map(a=>a.position.clone());
  const flower=makeFlower(body),berry=makeBerry(body),ball=makeBall(body);
  const sign=makeGesture(body),heart=makeHeart(body),props=[flower,berry,ball,sign,heart];
  for(const o of props){o.visible=false;o.userData.part='belly'}
  let action='idle',u=0,side=1,blinkAt=.95,speed=1,lookX=0,lookY=0;
  const down=v(0,-1,0),dir=v(),q=new T.Quaternion(),target=v();
  const face={smile:0,open:0,blush:0,gazeX:0,gazeY:0};
  let variant=0
  const bags={pet:[],tickle:[]},recent={}
  function play(id){
    if(bags[id]){
      const bag=bags[id]
      if(!bag.length){
        const first=(recent[id]??-1)+1+Math.floor(Math.random()*2)
        const dir=Math.random()<.5?1:2
        for(let i=0;i<3;i++)bag.push((first+i*dir)%3)
      }
      variant=recent[id]=bag.shift()
    }
    action=Object.hasOwn(lengths,id)?id:'idle';
    side=Math.random()<.5?-1:1;
    speed=.91+.18*Math.random();
    u=0;
  }
  function update(t,dt,gaze={x:0,y:0}){
    const old=u; u+=dt;
    if(u>=lengths[action])play('idle');
    const at=(time,type,count)=>{ if(old<time&&u>=time)fx(type,count) };
    const ramp=(a,b)=>smooth(a,b,u);
    const span=(a,b,c,d)=>ramp(a,b)*ramp(d,c);
    const w=action==='idle'?0:ramp(0,.19)*smooth(0,.41,lengths[action]-u);
    const s=1-exp(-dt*19), slow=1-exp(-dt*12),breath=sin(2.86*t);
    lookX=mix(lookX,gaze.x,slow); lookY=mix(lookY,gaze.y,slow);
    const sway=.024*sin(2.2*t);
    let x=0,y=0,z=0,yaw=0,tilt=0,squash=.008*breath;
    let nod=0,turn=0,roll=0,earsBack=0,wag=.085*sin(2.47*t),wagUp=.057*sin(2.39*t+.7);
    let blink=0,smile=.12,open=0,blush=0,gx=lookX,gy=lookY;
    let lx=-.58,ly=.81,lz=.34,rx=.58,ry=.81,rz=.34,step=0;
    const together=(distance,h,d)=>{lx=-distance;rx=distance;ly=ry=h;lz=rz=d};
    for(const o of props)o.visible=false;
    function show(o,a,b,c,scale=1,rz=0,ry=0){
      o.position.set(a,b,c);o.rotation.set(-.24,ry,rz);
      o.scale.setScalar(max(.0001,scale));o.visible=scale>.001;
    }
    switch(action){
      case 'flower':{
        const shy=span(0,.6,1.3,2.23),reveal=ramp(1.24,2.25),give=span(2.24,3.15,4.78,5.58);
        const anticipation=span(1.88,2.28,2.32,2.86),arc=sin(PI*reveal);
        const lift=.94+.15*give+.055*sin(4*u)*give-.113*anticipation;
        const reach=.71+.37*give;
        lx=mix(-.41,-.161,reveal)-.766*arc; rx=mix(.41,.161,reveal)+.41*arc;
        ly=mix(.96,lift,reveal)+.19*arc; ry=mix(.96,lift,reveal)-.09*arc;
        lz=rz=mix(-.49,reach,reveal);
        show(flower,lx+.161*reveal,ly,lz+.067,span(1.23,1.68,5.03,5.55)*(1+.102*give),
          .39*arc+.18*give+.04*sin(3*u),-.58*arc);
        x=.065*shy-.06*arc; z=.135*give; yaw=.165*shy-.14*arc;
        nod=.185*shy+.11*anticipation-.10*give;roll=-.17*shy+.113*give;
        gx=-.54*shy-.9*arc;gy=-.74*shy-.64*anticipation;
        smile=.67+.33*give;blush=.86+.13*sin(u*3);
        blink=span(.51,.76,1.1,1.35)+span(2.23,2.36,2.46,2.6)+span(3.62,3.88,4.24,4.51);
        open=.55*span(2.47,2.95,3.55,4.04);
        earsBack=.19*shy; squash-=.043*anticipation; wag+=.124*sin(6*u);
        at(1.85,'sparkle',5);at(2.85,'heart',8);at(4.07,'heart',5);
        break;
      }
      case 'heart':{
        const raise=ramp(.14,1.07),join=ramp(.94,1.53),offer=span(1.54,2.14,4.12,4.88);
        const pulse=sin(7.9*u),h=1.04+.10*offer+.026*pulse,depth=.742+.21*offer;
        together(.78-.429*join,.79+(h-.79)*raise+.16*sin(PI*raise),.3+(depth-.3)*raise);
        const size=span(1.18,1.57,4.46,4.93);
        show(sign,0,h,depth+.165,size);
        show(heart,0,h,depth+.22,span(1.56,2,4.26,4.73)*(.866+.103*pulse),.044*sin(5*u));
        nod=.145*sin(PI*raise)-.1*offer; roll=side*(.15*sin(3*u)*offer-.105*(1-join));
        squash+=.02*offer*pulse-.05*sin(PI*raise);
        gy=-.61*(1-join); gx=0; smile=1;blush=.94; open=.4*offer;
        blink=span(1.27,1.47,1.95,2.17)+span(3.34,3.56,3.93,4.08);
        wag+=.16*sin(5.7*u);
        at(1.55,'heart',8);at(2.66,'sparkle',5);at(3.6,'heart',7);break;
      }
      case 'kiss':{
        const touch=span(.15,.8,.95,1.63),fly=ramp(1.03,2.78);
        together(.48-.32*touch,1.06+.508*touch,.87+.094*touch);
        nod=.125*touch-.16*fly;roll=.116*side;blink=span(.3,.65,1.19,1.54);
        show(heart,0,1.54+.77*fly,1.1+fly*1.6,span(.84,1.38,2.21,2.76)*(.72+fly),.22*sin(u*4));
        blush=.88;smile=1-touch;open=.61*touch;at(1.4,'heart',9);break;
      }
      case 'eat':{
        const lift=span(.34,.94,2,2.61),bite=sin(12*u),size=1-.32*ramp(.87,1.05)-.31*ramp(1.38,1.58)-.37*ramp(1.88,2.08);
        const h=.96+lift*(.63+.051*bite),d=.74+.28*lift;
        together(.144+.144*size,h-.063,d-.1);
        show(berry,0,h,d,ramp(0,.39)*size,.31*side);
        nod=.11*lift-.042*bite;smile=.87;blink=span(.88,1.12,2.24,2.47);
        open=.97*lift*(.54+.46*bite);blush=.62;gy=-.82;gx=0;
        at(.84,'bite1',1);at(1.35,'bite2',1);at(1.85,'bite3',1);
        at(1,'sparkle',3);at(1.47,'sparkle',3);at(1.99,'sparkle',3);at(2.46,'heart',4);break;
      }
      case 'toy':{
        const phase=max(0,min(3,(u-.35)/1.12)),f=phase%1,arc=4*f*(1-f);
        const bx=-.8*cos(PI*phase),by=1.24+1.07*arc;
        show(ball,bx,by,.925+.209*arc,span(0,.35,3.72,4.23),u*4,u*5);
        lx=-.767;rx=.767;ly=1-.228*bx;ry=1+.228*bx;lz=rz=.665;
        turn=.34*bx;nod=.254-.41*arc;gx=bx;gy=-.88+1.48*arc;
        smile=.86;open=.71*arc;roll=-.105*bx;squash+=.031*arc; x=.089*bx;
        at(.37,'sparkle',3);at(1.5,'sparkle',3);at(2.62,'sparkle',3);at(3.74,'sparkle',4);break;
      }
      case 'pet':{
        if(variant===1){
          const lean=span(.04,.55,1.22,1.94)
          roll=side*.31*lean;turn=-side*.21*lean;nod=-.16*lean
          blink=span(.16,.38,1.15,1.55);smile=1;blush=.95;open=.25*lean
          together(.63,1.12+.37*lean,.73)
          if(side>0){ry=.82;rz=.38}else{ly=.82;lz=.38}
          x=-side*.09*lean;wag+=.21*sin(6*u);earsBack=.24
          at(.62,'heart',2);break
        }
        if(variant===2){
          const hop=sin(PI*ramp(.24,.87)),hug=span(.52,.98,1.54,1.97)
          y=.175*hop;squash=-.064*span(0,.18,.24,.42)+.043*hop
          nod=-.15*hop+.12*hug;roll=.11*side*hug;smile=1;open=.48*hop
          together(.59-.41*hug,1.02+.51*hop,.72)
          blink=span(.72,.89,1.49,1.8);blush=.88;wag+=.18*cos(7*u)
          at(.43,'sparkle',3);at(1,'heart',2);break
        }
        const n=sin(u*5*speed);
        blink=span(.06,.24,1.43,1.8);roll=.14*n;nod=-.15+.036*n;turn=side*.134;
        together(.46,.926,.56);smile=1;blush=.89;earsBack=.21;
        wag+=.17*sin(7*u);at(.24,'heart',3);at(1.07,'heart',2);break;
      }
      case 'tickle':{
        if(variant===1){
          const n=sin(12*u*speed),k=sin(6*u)*side
          tilt=.085*k;turn=.22*k;roll=.18*k;nod=-.12+.065*n
          step=k;smile=1;blush=.96;open=.52+.34*n;blink=span(.1,.3,1.16,1.5)
          together(.78,1.16,.55);ly+=.38*k;ry-=.38*k;wag+=.26*k
          at(.31,'heart',2);at(1.27,'sparkle',3);break
        }
        if(variant===2){
          const bounce=abs(sin(PI*1.65*u)),cover=span(.28,.63,1.36,1.82)
          y=.14*bounce;squash=-.077+.12*bounce;nod=.1-.24*bounce
          roll=.14*side;smile=1;blush=1;blink=span(.19,.38,1.4,1.7)
          together(.42-.2*cover,.91+.67*cover,.67+.29*cover)
          open=.28+.5*bounce;wagUp+=.18*bounce
          at(.42,'sparkle',3);at(1.47,'heart',2);break
        }
        const n=sin(u*17*speed);
        blink=.99;smile=1;open=.79+.21*n;blush=1;
        squash+=.044*n;roll=.127*sin(u*10);nod=-.16+.058*n;
        together(.29,.93+.065*n,.693);wag+=.194*n;
        at(.39,'sparkle',5);at(1.32,'heart',3);break;
      }
      case 'nose':{
        const hop=sat((u-.155)/.59),startle=4*hop*(1-hop);
        y=.305*startle;squash+=.037*startle-.086*span(0,.137,.16,.285)-.059*span(.68,.77,.79,.99);
        together(.72+.352*startle,1.04+.409*startle,.46);
        open=.95;smile=0;gx=0;gy=-.47;blink=span(.68,.745,.84,.98);
        nod=-.16*startle;roll=.158*side*ramp(.83,1.39);
        earsBack=.2*startle;at(.3,'sparkle',6);break;
      }
      case 'tail':{
        yaw=2.87*span(.1,1.08,1.76,2.8);turn=.59*span(.04,.43,1.56,2.46)-.63*span(1.64,1.98,2.37,2.75);
        wag+=.42*sin(u*7);wagUp+=.18*sin(8*u);
        step=sin(16*u);roll=.135*side;gx=.95;gy=-.39;open=.63;
        at(1.31,'sparkle',6);break;
      }
      case 'dance':{
        const beat=u*2.5,n=sin(PI*beat)*side,bounce=abs(n),sit=span(2.88,3.4,6.12,6.55)
        const spin=ramp(3.36,6.12),jump=span(7.92,8.56,8.56,9.2)
        step=n;x=.22*n*(1-sit);y=.14*bounce*(1-sit);tilt=-.09*n;roll=.175*n;turn=.19*cos(PI*beat)
        yaw=.3*n;squash=.028-.084*(1-bounce)-.1*sit-.12*span(7.58,7.88,7.92,8.16)
        lx=-.95;rx=.95;ly=1.32+.48*n;ry=1.32-.48*n;lz=rz=.41
        if(sit>0){together(1.03,.92+.13*n,.3);wagUp+=.25*sit}
        if(jump>0)together(.42,.94,.67)
        const wind=span(1.51,1.8,2.72,3.12)
        if(wind>0){
          const scratch=sin(PI*beat*2)
          tilt=.22*wind*side;turn=-.4*side;roll=-tilt;step=-side*.9
          lx=-1.06;ly=1.29+.37*scratch;rx=.35;ry=1.08;rz=.76
        }
        if(u>9.38){
          const lock=span(9.38,9.64,11.95,12.16)
          turn*=1-lock;step*=1-lock;tilt*=1-lock;roll*=1-lock
          x*=1-lock;y*=1-lock;squash*=1-lock
          together(1.08,1.23,.28);ly+=.37*n;ry-=.37*n
          wagUp+=.38*lock
          if(u>12){lx=-1.02;ly=1.88;rx=.32;ry=.92;rz=.68;roll=-.22;tilt=.13;turn=-.18}
        }
        at(3.2,'sparkle',6);at(8.52,'heart',7);at(10.26,'sparkle',7);at(12.13,'heart',10)
        smile=1;blush=.57;open=.5+.2*n;blink=span(1,1.21,1.56,1.79)+jump
        wag+=.13*sin(7*u);for(let i=.23;i<12.7;i+=.8)at(i,'music',2);break
      }
      case 'sleep':{
        const snore=sin(2.53*u);
        blink=ramp(0,.81);nod=.272+.052*snore;roll=.217*side;earsBack=.238;
        together(.266,.94,.65);squash=-.071+.019*snore;open=.183+.146*snore;
        gx=gy=0;smile=.24;wag=0;wagUp=-.18;
        if(Math.floor((old+1)/2.55)!==Math.floor((u+1)/2.55))fx('zzz',2);break;
      }
      case 'funny':{
        const wind=span(0,.83,.88,1.14),sneeze=span(.98,1.18,1.27,1.71);
        nod=-.246*wind+.37*sneeze;roll=side*(.083*sin(u*19)*wind+.167*ramp(1.53,2));
        squash+=.045*wind-.086*sneeze;blink=sneeze;open=wind+.69*sneeze;
        together(.47+.518*sneeze,1.1+.298*sneeze,.514);
        earsBack=.32*sneeze;smile=ramp(1.61,2);at(1.24,'sparkle',8);break;
      }
      case 'listen':
        roll=.19*side;turn=.172*side;earsBack=-.124;smile=.38;
        if(side>0){rx=1.03;ry=1.63;rz=.32}else{lx=-1.03;ly=1.63;lz=.32}
        break;
      case 'talk':
        open=.49+.32*sin(23*u)+.18*sin(31*u);smile=.73;
        nod=.055*sin(14*u);roll=.107*sin(5*u);
        together(.717,1.089,.472);ly+=.129*sin(7*u);ry-=.129*sin(7*u);break;
    }
    // Filter complete pose channels so interruptions settle into the new action.
    const angle=(o,a,b,c)=>{
      const r=o.rotation;
      r.set(mix(r.x,a,s),mix(r.y,b,s),mix(r.z,c,s));
    };
    const sy=1+mix(.008*breath,squash,w);
    body.scale.y=mix(body.scale.y,sy,s);
    body.scale.x=body.scale.z=1/Math.sqrt(body.scale.y);
    body.position.lerp(target.set(x*w,y*w,z*w),s);
    angle(body,0,yaw*w,tilt*w);
    angle(head,-.048+nod*w-.099*lookY*(1-w)+.011*breath,
      turn*w+.163*lookX*(1-w),roll*w+sway);
    angle(tail,0,wag,wagUp);
    for(let i=0;i<2;i++){
      const h=i?1:-1;
      angle(ears[i],.015*breath,0,-h*(earsBack*w+.029*sin(3*t+i)+.105*Math.pow(max(0,cos(3.13*t+i)),27)));
      const stride=max(0,step*h)*w;
      feet[i].position.lerp(target.copy(foot[i]).add(dir.set(0,.144*stride,.189*stride)),s);
      angle(feet[i],-.44*stride,0,.11*h*stride);
      // Solve the shoulder-to-wrist line, allowing the shoulder to roll forwards on reach.
      const arm=arms[i],base=origins[i];
      target.set(mix(h*(.57+.017*breath),i?rx:lx,w),mix(.809+.009*breath,i?ry:ly,w),mix(.348,i?rz:lz,w));
      dir.subVectors(target,base);
      const reach=dir.length();
      const travel=min(.286,max(0,reach-.658));
      dir.normalize().multiplyScalar(travel).add(base);
      // Keep the shoulder socket seated in the pear-shaped torso.
      dir.y=min(1.34,dir.y);
      const radial=Math.hypot(dir.x,dir.z*1.12);
      const limit=.536+.19*max(0,1.34-dir.y);
      if(radial>limit){dir.x*=limit/radial;dir.z*=limit/radial}
      arm.position.lerp(dir,s);
      dir.subVectors(target,dir);
      arm.scale.y=mix(arm.scale.y,max(.65,dir.length()/.56),s);
      dir.normalize();
      q.setFromUnitVectors(down,dir);
      arm.quaternion.slerp(q,s);
    }
    const dance=action==='dance'
    const seat=dance?span(2.88,3.4,6.12,6.55):0
    const spin=dance?ramp(3.36,6.12):0
    const air=dance?sat((u-7.92)/1.28):0
    const leap=4*air*(1-air),flip=2*PI*smooth(0,1,air)
    const invert=dance?span(9.56,10.22,11.36,12.02):0
    const rollOver=dance?side*PI*(ramp(9.56,10.22)+ramp(11.36,12.02)):0
    const twist=dance?4*PI*side*ramp(10.17,11.39):0
    const aerial=dance?sin(PI*ramp(9.56,10.22))+sin(PI*ramp(11.36,12.02)):0
    pet.root.rotation.set(flip,6*PI*spin+twist,rollOver,'YXZ')
    const size=1-.13*leap-.085*invert-.14*aerial
    pet.root.scale.setScalar(size)
    const pivot=target.set(0,1.62*size,0).applyQuaternion(pet.root.quaternion)
    pet.root.position.set(-pivot.x,1.62*size-pivot.y+.49*leap-.12*seat+.32*aerial+.22*invert,-pivot.z)
    for(let i=0;i<2;i++){
      if(seat>0){feet[i].position.copy(foot[i]);feet[i].position.z+=.57*seat;feet[i].position.y+=.24*seat
      feet[i].rotation.x=-1.18*seat}
      if(invert>0){
        const k=sin(u*PI*5+i*PI)
        feet[i].position.copy(foot[i])
        feet[i].position.x+=(i?1:-1)*invert*(.16+.055*k)
        feet[i].position.y+=invert*(.09+.12*k)
        feet[i].position.z+=invert*(.31+.17*k)
        feet[i].rotation.x=-invert*(.84+.42*k)
      }
    }
    if(t>blinkAt+.113)blinkAt=t+1.95+Math.random()*3.24;
    const autoBlink=1-smooth(.011,.108,abs(t-blinkAt));
    face.blink=max(autoBlink,mix(face.blink||0,sat(blink)*w,s));
    face.smile=mix(face.smile,mix(.12,smile,w),s);
    face.blush=mix(face.blush,sat(blush)*w,slow);
    face.open=mix(face.open,sat(open)*w,s);
    face.gazeX=mix(face.gazeX,mix(lookX,gx,w),s);
    face.gazeY=mix(face.gazeY,mix(lookY,gy,w),s);
    pet.express(face);
  }
  return {play,update,active:()=>action,variant:()=>variant};
}
