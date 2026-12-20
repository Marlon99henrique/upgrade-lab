/* Laboratório 3D da Upgrade Lab (Three.js r187).
   A página (index.html) carrega este arquivo só depois do texto, e só se os efeitos não estiverem desligados.
   Ela chama iniciar() passando: P() = onde o visitante está na rolagem (0 a 10, uma unidade por estação), mobile, reduce
   (pediu menos movimento) e falhou() (desliga os efeitos se o aparelho não tiver WebGL). */
import * as T from './vendor/three.module.min.js';

/* cores como no Three.js antigo (r128): o hexadecimal vai direto, sem conversão */
T.ColorManagement.enabled=false;
/* luzes pontuais: fator que deixa o brilho igual ao do Three.js antigo */
const LUZ=Math.PI*2.37;

export function iniciar(ctx){
const $=id=>document.getElementById(id);
const {mobile,reduce}=ctx;
let R;try{R=new T.WebGLRenderer({antialias:!mobile,powerPreference:'high-performance'})}catch(e){R=null}
if(!R){ctx.falhou();return}
R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;
R.shadowMap.enabled=!mobile;R.shadowMap.type=T.PCFShadowMap;
$('gl').append(R.domElement);
const scene=new T.Scene();
const BG=new T.Color(0x0E1113);scene.background=BG;scene.fog=new T.FogExp2(0x0E1113,.018);
const cam=new T.PerspectiveCamera(50,1,.1,200);
/* cores da marca (nomes em português; ambar = cor de destaque) */
const C={cinza:0x7b8594,ambar:0xE5A93C,branco:0xF3F4F6,grafite:0x181C20,chumbo:0x22272D,fundo:0x0E1113,dado:0x38BDF8};
const metal=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,metalness:.72,roughness:.58},o));
const glow=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,toneMapped:false});
const box=(w,h,d,m)=>{const x=new T.Mesh(new T.BoxGeometry(w,h,d),m);x.castShadow=true;x.receiveShadow=true;return x};
const ctex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw&&draw(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.userData={c,g};return t};
const HEAD='"Space Grotesk",system-ui,sans-serif';

/* ---------- palette materials (Obsidian & Amber) ---------- */
const mObs=new T.MeshStandardMaterial({color:0x181C20,metalness:.75,roughness:.35});
const mTi=new T.MeshStandardMaterial({color:0x2E343B,metalness:.85,roughness:.25});
const mGlass=new T.MeshPhysicalMaterial({color:0x0E1113,metalness:.1,roughness:.15,transparent:true,opacity:.42,reflectivity:.8});
const mAmber=new T.MeshStandardMaterial({color:0xE5A93C,emissive:0xE5A93C,emissiveIntensity:2.2,roughness:.2,toneMapped:false});
const mIce=new T.MeshStandardMaterial({color:C.dado,emissive:C.dado,emissiveIntensity:1.4,roughness:.3,toneMapped:false});
const mBack=new T.MeshStandardMaterial({color:0x0E1113,metalness:.4,roughness:.7});
const glassLite=new T.MeshStandardMaterial({color:0x1A1F24,metalness:.3,roughness:.3});

/* lights: low ambient + one key that follows the camera + few amber points */
const amb=new T.AmbientLight(0x181C20,2*Math.PI);scene.add(amb);
const key=new T.DirectionalLight(0x9CA3AF,.55*Math.PI);key.castShadow=!mobile;
key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:70});key.shadow.bias=-.0004;key.shadow.normalBias=.02;
scene.add(key,key.target);
const pts=[22,6,-12].map(z=>{const l=new T.PointLight(C.ambar,.9*LUZ,20,1);l.position.set(0,10.2,z);scene.add(l);return l});
const coreL=new T.PointLight(C.ambar,2.4*LUZ,36,1);coreL.position.set(0,11,-53);scene.add(coreL);

/* reflections: a tiny industrial room baked into an env map */
{const es=new T.Scene();const dark=new T.MeshBasicMaterial({color:0x0b0d0f,side:T.BackSide});es.add(new T.Mesh(new T.BoxGeometry(30,14,60),dark));
 const em=new T.MeshBasicMaterial({color:0xE5A93C});for(let z=-26;z<=26;z+=8){const s=new T.Mesh(new T.BoxGeometry(10,.1,.4),em);s.position.set(0,6.8,z);es.add(s)}
 [-1,1].forEach(s=>{const b=new T.Mesh(new T.BoxGeometry(.1,.1,56),em);b.position.set(s*14.6,.4,0);es.add(b);const w=new T.Mesh(new T.PlaneGeometry(56,10),new T.MeshBasicMaterial({color:0x2E343B,side:T.DoubleSide}));w.rotation.y=Math.PI/2;w.position.set(s*14.8,6,0);es.add(w)});
 const bp=new T.Mesh(new T.PlaneGeometry(14,6),new T.MeshBasicMaterial({color:0x9CA3AF}));bp.position.set(0,6,-29.8);es.add(bp);
 const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(es,.04).texture;scene.environmentIntensity=.6;pm.dispose()}

