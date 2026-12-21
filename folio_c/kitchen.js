// The camera travels from a close-up of the dial to the worktop, then overhead.
function makeKitchen(canvas){
 const T=THREE, pi=Math.PI, tau=2*pi
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,90)
 const add=(p,m,x=0,y=0,z=0)=>{p.add(m);m.position.set(x,y,z);return m}
 const group=(p,...v)=>add(p,new T.Group(),...v)
 const mesh=(p,g,m,...v)=>add(p,new T.Mesh(g,m),...v)
 const mat=(color,roughness=.8,opts={})=>new T.MeshStandardMaterial({color,roughness,...opts})
 const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
 function texture(w,h,draw){
  const c=document.createElement('canvas'); c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4
  return tex
 }
 function lathe(p,profile,m,y=0,n=96){
  const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
  return mesh(p,g,m,0,y,0)
 }
 const unit=new T.SphereGeometry(1,32,20)
 function oval(p,m,x,y,z,a,b=a,c=a){
  const o=mesh(p,unit,m,x,y,z);o.scale.set(a,b,c);return o
 }
 function ring(p,r,t,y,m){
  const o=mesh(p,new T.TorusGeometry(r,t,12,96),m,0,y);o.rotation.x=pi/2;return o
 }
 function tube(p,m,points,r){
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  const t=mesh(p,new T.TubeGeometry(path,32,r,10),m)
  for(const pt of [points[0],points.at(-1)])oval(p,m,...pt,r)
  return t
 }
 function box(p,m,w,h,d,r,x,y,z){
  const g=new T.BoxGeometry(w,h,d,12,8,12),v=g.attributes.position,normal=g.attributes.normal
  const limits=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=limits.clone().negate()
  for(let i=0;i<v.count;i++){
   const pt=new T.Vector3().fromBufferAttribute(v,i),core=pt.clone().clamp(lo,limits),n=pt.sub(core).normalize()
   v.setXYZ(i,...core.addScaledVector(n,r).toArray());normal.setXYZ(i,...n.toArray())
  }
  return mesh(p,g,m,x,y,z)
 }
 // Procedural bamboo grain, darkened near each seam for soft contact shadows.
 let seed=813
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function wood(variant){
  const grain=texture(1536,128,(ctx,w,h)=>{
   const bg=ctx.createLinearGradient(0,0,0,h)
   ;['#bf6e33','#e9a359','#f7bc75','#f6ba72','#efac5e','#d58943'].forEach((c,i)=>bg.addColorStop([0,.06,.22,.73,.94,1][i],c))
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
   for(let i=0;i<2800;i++){
    const x=rand()*w,y=rand()*h,l=rand()*94+10
    ctx.strokeStyle=rand()<.52?'#a6531920':'#fff0b731';ctx.lineWidth=.3+rand()*1.4
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+l*.45,y+rand()*3-1,x+l,y+rand()*2-1);ctx.stroke()
   }
   // tiny knots in the wood
   for(let i=0;i<9;i++){
    const x=rand()*w,y=rand()*h
    ctx.fillStyle='#b773351c';ctx.beginPath();ctx.ellipse(x,y,12,1.4,0,0,tau);ctx.fill()
   }
  })
  return mat(variant,.76,{map:grain})
 }
 const plait=texture(1024,1024,(ctx,w,h)=>{
  ctx.fillStyle='#90441a';ctx.fillRect(0,0,w,h)
  ctx.translate(w/2,h/2);ctx.rotate(-.43)
  for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){
   ctx.save();ctx.translate(i*48,j*48)
   if((i+j)%2)ctx.rotate(pi/2)
   const grad=ctx.createLinearGradient(-24,0,24,0)
   ;['#a8622c','#e09545',rand()<.5?'#ffc97f':'#ffcf8b','#efaa5d','#b56a27'].forEach((c,k)=>grad.addColorStop(k/4,c))
   ctx.fillStyle=grad;ctx.fillRect(-24,-23.6,48,47.2)
   ctx.fillStyle='#fff6c6a3';ctx.fillRect(-23,-23,46,2)
   for(let k=0;k<18;k++){ctx.fillStyle=rand()<.5?'#90491524':'#fff0b946';ctx.fillRect(-23,rand()*44-22,46,1)}
   ctx.restore()
  }
 })
 const bamboo=wood(0xfff8ed),bamboo2=wood(0xfff0e0),trim=mat(0xffc37a),edge=mat(0xd88942),darkwood=mat(0x995126)
 const cream=mat(0xffefd2,.48),fireRed=mat(0xff5822,.46),black=mat(0x413333,.5),silver=mat(0xdce0df,.31,{metalness:.19}),shine=mat(0xfffaf2,.3)
 const ambient=new T.HemisphereLight(0xfff6ee,0xffddc7,1.68)
 scene.add(ambient)
 add(scene,new T.DirectionalLight(0xfff4e5,1.98),-5,8,4)
 add(scene,new T.DirectionalLight(0xffedd2,2.25),2,5,-5)
 add(scene,new T.DirectionalLight(0xfff9f3,.42),3,2,4)
 const floorShadow=texture(256,256,ctx=>{
  const g=ctx.createRadialGradient(128,128,0,128,128,128)
  g.addColorStop(0,'#713110fa');g.addColorStop(.45,'#8534109b');g.addColorStop(.73,'#9c431836');g.addColorStop(1,'#b9612400')
  ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
 })
 function shadow(p,x,y,z,w,d,o){
  const plane=mesh(p,new T.PlaneGeometry(w,d),flat(0xffffff,{transparent:true,opacity:o,depthWrite:false,map:floorShadow}),x,y,z)
  plane.rotation.x=-pi/2;return plane
 }
 const stove=group(scene);stove.rotation.y=-.325
 const ground=group(stove)
 shadow(ground,.38,0,-.26,8,6.3,.4);shadow(ground,.04,.01,.03,6.1,5,.66)
 for(let x of [-1.65,1.65])for(let z of [-1.34,1.34]){
  box(stove,black,.51,.26,.52,.104,x,.15,z);shadow(ground,x,.02,z,1.02,1,.64)
 }
 box(stove,mat(0xf6aa66),4.34,.6,3.7,.235,0,.49,0)
 box(stove,cream,4.4,.665,3.76,.24,0,.565,0)
 box(stove,mat(0x69514a),4.08,.15,3.44,.072,0,.86,0)
 box(stove,silver,4.12,.164,3.48,.078,0,.907,0)
 for(let i=0;i<5;i++)box(stove,black,.045,.22,.18,.018,2.19,.568,.85-i*.22)
 const dial=group(stove,0,.558,1.884)
 const disk=(p,m,r,d,z)=>{
  const g=lathe(p,[[0,-d],[r-.03,-d],[r,-d+.032],[r,-.04],[r-.014,-.012],[r-.04,0],[0,0]],m)
  g.rotation.x=pi/2;g.position.z=z;return g
 }
 disk(dial,black,.319,.08,.055)
 const knob=group(dial);disk(knob,fireRed,.283,.156,.19)
 box(knob,fireRed,.175,.52,.125,.059,0,0,.204)
 box(knob,cream,.044,.107,.024,.011,0,.158,.269)
 for(let i=-4;i<=4;i++){
  const a=i*.453
  const tick=box(dial,i===4?fireRed:black,.03,i%2?.045:.075,.016,.007,.404*Math.sin(a),.346*Math.cos(a),-.006)
  tick.rotation.z=-a
 }
 // The tiny burner symbol and indicator on the front panel.
 const badge=texture(128,128,c=>{
  c.fillStyle='#fc5626';c.fill(new Path2D('M60 6C73 48 19 52 25 88C28 107 42 117 56 117Q40 99 66 73Q85 94 74 117C112 110 114 63 94 46Q94 64 85 64Q88 30 60 6'))
 })
 mesh(stove,new T.PlaneGeometry(.35,.35),flat(0xffffff,{map:badge,transparent:true}),-1.58,.565,1.886)
 const pilot=oval(stove,fireRed,1.66,.568,1.887,.066,.066,.044)
 ring(stove,1.18,.08,1,black)
 lathe(stove,[[0,0],[1.15,0],[1.15,.12],[1.06,.19],[0,.19]],black,.97)
 for(let i=0;i<4;i++){
  const foot=group(stove);foot.rotation.y=pi*.25+i*pi*.5
  box(foot,black,.19,.405,.89,.089,0,1.178,1.54)
 }
 const flames=group(stove,0,1.065,0)
 const blue=mat(0x188dff,.5,{emissive:0x0069ed}),cyan=mat(0x62ddff,.4,{emissive:0x2dbdff})
 ring(flames,1.165,.065,.067,blue)
 const fireGeo=new T.LatheGeometry([[0,0],[.092,.055],[.071,.17],[.018,.295],[0,.37]].map(([x,y])=>new T.Vector2(x,y)),10)
 for(let i=0;i<42;i++){
  let s=group(flames);s.rotation.y=tau*i/42
  let f=mesh(s,fireGeo,blue,0,0,1.18);f.rotation.x=.42
  const inner=mesh(s,fireGeo,cyan,0,.026,1.26);inner.scale.set(.63,.72,.63);inner.rotation.x=.52
 }
 const light=add(stove,new T.PointLight(0x349dff,1,2.4),0,1.15,1.57)
 // A porcelain igniter at the front edge of the burner. Draw the flash
 // just in front of the gap so the pan rim doesn't hide the spark tips.
 const plug=group(stove,.27,1.13,1.34)
 box(plug,cream,.064,.15,.063,.025,0,-.065,0)
 tube(plug,silver,[[0,0,0],[0,.063,0],[-.044,.076,0]],.013)
 const spark=group(plug,-.073,.077,.06)
 const flash=add(plug,new T.PointLight(0xffad42,0,1.42),-.073,.102,.18)
 const flareMap=texture(128,128,ctx=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fffffd');g.addColorStop(.13,'#fffbc2');g.addColorStop(.32,'#ffb020a0');g.addColorStop(1,'#ff5d0000')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 })
 const flare=add(spark,new T.Sprite(new T.SpriteMaterial({map:flareMap,depthWrite:false,blending:T.AdditiveBlending})))
 const starMap=texture(128,128,ctx=>{
  ctx.fillStyle='#fffce3';ctx.strokeStyle='#ffad19';ctx.lineWidth=5
  const star=new Path2D('M64 4 Q69 57 123 64 Q70 69 64 124 Q59 70 5 64 Q58 57 64 4Z')
  ctx.stroke(star);ctx.fill(star)
 })
 const star=add(spark,new T.Sprite(new T.SpriteMaterial({map:starMap,depthWrite:false})),0,0,.018)
 const gold=flat(0xffaf1c),whiteHot=flat(0xfffee6)
 const rays=Array.from({length:11},(_,i)=>oval(spark,i%3===0?gold:whiteHot,0,0,0,.01))
 function drawSpark(state){
  spark.visible=!!state&&state.age<.19
  if(!spark.visible){flash.intensity=0;return}
  const {age,clicks,kick}=state,t=age/.19
  const strength=clicks===6?1.34:1
  flash.intensity=kick*strength*1.85
  flare.scale.setScalar(strength*(.43+.32*t));flare.material.opacity=kick
  star.scale.setScalar(.33*kick*strength);star.material.rotation=.48*clicks+t*.46
  rays.forEach((ray,i)=>{
   const a=i*2.4+clicks*.91,len=.13+.16*((i*7+clicks)%11)/10
   const r=strength*(.045+len*Math.sqrt(t))
   ray.position.set(r*cos(a),r*sin(a)*.81-.056*t*t,.01)
   ray.rotation.z=a
   ray.scale.set((.065+.019*(i%3))*(1-t)*strength,.012*(1-t*t),.009)
  })
 }
 const pot=group(scene,0,1.36,0)
 lathe(pot,[[0,0],[1.19,0],[1.36,.028],[1.51,.105],[1.62,.26],[1.75,.68],[1.78,.78],[1.7,.8],[1.61,.68],[1.45,.23],[0,.2]],silver)
 ring(pot,1.76,.078,.778,shine); ring(pot,1.7,.03,.67,silver)
 // A pleated little bun appears as the final tray clears the pot.
 const bun=group(pot,0,.87,0)
 const dough=mat(0xfff1d8),face=mat(0x38231b),blush=mat(0xff9077)
 const bunGeo=new T.SphereGeometry(1,112,56)
 const v=bunGeo.attributes.position
 for(let i=0;i<v.count;i++){
  const y=v.getY(i),a=Math.atan2(v.getX(i),v.getZ(i)),t=Math.max(0,y)
  const pinch=Math.pow(.5+.5*Math.sin(11*a+3*t),3)
  const r=1.1*(1-.19*y-(.23*pinch-.052)*t*t)
  v.setXYZ(i,v.getX(i)*r,y*.775+.035*t*t*(1-pinch),v.getZ(i)*r*.92)
 }
 bunGeo.computeVertexNormals()
 mesh(bun,bunGeo,dough)
 const eyes=[]
 for(const sign of [-1,1]){
  const eye=oval(bun,face,.389*sign,.016,.947,.059,.09,.056)
  eye.rotation.y=sign*.35
  eyes.push({eye,glint:oval(bun,shine,.389*sign-.014,.048,.993,.013)})
  const cheek=oval(bun,blush,.621*sign,-.183,.857,.124,.057,.037)
  cheek.rotation.y=.53*sign
 }
 tube(bun,face,[[-.118,-.21,1.008],[-.063,-.266,.987],[0,-.28,.983],[.063,-.266,.987],[.118,-.21,1.008]],.026)
 // Rounded acetate frames curve around the cheeks.
 const acetate=mat(0x271a18,.36)
 for(const side of [-1,1]){
  const rim=[[-.3,.135],[-.24,.199],[0,.214],[.256,.2],[.313,.158],[.287,-.055],[.215,-.165],[.012,-.197],[-.18,-.171],[-.266,-.086]]
  const path=new T.CatmullRomCurve3(rim.map(([dx,y])=>{
   const x=.4+dx
   return new T.Vector3(side*x,y+.028,1.117-.32*x*x)
  }),true)
  mesh(bun,new T.TubeGeometry(path,88,.044,12,true),acetate)
  tube(bun,acetate,[[side*.696,.126,.954],[side*.824,.128,.798],[side*.977,.123,.455],[side*1.061,.098,.083]],.038)
  oval(bun,trim,side*.673,.147,1.009,.024,.013,.015)
 }
 tube(bun,acetate,[[-.102,.09,1.11],[0,.113,1.128],[.102,.09,1.11]],.036)
 bun.rotation.x=-.37;bun.rotation.y=-.18
 shadow(pot,0,.39,0,2.8,2.8,.7)
 for(const dir of [-1,1]){
  const h=group(pot);h.rotation.y=dir*pi/2-.13
  tube(h,black,[[-.39,.45,1.55],[-.4,.54,1.92],[0,.59,2.2],[.4,.54,1.92],[.39,.45,1.55]],.09)
  tube(h,fireRed,[[-.41,.55,1.96],[-.31,.61,2.16],[0,.627,2.21],[.31,.61,2.16],[.41,.55,1.96]],.137)
 }
 const stack=group(scene),pitch=.56,top=2.15+6*pitch
 const trays=[],ties=[]
 const paperTexture=texture(768,768,(c,w)=>{
  let g=c.createRadialGradient(384,384,20,384,384,384)
  g.addColorStop(0,'#fffaf0');g.addColorStop(.78,'#fff2d9');g.addColorStop(.96,'#ffebc9');g.addColorStop(1,'#d99752')
  c.fillStyle=g;c.fillRect(0,0,w,w)
  for(let i=0;i<72;i++){
   c.save();c.translate(384,384);c.rotate(i*tau/72)
   c.fillStyle=i%2?'#dd9a5230':'#fffef2aa'
   c.beginPath();c.moveTo(-13,382);c.lineTo(0,319-rand()*42);c.lineTo(14,382);c.fill()
   c.restore()
  }
  for(let i=0;i<52;i++){
   c.fillStyle='#a164343f';c.beginPath();c.arc(384+338*Math.cos(i*tau/52),384+338*Math.sin(i*tau/52),5,0,tau);c.fill()
  }
 })
 const paperM=flat(0xffffff,{map:paperTexture})
 // A depth-tested window through the first tray exposes the real HTML profile.
 const windowM=flat(0,{blending:T.NoBlending,opacity:0})
 const profile=document.querySelector('#plates')
 profile.style.setProperty('--paper','url('+paperTexture.image.toDataURL()+')')
 let firstPaper
 function stitches(p,y,angle){
  const k=group(p,0,y);k.rotation.y=angle;ties.push(k)
  for(const d of [-1,1]){
   for(const e of [-1,1])oval(k,darkwood,d*.116,e*.083,1.933,.042,.042,.027)
   tube(k,darkwood,[[-.116,d*.083,1.952],[0,0,1.966+.012*d],[.116,-d*.083,1.952]],.023)
  }
 }
 for(let i=0;i<6;i++){
  const tray=group(stack,0,top-(i+1)*pitch);trays.push(tray)
  lathe(tray,[[1.78,.01],[1.87,.008],[1.918,.034],[1.94,.086],[1.94,.485],[1.927,.526],[1.89,.553],[1.818,.553],[1.774,.529],[1.761,.473],[1.76,.025],[1.78,.01]],i%2?bamboo2:bamboo)
  ring(tray,1.875,.038,.034,edge);ring(tray,1.855,.05,.52,trim)
  ring(tray,1.935,.012,.117,edge)
  stitches(tray,.293,-.41+.055*Math.cos(i*2))
  const paper=mesh(tray,new T.CircleGeometry(1.777,96),paperM,0,.378)
  paper.rotation.x=-pi/2
  if(i===0)firstPaper=paper
 }
 const lid=group(stack,0,top)
 lathe(lid,[[0,0],[1.845,0],[1.921,.018],[1.966,.066],[1.97,.252],[1.95,.31],[1.9,.345],[1.79,.345],[1.75,.3],[0,.26]],bamboo)
 ring(lid,1.888,.082,.298,trim)
 ring(lid,1.962,.018,.094,edge)
 const dome=lathe(lid,Array.from({length:25},(_,i)=>{const r=1.84*(1-i/24);return [r,.29+.26*(1-r*r/3.39)]}),mat(0xffffff,.87,{map:plait}))
 const pos=dome.geometry.attributes.position,uv=dome.geometry.attributes.uv
 for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/3.68,.5+pos.getZ(i)/3.68)
 const grip=group(lid,0,.49);grip.rotation.y=-.24
 shadow(grip,0,.066,0,1.19,.68,.64)
 tube(grip,edge,[[-.324,0,0],[-.286,.25,0],[-.17,.337,0],[.17,.337,0],[.286,.25,0],[.324,0,0]],.097)
 for(let d of [-1,1])oval(grip,trim,.312*d,.056,0,.152,.056,.139)
 // Painted vapour wisps on camera-facing sprites.
 const mist=texture(128,256,c=>{
  c.lineCap='round';c.strokeStyle='#fff'
  for(const [blur,width] of [[10,42],[5,18]]){
   c.filter='blur('+blur+'px)';c.lineWidth=width;c.beginPath();c.moveTo(55,228);c.bezierCurveTo(134,122,4,138,72,27);c.stroke()
  }
 })
 const steam=[]
 for(let i=0;i<9;i++){
  const puff=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false}))
  steam.push(add(scene,puff))
 }
 // Soft-edged clouds and wisps for the open baskets and the final steam burst.
 const cloud=texture(192,192,c=>{
  c.filter='blur(7px)'
  for(const [x,y,r] of [[52,101,32],[99,66,47],[124,104,45],[77,128,33]]){
   const g=c.createRadialGradient(x,y-8,3,x,y,r)
   g.addColorStop(0,'#fffefa');g.addColorStop(.68,'#fffef7ee');g.addColorStop(1,'#ffe3bc22')
   c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
 })
 const breath=Array.from({length:36},(_,i)=>{
  const s=add(scene,new T.Sprite(new T.SpriteMaterial({map:i%3===0?mist:cloud,transparent:true,depthWrite:false,depthTest:false})))
  s.renderOrder=3
  return s
 })
 const gazeEase={x:0,y:0,near:0}
 const sin=Math.sin,cos=Math.cos
 function vapor(s,x,y,z,size,alpha,angle){
  s.visible=alpha>.006
  if(!s.visible)return
  s.position.set(x,y,z)
  s.scale.set(size,size*(s.material.map===mist?1.68:1),1)
  s.material.opacity=alpha;s.material.rotation=angle
 }
 let lastW,lastH
 const joint=group(scene)
 // Narrow blue halo directly above the jets.
 const glow=new T.Sprite(new T.SpriteMaterial({map:floorShadow,color:0x22bcff,blending:T.AdditiveBlending,depthWrite:false}))
 add(joint,glow,0,1.24,1.35);glow.scale.set(3.4,.7,1)
 return function draw({w,h,width,cx,cy,angle,focusY,zoom,power,ignition,out,lift,time,idle,move,heat=0,turning=0,gaze={x:0,y:0,near:false},burst=99,hoverAge=99,animate=false}){
  if(w!==lastW||h!==lastH){
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,1900/w,1750/h));renderer.setSize(w,h,false);lastW=w;lastH=h
  }
  const height=width*h/w
  bun.visible=out>.26
  const rise=Math.min(1,Math.max(0,(out-.26)/.74))
  const lively=animate&&out>.85
  const phase=(time%2.56)
  // Two parabolic hops, with a short anticipation and softer second landing.
  function hop(start,length){
   const t=(phase-start)/length
   return t>0&&t<1?4*t*(1-t):0
  }
  const jump=lively?hop(.3,.64)+.49*hop(1.09,.43):0
  for(const key of ['x','y','near'])gazeEase[key]+=(Number(gaze[key])-gazeEase[key])*.19
  const near=lively?gazeEase.near:0
  const press=lively&&burst>=0&&burst<.47?sin(burst*pi/.47)*cos(burst*11-1.14):0
  const squash=lively?.15*hop(.095,.24)+.16*hop(.88,.26)+.095*hop(1.46,.25)-.10*jump+.027*sin(time*5)+press*.37:0
  const size=rise*(1+.16*sin(pi*rise))*(1+.052*near)
  bun.scale.set(size*(1+.62*squash),size*(1-squash),size*(1+.42*squash))
  bun.position.y=.45+.48*rise+.25*sin(pi*rise)+jump*(.4+.23*near)-.53*squash
  bun.rotation.x=lively?-.47+gazeEase.y*.135-.082*jump:-.37
  bun.rotation.y=lively?.062*sin(time*2.6)+gazeEase.x*.22:-.18
  bun.rotation.z=lively?(.04+.095*jump)*sin(time*3.4)+near*.095:0
  const blink=lively?Math.max(.09,Math.min(1,Math.abs(phase-2.04)*11)):1
  for(const {eye,glint} of eyes){eye.scale.y=.09*blink;glint.visible=blink>.7}
  Object.assign(camera,{left:-cx*width,right:(1-cx)*width,top:cy*height,bottom:(cy-1)*height})
  camera.updateProjectionMatrix()
  const aim=new T.Vector3(2.02*zoom*Math.sin(stove.rotation.y),focusY,2.02*zoom)
  camera.position.set(0,Math.sin(angle)*22,Math.cos(angle)*22).add(aim)
  camera.lookAt(aim)
  stove.rotation.y=-.325*(1-zoom)+.006*idle*Math.sin(time*.5)
  drawSpark(ignition)
  knob.rotation.z=ignition?-1.812*ignition.valve+.06*ignition.kick:-1.812*power
  pilot.visible=power>.5;glow.material.opacity=power*.85;glow.visible=angle<1.2
  light.intensity=power*(1.95+.25*Math.sin(time*24))
  flames.visible=power>.02;flames.scale.y=power*(1+.075*Math.sin(time*19))
  stack.position.y=idle*.039*(1+Math.sin(time*5.9))
  stack.rotation.z=idle*.006*Math.cos(time*5.9)
  lid.position.set(lift*width*.69,top+1.2*lift+idle*.039*(1+Math.sin(time*11.8)), -lift*height*.67)
  lid.rotation.set(-.57*lift,0,-lift*1.2+idle*.021*Math.sin(time*8.85))
  lid.visible=lift<1
  for(let i=0;i<6;i++){
   let t=move[i],tray=trays[i]
   ties[i].visible=angle<1.38;tray.visible=t<1
   tray.position.set(-width*.09*t*t,top-(i+1)*pitch+1.95*t,-t*height*1.17)
   tray.rotation.y=.21*t;tray.scale.setScalar(1+t*.18)
  }
  steam.forEach((s,i)=>{
   const f=(time*.48+i*.347)%1
   const dir=i%2===0?1:-1
   s.position.set(dir*(1.36+.38*Math.cos(i*4)+.24*f+.1*Math.sin(6*f+i)),top-.12+f*1.94,.43+.8*Math.sin(i*15))
   s.scale.set((.53+.29*f)*dir,.71+f*.72,1)
   s.material.opacity=Math.sin(pi*f)*.86*(1-zoom)*(1-lift)*power
   s.visible=s.material.opacity>.005
  })
  breath.forEach((s,i)=>{
   s.visible=false
   if(heat>.01&&i<16){
    // At overhead angles a rising plume drifts out past the rim.
    const theta=i*2.39996, f=(time*(.48+.05*(i%3))+i*.317)%1
    const r=1.82+.54*f, x=r*cos(theta)+.055*sin(8*f+i),z=r*sin(theta)-.43*f
    vapor(s,x,top+.5+f,z,.31+.52*f,sin(pi*f)*heat*(.62+.36*turning),.35*sin(theta+f*4))
   }
   if(!lively)return
   const side=i%2?1:-1
   if(i<12){
    const f=(time*.85+i*.27)%1
    vapor(s,side*(.98+.39*f+.19*cos(i*1.7)+.12*sin(f*6+i)),2.12+f*(1.3+.61*jump+.38*near),-.23,
     .39+.59*f,sin(f*pi)*(.62+.19*near+.17*jump),side*(.3-.52*f))
   }else if(i<20){
    const f=hoverAge<.78?hoverAge/.78:(phase-(phase>1.52?1.52:.94))/.78
    if(f>0&&f<1)vapor(s,side*(.92+.92*f),2.1+f*(.74+.24*(i%4)),.44,
     .28+.7*f,.87*sin(pi*f),side*f)
   }else if(burst>=0&&burst<.78){
    const f=Math.max(0,(burst-(i%4)*.025)/.7),a=(i-20)*2.4
    if(f<1){
     const r=.24+Math.sqrt(f)*(1.25+(i%4)*.44)
     vapor(s,cos(a)*r,2.27+r*(.76+.63*sin(a)),.94,
      .43+1.42*f,Math.min(1,10*f)*(1-f*f),cos(a)*f)
    }
   }
  })
  ground.visible=angle<1.25
  stove.visible=pot.visible=angle<1.5||out>0
  const reveal=lift>0&&angle<pi/2-.00002&&out===0
  firstPaper.material=reveal?windowM:paperM
  renderer.render(scene,camera)
  if(ignition?.waiting){
   const center=knob.localToWorld(new T.Vector3(0,0,.19)).project(camera)
   const edge=knob.localToWorld(new T.Vector3(.30,0,.19)).project(camera)
   ignition.place((center.x+1)*w/2,(1-center.y)*h/2,Math.abs(edge.x-center.x)*w)
  }
  if(reveal){
   // Project a point and the paper's local axes through the same orthographic camera.
   const project=(x,y)=>new T.Vector3(x,y,0).applyMatrix4(firstPaper.matrixWorld).project(camera)
   const origin=project(0,0),right=project(3.88,0).sub(origin),down=project(0,-3.88).sub(origin)
   return {origin,right,down}
  }
 }
}
