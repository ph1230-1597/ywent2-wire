/* TJ02-A | Portable practice engine. Millimetres and simulated seconds.
   Each object is defined independently from the optical observations used to estimate it.
   No browser APIs are required. Exposes globalThis.TJLab for the viewer and for tests. */
(()=>{
'use strict'
const {PI,abs,max,min,sqrt,sin,cos,floor,hypot,atan2}=Math
const WT=[.2,.3,.5], FOCAL=1280*1.2, PERIOD=16, HIGH=350, BASE=94, STEP=.5
const SPACING=135, OFFSET=15, SHIFTS=[-OFFSET,OFFSET]
// One observation comprises both projector positions. Timings are assumptions.
const POSITION=5, CAPTURE=19, MOVE=3, RECON=10, INTEGRATE=6
const RIGHT=CAPTURE+MOVE, PROCESS=RIGHT+CAPTURE, PAIR=PROCESS+RECON+INTEGRATE
const stationTime=n=>POSITION+PAIR*n+MOVE*(n-1)
const tweenX=(a,b,f)=>a+(b-a)*f*f*(3-2*f)
const letter=i=>'ABC'[i]
function random(seed){
 let n=seed>>>0
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}
}
function targets(seed=1){
 const r=random(seed),pick=(a,b)=>a+floor(r()*(b-a+1))
 const make=(i,kind,w,d,h)=>({i,group:letter(i),station:(i-1)*SPACING,kind,w,d,h,weight:WT[i]})
 let a
 // All dimensions 50…120, analytic volumes 50,000…800,000 mm³.
 const s=pick(80,98),h=pick(66,97),u=pick(75,97)
 switch((seed-1)%7){
 case 0:a=make(0,'圆柱',s,s,h);a.volume=PI*s*s*h/4;break
 case 1:a=make(0,'六棱柱',s,s*sqrt(3)/2,h);a.volume=3*sqrt(3)*s*s*h/8;break
 case 2:a=make(0,'圆锥',s,s,h);a.volume=PI*s*s*h/12;break
 case 3:a=make(0,'三棱锥',s,u,h);a.volume=s*u*h/6;break
 case 4:a=make(0,'四棱锥',s,u,h);a.volume=s*u*h/3;break
 case 5:a=make(0,'长方体',s,70,h);a.volume=s*70*h;break
 default:{
   // A cap no higher than a hemisphere has a single-valued upper surface.
   let b=pick(105,118),j=pick(50,floor(b/2))
   a=make(0,'球冠体',b,b,j);a.radius=(b*b/4+j*j)/(2*j);a.volume=PI*j*(3*b*b/4+j*j)/6
 }}
 const b=make(1,'台阶槽孔组合体',pick(92,108),pick(68,84),pick(60,76))
 Object.assign(b,{rise:pick(10,17),slotW:pick(18,22),slotD:pick(37,50),slotH:pick(3,5),r:pick(9,13),holeH:pick(3,5)})
 // Left third is raised; groove and blind hole are cut into the lower portion.
 b.volume=b.w*b.d*(b.h-b.rise*2/3)-b.slotW*b.slotD*b.slotH-PI*b.r*b.r*b.holeH
 const c=make(2,'自由曲面体',pick(88,110),pick(78,96),pick(58,70))
 Object.assign(c,{wave:pick(15,21),wave2:pick(7,10),phase:2*PI*r()})
 c.volume=c.w*c.d*c.h // both periodic terms integrate to zero
 return [a,b,c]
}
// Local origin is the footprint centre. The result is a height above the sample bed.
function height(p,x,z){
 const {w,d,h}=p,xx=abs(x)*2/w,zz=2*z/d
 if(xx>1||abs(zz)>1)return 0
 switch(p.kind){
 case '圆柱':return xx*xx+zz*zz<=1?h:0
 case '六棱柱':return xx+.5*abs(zz)<=1?h:0
 case '圆锥':return max(0,h*(1-hypot(xx,zz)))
 case '四棱锥':return h*(1-max(xx,abs(zz)))
 case '三棱锥':return h*max(0,1-max(-zz,2*xx+zz))
 case '球冠体':return xx*xx+zz*zz>1?0:max(0,h-p.radius+sqrt(max(0,p.radius*p.radius-x*x-z*z)))
 case '台阶槽孔组合体':
   if(x< -w/6)return h
   if(2*abs(x)<p.slotW&&2*abs(z)<p.slotD)return h-p.rise-p.slotH
   if((x-w/3)**2+z*z<p.r**2)return h-p.rise-p.holeH
   return h-p.rise
 case '自由曲面体':return h+p.wave*sin(2*PI*x/w)*cos(PI*z/d)+p.wave2*cos(2*PI*z/d+p.phase)
 default:return h
 }
}
const gray=n=>n^(n>>1)
function ungray(g){g^=g>>1;g^=g>>2;g^=g>>4;return g}
// Ideal Gray code + noisy 4-step phase demodulation. A coarse estimate based
// on the rectified camera pair resolves wrap at each period boundary.
function decode(pixel,rng,coarse=pixel){
 const period=floor(pixel/PERIOD), g=gray(period)
 const phase=2*PI*(pixel/PERIOD-period)
 const c=90*cos(phase),s=90*sin(phase)
 const a=atan2(2*s+(rng()-rng())*1.6,2*c+(rng()-rng())*1.6)
 let frac=(a<0?a+2*PI:a)/(2*PI)
 const rough=coarse/PERIOD-ungray(g)
 if(frac<.01&&rough>.9)frac+=1
 if(frac>.99&&rough<.1)frac-=1
 return PERIOD*(ungray(g)+frac)
}
// The projector is rolled 90 degrees. Its long u axis follows +Z and the
// short v axis follows -X. Both rectified camera rays use world Z.
function triHeight(u,q,side){return HIGH-side*BASE/((u-640)/FOCAL-q)}
function measure(p,seed,observation=0){
 const r=random(seed*131071+p.i*809+observation*107+43),a=STEP
 // A uniform raster with sub-cell registration uncertainty and an imperfect
 // common scale and zero plane. Treat support/visibility and Gray bits as ideal.
 const x0=(r()-.5)*a,z0=(r()-.5)*a
 const areaScale=(1+(r()-.5)*.002)**2,zero=(r()-.5)*.28
 let sum=0,count=0,overlap=0,unseen=0
 const perPosition=[0,0]
 for(let j=-120;j<120;j++)for(let i=-120;i<120;i++){
  const x=(i+.5)*a+x0,z=(j+.5)*a+z0,y=height(p,x,z)
  if(y<=0)continue
  const range=HIGH-y,u=640+FOCAL*z/range
  let hits=0,heights=0
  for(let k=0;k<2;k++){
   const dx=x-SHIFTS[k],v=360-FOCAL*dx/range
   if(u<0||u>=1280||v<0||v>=720)continue
   const q1=(z-BASE)/range+(r()-.5)*.00008,q2=(z+BASE)/range+(r()-.5)*.00008
   const roughU=640+FOCAL*(q1+q2)/2,roughV=360-FOCAL*(dx/range+(r()-.5)*.00008)
   const uu=decode(u,r,roughU),vv=decode(v,r,roughV)
   if(abs(vv-roughV)>.2)continue
   const y1=triHeight(uu,q1,1),y2=triHeight(uu,q2,-1)
   if(abs(y1-y2)>.4)continue
   heights+=(y1+y2)/2;hits++;perPosition[k]++
  }
  // A station cell contributes one area only, even when both views see it.
  if(!hits){unseen++;continue}
  if(hits===2)overlap++
  sum+=max(0,heights/hits+zero);count++
 }
 return {volume:sum*a*a*areaScale,count,overlap,unseen,perPosition}
}
const rounded=(n,k)=>Math.round((n+Number.EPSILON)*10**k)/10**k
const median=values=>values.slice().sort((a,b)=>a-b)[values.length>>1]
function score(measured,reference){
 for(const arr of [measured,reference])if(arr.length!==3||arr.some(x=>!Number.isFinite(x)||x<=0))throw Error('请提供三件有效体积')
 const values=measured.map(x=>rounded(x,1))
 const errors=values.map((v,i)=>abs(v-reference[i])/reference[i])
 const terms=errors.map((e,i)=>e*WT[i]),raw=terms.reduce((a,b)=>a+b,0),P=rounded(raw,2)
 return {values,errors,terms,raw,P,valid:P<1}
}
function compare(a,b){return a.P-b.P||a.terms[2]-b.terms[2]||a.terms[1]-b.terms[1]||a.terms[0]-b.terms[0]}
function clock(t){
 const whole=floor(t+1e-8)
 return [floor(whole/60),whole%60].map(v=>String(v).padStart(2,'0')).join(':')
}
class Match{
 constructor(seed=1,mode='regular',pilot='auto'){
  this.seed=seed;this.mode=mode;this.pilot=pilot;this.samples=targets(seed)
  this.n=mode==='repeat'?3:1;this.index=0;this.x=this.samples[0].station-OFFSET;this.time=0
  this.finished=false;this.result=null;this.active=false;this.pending=0
  this.readings=[null,null,null];this.passes=[0,0,0];this.events=[]
  this.log('抽取完成，三件样品已就位')
 }
 get remaining(){return max(0,600-this.time)}
 get complete(){return this.readings.filter(Boolean).length}
 get progress(){return this.active?this.age/stationTime(this.n):this.complete/3}
 get cycle(){return this.active?this.buffer.length:0}
 get pairTime(){return this.active?this.age-POSITION-this.cycle*(PAIR+MOVE):-POSITION}
 get moving(){const t=this.pairTime;return this.active&&(t<0||(t>=CAPTURE&&t<RIGHT))}
 get reconstruction(){return this.active?min(1,(this.pairTime-PROCESS)/RECON):-1}
 get shot(){return !this.active||this.moving||this.pairTime>=PROCESS?-1:this.pairTime<RIGHT?0:1}
 get phase(){
  if(this.finished)return this.result?'已提交':'已超时'
  if(!this.active)return this.pending?'即将提交':this.complete===3?'等待提交':this.time?'等待触发':'准备就绪'
  const t=this.pairTime
  if(t<0)return this.cycle?'回左与消振':'定位与消振'
  if(this.moving)return '右移与消振'
  if(t>=PROCESS)return t<PROCESS+RECON?'双目重建':'融合积分'
  const f=this.frame
  return (this.shot?'右位':'左位')+(f<2?'黑白参考':f<28?'格雷码':'四步相移')
 }
 get frame(){
  if(this.shot<0)return -1
  const t=this.pairTime-this.shot*RIGHT
  return t<2?floor(t):2+floor(2*(t-2))
 }
 get frameNo(){return this.frame<0?-1:this.shot*36+this.frame+1}
 log(s){this.events.unshift(clock(this.finished?Math.round(this.time):this.time)+'　'+s);this.events.splice(14)}
 setPilot(v){
  this.pilot=v
  if(v==='manual')this.pending=0
  if(!this.active&&v==='auto'&&this.time&&!this.finished)this.next()
 }
 trigger(i){
  if(this.finished||this.active||!Number.isInteger(i)||i<0||i>2||this.remaining<=0)return false
  this.from=this.x;this.index=i;this.age=0;this.active=true;this.buffer=[];this.pending=0
  this.log(letter(i)+(this.readings[i]?' 类复测':' 类开始测量'))
  return true
 }
 next(){
  if(this.active||this.finished)return
  const i=this.readings.indexOf(null)
  if(i!==-1)this.trigger(i)
  else if(this.pilot==='auto'&&!this.pending)this.pending=3
 }
 submit(){
  if(this.finished||this.active||this.complete!==3||this.time>600)return false
  this.result=score(this.readings.map(a=>a.volume),this.samples.map(p=>p.volume))
  this.finished=true;this.pending=0;this.log('一次提交，模拟 P = '+this.result.P.toFixed(2));return true
 }
 step(dt){
  if(!Number.isFinite(dt)||dt<=0||this.finished)return
  // Finish each phase before advancing the next. Never let a coarsely sampled
  // render frame carry a measurement or a submission beyond 600 s.
  let left=min(dt,this.remaining)
  while(left>1e-9&&!this.finished){
   if(this.active){
    const i=this.index,p=this.samples[i],end=stationTime(this.buffer.length+1)
    const used=min(left,end-this.age)
    this.age+=used;this.time+=used;left-=used
    const t=this.pairTime,lo=p.station-OFFSET,hi=p.station+OFFSET
    if(t<0)this.x=this.cycle?tweenX(hi,lo,1+t/MOVE):tweenX(this.from,lo,this.age/POSITION)
    else this.x=t<CAPTURE?lo:t<RIGHT?tweenX(lo,hi,(t-CAPTURE)/MOVE):hi
    if(this.age>=end-1e-9){
     this.age=end
     const pass=measure(p,this.seed,this.passes[i]++)
     this.buffer.push(pass.volume)
     if(this.buffer.length===this.n){
      const volume=rounded(median(this.buffer),1)
      this.readings[i]={volume,values:this.buffer,count:pass.count,overlap:pass.overlap,frames:72*this.n}
      this.log(letter(i)+' 类 '+volume.toFixed(1)+' mm³')
      this.active=false
      if(this.pilot==='auto')this.next()
     }else this.log(letter(i)+' 类第 '+this.buffer.length+' 次完成')
    }
   }else if(this.pending){
    const used=min(left,this.pending);this.time+=used;left-=used;this.pending-=used
    if(this.pending<1e-9)this.submit()
   }else{this.time+=left;left=0}
  }
  if(!this.finished&&this.remaining<1e-8){
   this.time=600;this.finished=true;this.active=false;this.pending=0;this.log('时间到，未完成有效提交')
  }
 }
}
globalThis.TJLab={Match,targets,height,measure,score,compare,clock,triHeight,decode,gray,ungray,stationTime,
 optics:Object.freeze({f:FOCAL,offset:OFFSET,spacing:SPACING,high:HIGH,baseline:BASE})}
})()