/* floor: matte obsidian plates with joints */
{const ft=ctex(512,512,(g,W,H)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#1b1f24':'#181c20';g.fillRect(i*W/2,j*H/2,W/2,H/2)}g.fillStyle='#0b0d0f';for(let k=0;k<3;k++){g.fillRect(k*W/2-2,0,4,H);g.fillRect(0,k*H/2-2,W,4)}});
 ft.colorSpace=T.NoColorSpace;ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(44/8,128/8);ft.anisotropy=8;
 const fl=new T.Mesh(new T.PlaneGeometry(44,128),new T.MeshStandardMaterial({color:0xffffff,map:ft,metalness:.45,roughness:.6}));fl.rotation.x=-Math.PI/2;fl.position.z=-2;fl.receiveShadow=true;scene.add(fl)}

/* ===== zone 02: corridor (instanced wall modules, ceiling LEDs, baseboard LEDs) ===== */
const corredor=new T.Group();scene.add(corredor);
{const Z0=32.1,Z1=-30,N=16,PL=(Z0-Z1)/N,len=Z0-Z1,zc=(Z0+Z1)/2,d=new T.Object3D();
 const pan=new T.InstancedMesh(new T.BoxGeometry(.3,11.2,PL-.12),mObs,N*2);pan.castShadow=pan.receiveShadow=true;
 const led=new T.InstancedMesh(new T.BoxGeometry(.04,.05,PL*.55),mAmber,N*2);
 let k=0;[-1,1].forEach(s=>{for(let i=0;i<N;i++){const z=Z0-(i+.5)*PL;d.position.set(s*6.85,5.6,z);d.updateMatrix();pan.setMatrixAt(k,d.matrix);d.position.set(s*6.68,.32,z);d.updateMatrix();led.setMatrixAt(k,d.matrix);k++}
  const bk=new T.Mesh(new T.BoxGeometry(.1,11.2,len),mBack);bk.position.set(s*7.05,5.6,zc);corredor.add(bk)});
 corredor.add(pan,led);
 const ceil=box(14.4,.3,len,mObs);ceil.position.set(0,11.35,zc);corredor.add(ceil);
 for(let i=0;i<8;i++){const s=box(9,.04,.14,mAmber);s.castShadow=false;s.position.set(0,11.18,Z0-(2*i+1)*PL);corredor.add(s)}
 /* facade around the portal */
 [[20,20,-17,10],[20,20,17,10],[14,7.4,0,16.3]].forEach(([w,h,x,y])=>{const f=box(w,h,.6,mObs);f.position.set(x,y,32.6);corredor.add(f)});
 [[-7,9.3],[7,9.3]].forEach(([x])=>{const l=box(.06,12.6,.04,mAmber);l.castShadow=false;l.position.set(x,6.3,33.12);corredor.add(l)});
 const top=box(14,.06,.04,mAmber);top.castShadow=false;top.position.set(0,12.6,33.12);corredor.add(top)}

/* ===== 01 entrance portal ===== */
const portal=new T.Group();portal.position.set(0,0,33);scene.add(portal);
/* materiais da porta (ajuste do Marlon, 2026-12-19) */
const obsidianMetal=new T.MeshStandardMaterial({color:0x181C20,metalness:.75,roughness:.35}); /* pilares e viga */
const titaniumTrim=new T.MeshStandardMaterial({color:0x2E343B,metalness:.85,roughness:.25}); /* perfis das folhas */
const smokedGlass=new T.MeshPhysicalMaterial({color:0x0E1113,metalness:.1,roughness:.15,transparent:true,opacity:.42,reflectivity:.8}); /* vidro fumê */
const amberLedMat=new T.MeshStandardMaterial({color:C.ambar,emissive:C.ambar,emissiveIntensity:2.2,roughness:.2,toneMapped:false}); /* filete de LED (toneMapped:false: sem isso o ACES deixa o âmbar quase branco) */
{const fm=obsidianMetal,tm=titaniumTrim;
 /* moldura externa (obsidiana): pilares + viga */
 [-1,1].forEach(s=>{const p=box(1.6,11.2,1.8,fm);p.position.set(s*6.2,5.6,0);portal.add(p)});
 const top=box(14,1.4,1.8,fm);top.position.set(0,11.9,0);portal.add(top);
 /* rebaixo interno (titânio): um degrau mais estreito e recuado */
 [-1,1].forEach(s=>{const j=box(.5,10.6,1.2,tm);j.position.set(s*5.15,5.3,-.2);portal.add(j);
  /* filete de LED fino na face interna do rebaixo */
  const led=box(.035,10.2,.035,amberLedMat);led.castShadow=false;led.position.set(s*4.88,5.1,.3);portal.add(led)});
 const lintel=box(10.8,.6,1.2,tm);lintel.position.set(0,10.9,-.2);portal.add(lintel);
 /* soleira polida na entrada */
 const sill=new T.Mesh(new T.BoxGeometry(15,.04,7),new T.MeshStandardMaterial({color:0x15191D,metalness:.3,roughness:.78}));sill.position.set(0,.02,3);sill.receiveShadow=true;portal.add(sill);
 /* luz âmbar logo acima e à frente do centro (sem sombra; some no modo leve) */
 const pl=new T.PointLight(C.ambar,1.2*LUZ,7,1);pl.position.set(0,8,2.4);portal.add(pl);portal.userData.luz=pl}
/* gravação na folha esquerda: UPGRADE LAB // ACCESS 01 */
const gravacao=()=>{const t=ctex(1024,96,(g,W,H)=>{g.clearRect(0,0,W,H);g.font='500 44px ui-monospace,"JetBrains Mono",Consolas,"Courier New",monospace';g.fillStyle='rgba(234,233,225,.4)';g.textBaseline='middle';g.fillText('UPGRADE LAB // ACCESS 01',8,H/2)});
 const m=new T.Mesh(new T.PlaneGeometry(3.2,.3),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}));return m};
