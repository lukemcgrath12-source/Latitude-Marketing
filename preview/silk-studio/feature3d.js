/* Flower feature model. Needs three r128. new Feature3D(canvas).set({type,stems,fill}) */
(function(){
const T=window.THREE;if(!T)return;
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const G=Math.PI*(3-Math.sqrt(5));
/* geometry collector: petals are small curved patches, shaded darker at the base */
function Geo(){const P=[],C=[],I=[];return{
 petal(o){const nu=o.nu||4,nv=o.nv||4,b=P.length/3,M=o.m;const v3=new T.Vector3();
  for(let j=0;j<=nv;j++){const v=j/nv,pw=Math.pow(Math.sin(Math.PI*Math.min(1,.12+v*.86)),o.pt||.6)*o.w*(o.heart?1.15-.55*v:1);
   const a=o.open+(o.curl||0)*v*v;for(let i=0;i<=nu;i++){const u=i/nu*2-1;
    const r=v*o.l;v3.set(u*pw,Math.cos(a)*r,(o.r||0)+Math.sin(a)*r-(o.cup||0)*u*u*o.w*(1-v*.4));
    if(o.wave)v3.y+=Math.sin(u*5+v*4+(o.k||0))*o.wave*v;
    v3.applyMatrix4(M);P.push(v3.x,v3.y,v3.z);const s=(o.s0===undefined?.55:o.s0)+((o.s1||1)-(o.s0===undefined?.55:o.s0))*Math.pow(v,.7)-(1-u*u)*.05;C.push(s,s,s)}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+nu+1;I.push(a,c,a+1,c,c+1,a+1)}},
 ball(x,y,z,r,s){const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position,b=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);C.push(s,s,s);I.push(b+i)}},
 done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}}}
const E=(x,y,z,rx,ry,rz,o)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,o||'YXZ')),new T.Vector3(1,1,1));
/* put a floret on a sphere, facing out */
function onBall(n,R,cut,fn){for(let i=0;i<n;i++){const y=1-(i+.5)/n*cut,q=Math.sqrt(1-y*y),a=i*G,d=new T.Vector3(Math.cos(a)*q,y,Math.sin(a)*q);
 const m=new T.Matrix4().compose(d.clone().multiplyScalar(R),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),new T.Vector3(1,1,1)).multiply(new T.Matrix4().makeRotationY(a*3));fn(m,i,y)}}
