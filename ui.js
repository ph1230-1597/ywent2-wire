const money=n=>'¥'+n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2}),by=id=>XQParts.find(p=>p.id===id)
const names={V04:'工业相机',V01:'离线计算机',PCB:'主控制板',D04:'直线导轨',V03:'投影光机',D01:'步进电机',M03:'光头鞍座',V05:'定焦镜头',P05:'急停开关',P02:'稳压模块',P12:'启动按钮',D06:'步进驱动板'}
const specs={V04:'500 万像素 · USB 3.0',V01:'i3-8100T · 8 GB / 256 GB',PCB:'TJ02-A · Rev A',V03:'M2 WH · 1280 × 720',D01:'NEMA 17 · 1.8°',D04:'MGN12H · 400 mm',V05:'8 mm · C 口',D06:'DRV8825 · J5 控制',P05:'双常闭 · 自锁式',M03:'双导轨 · 宽 110 mm',V02:'5 英寸 · 800 × 480',P02:'12 V → 5.1 V · 4 A',P12:'常开触点 · J6'}
const shortlist=['V04','V03','PCB','P02','P12','D06','D01','D04','V01','V05','M03','P05'],grpIcons={'视觉与光电':'Camera','控制板':'CircuitBoard','横移机构':'Settings','供电与操作':'Zap','结构与防护':'Layers','赛前器材':'Wrench'},grps=Object.keys(grpIcons)
const refs=XQRefNotes
const imatch=(p,q)=>[p.id,p.group,p.model,p.name,p.code,p.sku,Purchase.keywords(p),...p.refs,...p.refs.map(r=>refs[r]?.name||'')].join(' ').toLowerCase().includes(q.trim().toLowerCase())
let filter='全部',listMode=false,expanded=new Set(['视觉与光电']),shown=[],lastPage='model',selectedFrom='model'
function shortRow(p,q){
 let ref=p.refs.find(r=>r.toLowerCase()===q.trim().toLowerCase())||''
 let name=ref?ref+' '+(refs[ref]?.name||p.name):names[p.id]||p.name
 return '<button class="part" data-p="'+p.id+'" data-r="'+ref+'"><span class="thumb" data-img="'+p.id+'">'+(window.XQThumb?.[p.id]?'<img src="'+XQThumb[p.id]+'" alt="">':icon(grpIcons[p.group]))+'</span><span class="text"><strong>'+name+'</strong><small>'+(specs[p.id]||p.model)+'</small></span>'+icon('ChevronRight')+'</button>'
}
function drawList(){
 const term=$('#partSearch').value.toLowerCase(),qs=XQParts.filter(p=>p.qty>0&&imatch(p,term))
 $('.counter').textContent=qs.length+' 项'
 const out=$('#partList')
 if(term)out.innerHTML=qs.map(p=>shortRow(p,term)).join('')||'<div class="empty">未找到匹配部件</div>'
 else {
  const tabs='<div id="listTabs"><button data-list="key" class="'+(!listMode?'sel':'')+'">核心模块</button><button data-list="all" class="'+(listMode?'sel':'')+'">全部部件</button></div>'
  out.innerHTML=tabs+(listMode?grps.slice(0,-1).map(g=>{
   const a=qs.filter(p=>p.group===g)
   return '<section class="partGroup"><button class="subhead" data-expand="'+g+'" aria-expanded="'+expanded.has(g)+'">'+icon(grpIcons[g])+g+' <span>'+a.length+'</span>'+icon(expanded.has(g)?'ChevronDown':'ChevronRight')+'</button>'+(expanded.has(g)?a.map(p=>shortRow(p,'')).join(''):'')+'</section>'
  }).join(''):shortlist.map(k=>shortRow(by(k),'')).join(''))
 }
 $$('[data-list]').forEach(b=>b.onclick=()=>{listMode=b.dataset.list==='all';drawList();out.scrollTop=0})
 $$('[data-expand]').forEach(b=>b.onclick=()=>{let k=b.dataset.expand;expanded.has(k)?expanded.delete(k):expanded.add(k);drawList()})
 $$('.part').forEach(b=>{
  let {p,r}=b.dataset;b.onpointerenter=()=>highlight(p,r);b.onpointerleave=()=>highlight('');b.onclick=()=>select(p,r)
 })
}
$('#partSearch').oninput=()=>{drawList();$('#partList').scrollTop=0}
function wide(enable){
 space.classList.toggle('wide',enable)
 let e=$('[data-do=wide]');e.title=enable?'退出展开':'展开视图';e.setAttribute('aria-label',e.title);e.innerHTML=icon(enable?'Minimize':'Maximize')
 resize()
}
function detailHTML(p,r,modal=false){
 let act=refs[r],rr=Array.isArray(p.refs)?p.refs:[],pins=XQPins[r]
 return '<div class="eyebrow"><span></span>'+p.group+'　'+(r||p.id)+'</div><h2 class="modelName">'+(act?.name||names[p.id]||p.name)+'</h2><div class="modelSpec">'+p.model+'</div><p class="desc">'+(act?.description||p.description)+'</p>'+
 '<div class="quantity"><span>装机用量<b>'+p.qty+' '+p.unit+'</b></span><span>估计单价<b>'+money(p.price)+'</b></span><span>单件估重<b>'+p.mass+' g</b></span></div>'+
 Purchase.button(p,true)+
 (modal?'':'<div class="detailButtons"><button class="primary" id="isolate">'+icon(solo?'Boxes':'Box')+(solo?'返回整机':'单独查看')+'</button><button class="outline" id="locate">'+icon('Focus')+'定位部件</button></div>')+
 (p.group==='控制板'?'<button class="outline" id="boardView">'+icon('CircuitBoard')+(boardOnly?'返回整机位置':'查看主板总成')+'</button>':'')+
 (p.code?'<div class="row"><span>立创编码　<b>'+p.code+'</b></span><button data-copy="'+p.code+'" aria-label="复制立创编码" class="copy">'+icon('Copy')+'</button></div>':'')+
 (rr.length>1?'<h3>器件位号</h3><div class="refButtons">'+rr.map(x=>'<button data-ref="'+x+'" class="'+(x===r?'sel':'')+'">'+x+'</button>').join('')+'</div>':'')+
 '<div class="detailNote"><strong>装配提示</strong>'+(act?.note||p.note)+'</div>'+
 (pins?'<h3>引脚网络</h3><table class="pinout"><thead><tr><th>针脚</th><th>名称</th><th>网络</th></tr></thead><tbody>'+pins.map(v=>'<tr><td>'+v.num+'</td><td>'+v.name+'</td><td>'+(v.net||'悬空')+'</td></tr>').join('')+'</tbody></table>':'')+
 (p.url?'<a class="ext" href="'+p.url+'" target="_blank" rel="noopener noreferrer">'+icon('ExternalLink')+'查看资料</a>':'')
}
function select(id,r='',origin='model'){
 let p=by(id);if(!p)return
 if(!p.qty){dialog(detailHTML(p,'',true));return}
 if(page!=='model')navigate('model')
 if(space.classList.contains('wide'))wide(false)
 chosen=id;chosenRef=r||p.refs[0]||'';selectedFrom=origin
  spin=false;sight=false;setWire('');syncTools()
 $('#browse').hidden=true;$('#detail').hidden=false;$('#hover').hidden=true
 boardOnly=boardOnly&&p.group==='控制板'&&origin!=='bom'
 solo=!boardOnly&&(solo||origin==='bom'||['P01','D01','D02','D03','V07','V02','D05','V08','U1座'].includes(id))
 updateDetail();showParts();space.scrollTop=0
 if(!boardOnly&&(solo||p.group==='控制板'&&p.id!=='PCB'))focusPart()
 if(boardOnly&&id==='PCB')focusPart(true)
}
function updateDetail(){
 let d=$('#detail');d.innerHTML='<button class="back">'+icon('ChevronLeft')+(selectedFrom==='bom'?'返回物料清单':'返回部件浏览')+'</button>'+detailHTML(by(chosen),chosenRef)
 d.scrollTop=0
 d.querySelector('.back').onclick=()=>{let b=selectedFrom==='bom';closeDetail();if(b)navigate('bom')}
 if($('#boardView'))$('#boardView').onclick=()=>{
  boardOnly=!boardOnly;solo=false
  if(boardOnly){
   exp=expEnd=0;demo.visible=true
   for(let p of parts)p.position.copy(p.userData.base)
   syncTools()
  }
  showParts();updateDetail();if(boardOnly)focusPart(true);else home()
  space.scrollTop=0
 }
 $('#isolate').onclick=()=>{boardOnly=false;solo=!solo;space.scrollTop=0;showParts();updateDetail();if(solo)focusPart();else home()}
 $('#locate').onclick=()=>{space.scrollTop=0;focusPart()}
 $$('[data-ref]').forEach(b=>b.onclick=()=>{chosenRef=b.dataset.ref;showParts();updateDetail();space.scrollTop=0;if(boardOnly)focusPart(true);else focusPart()})
}
function closeDetail(){
 let reposition=solo||boardOnly||!modelHome
 boardOnly=false;solo=false;chosen=chosenRef='';selectedFrom='model';$('#browse').hidden=false;$('#detail').hidden=true
 showParts();if(reposition)home()
}
function controls(action){
 switch(action){
  case 'home': closeDetail();spin=false;sight=false;setWire('');showParts();home();break
 case 'wide':wide(!space.classList.contains('wide'));break
 case 'assemble':case 'explode':closeDetail();explode(action==='explode');break
 case 'tags':if(chosen)closeDetail();tags=!tags;dirty=true;break
 case 'spin':spin=!spin;break
  case 'sight':if(chosen)closeDetail();sight=!sight;spin=false;expEnd=0;showParts()
    if(sight){pose(V(0,207,0),V(-1,.41,.17),Math.max(1560,1440*h/w));modelHome=false}else home()
    break
  case 'wire':if(chosen)closeDetail();wire=wire?'':wireLast;spin=false;sight=false;expEnd=0;setWire(wire)
    if(wire){pose(V(95,70,25),V(.74,.48,.98),Math.max(1750,1600*h/w));modelHome=false}else home()
    break
 case 'in':case 'out':pose(orbit.target.clone(),camera.position.clone().sub(orbit.target),clamp(orbit.getDistance()*(action==='in'?.78:1.28),8,4300));modelHome=false;break
 }
 syncTools()
}
$$('[data-do]').forEach(b=>b.onclick=()=>controls(b.dataset.do))
function drawBom(){
 let query=$('#bomSearch').value
 shown=XQParts.filter(p=>(filter==='全部'||p.group===filter)&&imatch(p,query)&&(!$('#supplyFilter').value||TJBuy[p.id].status===$('#supplyFilter').value))
 $('#groups').innerHTML=['全部',...grps].map(g=>'<button class="'+(g===filter?'sel':'')+'">'+g+'</button>').join('')
 $$('#groups button').forEach(b=>b.onclick=()=>{filter=b.textContent;drawBom()})
 $('#rows').innerHTML=shown.map(p=>'<tr tabindex="0" data-row="'+p.id+'"><td>'+p.id+'</td><td>'+p.name+'</td><td>'+Purchase.button(p)+'</td><td>'+p.model+'</td><td>'+(p.code||Purchase.accessoryCodes(p.id).map(c=>'<small>配套 '+c+'</small>').join('<br>'))+'</td><td>'+p.qty+' '+p.unit+'</td><td>'+p.spare+'</td><td>'+money(p.price)+'</td><td>'+money((p.spare+p.qty)*p.price)+'</td></tr>').join('')||'<tr><td colspan=9 class="empty">没有符合条件的物料</td></tr>'
 $('#shown').textContent='当前 '+shown.length+' 项　含备料 '+money(shown.reduce((s,p)=>s+(p.qty+p.spare)*p.price,0))
 $$('[data-row]').forEach(r=>{r.onclick=e=>{if(!e.target.closest("button,a"))select(r.dataset.row,by(r.dataset.row).refs.find(k=>k.toLowerCase()===query.trim().toLowerCase())||'','bom')};r.onkeydown=e=>{if(e.target===r&&e.key==='Enter')r.click()}})
 $('.tableWrap').scrollTop=0
}
$('#bomSearch').oninput=drawBom
$('#supplyFilter').onchange=drawBom
$('#orderBook').href=window.XQDocs?.bom||'files/bom.xlsx'
$('#csv').onclick=()=>{
 let xs=[['编号','分组','名称','规格','立创编码','单位','装机','备料','预算单价','采购小计','装配提示','资料',...Purchase.head],...shown.map(p=>[p.id,p.group,p.name,p.model,p.code,p.unit,p.qty,p.spare,p.price,((p.qty+p.spare)*p.price).toFixed(2),p.note,p.url,...Purchase.cells(p)])]
 let src=xs.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',src],{type:'text/csv;charset=utf-8;'}));a.download='TJ02-A_'+filter+'物料.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function navigate(to){
 if(to===page)return
  lastPage=page;page=to;tween=null;run=false;keys.clear();spin=false;wire='';orbit.autoRotate=false;$('#hover').hidden=true
 $$('nav button').forEach(b=>{b.classList.toggle('on',b.dataset.page===page);b.setAttribute('aria-current',b.dataset.page===page?'page':'false')})
 space.className=page;space.hidden=page==='bom';$('#bom').hidden=page!=='bom';space.scrollTop=0
 for(let el of ['#match','#raceHUD'])$(el).hidden=page!=='race'
 $('#detail').hidden=page!=='model'||!chosen;$('#browse').hidden=page!=='model'||!!chosen;$('#modelHUD').hidden=page!=='model'
 if(page==='bom'){if(!$('#rows').children.length)drawBom();return}
 if(page==='race'){if(!field)arenaInit();syncMatch()}
 else{camera.near=.4;camera.far=15000;camera.fov=29;orbit.enabled=true;orbit.maxDistance=4400;orbit.minDistance=6;orbit.maxPolarAngle=Math.PI*.94;syncTools();modelHome=true}
 wide(false);if(page==='model'){if(boardOnly)focusPart(true);else if(solo)focusPart();else if(sight){sight=false;controls('sight')}}
}
$$('[data-page]').forEach(b=>b.onclick=()=>{if(b.dataset.page==='model'&&page==='model')controls('home');else navigate(b.dataset.page)})
function dialog(html){if(run){run=false;syncMatch()}$('#dialogBody').innerHTML=html;if(!$('#modal').open)$('#modal').showModal();$('#modal').scrollTop=0}
$('#dismiss').onclick=()=>$('#modal').close();$('#modal').onclick=e=>{if(e.target.id==='modal'&&!e.target.firstElementChild.contains(e.target))$('#modal').close()}
document.addEventListener('click',async e=>{let el=e.target.closest('[data-copy]');if(el)try{await navigator.clipboard.writeText(el.dataset.copy);let prevHTML=el.innerHTML;el.innerHTML=icon('Check')+(el.closest('.shareBox,.buyCopy')?'已复制':'');setTimeout(()=>el.innerHTML=prevHTML,1700)}catch{window.prompt('请复制',el.dataset.copy)}})
$('#docs').onclick=()=>dialog('<h2>设计资料</h2><button class="outline" data-buy="list">'+icon('ShoppingCart')+'逐项查看采购渠道</button><p>模型采用二手主机和消费级投影方案。板上器件按设计坐标放置，外购模块与线束为示意。</p>'+[['book','技术方案报告','PDF','BookOpen'],['bom','采购与装配清单（含商品链接）','XLSX','ClipboardList'],['schematic','控制板原理图','PDF','CircuitBoard'],['wiring','供电与信号接线图','PNG','Cable'],['optics','结构与光路尺寸图','PNG','Ruler'],['eda','嘉立创 EDA 工程与制板文件','ZIP','Package'],['scan','工位与扫描流程','PNG','ScanEye'],['check','规则自检与验算脚本','ZIP','Boxes'],['host','低配主机验收脚本与记录','ZIP','Package'],['targets','投影验样图与 36 帧序列','ZIP','Aperture'],['complete','完整设计包（含 Word 和赛题）','ZIP','Package']].map(([f,t,k,i])=>'<a class="doc" href="'+(window.XQDocs?.[f]||'files/'+f+'.'+k.toLowerCase())+'" download="TJ02-A_'+t+'.'+k.toLowerCase()+'">'+icon(i)+t+'<span>'+k+'</span>'+icon('Download')+'</a>').join('')+'<h3>比赛依据</h3><a class="ext" target="_blank" rel="noopener noreferrer" href="https://gd.moocollege.com/home/newsDetails?newsId=131732">第十五届全国大学生光电设计竞赛第一轮通知 '+icon('ExternalLink')+'</a>')
function rules(){dialog(raceRules())}
$('#math').onclick=rules
$('#help').onclick=()=>page==='race'?rules():dialog('<h2>如何查看测量仪</h2><h3>旋转和拆解</h3><p>拖动模型旋转，滚轮或双指缩放，右键拖动平移。点「爆炸图」分离各层，点标注、零件或部件列表查看型号和装配说明。</p><h3>接线演示</h3><p>点「接线演示」后其余部件变透明，只亮起一组线缆：供电分配、运动控制或启动与安全。红色为 12 V，橙色为 5.1 V，青色为步进与限位信号，绿色为启动按钮。拖动旋转可沿线查看两端接口。</p><h3>查看控制板</h3><p>搜索 R9、J5 等位号，点「单独查看」放大器件。点「查看主板总成」可直接在板上选取元器件，查看各位号的引脚网络。标定器材和外置电源仅在物料清单中列出。</p><h3>购买元器件</h3><p>点击部件详情或物料表中的采购渠道，查看商品页、复制询价单或搜索三个平台。立创批量配单可下载 18 种带编码的元器件。可在「报价试算」里填入实际到手价。</p><h3>模拟测量</h3><p>在「赛场仿真」选择单次扫描或三次取中，再点「开始测量」。可以切换观察视角、随机抽件和复测，提交后查看模拟评分。</p>')
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').open){if(space.classList.contains('wide'))wide(false);else if(chosen)closeDetail()}})
new ResizeObserver(()=>resize()).observe(stg);drawList();resize();home(true);syncTools();requestAnimationFrame(renderFrame)

const storedAddress=window.offlineHome||''
const online=/^https?:$/.test(location.protocol)&&!/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname)
window.demoAddress=online?new URL('.',location.href).href:(storedAddress||(location.protocol.startsWith('http')?new URL('.',location.href).href:''))
function qrPNG(s){
 const q=qrcode(0,'M');q.addData(s);q.make()
 let n=q.getModuleCount(),c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=c.height=(n+8)*12;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
 ctx.fillStyle='#102836'
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))ctx.fillRect((j+4)*12,(i+4)*12,12,12)
 return c.toDataURL('image/png')
}
window.demoQR=window.demoAddress?qrPNG(window.demoAddress):''
function sharePanel(){
 const base=window.demoAddress; if(!base){dialog('<h2>分享 Ywent2</h2><p>这是本地文件。可以直接转发离线版 HTML，或从部署后的站点复制网址和二维码。</p>');return}
 let context='',title=''
 if(page==='race'){
  context='#race='+seed+'&mode='+mode;title='复制本组样件链接'
 }else if(page==='model'&&chosen){
  context='#part='+encodeURIComponent(chosen)+(chosenRef?'&ref='+encodeURIComponent(chosenRef):'');title='复制当前部件链接'
 }else if(page==='bom'){context='#bom=1';title='复制清单链接'}
  else if(expEnd){context='#explode=1';title='复制爆炸图链接'}
  else if(wire){context='#wire='+wire;title='复制接线演示链接'}
 dialog('<div class="shareBox"><h2>分享 Ywent2</h2><p>扫码打开整机展示、物料清单和赛场仿真。</p><img width="190" height="190" src="'+window.demoQR+'" alt="Ywent2网页二维码">'+
 '<a class="ext" download="Ywent2_二维码.png" href="'+window.demoQR+'">'+icon('Download')+'保存二维码</a><button class="primary" data-copy="'+base+'">'+icon('Copy')+'复制展示链接</button>'+
 (context?'<button class="outline" data-copy="'+base+context+'">'+icon('Copy')+title+'</button>':'')+
 '<small>' + (base.includes('127.0.0.1')||base.includes('localhost')?'当前链接只适用于本机预览。':'二维码指向展示首页。访问权限由当前站点设置决定。') + '</small><a class="ext" target="_blank" rel="noopener noreferrer" href="https://gd.moocollege.com/home/newsDetails?newsId=131732">查看竞赛通知 '+icon('ExternalLink')+'</a></div>')
}
$('#share').onclick=sharePanel
function jumpToView(){
 const args=new URLSearchParams(location.hash.slice(1)),id=args.get('part'),r=args.get('ref'),p=by(id)
 if(args.has('buy')&&(by(args.get('buy'))||['lc','list','price'].includes(args.get('buy')))){
  navigate('bom');Purchase.open(args.get('buy'))
 }else if(p?.qty){
  navigate('model');if(chosen)closeDetail()
  const ref=p.refs.includes(r)?r:''
  select(id,ref)
  if(!solo){solo=true;showParts();updateDetail();focusPart()}
 }else if(args.has('race')){
  let n=Number(args.get('race'))
  seed=Number.isInteger(n)&&n>=1&&n<=9999?n:1
  navigate('race');$('[data-mode="'+(args.get('mode')==='repeat'?'repeat':'regular')+'"]').click()
  }else if(args.has('bom'))navigate('bom')
  else if(args.has('explode')){navigate('model');controls('explode')}
  else if(args.has('wire')){navigate('model');wireLast=['power','motion','start'].includes(args.get('wire'))?args.get('wire'):'motion';controls('wire')}
}
window.addEventListener('hashchange',jumpToView)
jumpToView()