/* folhas de correr: vidro fumê + perfil de titânio + puxador vertical */
const doors=[-1,1].map(s=>{const d=new T.Group();d.position.set(s*2.6,5,0);portal.add(d);
 const gl=new T.Mesh(new T.BoxGeometry(4.96,9.76,.06),smokedGlass);gl.receiveShadow=true;d.add(gl);
 [[5.2,.12,0,4.94],[5.2,.12,0,-4.94],[.12,10,-2.54,0],[.12,10,2.54,0]].forEach(([w,h,x,y])=>{const f=box(w,h,.2,titaniumTrim);f.position.set(x,y,0);d.add(f)});
 const hx=-s*2.1;const bar=box(.05,1.8,.05,titaniumTrim);bar.position.set(hx,.2,.17);d.add(bar);
 [.75,-.35].forEach(y=>{const st=box(.04,.04,.08,titaniumTrim);st.position.set(hx,y,.12);d.add(st)});
 if(s<0){const g=gravacao();g.position.set(-.3,.9,.035);d.add(g)}
 return d});

/* logo hologram helper */
const logoBars=(sc,mat)=>{const g=new T.Group();[[0,1.1,2.2],[1.4,.55,1.1],[2.8,2,4]].forEach(([x,y,h],i)=>{const b=box(1.1*sc/1.1,h*sc/1.1,.5*sc,mat(i));b.position.set(x*sc,y*sc,0);g.add(b)});return g};
const word=(txt,w,h,size,color='#F3F4F6')=>{const t=ctex(1024,256,(g,W,H)=>{g.clearRect(0,0,W,H);g.font=`600 ${size}px ${HEAD}`;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2)});const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}));m.userData.redraw=()=>{const{g,c}=t.userData;g.clearRect(0,0,c.width,c.height);g.font=`600 ${size}px ${HEAD}`;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,c.width/2,c.height/2);t.needsUpdate=true};return m};
const words=[];

