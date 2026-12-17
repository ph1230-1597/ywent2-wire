'use strict'
// Match controls deliberately share the original viewer's camera, scene loop and shell.
let field,match,run=false,pilot='auto',mode='regular',speed=4,seed=1,view='angle',paths=true
const keys=new Set()
let tjRig,tjBeam,tjLCD,tjModels=[],tjTipTimer,tjTick='',tjLog='',tjResults=false
const tjPattern={frame:{value:-1},phase:{value:-1},scanX:{value:0},station:{value:0}}

// Model each specimen from exactly the dimensions used by the numerical engine.
// The scan shader uses projector coordinates, so stripes stay fixed when orbiting.
function makeSpecimen(p,animate=false){
 const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xa4aeb4,metalness:.46,roughness:.46,side:T.DoubleSide})
 if(animate)m.onBeforeCompile=shader=>{
  const u=tjPattern
  Object.assign(shader.uniforms,{tjFrame:u.frame,tjPhase:u.phase,tjScanX:u.scanX,tjStation:u.station})
  shader.vertexShader='varying vec3 tjPos;\n'+shader.vertexShader.replace('#include <project_vertex>',
   'tjPos=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
  shader.fragmentShader='varying vec3 tjPos;\nuniform float tjFrame, tjPhase, tjScanX, tjStation;\n'+shader.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\n'+
   'vec2 tjUV=vec2(640.,360.)+'+TJLab.optics.f+'.*vec2(tjPos.z,tjScanX-tjPos.x)/(366.-tjPos.y);\n'+
   'if(tjFrame>=0. && all(greaterThanEqual(tjUV,vec2(0.))) && all(lessThan(tjUV,vec2(1280.,720.)))) {\n'+
    'float bright=tjFrame;\n'+
    'if(tjFrame>=28.) {\n'+
      'float a=tjFrame<32.?tjUV.x:tjUV.y;\n'+
      'bright=.5+.5*cos(6.2831853*(a/16.+mod(tjFrame,4.)*.25));\n'+
    '} else if(tjFrame>=2.) {\n'+
      'float x=tjFrame<16.?tjUV.x:tjUV.y;\n'+
      'float b=tjFrame<16.?6.-floor((tjFrame-2.)/2.):5.-floor((tjFrame-16.)/2.);\n'+
      'float e=floor(x/(16.*exp2(b)));\n'+
      'bright=mod(e+floor(e*.5)+tjFrame,2.);\n'+
    '}\n'+
    'diffuseColor.rgb=mix(diffuseColor.rgb*.16,vec3(.52,1.,1.),bright);\n'+
   '}else if(tjPhase>=0. && abs(tjPos.x-tjStation)<60.01){\n'+
    'float dotMask=step(.39,length(fract(tjPos.xz/3.)-.5));\n'+
    'float coverage=smoothstep(tjPos.z-1.5,tjPos.z+1.5,130.*tjPhase-65.);\n'+
    'diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.11,.70,.62),vec3(.02,.27,.29),dotMask),coverage*.69);\n'+
   '}\n')
 }
 const {w,d,h}=p
 const mesh=(geo,y=0,material=m)=>R.mesh(g,geo,material,0,y,0)
 const box=(x,y,z,b,a,c)=>{const obj=mesh(new T.BoxGeometry(b,a,c),y);obj.position.set(x,y,z);return obj}
 const surface=(coords,indices)=>{
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  if(indices)geo.setIndex(indices)
  geo.computeVertexNormals()
  return mesh(geo)
 }
 if(p.kind==='台阶槽孔组合体'){
  const low=h-p.rise,b=low-6
  box(0,b/2,0,w,b,d)
  box(-w/3,(b+h)/2,0,w/3,h-b,d)
  const rectangle=(path,x1,z1,x2,z2)=>{
   path.moveTo(x1,z1);path.lineTo(x2,z1);path.lineTo(x2,z2);path.lineTo(x1,z2);path.closePath()
   return path
  }
  const out=rectangle(new T.Shape(),-w/6,-d/2,w/2,d/2)
  const round=new T.Path()
  round.absarc(w/3,0,p.r,0,Math.PI*2,true)
  out.holes.push(rectangle(new T.Path(),-p.slotW/2,-p.slotD/2,p.slotW/2,p.slotD/2),round)
  mesh(new T.ExtrudeGeometry(out,{depth:6,steps:1,bevelEnabled:false,curveSegments:48}),b).rotation.x=-Math.PI/2
  mesh(new T.PlaneGeometry(p.slotW,p.slotD),low-p.slotH).rotation.x=-Math.PI/2
  let floor=mesh(new T.CircleGeometry(p.r,96),low-p.holeH)
  floor.position.x=w/3;floor.rotation.x=-Math.PI/2
 }else if(p.kind==='自由曲面体'){
  const n=64,v=[],idx=[],walls=[]
  function pt(i,j){
   const x=w*(i/n-.5),z=d*(j/n-.5)
   return [x,TJLab.height(p,x,z),z]
  }
  function side(a,b){
   const lo=[a[0],0,a[2]],hi=[b[0],0,b[2]]
   walls.push(...a,...b,...lo,...b,...hi,...lo)
  }
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   v.push(...pt(i,j))
   if(i===n||j===n)continue
   let k=i+j*(n+1)
   idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
  }
  for(let i=0;i<n;i++){
   side(pt(i,0),pt(i+1,0));side(pt(n,i),pt(n,i+1))
   side(pt(i+1,n),pt(i,n));side(pt(0,i+1),pt(0,i))
  }
  surface(v,idx);surface(walls)
  mesh(new T.PlaneGeometry(w,d)).rotation.x=Math.PI/2
 }else if(p.kind==='四棱锥'||p.kind==='三棱锥'){
  const a=w/2,b=d/2,base=[[-a,0,-b],[a,0,-b]]
  if(p.kind==='四棱锥')base.push([a,0,b],[-a,0,b])
  else base.push([0,0,b])
  const points=[]
  base.forEach((q,i)=>{const r=base[(i+1)%base.length];points.push(...r,...q,0,h,0,...q,...r,0,0,0)})
  surface(points)
 }else if(p.kind==='长方体')box(0,h/2,0,w,h,d)
 else if(p.kind==='球冠体'){
  mesh(new T.SphereGeometry(p.radius,96,48,0,2*Math.PI,0,Math.acos(1-h/p.radius)),h-p.radius)
  mesh(new T.CircleGeometry(w/2,96)).rotation.x=Math.PI/2
 }else{
  const hex=p.kind==='六棱柱'
  const body=mesh(new T.CylinderGeometry(p.kind==='圆锥'?0:w/2,w/2,h,hex?6:96,1,false,0,Math.PI*2),h/2)
  if(hex){body.rotation.y=Math.PI/2;body.material.flatShading=true}
 }
 g.userData.sample=p
 return g
}
function tjOptics(){
 const g=new T.Group()
 const {f,high}=TJLab.optics,dx=360*high/f,dz=640*high/f
 const corners=[[-dx,16.4,-dz],[dx,16.4,-dz],[dx,16.4,dz],[-dx,16.4,dz]]
 const edge=(vertices,color,opacity)=>{
  const geo=new T.BufferGeometry().setFromPoints(vertices.map(p=>V(...p)))
  g.add(new T.Line(geo,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false})))
 }
 const face=(v,color,opacity)=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3))
  R.mesh(g,geo,new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide}))
 }
 const lens=[0,366,0]
 corners.forEach((p,i)=>{edge([lens,p],0x00a8a0,.77);face([lens,p,corners[(i+1)%4]],0x14d8c1,.073)})
 edge([...corners,corners[0]],0x00dbc0,.94)
 for(const s of [-1,1]){
  const cam=[0,366,s*94]
  edge([[-65,16.5,0],cam,[65,16.5,0]],0x1688de,.75)
  face([[-65,16.5,0],cam,[65,16.5,0]],0x299bd2,.10)
 }
 return g
}
function arenaInit(){
 field=new T.Scene();lights(field,false);field.environment=env
 tjRig=R.robot(false);field.add(tjRig.root)
 tjRig.root.traverse(o=>{
  const m=o.material?.map
  if(m?.isCanvasTexture&&m.image.width===800&&m.image.height===480)tjLCD=m
 })
 const table=R.paint(1200,800,(c,W,H)=>{
  c.fillStyle='#dbe3e8';c.fillRect(0,0,W,H)
  for(let z=20;z<H;z+=40)for(let x=20;x<W;x+=40){
   c.beginPath();c.arc(x,z,4.3,0,Math.PI*2);c.fillStyle='#f6faff';c.fill()
   c.beginPath();c.arc(x,z-1,3.6,0,Math.PI*2);c.fillStyle='#81909d';c.fill()
  }
  c.shadowBlur=28;c.shadowColor='#172b43';c.fillStyle='#617789';c.fillRect(220,90,760,620)
 })
 // Show a 750 × 500 mm local crop of the organiser's optical table.
 R.mesh(field,new T.BoxGeometry(750,26,500),new T.MeshStandardMaterial({color:0x647787,metalness:.4}),0,-13.3,0)
 R.mesh(field,new T.PlaneGeometry(750,500),new T.MeshStandardMaterial({map:table,metalness:.25,roughness:.55}),0,-.21,0).rotation.x=-Math.PI/2
 tjBeam=tjOptics();field.add(tjBeam)
 resetGame()
}
function raceSize(){
 const fixed=view!=='angle'
 orbit.enabled=!fixed;orbit.autoRotate=false;orbit.minDistance=120;orbit.maxDistance=5200;orbit.maxPolarAngle=Math.PI*.492
 camera.near=20;camera.far=8500;camera.fov=view==='cam'?41:35
 camera.updateProjectionMatrix()
 if(!fixed){
  const f=Math.tan(Math.PI*camera.fov/360),available=clamp(1-(h<570?152:210)/h,.49,.82)
  const r=Math.max(352/(f*available),357/(camera.aspect*f)+190)
  orbit.target.set(0,246+(h<570?35:22),0)
  camera.position.copy(V(.16,.59,1).normalize().multiplyScalar(r).add(orbit.target))
  orbit.update()
 }
 dirty=true
}
function tjFixedView(){
 const x=match.x,f=Math.tan(Math.PI*camera.fov/360)
 if(view==='top'){
  const r=Math.max(152/(clamp(1-216/h,.4,.77)*f),267/(camera.aspect*f)+74)
  // Clipping plane cuts away the gantry to keep the three sample tops visible.
  camera.near=r-156;camera.updateProjectionMatrix()
  camera.position.set(0,r,13.1);camera.lookAt(0,0,13)
 }else if(view==='follow'){
  const r=Math.max(334,116/(camera.aspect*f),114/(clamp(1-172/h,.45,.81)*f))
  const p=V(x,68,0)
  // Look inward at the two outside stations so that the front posts do not
  // occlude the sample. Vary the azimuth continuously while the carriage moves.
  camera.position.copy(V(.11-.003*x,.91,1).normalize().multiplyScalar(r).add(p));camera.lookAt(p)
 }else if(view==='cam'){
  camera.position.set(x,366,94);camera.lookAt(x,76,0)
 }
}
function resetGame(random=false){
 run=false;keys.clear();clearTimeout(tjTipTimer)
 if(random)seed=1+((seed+Math.floor(Math.random()*9998))%9999)
 match=new TJLab.Match(seed,mode,pilot)
 for(const old of tjModels){
  field.remove(old)
  const materials=new Set()
  old.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material)}})
  materials.forEach(m=>m.dispose())
 }
 tjModels=match.samples.map(p=>{
  let g=makeSpecimen(p,true);g.position.set(p.station,16.03,0);field.add(g);return g
 })
 tjTick='';tjLog='';tjResults=false;$('#puckTip').hidden=true
 $('#telemetry').innerHTML=match.samples.map(p=>
  '<div class="tele"><div class="row"><b>'+p.group+' 类 · '+p.kind+'</b><button class="outline" data-start="'+p.i+'">测量</button></div>'+
  '<small><strong></strong>　权重 '+(100*p.weight)+'%</small></div>').join('')
 $$('[data-start]').forEach(btn=>btn.onclick=()=>tjStart(Number(btn.dataset.start)))
 syncMatch();dirty=true
}
function tjStart(i){
 if(pilot!=='manual'||!match.trigger(i))return
 run=true;syncMatch();dirty=true
}
function tjFinalize(){
 run=false;tjResults=true;syncMatch();dirty=true
}
function tjUpdateLCD(m){
 if(!tjLCD)return
 const c=tjLCD.image.getContext('2d')
 c.textBaseline='alphabetic';c.textAlign='left'
 for(let i=0;i<3;i++){
  const value=m.readings[i],current=m.active&&i===m.index
  c.fillStyle='#0f2436';c.fillRect(145,150+99*i,641,80)
  c.font='bold 38px Consolas';c.fillStyle='#ffffff'
  c.fillText(value?value.volume.toFixed(1):'— — — . —',161,202+99*i)
  c.font='bold 25px Arial';c.fillStyle=current?'#f8d678':'#5cc7b6'
  c.fillText(current?'SCAN':value?'DONE':'READY',645,198+99*i)
 }
 tjLCD.needsUpdate=true
}
function syncMatch(){
 const m=match,p=m.samples[m.index]
 $('#s0').textContent=m.complete+'/3';$('#s1').textContent=p.group
 $('#kind').textContent=m.result?'已用时间':'剩余时间'
 $('#time').textContent=TJLab.clock(m.result?Math.round(m.time):Math.ceil(m.remaining-1e-8))
 let caption=run?'暂停':m.finished?'再测一轮':m.time?'继续测量':'开始测量'
 if($('#run').textContent!==caption)$('#run').innerHTML=icon(run?'Pause':'Play')+caption
 $('#seed').textContent='抽件 #'+seed
 $('#scanPhase').textContent=(m.active?p.group+' · ':'')+m.phase
 $('#scanProgress').value=m.progress
 const status=m.active?(m.frameNo>0?m.frameNo+'/72 帧　':'')+(m.cycle+1)+'/'+m.n+' 次':m.pending?Math.ceil(m.pending)+' s':m.result?'P = '+m.result.P.toFixed(2):m.complete+'/3 件'
 $('#scanN').textContent=(pilot==='manual'&&!m.finished&&innerWidth<=800?'剩余 '+$('#time').textContent+'　':'')+status
 const instruction=m.finished?(m.result?'已锁定三件体积，点「查看评分明细」核对误差。':'时间到，本轮未提交。可重测同一组样件。'):pilot==='auto'?'按 A、B、C 自动扫描后一次提交。每站左右各投 36 帧，融合后算一次。'+(m.n===3?'取三次体积的中位数。':''):'点「测量」或「复测」即执行整组左右扫描。三件完成后提交。等待触发也计时。'
 $('#pilotHint').textContent=instruction
 $$('#telemetry .tele').forEach((row,i)=>{
  const a=m.readings[i],btn=row.querySelector('button')
  const current=m.active&&m.index===i
  row.classList.toggle('scanning',current)
  btn.hidden=pilot!=='manual'||m.finished;btn.disabled=m.active
  btn.textContent=current?'测量中':a?'复测':'测量'
  btn.setAttribute('aria-label',btn.textContent+' '+m.samples[i].group+' 类')
  row.querySelector('strong').textContent=a?a.volume.toFixed(1)+' mm³':current?'测量中':'待测量'
 })
 const btn=$('#handIn')
 btn.hidden=!m.result&&(m.finished||pilot!=='manual')
 btn.disabled=!m.result&&(m.active||m.complete!==3)
 btn.textContent=m.result?'查看评分明细':'提交三件结果'
 if(tjLog!==m.events.join()){
  $('#log').innerHTML=m.events.map(s=>'<div>'+s+'</div>').join('');tjLog=m.events.join()
  tjUpdateLCD(m)
 }
 const result=$('#result')
 result.hidden=!m.finished||!tjResults
 if(!result.hidden){
  result.innerHTML=(m.result?'<b>模拟 P = '+m.result.P.toFixed(2)+'</b>加权相对误差 '+(m.result.raw*100).toFixed(3)+'%　用时 '+TJLab.clock(Math.round(m.time))+'<br><button class="primary" id="scoreDetail">查看评分明细</button>':'<b>本轮超时</b>未在 10 分钟内提交结果')+' <button id="closeResult" class="outline">收起</button>'
  if(m.result)$('#scoreDetail').onclick=tjDetails
  $('#closeResult').onclick=()=>{tjResults=false;result.hidden=true}
 }
}
function updateRace(dt){
 if(!field)return
 if(run){
  match.step(dt*speed);dirty=true
  if(match.finished)tjFinalize()
 }
 if(orbit.enabled)orbit.update(dt)
 if(!dirty)return
 const stamp=Math.floor(match.time*8)
 if(stamp!==tjTick){tjTick=stamp;syncMatch()}
 tjRig.setX(match.x);tjBeam.position.x=match.x
 tjBeam.visible=paths&&view!=='cam'&&view!=='top'&&(!match.active||match.frame>=0)
 tjPattern.scanX.value=match.x
 tjPattern.station.value=match.samples[match.index].station
 tjPattern.frame.value=paths?match.frame:-1
 tjPattern.phase.value=paths?match.reconstruction:-1
 if(!orbit.enabled)tjFixedView()
}
function hitDisc(e){
 let b=can.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-b.left)/w-1,y:1-2*(e.clientY-b.top)/h},camera)
 let obj=ray.intersectObjects(tjModels,true)[0]?.object,tip=$('#puckTip')
 if(!obj){tip.hidden=true;return}
 while(obj&&!obj.userData.sample)obj=obj.parent
 if(!obj)return
 const p=obj.userData.sample,a=match.readings[p.i]
 tip.textContent=p.group+' 类 · '+p.kind+'　'+(a?a.volume.toFixed(1)+' mm³':'待测量')+'　权重 '+100*p.weight+'%'
 tip.hidden=false;clearTimeout(tjTipTimer);tjTipTimer=setTimeout(()=>tip.hidden=true,2600)
}
function toggleRun(){
 if(match.finished)resetGame()
 if(!run&&(!match.time||pilot==='auto'))match.next()
 run=!run;syncMatch();dirty=true
}
function tjDetails(){
 const m=match,q=m.result
 if(!q)return
 let list=m.samples.map((p,i)=>'<tr><td>'+p.group+'</td><td>'+p.volume.toFixed(1)+'</td><td>'+q.values[i].toFixed(1)+'</td><td>'+(q.errors[i]*100).toFixed(3)+'%</td></tr>').join('')
 let repeats=m.samples.map((p,i)=>p.group+'　'+m.readings[i].values.map(x=>x.toFixed(1)).join(' / ')).join('<br>')
 dialog('<h2>模拟评分明细</h2><p>抽件 #'+seed+'　计时 '+TJLab.clock(Math.round(m.time))+'　P = '+q.P.toFixed(2)+'</p>'+
  '<table class="scoreTable"><thead><tr><th>类别</th><th>几何值</th><th>提交值</th><th>相对误差</th></tr></thead><tbody>'+list+'</tbody></table>'+
  '<p>体积单位为 mm³。几何值按解析式计算，表内仅显示一位小数。正式比赛以现场排水法测得的标准体积为准。</p>'+
  '<h3>评分计算</h3><p>各类相对误差乘权重后依次为 '+q.terms.map(v=>v.toFixed(6)).join('、')+'。未舍入总分约为 '+q.raw.toFixed(6)+'，按两位小数记作 '+q.P.toFixed(2)+'。'+(q.P===0?'舍入为零仍可能存在偏差。':'')+'</p>'+
  (m.n===3?'<h3>三次测量记录（mm³）</h3><p>'+repeats+'<br>每件取中位数作为提交值。</p>':'')+
  '<p>每次先左后右，各 36 帧。每台相机合计 '+(216*m.n)+' 帧'+(m.passes.reduce((n,p)=>n+p,0)>3*m.n?'（仅计最后保留的各组）':'')+'。重叠区的有效高度取均值后只积分一次。数据来自理想几何和合成观测。</p>')
}
function raceRules(){
 return '<h2>规则与仿真边界</h2>'+
 '<h3>怎样练习</h3><p>自动连测依次完成 A、B、C 三件并提交。分步触发可以选工位、复测和提交，算法自动算出体积。开始后等待也占总时间。切换单次或三次方案会重开本轮，重测同组保留样件，随机抽件更换三件。空格可暂停或继续。</p>'+
 '<p>点样件查看状态。全景可旋转、缩放和平移，俯视隐藏上部机架，跟随追踪当前工位，相机模拟前侧视野。光路按钮控制示意光束、格雷码、相移条纹和融合网格。</p>'+
 '<h3>正式规则</h3><p>布设限时 10 分钟，另用 10 分钟自动测完三件，只交一次结果，无单件固定时限。体积精确到 0.1 mm³，扣除孔槽空缺。禁止触碰或调整目标、人工描边、手读尺寸与改数。设备离线运行，测量端非接触，不能直接使用商用成套测量设备或深度数据作为测量核心。</p>'+
 '<p>以现场排水体积 V 为基准，各件误差为 |v − V| / V。按 A、B、C 的权重 0.2、0.3、0.5 相加得到 P，保留两位小数，越小越好。P ≥ 1 为失真或失效。同分先比较 C，再 B、A 各分项。</p>'+
 '<h3>左右各投一组</h3><p>工位中心在 −135、0、+135 mm。按 M2 WH 投射比 1.2 建模，画面旋转 90°，长边沿 Z，短边沿横移方向。每站先在中心左侧 15 mm 投 36 帧，再到右侧 15 mm 投 36 帧。每组有黑白参考 2 帧、两轴正反格雷码 26 帧、两轴四步相移 8 帧。</p>'+
 '<p>首次定位消振 5 秒，左右采集各 19 秒，站内移动每次 3 秒，双目重建 10 秒，融合积分 6 秒。三次模式每组结束后回左位继续下一组，取三组体积的中位数。自动提交 3 秒。两种模式模拟用时分别为 189 秒和 549 秒。</p>'+
 '<h3>仿真边界</h3><p>假设根据实测偏轴完成机械对中与标定，实机仍需逐位置标定。用解析表面生成理想可见区域和格雷码，以带噪相位和双目射线估高，叠加比例与零点偏差。两位观测统一到 0.5 mm 工位网格，重叠区取有效高度均值，每格只积分一次。未模拟遮挡、反光、失焦、掉帧和裁判判罚，不能据此推断实机精度和耗时。</p>'
}
$('#run').onclick=toggleRun;$('#restart').onclick=()=>resetGame();$('#shuffle').onclick=()=>resetGame(true)
$('#rate').onclick=()=>{speed=speed===32?1:speed*2;$('#rate').textContent=speed+'×'}
$('#track').onclick=()=>{paths=!paths;$('#track').classList.toggle('tinted',paths);$('#track').setAttribute('aria-pressed',String(paths));dirty=true}
$('#handIn').onclick=()=>{if(match.result)tjDetails();else if(match.submit())tjFinalize()}
for(const [key,handler] of Object.entries({
 v:a=>{view=a;raceSize()},
 mode:a=>{mode=a;resetGame()},
 pilot:a=>{pilot=a;match.setPilot(a);syncMatch();dirty=true}
})){
 const els=$$('[data-'+key+']')
 for(const b of els){
  b.setAttribute('aria-pressed',String(b.classList.contains('active')))
  b.onclick=()=>{
   for(const el of els){el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',String(el===b))}
   handler(b.dataset[key])
  }
 }
}
window.addEventListener('keydown',e=>{
 if(page!=='race'||$('#modal').open||e.repeat||e.target.matches('button,input,textarea,a,select'))return
 if(e.code==='Space'){e.preventDefault();toggleRun()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run){run=false;syncMatch()}})
