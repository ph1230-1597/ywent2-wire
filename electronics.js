// Three.js r160. Units in mm. TJ02 placement and pad orientation from Rev A.
(function(){
'use strict';
globalThis.addElectronics = function(T, robot, part, detail=true){
 const PI=Math.PI, F=PI/2;
 const mat=(c,m=.06,r=.54)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
 const solder=mat(0xc9d1d4,.6,.35), steel=mat(0xafbabf,.53,.42),steelDark=mat(0x727c85,.54,.47),
 brass=mat(0xe4ac4d,.47,.32),gold=mat(0xf2c567,.48,.34),cu=mat(0xd37c37,.51,.33),
 ic=mat(0x252a2c,.09,.68),blk=mat(0x10171b,.01,.59), rubber=mat(0x161d22,.03,.74),gap=mat(0x070c0f,0,.87),
 pcb=mat(0x066249,.11,.47),piGreen=mat(0x168359,.07,.55),edge=mat(0x224b3f,.11,.66),tin=mat(0xf3f0dc,.2,.5), 
 dark=mat(0x2d3740,.25,.48),blue=mat(0x1383c2,.12,.48),cyan=mat(0x0498b3,.09,.47),red=mat(0xcb3932,.06,.51), 
 tan=mat(0xc5a27c,.06,.49),amber=mat(0xe89424,.09,.44),white=mat(0xe6e9e1,.02,.44),
 ind=mat(0x444d56,.32,.5),led=mat(0x9bed8b,.12,.3);
 led.emissive.set(0x65d64a);led.emissiveIntensity=.7;
 const ctrl=[118,35,55], pi=[-1,75,0],drive=[12,56,-18], buck=[12,56,18], imu=[0,92,23];
 function group(p,x=0,y=0,z=0,rot=0){
  let g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;p.add(g);return g;
 }
 function section(id,delta,ref,x,y,z,rot=0){
  return group(part(id,delta.slice(),ref),x,y,z,rot)
 }
 function mesh(p,g,m,x,y,z){
  let obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.castShadow=detail;obj.receiveShadow=true;p.add(obj);return obj;
 }
 const cube=new T.BoxGeometry(1,1,1), cyMap={};
 function box(p,m,x,y,z,w,h,d){
  let a=mesh(p,cube,m,x,y,z);a.scale.set(w,h,d);return a;
 }
 function cyl(p,m,x,y,z,r,h,n=16){
  if(!cyMap[n])cyMap[n]=new T.CylinderGeometry(1,1,1,n);
  const a=mesh(p,cyMap[n],m,x,y,z);a.scale.set(r,h,r);return a;
 }
 function stamp(p,w,d,x,y,z,m,bottom=false){
  const a=mesh(p,new T.PlaneGeometry(w,d),m,x,y,z);
  a.rotation.x=bottom?F:-F;
  if(bottom)a.rotation.z=PI;
  a.castShadow=false;return a;
 }
 function texMat(t){
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
   return new T.MeshStandardMaterial({map:t,metalness:.09,roughness:.59});
 }
 function imageMat(url){
  const tex=new T.TextureLoader().load(url,()=>{globalThis.dispatchEvent?.(new Event('board-ready'))});
  return texMat(tex)
 }
 // Board artwork on non-custom modules uses local silkscreen and stylized solder mask traces.
 function art(w,d,fill,labels,seed=1){
  if(!globalThis.document)return null;
  const c=document.createElement('canvas');c.width=Math.round(w*16);c.height=Math.round(d*16);
  const cx=c.getContext('2d');if(!cx)return null;cx.scale(16,16);
  cx.fillStyle=fill;cx.fillRect(0,0,w,d);cx.translate(w/2,d/2);
  const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return(seed>>>4)/268435456};
  cx.lineCap='round';cx.lineJoin='round';cx.lineWidth=.16;
  cx.save();cx.beginPath();cx.rect(-w/2+.8,-d/2+.8,w-1.6,d-1.6);cx.clip();
  for(let k=0;k<Math.round(w*d/150);k++){
    const x=(rnd()-.5)*w,z=(rnd()-.5)*d,dx=(rnd()-.5)*22,dz=(rnd()-.5)*17;
    cx.strokeStyle=rnd()>.4?'rgba(135,215,168,.23)':'rgba(8,27,27,.19)';
    for(let i=0;i<5;i++){
     const zz=z+i*.48;
     cx.beginPath();cx.moveTo(x,zz);cx.lineTo(x+dx,zz);cx.lineTo(x+dx+Math.abs(dz),zz+dz);
     cx.lineTo(x+dx+Math.abs(dz)+7,zz+dz);cx.stroke();
     cx.fillStyle='#9aaf80';cx.beginPath();cx.arc(x,zz,.18,0,2*PI);cx.fill();
    }
  }
  cx.restore();
  cx.lineWidth=.085;cx.strokeStyle='rgba(255,255,255,.6)';cx.strokeRect(-w/2+.4,-d/2+.4,w-.8,d-.8);
  for(const [s,x,z,size,angle=0] of labels){
   cx.save();cx.translate(x,z);cx.rotate(angle);cx.textAlign='center';cx.textBaseline='middle';
   cx.fillStyle='rgba(255,255,242,.93)';cx.font='bold '+size+'px Arial, sans-serif';cx.fillText(s,0,0);cx.restore();
  }
  return texMat(new T.CanvasTexture(c));
 }
 function board(p,w,d,h,m,top,bot){
  box(p,m,0,h/2,0,w,h,d);
  if(top)stamp(p,w,d,0,h+.018,0,top);
  if(bot)stamp(p,w,d,0,-.018,0,bot,true);
 }
 // Nut driver slot and contrast washer make the screws visible at every viewing angle.
 const fasteners=detail ? part('M05',[0,28,0]) : null;
 function mounting(boardGroup,x,z,h=1.6,gap=7,r=1.35){
   const p=group(fasteners,...boardGroup.position.toArray());p.quaternion.copy(boardGroup.quaternion);
   cyl(p,brass,x,-gap/2,z,r*1.35,gap,6);cyl(p,steel,x,h+.18,z,r*1.84,.38,24);
   cyl(p,steelDark,x,h+.73,z,r*1.42,.94,22);cyl(p,steel,x,h+1.2,z,r*1.15,.15,22);
   cyl(p,ic,x,h+1.28,z,r*.71,.08,6);
 }
 function solderTip(p,x,z,hh=.65){
  cyl(p,solder,x,-.25,z,.68,.5,10);box(p,gold,x,-hh/2,z,.57,hh,.57);
 }
 function header(p,x,y,z,count,horiz=true,rows=1,skip=-1,base=blk){
  const along=(count-1)*2.54, across=(rows-1)*2.54;
  box(p,base,x+(horiz?along:across)/2,y+1.21,z+(horiz?across:along)/2,horiz?along+2.49:across+2.49,2.42,horiz?across+2.49:along+2.49);
  for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
   const xx=x+2.54*(horiz?i:j),zz=z+2.54*(horiz?j:i);
   if(i===skip){box(p,gap,xx,y+2.44,zz,.83,.1,.83);continue}
   box(p,gold,xx,y+5.24,zz,.63,5.9,.63);
   box(p,brass,xx,y+8.26,zz,.46,.21,.46);
   solderTip(p,xx,zz,1.47);
  }
 }
 function chip(p,x,y,z,w,d,h,leads=0){
  box(p,ic,x,y+h/2,z,w,h,d);box(p,blk,x,y+h+.021,z,w*.89,.058,d*.88);
  cyl(p,steelDark,x-w*.33,y+h+.065,z-d*.32,Math.min(w,d)*.056,.058,10);
  if(leads)for(let i=0;i<leads;i++)for(let s of [-1,1]){
   const zz=z+(i-(leads-1)/2)*d/leads;
   box(p,solder,x+s*(w/2+.41),y+.2,zz,.88,.37,Math.min(.5,d/(leads*2)));
  }
 }
 function smd(p,x,y,z,metal=solder,body=tan,scale=1){
  box(p,metal,x,y+.28*scale,z,2.03*scale,.56*scale,1.22*scale);
  box(p,body,x,y+.335*scale,z,1.38*scale,.64*scale,1.24*scale);
 }
 function cap(p,x,y,z,r=2.6,h=7.9,m=ic){
   cyl(p,m,x,y+h/2,z,r,h,22);cyl(p,solder,x,y+h,z,r*.91,.21,22);
   box(p,steelDark,x,y+h+.13,z,r*1.23,.07,.21);box(p,steelDark,x,y+h+.13,z,.21,.07,r*1.23);
   box(p,white,x-r+.04,y+h/2,z,.1,h*.85,r*.53);
 }
 function terminal(p,x,y,z,n,rot=0,col=blue){
   const v=group(p,x,y,z,rot);for(let i=0;i<n;i++){
     const X=(i-(n-1)/2)*5.08;
     box(v,col,X,4.62,0,4.99,9.25,7.35);box(v,col,X,8.8,-.83,4.99,1.98,5.5);
     box(v,gap,X,4.31,3.69,3.47,4.27,.09);box(v,brass,X,4.24,3.75,2.9,3.27,.09);
     box(v,gap,X,4.38,3.8,2.35,2.63,.06);cyl(v,blk,X,9.80,-.89,1.81,.1,18);
     cyl(v,solder,X,9.93,-.89,1.55,.28,18);box(v,steelDark,X,10.12,-.89,2.75,.1,.37).rotation.y=.48;
   }
 }
 function wire(p,m,points,r){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  return mesh(p,new T.TubeGeometry(curve,Math.max(14,points.length*5),r,10,false),m,0,0,0)
 }
 // Coordinates in the custom PCB's own frame are top view with +z pointing down the sheet.
 const frame=(id,ref,delta=ctrl)=>{
   const m=part(id,delta.slice(),ref)
   const group3d=new T.Group();m.add(group3d);group3d.position.set(219,87,43)
   group3d.rotation.order='YXZ';group3d.rotation.y=F;group3d.rotation.x=F
   return group3d
 }
 const control=frame('PCB')
 if(!detail){box(control,pcb,0,.8,0,100,1.6,76);box(control,piGreen,0,10,-9,21,3,51);return}
 board(control,100,76,1.6,edge,
   globalThis.boardURL?imageMat(globalThis.boardURL):art(100,76,'#0c5447',[['TJ02-A',4,25,2.5]]),
   globalThis.boardBackURL?imageMat(globalThis.boardBackURL):null);
 for(let x of [-46,46])for(let z of [-34,34])mounting(control,x,z,1.6,9,1.6);
 const IC=frame('U2','U2');
 chip(IC,-27,1.6,-13.59,3.9,8.65,1.64);
 for(let s of [-1,1])for(let i=0;i<7;i++){
   const z=-17.4+1.27*i;
   box(IC,solder,-27+s*2.4,1.79,z,1.44,.37,.44);
   box(IC,solder,-27+s*2.06,2.16,z,.32,.99,.44);
 }
 const fet=frame('Q1','Q1');
 chip(fet,22.15,1.6,23,1.36,2.92,1.1);
 for(let [x,z] of [[21,22.05],[21,23.95],[23.3,23]])box(fet,solder,x,1.86,z,1.06,.51,.47);
 const fuse=frame('F1','F1');
 box(fuse,solder,27,2.01,-32,4.88,.82,3.22);box(fuse,amber,27,2.19,-32,3.36,.98,3.21);
 box(fuse,tin,27,2.701,-32,1.7,.055,.2);
 const schottky=frame('D1','D1');
 box(schottky,solder,16,1.98,-30.86,5.43,.76,1.7);
 box(schottky,ic,16,2.68,-30.86,4.31,2.08,2.69);box(schottky,white,14.65,3.75,-30.86,.61,.075,2.61);
 const positions = [["J2", -26, -32.7, 3, true], ["J1", 36, -32, 2, true], ["C1", 27, -25, 2, true], ["C2", 16, -23.24, 2, true], ["J10", 44, -20, 2, false], ["R9", 30, -17, 2, false], ["R10", 22, -13, 2, false], ["C4", 15.5, -12, 2, false], ["J3", -45, -23, 4, false], ["J4", -45, -9, 4, false], ["C3", -23.4, -21.3, 2, true], ["J6", -45, 6, 2, false], ["R5", -34, 2, 2, true], ["J7", -45, 15, 3, false], ["R6", -33, 13, 2, true], ["R7", -33, 19, 2, true], ["R8", -20, -3, 2, true], ["J5", -23, 30, 6, true], ["R1", -23.2, 22, 2, false], ["R2", -18.75, 22, 2, false], ["R3", -14.3, 22, 2, false], ["R4", -9.85, 22, 2, false], ["J8", 44, -8, 4, false], ["J9", 44, 9, 2, false], ["JP1", 29, 19, 2, true], ["J11", 35, 29, 2, true], ["R11", 13.5, 18, 2, true], ["R12", 15, 26, 2, false]];
 for(const [ref,x,z,n,hor] of positions){
   if(ref[0]==='J'){
    const e=frame('J1–J11、JP1',ref);
    header(e,x,1.6,z,n,hor,1,ref==='J5'?2:-1,blk);
   }else{
    const id=ref[0]==='C'?(ref==='C1'?'C1':'C2–C4'):(+ref.slice(1)<=8?'R1–R8':['R9','R12'].includes(ref)?'R9、R12':ref);
    const e=group(frame(id,ref),x,1.61,z,hor?0:F);
    smd(e,0,0,0,solder,ref[0]==='C'?tan:ic);
    if(ref[0]==='R'){
      box(e,white,0,.687,0,.51,.025,.12);box(e,white,0,.687,-.27,.44,.025,.11);
    }
   }
 }
 // The light enable jumper is fitted in the assembled reference; remove it before bench testing.
 const jumper=frame('JP1帽',undefined,[145,35,55]);
 box(jumper,red,30.27,7.59,19,5.15,6.94,2.61);
 box(jumper,red,30.27,10.78,19,5.43,1.03,2.96);
 box(jumper,tin,30.27,11.32,19,2.98,.13,.4);
 const sockets=frame('U1座');
 for(let x of [-8.89,8.89]){
  box(sockets,blk,x,5.83,-9.27,2.49,8.46,50.8);
  for(let i=0;i<20;i++){
    const z=-33.4+2.54*i;
    box(sockets,brass,x,10.07,z,1.28,.05,1.31);
    box(sockets,gap,x,10.11,z,.91,.05,.91);
    solderTip(sockets,x,z,1.73);
  }
 }
 const pico=group(frame('U1','U1',[178,35,55]),0,12.6,-9.27);
 board(pico,21,51,1.04,piGreen,art(21,51,'#0b885f',[
   ['PICO H',0,-7.1,1.47],['Raspberry Pi',0,13.6,1.39],['RP2040',0,15.5,1.13],
   ['BOOTSEL',0,-17,1.03],['SWD',0,20,1.04]],13));
 for(let x of [-8.89,8.89]){
  box(pico,blk,x,-1.26,0,2.41,2.52,50.8);
  for(let i=0;i<20;i++){
    const z=-24.13+2.54*i;
    box(pico,brass,x,-4.9,z,.57,5.1,.57);
    cyl(pico,solder,x,1.12,z,.85,.17,10);box(pico,gold,x,1.47,z,.58,.6,.58);
  }
 }
 const soc=group(pico,0,1.06,0,PI/4);chip(soc,0,0,0,7,7,1.06);
 for(let s of [-1,1])for(let k=0;k<11;k++){
  box(soc,solder,s*3.58,.18,k*.53-2.65,.62,.29,.23);
  box(soc,solder,k*.53-2.65,.18,s*3.58,.23,.29,.62);
 }
 cyl(soc,steelDark,0,1.17,0,1.34,.08,15);
 chip(pico,1.7,1.06,8.66,3.37,3.57,1.27,4);
 for(let k=0;k<5;k++)smd(pico,-4.63,1.06,5.9+k*1.26,solder,k%2?ic:tan,.69);
 box(pico,steel,0,2.57,-23.26,7.38,3.03,5.48);
 box(pico,blk,0,2.57,-26.03,6.45,2.1,.17);box(pico,solder,0,2.41,-26.14,4.23,.6,.12);
 box(pico,solder,0,1.68,-13.82,4.05,1.19,3.43);cyl(pico,white,0,2.68,-13.82,1.53,1.03);
 box(pico,led,-5.21,1.5,-21.75,1.67,.77,2.62);box(pico,white,0,2.65,23.12,6.45,3.19,4.26);
 box(pico,ic,0,2.82,25.26,4.8,1.65,.12);

};
})();