/* ===== 02 Web: tilted smoked-glass panel with an engraved grid ===== */
const web=new T.Group();web.position.set(5.1,0,19);web.rotation.y=-.62;scene.add(web);
{const b=box(2.4,.4,1.1,mObs);b.position.y=.2;web.add(b);const p=box(.24,2.6,.24,mTi);p.position.y=1.7;web.add(p);
 const pn=new T.Group();pn.position.y=4.7;pn.rotation.x=-.1;web.add(pn);
 const gl=new T.Mesh(new T.BoxGeometry(4.2,5.4,.06),mGlass);pn.add(gl);
 [[4.4,.1,0,2.75],[4.4,.1,0,-2.75],[.1,5.6,-2.15,0],[.1,5.6,2.15,0]].forEach(([w,h,x,y])=>{const f=box(w,h,.12,mTi);f.position.set(x,y,0);pn.add(f)});
 const gt=ctex(512,660,(g,W,H)=>{g.clearRect(0,0,W,H);g.strokeStyle='rgba(156,163,175,.22)';g.lineWidth=1;for(let x=0;x<=W;x+=24){g.beginPath();g.moveTo(x+.5,0);g.lineTo(x+.5,H);g.stroke()}for(let y=0;y<=H;y+=24){g.beginPath();g.moveTo(0,y+.5);g.lineTo(W,y+.5);g.stroke()}
  g.strokeStyle='rgba(229,169,60,.85)';g.lineWidth=3;[[48,48,416,72],[48,144,264,168],[336,144,128,168],[48,336,416,96],[48,456,196,144],[268,456,196,144]].forEach(r=>g.strokeRect(...r));
  g.fillStyle='rgba(229,169,60,.7)';g.fillRect(72,72,140,12);g.fillRect(72,170,180,8);g.fillRect(72,190,120,8)});
 const gm=new T.Mesh(new T.PlaneGeometry(4.1,5.28),new T.MeshBasicMaterial({map:gt,transparent:true,toneMapped:false,depthWrite:false}));gm.position.z=.04;pn.add(gm);
 const sc=new T.Mesh(new T.PlaneGeometry(4,.025),new T.MeshBasicMaterial({color:C.ambar,transparent:true,opacity:.7,toneMapped:false}));sc.position.z=.05;pn.add(sc);web.userData.scan=sc;
 const l=box(4,.04,.06,mAmber);l.castShadow=false;l.position.set(0,-2.82,.08);pn.add(l);
 /* tela da zona 01: a captura do formato escolhido em Formatos (mostrarCaptura, mais abaixo) */
 const cm=new T.MeshBasicMaterial({transparent:true,opacity:0,toneMapped:false,depthWrite:false});
 const cap=new T.Mesh(new T.PlaneGeometry(3.86,3.86*577/960),cm);cap.position.set(0,1.32,.06);cap.visible=false;cap.renderOrder=1;pn.add(cap);web.userData.cap=cap} /* renderOrder: a captura desenha depois da grade, por cima dela */

/* ===== 03 AI: titanium server columns with amber / ice beams ===== */
const ia=new T.Group();ia.position.set(-5.4,0,4);scene.add(ia);{const f=new T.PointLight(C.branco,.6*LUZ,10,1);f.position.set(2.2,6.5,1);ia.add(f)}const feixes=[];
{const pl=box(2.2,.2,5.2,mObs);pl.position.set(0,.1,1.15);ia.add(pl);
 [[0,1.6,8.4,['a','i','a','a']],[2.3,1.2,5.6,['a','i','a']]].forEach(([z,w,h,bs])=>{const c=box(w,h,w,mTi);c.position.set(0,.2+h/2,z);ia.add(c);
  for(let y=.8;y<h;y+=.8){const g=box(w+.02,.03,w+.02,mObs);g.castShadow=false;g.position.set(0,.2+y,z);ia.add(g)}
  bs.forEach((k,i)=>{const m=(k==='i'?mIce:mAmber).clone();m.userData.base=k==='i'?1.4:2.2;const b=new T.Mesh(new T.BoxGeometry(.03,h-1.2,.03),m);b.position.set(w/2+.02,.2+h/2,z+(i-(bs.length-1)/2)*(w/(bs.length+1)));ia.add(b);feixes.push({m,f:i*1.3+z})})})}

/* ===== 04 Automation: parallel rails with amber pulses ===== */
const auto=new T.Group();auto.position.set(5.9,0,-12);scene.add(auto);const pulsos=[];
{const bp=box(.1,3.6,14.8,mObs);bp.position.set(.55,3.1,0);auto.add(bp);
 for(let z=-7;z<=7;z+=3.5){const k=box(.5,3.8,.14,mTi);k.position.set(.3,3.1,z);auto.add(k)}
 [2,3.1,4.2].forEach((y,j)=>{const r=box(.12,.12,14.4,mTi);r.position.set(0,y,0);auto.add(r);
  for(let k=0;k<3;k++){const p=new T.Mesh(new T.BoxGeometry(.16,.16,.5),mAmber);p.position.set(0,y,0);auto.add(p);pulsos.push({p,v:1.6+k*.45,o:j*4.8+k*1.7})}})}