const SH={
 rose(){const g=Geo(),n=21;for(let i=0;i<n;i++){const t=i/(n-1);g.petal({m:E(0,-.12*t,0,0,i*G,0),w:.16+.25*t,l:.4+.2*t,open:.1+Math.pow(t,1.25)*1.02,curl:.15+t*.62,cup:.75-.35*t,r:.015+.09*t,s0:.42,s1:1.04-.1*(1-t),nu:4,nv:5,pt:.42})}return g.done()},
 hydrangea(){const g=Geo();onBall(64,.5,1.62,(m,i)=>{const s=.86+((i*7)%10)/10*.24;for(let k=0;k<4;k++)g.petal({m:m.clone().multiply(E(0,0,0,0,k*Math.PI/2,0)),w:.1,l:.155,open:1.3,cup:-.15,s0:.62*s,s1:1.05*s,nu:2,nv:2,pt:.5})});return g.done()},
 mum(){const g=Geo();onBall(92,.2,1.55,(m,i,y)=>g.petal({m,w:.075,l:.3,open:.12,curl:-.5,cup:.5,s0:.5,s1:1.03,nu:2,nv:3,k:i}));return g.done()},
 carnation(){const g=Geo();onBall(60,.13,1.25,(m,i)=>g.petal({m,w:.15,l:.33,open:.2,curl:.35,cup:.2,wave:.05,k:i,s0:.5,s1:1.05,nu:4,nv:3,pt:.3}));return g.done()},
 dahlia(){const g=Geo();for(let r=0;r<6;r++){const n=7+r*2;for(let i=0;i<n;i++)g.petal({m:E(0,.16-r*.045,0,0,i/n*6.283+r*.4,0),w:.085,l:.2+r*.065,open:.25+r*.22,cup:.8,r:.02,s0:.5,s1:1.05,nu:2,nv:3,pt:.75})}return g.done()},
 orchid(){const g=Geo();[[0,0,0,1],[.36,-.3,.05,.85],[-.34,-.36,.02,.85],[.1,-.72,.03,.72]].forEach(([x,z,y,s])=>{const B=E(x,y,-z-.3,.3,0,0);const S=new T.Matrix4().makeScale(s,s,s);[[0,.17,.34],[2.15,.13,.33],[-2.15,.13,.33],[1.25,.24,.33],[-1.25,.24,.33]].forEach(([a,w,l])=>g.petal({m:B.clone().multiply(S).multiply(E(0,0,0,0,a,0)),w,l,open:1.42,curl:-.1,cup:.12,s0:.8,s1:1.04,nu:4,nv:3,pt:.42}));g.petal({m:B.clone().multiply(S).multiply(E(0,.02,0,0,Math.PI,0)),w:.06,l:.16,open:.7,cup:.6,s0:.45,s1:.62,nu:2,nv:2})});return g.done()},
 anthurium(){const g=Geo();g.petal({m:E(0,0,-.26,0,0,0),w:.42,l:.92,open:1.22,curl:.25,cup:.1,s0:.8,s1:1,nu:6,nv:6,heart:1,pt:.4});for(let i=0;i<9;i++)g.ball(0,.08+i*.045,-.12+i*.022,.046,i%2?.62:.7);return g.done()},
 delphinium(){const g=Geo();for(let i=0;i<30;i++){const t=i/30,y=t*1.35-.35,a=i*G;const m=E(Math.sin(a)*.1*(1-t*.6),y,Math.cos(a)*.1*(1-t*.6),0,a,0);for(let k=0;k<5;k++)g.petal({m:m.clone().multiply(E(0,0,0,.95,0,0)).multiply(E(0,0,0,0,k*1.257,0)),w:.075*(1.15-t*.75),l:.15*(1.15-t*.75),open:1.2,s0:.6,s1:1.05,nu:2,nv:2})}return g.done()},
 amaranthus(){const g=Geo();for(let s=0;s<5;s++){const a=s*1.3;for(let i=0;i<13;i++){const t=i/13;g.ball(Math.cos(a)*(.05+.2*Math.sqrt(t)),.12-t*1.05+Math.sin(t*3)*.1,Math.sin(a)*(.05+.2*Math.sqrt(t)),.062*(1.15-t*.5),.7+(i%3)*.13)}}return g.done()},
 leaf(){const g=Geo();for(let i=0;i<6;i++){const t=i/5;g.petal({m:E(0,t*.5-.1,0,0,i*2.4,0),w:.1,l:.4-.1*t,open:.95-.4*t,curl:.35,cup:.35,s0:.6,s1:1,nu:2,nv:4,pt:.7})}return g.done()}
};
const cache={};const shape=k=>cache[k]||(cache[k]=SH[k]());
/* size of one head on the model, relative */
const SZ={rose:.235,hydrangea:.33,mum:.23,carnation:.21,dahlia:.25,orchid:.25,anthurium:.26,delphinium:.34,amaranthus:.36,leaf:.42};
const COUNT={arch:[78,116,164],table:[44,66,94],vase:[16,25,36],hoop:[26,38,54]};
const col=(h)=>new T.Color(h).convertSRGBToLinear();
class Feature3D{
 constructor(cv,o={}){this.cv=cv;this.o=o;this.R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  const R=this.R;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.98;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  this.S=new T.Scene();this.cam=new T.PerspectiveCamera(26,1,.1,60);this.root=new T.Group();this.S.add(this.root);
  this.S.add(new T.HemisphereLight(0xfff6f2,0xa98a86,.62));const d=this.sun=new T.DirectionalLight(0xfff1e2,1.75);d.position.set(3.4,6,4.4);d.castShadow=true;d.shadow.mapSize.set(1536,1536);const c=d.shadow.camera;c.left=c.bottom=-2.6;c.right=c.top=2.6;c.far=16;d.shadow.bias=-.0012;d.shadow.normalBias=.02;this.S.add(d);
  const f=new T.DirectionalLight(0xffd9e4,.3);f.position.set(-4,2,3);this.S.add(f);
  const fl=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.17}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;this.S.add(fl);
  this.ry=-.42;this.vy=0;this.tilt=.13;this.home=-.42;this.t0=0;this.live=false;this.parts=[];this.auto=o.auto!==false;
  this.tick=this.tick.bind(this);this.bind();new ResizeObserver(()=>this.size()).observe(cv.parentNode);this.size();
  new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;this.wake()},{rootMargin:'80px'}).observe(cv)}
 bind(){const c=this.cv;let x=null,y=0;c.style.touchAction='pan-y';c.addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY;this.drag=true;this.auto=false;try{c.setPointerCapture(e.pointerId)}catch(_){}});
  c.addEventListener('pointermove',e=>{if(x===null)return;const d=(e.clientX-x)*.0095;this.ry+=d;this.vy=d;this.tilt=Math.max(.02,Math.min(.6,this.tilt+(e.clientY-y)*.003));x=e.clientX;y=e.clientY;this.wake()});
  const up=()=>{x=null;this.drag=false};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.tabIndex=0;c.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){this.turn(-.5);e.preventDefault()}if(e.key==='ArrowRight'){this.turn(.5);e.preventDefault()}})}
 turn(a){this.auto=false;this.goal=(this.goal===undefined?this.ry:this.goal)+a;this.wake()}
 reset(){this.auto=false;this.goal=this.home;this.tilt=.13;this.wake()}
 size(){const b=this.cv.parentNode.getBoundingClientRect();if(!b.width||!b.height)return;this.R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));this.R.setSize(b.width,b.height,false);this.asp=b.width/b.height;this.cam.aspect=this.asp;this.cam.updateProjectionMatrix();this.wake()}
 add(geo,color,o={}){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col(color),roughness:o.r===undefined?.6:o.r,metalness:o.m||0}));if(o.p)m.position.set(...o.p);if(o.e)m.rotation.set(...o.e);m.castShadow=m.receiveShadow=true;this.base.add(m);return m}
 frame(type){const g=this.base=new T.Group();const gold={r:.32,m:.55};let box;
  if(type==='arch'){const pts=[];for(let i=0;i<=8;i++)pts.push(new T.Vector3(-.82,i*.17,0));for(let i=1;i<=18;i++){const a=Math.PI-i/18*Math.PI;pts.push(new T.Vector3(Math.cos(a)*.82,1.36+Math.sin(a)*.82,0))}for(let i=7;i>=0;i--)pts.push(new T.Vector3(.82,i*.17,0));
   const cu=this.curve=new T.CatmullRomCurve3(pts);[.09,-.09].forEach(z=>{const m=this.add(new T.TubeGeometry(cu,90,.016,8),'#d9b36c',gold);m.position.z=z});[-.82,.82].forEach(x=>this.add(new T.BoxGeometry(.2,.02,.46),'#d9b36c',{...gold,p:[x,.01,0]}));box=[2.5,2.55,1.16]}
  if(type==='table'){const w='#c08a56';for(let i=0;i<4;i++)this.add(new T.BoxGeometry(2.5,.055,.25),['#c08a56','#b98250','#c69060','#bb8654'][i],{r:.7,p:[0,.86,-.39+i*.26]});[[-1.1,-.4],[1.1,-.4],[-1.1,.4],[1.1,.4]].forEach(([x,z])=>this.add(new T.CylinderGeometry(.035,.025,.84,12),w,{p:[x,.42,z]}));
   [-.8,0,.8].forEach(x=>[-.36,.36].forEach(z=>{this.add(new T.CylinderGeometry(.15,.12,.018,40),'#ffffff',{r:.25,p:[x,.897,z]});this.add(new T.BoxGeometry(.09,.012,.15),'#eab7c4',{r:.9,p:[x,.912,z]});this.add(new T.BoxGeometry(.012,.008,.2),'#cfd2d6',{r:.25,m:.7,p:[x+.2,.893,z]})}));box=[2.75,1.5,.8]}
  if(type==='vase'){this.add(new T.BoxGeometry(.62,.8,.62),'#f3dfe2',{r:.85,p:[0,.4,0]});const p=[[0,0],[.15,0],[.21,.06],[.25,.18],[.235,.3],[.17,.39],[.155,.43],[.175,.45],[.14,.44],[.12,.38]].map(a=>new T.Vector2(...a));this.add(new T.LatheGeometry(p,48),'#ffffff',{r:.3,p:[0,.8,0]}).material.side=T.DoubleSide;box=[1.5,2.15,1.1]}
  if(type==='hoop'){this.add(new T.TorusGeometry(.86,.018,12,90),'#d9b36c',{...gold,p:[0,1.12,0]});this.add(new T.TorusGeometry(.78,.009,10,90),'#d9b36c',{...gold,p:[0,1.12,0]});this.add(new T.CylinderGeometry(.018,.018,.28,10),'#d9b36c',{...gold,p:[0,.13,0]});this.add(new T.CylinderGeometry(.34,.36,.03,50),'#d9b36c',{...gold,p:[0,.015,0]});box=[2.2,2.2,1.08]}
  this.box=box;return g}
 /* a random spot on the piece: position + the way the flower faces */
 spot(type,r){const v=(x,y,z)=>new T.Vector3(x,y,z);
  if(type==='arch'){let u=r();u=u<.72?.06+Math.pow(r(),.82)*.62:.86+r()*.125;const p=this.curve.getPointAt(Math.min(.995,u)),a=r()*6.283,thick=(u>.8?.2:.235-.11*Math.max(0,(u-.45)/.25))*(.75+.35*Math.sin(u*19)),t=this.curve.getTangentAt(Math.min(.995,u)),n=v(-t.y,t.x,0).multiplyScalar(Math.cos(a)).add(v(0,0,Math.sin(a)));const n2=n.clone();p.add(n2.multiplyScalar(thick));p.y=Math.max(.12,p.y);return{p,n:n.add(v(0,.15,.25)).normalize()}}
  if(type==='table'){const x=(r()*2-1)*1.12,a=r()*Math.PI,w=(.15+.05*Math.sin(x*5))*(1-.25*Math.abs(x));return{p:v(x,.93+Math.sin(a)*(.19+.07*Math.sin(x*4+1)),Math.cos(a)*w),n:v((r()-.5)*.5,Math.sin(a)+.25,Math.cos(a)).normalize()}}
  if(type==='vase'){const y=1-r()*1.32,q=Math.sqrt(Math.max(0,1-y*y)),a=r()*6.283,n=v(Math.cos(a)*q,y,Math.sin(a)*q),k=.27+.05*Math.sin(a*2+1);return{p:v(n.x*k*1.16,1.47+n.y*k,n.z*k*1.1),n}}
  const g=(r()+r()+r())/3,a=3.55+(g-.5)*3.3,b=r()*6.283,th=.21*Math.max(.32,1-Math.abs(g-.5)*2.1),o=v(Math.cos(a),Math.sin(a),0),n=o.clone().multiplyScalar(Math.cos(b)).add(v(0,0,Math.sin(b)));return{p:o.multiplyScalar(.83).add(v(0,1.12,0)).add(n.clone().multiplyScalar(th)),n:n.add(v(0,.1,.35)).normalize()}}
 set(c){const type=c.type||'arch',stems=c.stems&&c.stems.length?c.stems:[],n=COUNT[type][c.fill===undefined?1:c.fill],r=rnd(type.length*97+11);
  const swap=this.type!==type;if(swap){if(this.base)this.root.remove(this.base);this.root.add(this.frame(type));this.type=type;this.pop=performance.now()}
  this.parts.forEach(p=>{this.root.remove(p.mesh);p.mesh.dispose()});this.parts=[];
  const seq=[];stems.forEach((s,i)=>{const w=1/(SZ[s.shape]*SZ[s.shape]);seq.push({s,w,acc:0,i})});const tot=seq.reduce((a,b)=>a+b.w,0)||1;
  const list=[],put=[];for(let k=0;k<n&&seq.length;k++){seq.forEach(q=>q.acc+=q.w/tot);const q=seq.reduce((a,b)=>b.acc>a.acc?b:a);q.acc-=1;list.push(q.s)}
  /* big heads take their place first, small ones fill the gaps */
  list.sort((a,b)=>SZ[b.shape]-SZ[a.shape]);const by={};
  list.forEach((s,k)=>{let best=null,bd=-1;const sz=SZ[s.shape];for(let q=0;q<26;q++){const o=this.spot(type,r);let d=9;for(const e of put){const z=e.p.distanceTo(o.p)/(e.z+sz);if(z<d)d=z}if(d>bd){bd=d;best=o}if(d>.62)break}
   put.push({p:best.p,z:sz});const key=s.shape;(by[key]=by[key]||[]).push({...best,c:s.hex,z:sz*(.88+r()*.26),tw:r()*6.283,d:0})});
  const lv=[],greens=['#5f7a4a','#7c9468','#8aa07e','#4f6b41'];const L=Math.round(n*.62);for(let k=0;k<L;k++){const o=this.spot(type,r);o.p.add(o.n.clone().multiplyScalar(-.05));lv.push({...o,c:greens[k%4],z:SZ.leaf*(.6+r()*.5),tw:r()*6.283})}by.leaf=lv;
  for(const k in by){const a=by[k],mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:k==='anthurium'?.35:.78});const m=new T.InstancedMesh(shape(k),mat,a.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
   a.forEach((e,i)=>{const c=col(e.c),j=.93+r()*.13;c.multiplyScalar(j);m.setColorAt(i,c);const up=(k==='delphinium'||k==='amaranthus')?new T.Vector3(e.n.x*.6,1,e.n.z*.6).normalize():e.n;e.q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),up).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),e.tw));e.d=(type==='arch'||type==='hoop'?e.p.y*.16+(e.p.x+1)*.12:type==='table'?(e.p.x+1.2)*.22:(e.p.y-1)*.4)+r()*.12});
   this.root.add(m);this.parts.push({mesh:m,a})}
  this.grow=performance.now();this.growing=true;if(c.still)this.grow-=5000;this.wake();const tally={};list.forEach(s=>tally[s.id]=(tally[s.id]||0)+1);return tally}
 wake(){if(!this.on&&this.vis!==false){this.on=true;requestAnimationFrame(this.tick)}}
 tick(now){this.on=false;const dt=Math.min(.05,(now-(this.last||now))/1000);this.last=now;let busy=false;
  if(this.growing){const e=(now-this.grow)/1000,M=new T.Matrix4(),s=new T.Vector3();let all=true;for(const p of this.parts){p.a.forEach((o,i)=>{let t=Math.max(0,Math.min(1,(e-o.d)/.62));if(t<1)all=false;const b=t===0?0.0001:1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2);s.setScalar(Math.max(.0001,b*o.z));M.compose(o.p,o.q,s);p.mesh.setMatrixAt(i,M)});p.mesh.instanceMatrix.needsUpdate=true}if(all)this.growing=false;busy=true}
  if(this.goal!==undefined){const d=this.goal-this.ry;this.ry+=d*Math.min(1,dt*7);if(Math.abs(d)<.002)this.goal=undefined;busy=true}
  else if(!this.drag&&Math.abs(this.vy)>.0004){this.ry+=this.vy;this.vy*=.94;busy=true}
  if(this.auto&&!this.o.still){this.t0+=dt;this.ry=this.home+Math.sin(this.t0*.42)*.5;busy=true}
  const b=this.box||[2,2,1],f=Math.tan(this.cam.fov*Math.PI/360),D=Math.max(b[1]/2/f,b[0]/2/f/(this.asp||1))*1.12+.5;this.dist=this.dist?this.dist+(D-this.dist)*.12:D;if(Math.abs(D-this.dist)>.004)busy=true;
  this.look=this.look===undefined?b[2]:this.look+(b[2]-this.look)*.12;this.cam.position.set(0,this.look+Math.sin(this.tilt)*this.dist,Math.cos(this.tilt)*this.dist);this.cam.lookAt(0,this.look,0);this.root.rotation.y=this.ry+(this.spin||0);
  this.R.render(this.S,this.cam);if((busy||this.drag)&&this.vis!==false)this.wake();else this.last=0}
}
window.Feature3D=Feature3D;Feature3D.COUNT=COUNT;
})();
