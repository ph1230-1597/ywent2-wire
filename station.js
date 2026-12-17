// TJ02-A, millimetres. +X right, +Y up, +Z toward the operator.
(()=>{
const T=THREE, PI=Math.PI, H=PI/2, V=(...p)=>new T.Vector3(...p)
const mats=new Map(),cache=new Map()
function metal(color,m=.35,r=.42){
 let k=color+'/'+m+'/'+r
 if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,metalness:m,roughness:r}))
 return mats.get(k)
}
function geo(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
function mesh(g,b,m,x=0,y=0,z=0){let o=new T.Mesh(b,typeof m==='string'?metal(m):m);o.position.set(x,y,z);g.add(o);return o}
function box(g,x,y,z,l,h,w,m,r=0){
 let geom=geo([l,h,w,r].join(),()=>r?new T.RoundedBoxGeometry(l,h,w,1,r):new T.BoxGeometry(l,h,w))
 return mesh(g,geom,m,x,y,z)
}
function cyl(g,x,y,z,r,h,m,axis='y',n=32,b=r){
 const o=mesh(g,geo('c'+[r,h,n,b].join(),()=>new T.CylinderGeometry(r,b,h,n)),m,x,y,z)
 if(axis==='x')o.rotation.z=-H
 if(axis==='z')o.rotation.x=H
 return o
}
function tor(g,x,y,z,r,d,m,axis='z',n=48){
 const o=mesh(g,geo('t'+[r,d,n].join(),()=>new T.TorusGeometry(r,d,8,n)),m,x,y,z)
 if(axis==='x')o.rotation.y=H
 if(axis==='y')o.rotation.x=H
 return o
}
function tube(g,pts,r,m,step=24){
 const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
 return mesh(g,new T.TubeGeometry(curve,step,r,7,false),m)
}
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function label(g,str,x,y,z,w,h,face='x',color='#eefbff',bg=''){
 let texture=paint(512,128,(c,W,B)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,B)}c.textAlign='center';c.textBaseline='middle';c.font='bold 96px Arial, Microsoft YaHei';c.fillStyle=color;c.fillText(str,256,70,495)})
 let o=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,toneMapped:false}),x,y,z)
 if(face==='x')o.rotation.y=H
 if(face==='y')o.rotation.x=-H
 return o
}
function chunk(g,x,y,z){const c=new T.Group();g.add(c);c.position.set(x,y,z);return c}
// Coalesce geometry sharing the same part and material without losing per-part selection.
function pack(node){
  let map=new Map(),trash=[]
  node.updateWorldMatrix(true,true)
  let inv=node.matrixWorld.clone().invert()
  // Cables carry a wiring-demo tag and must stay selectable as individual runs.
  node.traverse(o=>{if(!o.isMesh||o.userData.wire||Array.isArray(o.material)||o.material.transparent||o.isInstancedMesh||!o.geometry.attributes.normal)return;let a=map.get(o.material)||[];map.set(o.material,a);a.push(o)})
 map.forEach((all,m)=>{
   if(all.length<2)return
   let count=0,inds=0;for(let o of all){let n=o.geometry.attributes.position.count;count+=n;inds+=o.geometry.index?.count||n}
   let p=new Float32Array(count*3),n=new Float32Array(count*3),u=new Float32Array(count*2),ix=count>65534?new Uint32Array(inds):new Uint16Array(inds)
   let off=0,k=0
   for(let o of all){
    let g=o.geometry,mat=inv.clone().multiply(o.matrixWorld),norm=new T.Matrix3().getNormalMatrix(mat),v=V()
    let {position,normal,uv}=g.attributes
    for(let j=0;j<position.count;j++){
     v.fromBufferAttribute(position,j).applyMatrix4(mat).toArray(p,(off+j)*3)
     v.fromBufferAttribute(normal,j).applyNormalMatrix(norm).toArray(n,(off+j)*3)
     if(uv){u[2*(off+j)]=uv.getX(j);u[2*(off+j)+1]=uv.getY(j)}
    }
    if(g.index)for(let j=0;j<g.index.count;j++)ix[k++]=off+g.index.getX(j)
    else for(let j=0;j<position.count;j++)ix[k++]=off+j
    off+=position.count;trash.push(o)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(new T.BufferAttribute(ix,1));mesh(node,g,m)
 })
 for(let o of trash)o.removeFromParent()
}
function robot(detail=true,side=-1){
 let root=new T.Group(),parts=[],moving=[]
 function part(id,delta=[0,0,0],ref=''){
   let p=new T.Group();p.name=id;p.userData={id,delta,ref};parts.push(p);root.add(p);return p
 }
 const steel=metal('#a6bac8',.8,.26),bright=metal('#e0eaf2',.8,.27),iron=metal('#394855',.64,.36),dark=metal('#1a2633',.5,.38),
 rubber=metal('#141a23',.04,.7),black=metal('#0a1019',.14,.45),gold=metal('#d49a41',.72,.24),red=metal('#de3026',.25,.25),
 aqua=metal('#008a8a',.52,.29),sea=metal('#075961',.56,.34),mint=metal('#16cbc1',.39,.29),flake=metal('#d4dee1',.51,.58)
 function screw(g,x,y,z,axis='y',r=2.2,sg=1){
   if(!detail)return
   cyl(g,x,y,z,r,1.4,bright,axis,14)
   cyl(g,x+(axis==='x'?sg*.72:0),y+(axis==='y'?sg*.72:0),z+(axis==='z'?sg*.72:0),r*.54,.13,black,axis,6)
 }
 function carriage(id,delta){
  const p=part(id,delta);moving.push(p);return p
 }
  const blue=metal('#0d5aa0'),copper=metal('#da812d',.64,.35),white=metal('#eaf2f4',.1,.65),tint=metal('#065e8a',.46,.19)
  const amber=metal('#e8a33a',.3,.35),cyan=metal('#19b8cc',.2,.3),green=metal('#1eb777',.2,.35),grey=metal('#8c9aa5',.3,.5)
 const base=part('M01',[0,-85,0]),strut=part('M02'),fix=part('M05',[0,-25,0]), trim=part('M06',[0,65,0]),shell=part('M04',[0,30,50])
 box(base,0,13,0,480,6,400,iron,2)
 box(base,0,15.89,0,478,.28,398,metal('#455562',.32,.58))
 box(base,0,11.5,199.76,466,1.15,.48,mint)
 for(let i=-1;i<=1;i++){
  let x=i*135
  for(let k of [-1,1])for(let j of [-1,1]){
   box(base,x+k*48,16.09,j*62,28,.17,1.1,white)
   box(base,x+k*62,16.09,j*48,1.1,.17,28,white)
   screw(base,x+k*60,16.3,j*82,'y',2.2)
  }
  label(base,'ABC'[i+1],x,16.31,86,14,15,'y','#a4f3ed')
  if(detail)for(let j=-6;j<=6;j++)box(base,x+j*10,16.1,-76,1,.2,j%3?3:6,steel)
 }
 for(let s of [-1,1]){
  for(let r of [-1,1]){
   let x=s*222,z=r*148
   cyl(fix,x,3,z,15,6,rubber);cyl(fix,x,8,z,9,4,steel,'y',6)
   box(strut,x,216,z,20,400,20,steel,1.1)
   for(let h of [-1,1]){
    box(strut,x+h*10,216,z,.2,398,5,iron)
    box(strut,x,216,z+h*10,5,398,.2,iron)
    if(detail)for(let f of [-3,3]){
     box(strut,x+h*10,216,z+f,.5,398,.7,bright)
     box(strut,x+f,216,z+h*10,.7,398,.5,bright)
    }
   }
   for(let y of [35,414]){
    box(fix,x,y,z,26,38,26,aqua,2.1)
    for(let j of [-9,9]){
     screw(fix,x+s*13.4,y+j,z,'x',3,s)
     screw(fix,x,y+j,z+r*13.4,'z',3,r)
    }
   }
   box(trim,x,437,z,20,2,20,sea,1)
   box(fix,x-s*7,18,z,41,4,30,sea,1.3)
   screw(fix,x-s*23,20,z,'y',3)
  }
  let z=s*148
  box(strut,0,426,z,464,20,20,steel,1.2)
  box(strut,0,426,z+10*s,462,5,.2,dark)
  let rail=part('D04',[0,78,s*37])
  box(rail,0,440,z,400,8,12,bright,.7)
  box(rail,0,440,z+6*s,400,1,.25,iron)
  if(detail)for(let x=-187;x<200;x+=25)cyl(rail,x,444,z,2.6,.35,iron,'y',12)
  let shoe=carriage('D04',[0,96,s*37])
  box(shoe,0,447,z,45,12,27,iron,1.3)
  box(shoe,0,450,z,34,5,27,steel,1)
  for(let j of [-1,1])box(shoe,j*21,446,z,5,10,26,red,1)
  let gate=part('D05',[s*65,90,-60])
  box(gate,s*192,443,-132,16,14,10,black,1);box(gate,s*192,445,-132,5,11,10,tint)
  box(gate,s*192,435,-133,25,5,15,sea)
  box(gate,s*192,445,-126,5,3,1,mint)
 }
 const saddle=carriage('M03',[0,130,0])
 for(let s of [-1,1]){
  box(saddle,0,456,s*103.5,110,7,115,aqua,2)
  box(saddle,s*50,456,0,9,7,94,aqua,1)
  box(saddle,s*50,463,0,9,8,291,sea,1)
  for(let z of [-148,148])for(let x of [-13,13])screw(saddle,x,460,z+s*8,'y',3)
  for(let z of [-30,30]){
   box(saddle,s*47,411,z,6,91,12,sea,1.8)
   for(let y of [385,441])screw(saddle,s*50,y,z,'x',2.9,s)
  }
 }
 const proj=carriage('V03',[0,60,0])
 box(proj,0,412,0,88,84,88,white,6)
 box(proj,0,369,0,87.8,6,87.8,iron,2.8)
 box(proj,0,452,0,83,4.5,82,steel,2.1)
 for(let s of [-1,1]){
  for(let i=-5;i<=5;i++)box(proj,s*44,413,3.6*i,.65,51,1.9,dark,.3)
  for(let j=-9;j<=9;j++)box(proj,j*3.6,392,s*44,1.6,25,.5,iron)
 }
 label(proj,'M2   /   720p',0,426,44.4,57,12,'z')
 box(proj,0,454.2,0,68,1,25,dark,2)
 label(proj,'D L P    /    M 2',0,455,0,56,13,'y')
 cyl(proj,0,455,28,3.5,.8,mint,'y',28)
 box(proj,28,454.8,-32,16,1,7,black,1)
 for(let [y,r,h,m] of [[366.8,23,2,steel],[366,20,1,dark],[365.6,17,.6,tint],[365.2,11,.7,black]])cyl(proj,0,y,0,r,h,m,'y',48)
 let mask=carriage('V08',[28,-5,0]),illum=carriage('V09',[70,25,15])
 tor(mask,0,366,0,18,1.4,black,'y')
 for(let s of [-1,1]){
  box(illum,s*48,364,0,9,5,60,iron,1.1);box(illum,s*48,361,0,8,1,57,white)
  for(let j=-3;j<=3;j++)box(illum,s*48,360.6,j*7,6,.5,4,metal('#ffeb95'))
  const cam=(id,dy,dz)=>{
   let g=carriage(id,[0,dy,s*dz]),a=chunk(g,0,366,s*94)
   a.rotation.x=s*Math.atan2(94,290);return a
  }
  let body=cam('V04',60,80),lens=cam('V05',-30,84)
  box(body,0,57,0,39,45,39,iron,3)
  box(body,0,77,0,40,9,40,aqua,2)
  box(body,0,36,0,40,6,40,black,1.4)
  box(body,0,54,19.6,24,14,.4,black);label(body,s>0?'CAM  01':'CAM  02',0,54,20,21,5,'z')
  for(let j of [-1,1]){
   box(saddle,j*24,424,s*114,5,58,32,aqua,2)
   screw(saddle,j*27,424,s*114,'x',4,j)
   for(let n=-3;n<=3;n++)box(body,j*19.5,57,n*4,.6,22,2,black)
  }
  cyl(body,0,32,0,16,2,bright)
  for(let [y,r,h,m] of [[29,15,6,iron],[22,17,10,rubber],[17,17.2,1.5,gold],[12,16,8,black],[8,17,1.5,aqua],[4,16,6,rubber],[1,13,1,tint],[.5,8,.4,black],[.2,5,.3,tint]]){
   cyl(lens,0,y,0,r,h,m,'y',40)
  }
  if(detail)for(let i=0;i<32;i++)box(lens,17*Math.cos(i*PI/16),22,17*Math.sin(i*PI/16),.7,8,.7,iron)
  const shade=chunk(mask,0,366,s*94);shade.rotation.x=s*Math.atan2(94,290);tor(shade,0,0,0,14,1.6,black,'y')
  let usb=carriage('V07',[65,107,s*45])
  tube(usb,[[12,440,s*111],[31,449,s*96],[57,466,s*78],[54,473,-132]],2.1,rubber)
 }
 const motor=part('D01',[-110,15,55]), mount=part('D02',[0,15,80]),belt=part('D03',[0,15,128])
 box(motor,-190,390,137,42,42,39,rubber,3)
 for(let z of [117,156])box(motor,-190,390,z,42,42,6,steel,2)
 for(let x of [-205.5,-174.5])for(let y of [374.5,405.5])screw(motor,x,y,159,'z')
 cyl(motor,-190,390,166,4,23,bright,'z')
 for(let s of [-1,1]){
  let x=s*190
  box(mount,x,404,161.5,42,68,5,aqua,2)
  for(let k of [-12,12])screw(mount,x+k,426,165,'z',3.3)
  cyl(belt,x,390,172,6.4,10,steel,'z')
  for(let z of [167,177])cyl(belt,x,390,z,9.4,1.5,iron,'z')
  screw(belt,x,390,178,'z',3.6)
  box(belt,0,390+s*6.4,172,380,1.8,6,black)
 }
 box(saddle,0,427,172,39,67,7,sea,1.5);box(saddle,0,453,163,39,11,13,aqua,1.5)
 box(saddle,0,396.5,177,40,8,4,iron)
 for(let x of [-13,13])screw(saddle,x,397,180,'z')
 label(saddle,'T J 0 2',0,426,175.7,31,8,'z')
 const drag=part('D07',[0,60,-90]),vid=carriage('V06',[65,78,-42])
 box(drag,0,416,-174,413,5,28,iron,1.5)
 for(let i=0;i<19;i++){
  box(drag,-180+i*10,427,-175,9.6,16,20,rubber,1)
  if(detail)cyl(drag,-180+i*10,427,-164.7,3,.6,steel,'z',12)
 }
 tube(vid,[[28,455,-32],[35,470,-58],[38,470,-147],[25,454,-174],[0,430,-174]],3,black)
 const host=part('V01',[-85,40,-122])
 box(host,-117,111,-152,179,183,37,dark,4)
 box(host,-117,111,-133.8,175,179,1.6,iron,3)
 for(let j=0;j<22;j++)box(host,-117,63+4*j,-132.9,125,1.8,.9,rubber)
 for(let j=0;j<4;j++)box(host,-171+j*24,36,-132.8,15,7,1,black)
 box(host,-54,36,-132.8,15,2,1,red)
 label(host,'M720q   /   8 GB',-117,178,-132.1,101,12,'z')
 const screen=part('V02',[-90,48,119])
 box(shell,-117,60,146,149,88,12,sea,5)
 box(screen,-117,60,155,141,84,9,rubber,4)
 const lcd=paint(800,480,(c,w,h)=>{
  c.fillStyle='#0f2436';c.fillRect(0,0,w,h)
  c.fillStyle='#46e1ce';c.font='bold 51px Arial';c.fillText('TJ02-A',50,78)
  c.fillStyle='#e8f3fc';c.font='bold 26px Arial';c.fillText('VOLUME    /    mm³',493,69)
  c.fillStyle='#274252';c.fillRect(50,115,700,2)
  for(let i=0;i<3;i++){
   c.fillStyle='#2e5d69';c.fillRect(50,156+i*99,66,66)
   c.fillStyle='#7ff6e8';c.font='bold 40px Arial';c.fillText('ABC'[i],68,204+i*99)
   c.fillStyle='white';c.font='bold 36px Consolas';c.fillText('— — — . —',161,201+i*99);c.fillStyle='#5cc7b6';c.font='bold 25px Arial';c.fillText('READY',646,198+i*99)
  }
 })
 mesh(screen,new T.PlaneGeometry(126,72),new T.MeshBasicMaterial({map:lcd}),-117,60,159.7)
 box(shell,75,36,150,239,40,61,dark,4)
 box(shell,75,39,180.5,235,26,2,aqua,1)
 label(shell,'T J 0 2   -   A',75,39,181.7,86,11,'z')
 for(let x of [-35,184])for(let y of [31,47])screw(shell,x,y,182,'z')
 const stop=part('P05',[95,60,85])
 for(let [y,r,h,m] of [[57,19,3,metal('#ffc52b')],[65,12,13,black],[75,11,9,red],[83,18,10,red],[88,16,3,red]])cyl(stop,163,y,148,r,h,m)
 const start=part('P12',[12,76,82]),panel=part('P13',[-36,96,68])
 for(let [x,col,g] of [[108,metal('#1eb777'),start],[68,blue,panel],[30,white,panel]]){
  cyl(g,x,57,148,12,3,bright);cyl(g,x,60,148,10,5,black);cyl(g,x,64,148,9,4,col)
 }
 box(panel,-12,58,148,36,5,23,rubber);label(panel,' X   0.0 ',-12,60.6,148,31,13,'y','#4de0ec')
 box(shell,208,85,0,4,138,240,iron,2)
 let dcdc=part('P02',[103,66,-70]),drv=part('D06',[95,0,-75])
  for(let [g,y,z,col] of [[drv,55,-67,'#6d4088'],[dcdc,112,-67,'#116e62']]){
   box(g,216,y,z,2,37,62,metal(col),1)
   for(let j of [-1,1]){
    box(g,220,y,z+j*24,7,29,9,blue)
    for(let i=-1;i<2;i++)cyl(g,224,y+8*i,z+j*24,2.6,.5,bright,'x')
   }
   box(g,218,y,z,3,24,28,black)
   for(let i=-4;i<=4;i++)box(g,224,y,z+i*3,12,23,1.5,steel)
   cyl(g,224,y+11,z-17,4,14,black,'x');cyl(g,231,y+11,z-17,3.9,.5,steel,'x')
  }
  // Logic header on the driver carrier takes STEP, DIR, GND and WAKE from J5.
  box(drv,222,74.8,-67,4.6,2.6,13,mint,1)
  for(let i=0;i<4;i++)box(drv,222,78,-71.8+i*3.2,.8,3.6,.8,gold)
  box(drv,230.6,55,-67,.6,11,28,black);label(drv,'DRV8825',231,55,-67,22,5.5,'x','#ffd9c8')
  box(dcdc,230.6,112,-67,.6,11,28,black);label(dcdc,'5.1 V',231,112,-67,14,5.5,'x','#ffe9b8')
  const dc=part('P01',[0,-28,-133]),sw=part('P04',[98,32,96])
  box(dc,102,40,-165,54,48,48,dark,3);cyl(dc,102,40,-190,11,8,black,'z');cyl(dc,102,40,-194,7,3,gold,'z')
  box(sw,24,70,-176,22,64,3,iron,1);box(sw,24,86,-166,18,28,20,black,2);box(sw,24,101.5,-166,12,5,15,red,2)
  const seat=part('P10',[0,85,-100])
  box(seat,24,37,-163,90,42,55,dark,3)
  for(let i=0;i<6;i++){
  let fuse=part(['P06','P07','P08','P08','P08','P09'][i],[(i-3)*10,152,-116])
  let x=i*14-11
  if(i===3||i===4){box(fuse,x,58,-160,11,.5,23,black);continue}
  box(fuse,x,63,-160,11,15,23,[red,blue,gold,red,mint,white][i],1.5)
  for(let s of [-1,1])box(fuse,x,53,-160+6*s,3,11,4,bright)
 }
  let loom=part('P11',[30,-28,-80]),signal=part('P14',[111,-32,50]),data=part('P03',[-42,-35,-76])
  // Harness. Cable ends follow the 接线约定 in 工程说明.md; each run is tagged with the demo groups that show it.
  const cable=(g,pts,r,m,tag)=>{let o=tube(g,pts,r,m,Math.max(30,pts.length*12));o.userData.wire=tag;return o}
  if(detail){
   // 12 V feed: P01 socket → P06 main fuse → P04 main switch → fuse-seat bus
   cable(loom,[[102,68,-165],[70,76,-156],[10,78,-152],[-18,64,-160]],2.6,red,'power')
   cable(loom,[[-4,66,-160],[2,80,-161],[14,86,-166]],2.6,red,'power')
   cable(loom,[[34,86,-166],[44,80,-161],[45,70,-160]],2.6,red,'power')
   // Motor branch: P07 → E-stop NC1 → D06 VMOT; D06 → NEMA 17 four-wire cable
   cable(loom,[[10,64,-160],[6,92,-176],[120,104,-182],[196,92,-150],[200,80,-20],[198,60,90],[190,50,118],[163,44,118],[163,50,146]],2.2,red,'power')
   cable(loom,[[170,50,146],[170,44,118],[200,38,110],[226,36,100],[236,34,60],[240,34,-30],[230,48,-45],[224,55,-43]],2.2,red,'power')
   cable(loom,[[224,55,-91],[236,50,-115],[236,30,-196],[180,26,-200],[-170,26,-200],[-238,60,-180],[-238,400,-170],[-234,410,100],[-215,400,132],[-200,392,118]],2.8,black,'power motion')
   // Regulator branch: P08 → P02 12 V in; 5.1 V out → J1 and the V02 display
   cable(loom,[[24,64,-160],[40,92,-178],[120,114,-184],[190,120,-150],[222,122,-118],[226,114,-96],[224,112,-91]],2.2,red,'power')
   cable(loom,[[224,112,-43],[234,116,-26],[236,120,-4],[230,120,7],[228,119,7]],2,amber,'power')
   cable(loom,[[226,108,-43],[240,100,-30],[248,60,-30],[248,24,40],[238,22,126],[212,22,132],[160,22,134],[-60,22,136],[-120,22,146],[-150,26,152]],2,amber,'power')
   // Sense branch: P09 → J10
   cable(loom,[[66,64,-160],[90,86,-176],[160,94,-176],[210,86,-150],[228,72,-118],[248,70,-100],[248,100,-10],[240,108,-6],[228,107,-1]],1.4,grey,'power')
   // Motion control: J5 → D06 logic header; left and right limit switches → J3 / J4
   cable(signal,[[228,57,66],[236,52,40],[240,46,-10],[236,60,-40],[230,74,-60],[222,79,-67]],1.6,cyan,'motion')
   cable(signal,[[184,436,-132],[200,420,-128],[206,300,-126],[204,110,-110],[198,70,-40],[194,60,50],[196,58,124],[212,62,126],[226,70,110],[232,96,96],[228,96,88]],1.6,cyan,'motion')
   cable(signal,[[-184,436,-132],[-196,420,-128],[-205,300,-126],[-205,110,-110],[-200,60,-110],[-200,30,-126],[0,28,-126],[190,30,-120],[196,50,-40],[196,56,124],[212,68,128],[222,82,118],[228,104,102],[228,110,88]],1.6,cyan,'motion')
   // Start and safety: P12 → J6, P13 keys → J7, OLED → J8, E-stop NC2 → J9, J11 → V09 fill light
   cable(signal,[[108,55,146],[108,40,146],[150,40,146],[194,42,134],[212,44,132],[230,58,120],[236,70,108],[232,78,94],[228,81,88]],1.5,green,'start')
   cable(signal,[[68,55,146],[68,36,146],[150,36,146],[194,36,126],[210,44,128],[230,56,114],[236,66,102],[232,72,94],[228,72,88]],1.5,blue,'start')
   cable(signal,[[-12,56,148],[-12,30,146],[150,30,146],[194,30,120],[214,46,126],[234,62,108],[240,84,96],[242,96,40],[242,98,-10],[236,96,-12],[228,95,-1]],1.4,white,'start')
   cable(signal,[[163,56,148],[163,40,140],[176,38,118],[206,42,112],[232,66,106],[242,80,40],[242,78,-10],[236,78,-12],[228,78,-1]],1.5,red,'start')
   cable(signal,[[228,58,8],[244,54,-20],[250,48,-125],[242,42,-176],[216,100,-178],[214,300,-176],[210,420,-176],[200,428,-174]],1.6,amber,'start')
   cable(signal,[[50,430,-140],[52,400,-60],[50,370,-10],[48,366,-26]],1.6,amber,'start')
   for(let y of [100,200,300,356])box(trim,-214,y,140,23,6,21,rubber,1)
   tube(data,[[229,131,43],[222,151,28],[187,116,-86],[123,81,-124],[-54,49,-115],[-99,35,-132]],2.6,black)
  }else{
   box(loom,95,28,-145,153,8,8,black);box(signal,200,40,120,60,6,6,rubber);box(data,49,30,-108,304,5,5,rubber)
  }
  globalThis.addElectronics(T,root,part,detail)
 for(let g of parts){
  g.userData.base=g.position.clone();pack(g)
  g.traverse(o=>{if(o.isMesh){o.castShadow=detail&&!o.material.transparent;o.receiveShadow=true;o.userData.owner=g}})
 }
 if(!detail){
  let fixed=chunk(root,0,0,0),slide=chunk(root,0,0,0)
  for(let g of parts)(moving.includes(g)?slide:fixed).add(g)
  pack(fixed);pack(slide)
  return {root,parts,setX:x=>slide.position.x=x}
 }
  return {root,parts,setX:x=>{for(let g of moving)g.position.x=x}}
}
// Parts kept solid by each wiring-demo group. Cable meshes carry their own tags.
const wireGroups={
 power:{ids:['PCB','P01','P04','P05','P06','P07','P08','P09','P10','P11','P02','D06','D01','V02'],
  text:'适配器 12 V → P01 插座 → P06 总保险 → P04 总开关 → 保险座分配。电机支路 P07 → 急停 NC1 → D06 VMOT → 步进电机；稳压支路 P08 → P02 → 5.1 V 供 J1 与显示屏；采样支路 P09 → J10。'},
 motion:{ids:['PCB','P14','D06','D01','D05'],
  text:'主板 J5 输出 STEP、DIR、GND、WAKE → D06 DRV8825 → 四相线驱动 NEMA 17。左、右限位回到 J3 / J4，电机电流不经过主板。'},
 start:{ids:['PCB','P12','P13','P05','V09','P14'],
  text:'P12 启动按钮 → J6 → U2 反相 → GP7；P13 回零、复测 → J7，状态屏 → J8；急停 NC2 → J9 置 STOP；J11 经 JP1 许可驱动 V09 补光。'}
}
 window.XQR={robot,box,cyl,tor,mesh,metal,paint,label,pack,tube,wireGroups}
})();