/* ===== zone 03: octagonal hall (05-07) ===== */
const sala=new T.Group();sala.position.set(0,0,-47);scene.add(sala);
{const AP=17,HS=18,FW=2*AP*Math.tan(Math.PI/8),d=new T.Object3D();
 const pan=new T.InstancedMesh(new T.BoxGeometry(FW/4-.12,HS,.3),mObs,28);pan.castShadow=pan.receiveShadow=true;let n=0;
 for(let k=1;k<8;k++)for(let j=0;j<4;j++){d.position.set(0,HS/2,0);d.rotation.set(0,k*Math.PI/4,0);d.updateMatrix();d.translateZ(AP+.2);d.translateX(-FW/2+(j+.5)*FW/4);d.updateMatrix();pan.setMatrixAt(n++,d.matrix)}
 sala.add(pan);
 const bk=new T.Mesh(new T.CylinderGeometry(19.05,19.05,HS,8,1,true,Math.PI/8,7*Math.PI/4),new T.MeshStandardMaterial({color:0x0E1113,metalness:.4,roughness:.7,side:T.BackSide}));bk.position.y=HS/2;sala.add(bk);
 const li=box(FW,HS-11.5,.6,mObs);li.position.set(0,11.5+(HS-11.5)/2,AP+.2);sala.add(li);
 const PR=AP/Math.cos(Math.PI/8);for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/4,p=box(.7,HS,.7,mTi);p.position.set(Math.sin(a)*PR,HS/2,Math.cos(a)*PR);p.rotation.y=a;sala.add(p)}
 const ce=new T.Mesh(new T.CylinderGeometry(19.1,19.1,.4,8,1,false,Math.PI/8),mObs);ce.position.y=HS+.2;sala.add(ce);
 [HS-.5,.3].forEach(y=>{const r=new T.Mesh(new T.CylinderGeometry(AP-.1,AP-.1,.05,8,1,true,Math.PI/8),mAmber);r.position.y=y;sala.add(r)});
 const oc=new T.Mesh(new T.TorusGeometry(4.2,.06,8,96),mAmber);oc.rotation.x=Math.PI/2;oc.position.set(0,HS-.05,5);sala.add(oc)}

/* Core: concentric titanium + amber rings, rotating on different axes */
const nucleo=new T.Group();nucleo.position.set(0,0,-53);scene.add(nucleo);const aneis=[];
{const pd=new T.Mesh(new T.CylinderGeometry(2.2,2.6,1,8),mObs);pd.position.y=.5;pd.castShadow=pd.receiveShadow=true;nucleo.add(pd);
 const cap=new T.Mesh(new T.CylinderGeometry(2.25,2.25,.08,8),mTi);cap.position.y=1.04;nucleo.add(cap);
 const tr=new T.Mesh(new T.TorusGeometry(1.7,.04,6,64),mAmber);tr.rotation.x=Math.PI/2;tr.position.y=1.1;nucleo.add(tr);
 const bm=new T.Mesh(new T.CylinderGeometry(.9,1.6,10,32,1,true),new T.MeshBasicMaterial({color:C.ambar,transparent:true,opacity:.05,side:T.DoubleSide,toneMapped:false,depthWrite:false}));bm.position.y=6;nucleo.add(bm);
 const rot=new T.Group();rot.position.y=11;nucleo.add(rot);nucleo.userData.rot=rot;
 [[3.4,.12,mTi,[.3,0,.2],[.05,.11]],[2.75,.05,mAmber,[1.2,.4,0],[-.09,.07]],[2.1,.1,mTi,[.7,1.1,.5],[.13,-.06]],[1.45,.04,mAmber,[1.6,.2,.9],[-.17,.12]]].forEach(([r,t,m,e,v])=>{const g=new T.Mesh(new T.TorusGeometry(r,t,12,128),m);g.rotation.set(...e);g.castShadow=m===mTi;rot.add(g);aneis.push({g,v})});
 const ic=new T.Mesh(new T.IcosahedronGeometry(.42,0),mIce);rot.add(ic);nucleo.userData.ic=ic}

/* ===== 06 projects gallery ===== */
/* na parede da direita, virada para quem entra pela esquerda */
const gal=new T.Group();gal.position.set(10.5,0,-49);gal.rotation.y=-1.22;scene.add(gal);
const tl=new T.TextureLoader();const screens=[];
[['img/laboratorio/upgrade-lab.webp',-6.6,.42],['img/laboratorio/reforlar.webp',0,0],[null,6.6,-.42]].forEach(([src,x,ry],i)=>{const g=new T.Group();g.position.set(x,4.2,Math.abs(x)*.25);g.rotation.y=ry;gal.add(g);
 const fr=box(6.2,4.1,.18,metal(0x15191c));g.add(fr);let sm;if(src){const t=tl.load(src);t.colorSpace=T.SRGBColorSpace;sm=new T.MeshBasicMaterial({map:t,toneMapped:false})}else{sm=new T.MeshBasicMaterial({map:ctex(640,400,(c,W,H)=>{c.fillStyle='#15191c';c.fillRect(0,0,W,H);c.strokeStyle='rgba(229,169,60,.45)';c.setLineDash([14,10]);c.lineWidth=3;c.strokeRect(20,20,W-40,H-40);c.setLineDash([]);c.strokeStyle='#E5A93C';c.lineWidth=6;c.beginPath();c.moveTo(W/2-34,H/2-20);c.lineTo(W/2+34,H/2-20);c.moveTo(W/2,H/2-54);c.lineTo(W/2,H/2+14);c.stroke();c.fillStyle='#9CA3AF';c.font=`500 34px ${HEAD}`;c.textAlign='center';c.fillText('Próximo projeto',W/2,H/2+80)}),toneMapped:false})}
 const sc=new T.Mesh(new T.PlaneGeometry(5.9,3.69),sm);sc.position.z=.1;g.add(sc);const ed=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(6.22,4.12,.2)),new T.LineBasicMaterial({color:C.ambar,transparent:true,opacity:.25}));g.add(ed);g.userData.edge=ed;
 const st=box(.2,2.2,.2,metal(0x15191c));st.position.y=-3.1;g.add(st);screens.push(g)});
/* Formatos: troca a captura da tela da zona 01. Cada imagem carrega uma vez só; nome desconhecido é ignorado.
   A troca só acontece quando a imagem nova já chegou: até lá fica a anterior (sem piscar escuro). */
const CAPTURAS=['prumo','talude','ondalta'],capTex={};let capDesde=-1e9,capPedida='';
const mostrarCaptura=nome=>{if(!CAPTURAS.includes(nome))return;capPedida=nome;
 const trocar=t=>{if(capPedida!==nome)return;const m=web.userData.cap.material;if(m.map===t)return;m.map=t;m.needsUpdate=true;capDesde=performance.now()};
 let t=capTex[nome];if(t){if(t.userData.pronta)trocar(t);return}
 t=capTex[nome]=tl.load(`img/capturas/${nome}.webp`,()=>{t.userData.pronta=true;trocar(t)});t.colorSpace=T.SRGBColorSpace;t.anisotropy=4};
mostrarCaptura('prumo');
let hiScreen=-1;document.querySelectorAll('[data-screen]').forEach(c=>{const i=+c.dataset.screen;c.addEventListener('pointerenter',()=>hiScreen=i);c.addEventListener('pointerleave',()=>hiScreen=-1);c.addEventListener('focusin',()=>hiScreen=i);c.addEventListener('focusout',()=>hiScreen=-1)});

/* ===== 07 contact core ===== */
/* no lado esquerdo, virado para a câmera que vem da direita */
const fin=new T.Group();fin.position.set(-10,0,-50);fin.rotation.y=.88;scene.add(fin);
{const plat=new T.Mesh(new T.CylinderGeometry(4.5,5,.6,64),metal(0x1d2227));plat.position.y=.3;plat.receiveShadow=true;fin.add(plat);[4.6,3.2].forEach((r,i)=>{const rg=new T.Mesh(new T.TorusGeometry(r,.05,6,96),glow(i?C.cinza:C.ambar));rg.rotation.x=Math.PI/2;rg.position.y=.62;fin.add(rg)});
 const lg=logoBars(1,i=>new T.MeshStandardMaterial({color:i===2?C.ambar:0xF3F4F6,emissive:i===2?C.ambar:0x7b8594,emissiveIntensity:i===2?.32:.12,metalness:.4,roughness:.25}));lg.position.set(-1.4,.6,0);fin.add(lg);fin.userData.logo=lg;
 const w=word('UPGRADE LAB',7,1.75,150);w.position.set(0,6.9,0);fin.add(w);words.push(w);const beam=new T.Mesh(new T.CylinderGeometry(4.2,4.6,14,48,1,true),new T.MeshBasicMaterial({color:C.ambar,transparent:true,opacity:.05,side:T.DoubleSide,toneMapped:false,depthWrite:false}));beam.position.y=7;fin.add(beam)}

/* ambient dust */
const DUST=mobile?120:360;const dG=new T.BufferGeometry();{const a=new Float32Array(DUST*3);for(let i=0;i<DUST;i++){a[i*3]=(Math.random()-.5)*28;a[i*3+1]=Math.random()*12;a[i*3+2]=40-Math.random()*110}dG.setAttribute('position',new T.BufferAttribute(a,3))}
const dust=new T.Points(dG,new T.PointsMaterial({color:0x9CA3AF,size:.05,transparent:true,opacity:.5,depthWrite:false}));scene.add(dust);

/* ---------- camera path ---------- */
const V=(x,y,z)=>new T.Vector3(x,y,z);
/* uma parada por estação (k 0 a 10): [onde a câmera fica, para onde olha].
   No computador o painel fica à esquerda (k 0-3 e 6-9) ou à direita (k 4, 5 e 10):
   cada parada deixa a peça da estação do lado livre da tela. */
const KP=[
 [V(-2.6,3.8,55),V(-5.6,4.4,37.3)],   /* 0 Entrada: o portal */
 [V(-2.2,4.6,29),V(3,4.3,11.8)],      /* 1 Presença: a tela da zona 01, de longe */
 [V(-0.8,4.9,25.5),V(1.6,4.6,16.5)],  /* 2 Formatos: a tela de perto, com a captura */
 [V(-3,6.4,24),V(3,4.2,14.5)],        /* 3 Método: a bancada inteira, vista do alto */
 [V(1.2,5.2,10.5),V(-3,4.4,-2)],      /* 4 Atendimento 24h: as colunas de servidor */
 [V(-1.2,4.2,-27),V(-2.8,3.4,-6)],    /* 5 Automação: passa dos trilhos e olha para trás */
 [V(-2,6,-24),V(6,6,-47)],            /* 6 Como contratar: a entrada da sala */
 [V(5,6.5,-37),V(-4,8,-53)],          /* 7 Projetos: o núcleo */
 [V(-4,5.5,-43),V(3,4.5,-50)],        /* 8 Quem está por trás: a galeria */
 [V(-9,8,-37),V(6,5,-56)],            /* 9 Dúvidas: a sala vista de lado */
 [V(3,6,-40),V(-3,3.5,-51)]           /* 10 Contato: o ponto de contato */
];
/* celular em pé: a câmera recua e olha para a peça de cada estação */
const FOCO=[V(0,5,33),V(5.1,4.4,19),V(5.1,5.4,19),V(5.1,3.6,19),V(-5.4,4.4,4),V(5.9,0,-12),V(0,6,-47),V(0,9,-53),V(10.5,4,-49),V(0,6,-50),V(-10,3,-50)];
/* na sala octogonal (centro 0,-47; paredes a 17 do centro), a câmera recuada nunca passa de 15,5 do centro (senão fica atrás da parede) */
const naSala=p=>{if(p.z>-30)return p;const dx=p.x,dz=p.z+47;let m=0;for(let k=1;k<8;k++){const a=k*Math.PI/4;m=Math.max(m,dx*Math.sin(a)+dz*Math.cos(a))}if(m>15.5){const s=15.5/m;p.x=dx*s;p.z=-47+dz*s}return p};
const KPm=KP.map(([p,l],i)=>{const d=p.clone().sub(l);d.y=0;d.normalize().multiplyScalar(4);return[naSala(p.clone().add(d).add(V(0,1.2,0))),FOCO[i].clone().add(V(0,-1.6,0))]});
const sstep=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
/* direção do olhar de cada parada (giro, inclinação, distância). Entre duas paradas o olhar gira por ângulo,
   num ritmo constante: a meia-volta entre Automação (5) e Como contratar (6) não dá mais um "chicote" no meio */
const angulos=K=>K.map(([p,l])=>{const dx=l.x-p.x,dy=l.y-p.y,dz=l.z-p.z,h=Math.hypot(dx,dz);return[Math.atan2(dx,dz),Math.atan2(dy,h),Math.hypot(h,dy)]});
const ANG=angulos(KP),ANGm=angulos(KPm);
const camAt=(c,out,look)=>{const m=innerWidth<innerHeight,keys=m?KPm:KP,A=m?ANGm:ANG;c=Math.max(0,Math.min(keys.length-1,c));const i=Math.min(keys.length-2,Math.floor(c));let f=c-i;f=sstep((f-.2)/.6);out.lerpVectors(keys[i][0],keys[i+1][0],f);
 const[g0,i0,d0]=A[i],[g1,i1,d1]=A[i+1];let dg=g1-g0;dg-=Math.round(dg/(2*Math.PI))*2*Math.PI;const g=g0+dg*f,inc=i0+(i1-i0)*f,d=d0+(d1-d0)*f;
 look.set(out.x+Math.sin(g)*Math.cos(inc)*d,out.y+Math.sin(inc)*d,out.z+Math.cos(g)*Math.cos(inc)*d);if(f>0&&f<1){out.y+=Math.sin(f*Math.PI)*1.2}};
const camPos=new T.Vector3(),camLook=new T.Vector3(),tPos=new T.Vector3(),tLook=new T.Vector3();
camAt(0,camPos,camLook);
let mx=0,my=0;addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});

/* ---------- mode & sizing ---------- */
let running=true;
const resize=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?64:50;cam.updateProjectionMatrix()};
let lite=false;
const setMode=m=>{running=m!=='off';lite=m==='lite';R.setPixelRatio(Math.min(devicePixelRatio||1,lite?1:1.75));key.castShadow=!lite&&R.shadowMap.enabled;dust.visible=!lite;pts.forEach((l,i)=>l.visible=!lite||i===1);portal.userData.luz.visible=!lite;
 scene.traverse(o=>{if(!o.isMesh)return;if(o.material&&o.material.isMeshPhysicalMaterial&&!o.userData.glass)o.userData.glass=o.material;if(o.userData.glass)o.material=lite?glassLite:o.userData.glass});
 resize();if(running&&!looping){looping=true;last=performance.now();requestAnimationFrame(loop)}};
window.__lab={setMode,mostrarCaptura};
addEventListener('resize',resize);
document.fonts?.load?.(`600 64px ${HEAD}`).then(()=>words.forEach(w=>w.userData.redraw()));
words.forEach(w=>w.userData.redraw());

/* ---------- loop ---------- */
let last=performance.now(),looping=false,visto=false;
const lerp=(a,b,t)=>a+(b-a)*t;
const loop=now=>{if(!running||document.hidden){looping=false;return}looping=true;const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;const c=ctx.P();const calm=reduce?0:1;
 camAt(c,tPos,tLook);if(!reduce){tPos.x+=mx*.6;tPos.y-=my*.35}const k=reduce?1:1-Math.exp(-dt*3.2);camPos.lerp(tPos,k);camLook.lerp(tLook,k);cam.position.copy(camPos);cam.lookAt(camLook);
 key.position.copy(camPos).add(V(6,26,8));key.target.position.copy(camPos).add(V(0,0,-6));key.target.updateMatrixWorld();
 /* 01 portas abrem */
 const open=sstep((c-.05)/.6);doors.forEach((d,i)=>d.position.x=(i?1:-1)*(2.6+open*3.2));
 /* núcleo acende na zona 03 */
 coreL.intensity=LUZ*(1.4+1.8*sstep(c-5.3));
 /* tela da zona 01: a captura aparece em Formatos e Método e esmaece rápido ao trocar */
 {const cp=web.userData.cap,o=sstep((c-1.4)/.5)*(1-sstep((c-3.5)/.5))*(reduce?1:Math.min(1,(now-capDesde)/250));cp.material.opacity=o;cp.visible=o>.01&&!!cp.material.map}
 /* 06 galeria */
 screens.forEach((s,i)=>{const on=hiScreen===i?1:0;s.userData.edge.material.opacity=lerp(s.userData.edge.material.opacity,.25+on*.75,.15);s.position.y=lerp(s.position.y,4.2+on*.25,.12)});
 /* animações secundárias: só no modo completo e sem "reduzir movimento" */
 const sec=calm&&!lite;
 if(sec){web.userData.scan.position.y=-2.5+((t*.35)%1)*5;
  feixes.forEach(({m,f})=>m.emissiveIntensity=m.userData.base*(.55+.45*(.5+.5*Math.sin(t*1.7+f))));
  pulsos.forEach(({p,v,o})=>p.position.z=7-((t*v+o)%14));
  aneis.forEach(({g,v})=>{g.rotation.x+=dt*v[0];g.rotation.z+=dt*v[1]});nucleo.userData.ic.rotation.y+=dt*.6;nucleo.userData.ic.rotation.x+=dt*.3}
 nucleo.userData.rot.rotation.y+=dt*.1*calm;
 /* 07 contato */
 fin.userData.logo.rotation.y=Math.sin(t*.5)*.25*calm+mx*.2;
 dust.position.y=Math.sin(t*.2)*.3*calm;dust.rotation.y=t*.01*calm;
 R.render(scene,cam);if(!visto){visto=true;$('gl').classList.add('pronto')}requestAnimationFrame(loop)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running&&!looping){last=performance.now();requestAnimationFrame(loop)}});
resize();

/* ---------- modelos do Blender (opcional) ----------
   Para trocar uma parte feita em código por um modelo .glb:
   1) salve o arquivo em site/modelos/ (ex.: modelos/portal.glb);
   2) escreva aqui o nome da parte e o arquivo, ex.: {portal:'modelos/portal.glb'}.
   Partes: portal, corredor, web, ia, auto, sala, nucleo, gal, fin.
   Se o arquivo não abrir, a parte feita em código continua no lugar. */
const MODELOS={};
const partes={portal,corredor,web,ia,auto,sala,nucleo,gal,fin};
const nomes=Object.keys(MODELOS).filter(n=>partes[n]);
if(nomes.length)import('./vendor/gltf-loader.min.js').then(({GLTFLoader})=>{const ld=new GLTFLoader();nomes.forEach(n=>ld.load(MODELOS[n],g=>{const p=partes[n];p.children.forEach(o=>o.visible=false);g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});p.add(g.scene)},undefined,e=>console.warn('Modelo não carregou:',MODELOS[n],e)))}).catch(e=>console.warn('Leitor de modelos não carregou:',e))

/* ---------- exportar a cena para o Blender: abra o site com ?exportar=glb ---------- */
if(new URLSearchParams(location.search).get('exportar')==='glb'){setTimeout(()=>import('./vendor/gltf-exporter.min.js').then(({GLTFExporter})=>new GLTFExporter().parse(scene,buf=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'model/gltf-binary'}));a.download='laboratorio.glb';a.click()},e=>console.error('Falha ao exportar:',e),{binary:true})),1500)}
}
