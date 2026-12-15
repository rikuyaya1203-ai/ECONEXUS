(()=>{
"use strict";
const $=id=>document.getElementById(id),WM=globalThis.WaterMeter,hasC=!!(globalThis.chrome&&chrome.storage&&WM);
const cv=$('c'),x=cv.getContext('2d');
const B=Uint8Array.from(atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/v8/AOD//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+///D/////5//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAH/j/+//////8PAAAAgB0AAHgAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAAAOD//wP8//////8BAACAfx4AAAAAAAAAAP4AAAAAAAAAAAAAAAAAAAAAAAA4+I73//n///////8AAAAAfwAAAAAAAAAAAAAfAAAAAAAAAAAAAAAAAAAAAOAQACDwP4D///////8BAAAAPAQAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAADzAgPP5H8D//////38AAAAAAAAAAAAA4AEAAAD+DwAAAAAAAAAAAAAAAAAAAIC/g7PfBwAA/v////8AAAAAAAAAAADgBwAAwP//PwAA4B8AAAAAAAAAAAAAAAAMAAB8AgAA+P////8AAAAAAAAAAABwAAAA/P//AwAAAAAAAAAAAAAAAAAAAP8Ahvc5OwAA8P///38AAAAAAAAAAAAcAADg////34cHAAcAAAAAAAAAAAAAgN9/xzf8RwAA4P///z8AAAAAAAAAAAAPAB7g//////8fgD8AAAAAAQAAAAAAAO//B3f8/wsA4P///z8AAAAAAAAAAAAPAG////////8f2f8HAAAAAAD4HwAAAAD4H/D4/38A4P///xMAAAAAAPAHAAAAgN//////////////DwAAAAD+///h/4//H+/Bg/8BwP7//w8AAAAAwP8fAAAAj9///////////////88/A+D///////8DB8TPB/4AAP///wAAAAAA8P//AwDjf77/////////////////DwD////////////vh/kPwP//BwAAAAAA/P//H/P//5//////////////////34H8////////////Afw/gP//AQAQAAAA/v8fH////+///////////////////vD///////////9fAPwYgP8PAOA/AAAA/+N/8P//////////////////////QID4///////////Pw/0DAP8HAMAfAACA//F//v////////////////////8/AAP4///////////BBPAHAP4HAAAAAADg//z///////////////////////9/AID///////////8AQ4ABAPwBAAAAAAD8P/7///////////////////////9fAMD//////////z8AwA8AAPgBAAAAAAD+H/7/////////////////////Of8BAID///z//////z8AwD8AAMABAAAAAAD+P/z///////////////////9/wH8AAAD8MwD//////x8AwH8MAAAAAAAAAAD+P2D///////////////////95cAAAAACAAwD8/////38AwP8eAAAAAAAAgAGcH/D//////////////////wEAOAAAAADADgDA/////38AgP8/AAAAAAAAwANAH/T//////////////////wAAfgAAAAAwAAAA//////8PgP8/AAAAAAAAwAFwD/7/////////////////PwAAfwAAAAAGAAAA//////8/wP//AAAAAAAAwAOwA/7/////////////////DwCAPwAAAIAAAAAA/v//////8///BwAAAAAAOAcgcP//////////////////HwAAHwAAAAAAAACA+P//////4///DwAAAAAAOA74/////////////////////wUADwAAAAAAAAAA8P//////4///DwAAAAAAGD///////////////////////wUAAwAAAAAAAAAA8P//////7///FwAAAAAAAB///////////////////////wUAAgAAAAAAAAAA0P//////////DAAAAAAAgOH//////////////////////w0AAAAAAAAAAAAAYP////////8xLAAAAAAAAPz//////////////////////wwAAAAAAAAAAAAAAP7//////38HfgAAAAAAgP///////////////////////wQAAAAAAAAAAAAAAP3///////8HUAAAAAAAAP7/////////////////////fwQAAAAAAAAAAAAAAP////////+XAAAAAAAAAPz///93/D/+////////////PwwAAAAAAAAAAAAAAP////////9/AAAAAAAAAPj//f9j/g/+////////////HwAAAAAAAAAAAAAAAP////////8MAAAAAAAAAPj/+P8B/Mf/////////////DwQAAAAAAAAAAAAAAP///////z8AAAAAAAAAcPzH8/8A8I//////////////Bx4AAAAAAAAAAAAAAP///////x8AAAAAAAAA+H+Aw/8AwA/+//////////9/AA8AAAAAAAAAAAAAAP///////x8AAAAAAAAA+D8Aj//w4R/8//////////8/AAAAAAAAAAAAAAAAAP///////wMAAAAAAAAA+B8wuE/+/z/+/////////98fAAMAAAAAAAAAAAAAAP///////wMAAAAAAAAA+A8wEMf//x/+/////////0cOAAMAAAAAAAAAAAAAAP7//////wEAAAAAAAAA+A8AAM7//x/8/////////wMOAAEAAAAAAAAAAAAAAP7//////wAAAAAAAAAA+AcABob//z/8/////////zccwAEAAAAAAAAAAAAAAPz//////wAAAAAAAAAAQOB/AAQ2/////////////x8c8AEAAAAAAAAAAAAAAPj//////wAAAAAAAAAAQPx/AAAA/////////////w8Y/gEAAAAAAAAAAAAAAPD/////fwAAAAAAAAAA4P8/AAAA/////////////w+EGwAAAAAAAAAAAAAAAMD/////HwAAAAAAAAAA8P9/AACA/////////////x/AAwAAAAAAAAAAAAAAAID/////DwAAAAAAAAAA+P//BwaA/////////////x/AAAAAAAAAAAAAAAAAAID9////BwAAAAAAAAAA/P//D3+E/////////////z9AAAAAAAAAAAAAAAAAAAD5////BwAAAAAAAAAA/P//f////////////////x8AAAAAAAAAAAAAAAAAAADy/x8GBgAAAAAAAAAA/P/////v/8///////////z8AAAAAAAAAAAAAAAAAAAD0/w8ABgAAAAAAAAAA/v////+//4///////////z8AAAAAAAAAAAAAAAAAAADu/wcADgAAAAAAAACA//////8f/x/+/////////x8AAAAAAAAAAAAAAAAAAACI/wcALAAAAAAAAADA//////8//z/g/////////w8AAAAAAAAAAAAAAAAAAACQ/wcACAAAAAAAAADg//////9//r+A/////////wcAAAAAAAAAAAAAAAAAAAAQ/wMAAAAAAAAAAADg//////9//n8cgP///////ycAAAAAAAAAAAAAAAAAAAAA/gMAAAAAAAAAAADw////////+P9/AP///////xEAAAAAAAAAAAAAAAAAAAAA/AMAHQAAAAAAAADw////////+P//APz/f///fxAAAAAAAAAAAAAAAAAAAAAA+AcAYAAAAAAAAAD4////////+f9/APz/B///BgAAAAAAAAAAAAAAAAAAAAAA/AccgAEAAAAAAADw////////8f9/AOD/B/5/AAAAAAAAAAAAAAAAAQAAAAAA+A8eADgAAAAAAADw////////4f8/AOD/Afw/BgAAAAAAAAAAAAAAAAAAAAAA8J8PAPwCAAAAAADw////////4/8fAOD/APw/AgAAAAAAAAAAAAAAAAAAAAAAgP8PAAAAAAAAAADw////////x/8HAOB/APx/ADAAAAAAAAAAAAAAAAAAAAAAAP4PAAAAAAAAAAD4////////h/8BAOA/APz/ADAAAAAAAAAAAAAAAAAAAAAAAID/AAAAAAAAAAD4////////j/8AAMAPAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD/AQAAAAAAAAD4////////nx8AAMAPAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAD4////////vwcAAIAPAMD/AcAAAAAAAAAAAAAAAAAAAAAAAADgAQAAAAAAAAD4////////fwAAAIAPAMD8AQABAAAAAAAAAAAAAAAAAAAAAADAAAgAAAAAAADw////////f2AAAAAPAID4AUACAAAAAAAAAAAAAAAAAAAAAADAAe9TAAAAAADg/////////34AAAAPAEBwAAgAAAAAAAAAAAAAAAAAAAAAAAAAE+9/AAAAAADA/////////38AAAAXAEAgAAQCAAAAAAAAAAAAAAAAAAAAAAAAz///AAAAAACA/////////z8AAAASAMAAAIACAAAAAAAAAAAAAAAAAAAAAAAAyP//AQAAAACA/////////z8AAAAwAIAAAEAHAAAAAAAAAAAAAAAAAAAAAAAAgP//AwAAAAAA/v///////x8AAAAwAAADAAMBAAAAAAAAAAAAAAAAAAAAAAAAwP//fwAAAAAA/A/+/////x8AAAAAAAAHAAcAAAAAAAAAAAAAAAAAAAAAAAAAgP///wAAAAAAEAD8/////w8AAAAAADAGwAcAAAAAAAAAAAAAAAAAAAAAAAAAgP///wEAAAAAAADA/////wcAAAAAAGAG4AEAAAAAAAAAAAAAAAAAAAAAAAAA4P///wEAAAAAAADA/////wMAAAAAAMAM+AMAAAAAAAAAAAAAAAAAAAAAAAAA4P///wMAAAAAAADg/////wEAAAAAAIAL/gMQAAAAAAAAAAAAAAAAAAAAAAAA8P///wMAAAAAAADg////fwAAAAAAAIAH/vMQAAAAAAAAAAAAAAAAAAAAAAAA8P///wcAAAAAAADg////PwAAAAAAAAAP/gMAAQAAAAAAAAAAAAAAAAAAAAAA+P///38AAAAAAADg////PwAAAAAAAAAO/DmAAwAAAAAAAAAAAAAAAAAAAAAA+P///38BAAAAAADA////HwAAAAAAAAA+/DkA8gAAAAAAAAAAAAAAAAAAAAAA8P////8fAAAAAACA////DwAAAAAAAAA8wChE/gcAAAAAAAAAAAAAAAAAAAAA+P////8/AAAAAACA////BwAAAAAAAAA4AEAA8B8AAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAAAwAEAAxD8NAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAADAAQAAxP+AAAAAAAAAAAAAAAAAAAAA8P//////AQAAAAAA/v//BwAAAAAAAACAHwAAwH8ABAAAAAAAAAAAAAAAAAAA4P//////AQAAAAAA/v//BwAAAAAAAAAAQFYEAMcAAAAAAAAAAAAAAAAAAAAA4P//////AAAAAAAA/v//DwAAAAAAAAAAAAgBAIABMAAAAAAAAAAAAAAAAAAAwP//////AAAAAAAA/v//DwAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAgP////9/AAAAAAAA/P//DwAAAAAAAAAAAAAAAQQAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAAAA/v//HyAAAAAAAAAAAACAHwQAAAAAAAAAAAAAAAAAAAAAAP////8fAAAAAAAA/v//HyAAAAAAAAAAAADADwwAAAAAAAAAAAAAAAAAAAAAAP////8fAAAAAAAA////HzAAAAAAAAAAAADsDxwAAAAAAAAAAAAAAAAAAAAAAP7///8fAAAAAAAA////DzgAAAAAAAAAAAD/DxwAAAAAAAAAAAAAAAAAAAAAAPj///8fAAAAAAAA////Dz8AAAAAAAAAAAD/Pz4AAAiAAAAAAAAAAAAAAAAAAOD///8fAAAAAAAA////Ax8AAAAAAAAAAMD//z4AAABAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA////AB8AAAAAAAAAAMD//z8AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAOD//38AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAPz///8BAAEAAAAAAAAAAAAAAAAAAMD///8HAAAAAAAA/P9/gA8AAAAAAAAAgP////8BAAIAAAAAAAAAAAAAAAAAAMD///8DAAAAAAAA/P//gA8AAAAAAAAAwP////8DAAAAAAAAAAAAAAAAAAAAAMD//38AAAAAAAAA/P9/AA8AAAAAAAAAwP////8HAAAAAAAAAAAAAAAAAAAAAOD//x8AAAAAAAAA+P9/AAcAAAAAAAAA4P////8PAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA+P8fAAIAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA+P8fAAAAAAAAAAAA4P////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA+P8fAAAAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA8P8PAAAAAAAAAAAAgP////8/AAAAAAAAAAAAAAAAAAAAAOD//wMAAAAAAAAA4P8HAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8HAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wEAAAAAAAAAwP8DAAAAAAAAAAAAAP////8fAAAAAAAAAAAAAAAAAAAAAOD//wAAAAAAAAAAwP8BAAAAAAAAAAAAAP8D/P8PAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAAwH8AAAAAAAAAAAAAgP8A2P8HAAAAAAAAAAAAAAAAAAAAAPD/OwAAAAAAAAAAgAEAAAAAAAAAAAAAAAcA6P8HAAAAAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP8DAAACAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAEAAAAAAAAAAAAAAAAAPz/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAIAAAAAAAAAAAAAAAAAPj/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGgAAAA4AAAAAAAAAAAAAAAAAPg/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAALAAAAAAAAAAAAAAAAAPwfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAIADAAAAAAAAAAAAAAAAAPgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAMABAAAAAAAAAAAAAAAAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAP4DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAIAfAAAAAAAeeADADwAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAPD/AADA/////////z8AAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAgP///wH4//////////8DAAAAAAAAAAAAAAAAAAAAADAfAAAAAAAAAAAAAADw8////wP+////////////AwAAAAAAAAAAAAAAAAAAAHA/AAAAAAAAAAA8//P//////+D/////////////HwAAAAAAAAAAAAAAAAAAAP5+AAAAAAAA5v////////////D//////////////38AAAAAAAAAAAAAAAAAAAB+AAAAAACA/////////////////////////////38AAAAAAAAAYAYA4ON/OPh/AAAAAADw/////////////////////////////x8AAAAAAADwv/EXgP////8fAAAAAADw/////////////////////////////wMAAAAAAPz///////////8HAAAAAAD+/////////////////////////////wAAAAAAAPz//////////z8AAAAAAP///////////////////////////////wAAAADA/////////////wEAAAAA8P///////////////////////////////wAAAACH////////////PwAAAPgA/////////////////////////////////wcAAAAcgP//////////fwAAAP4BwP//////////////////////////////HwAAAAAAAP7//////////wf8wD8AwP//////////////////////////////DwAAAAAA/v////////////8HAAD4////////////////////////////////HwAAAAAA+P//////////////4f///////////////////////////////////wAAAAAA/P///////////////////////////////////////////////////x8A3x8AAP7///////////////////////////////////////////////////8/////f///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////'),c=>c.charCodeAt(0));
const land=(la,lo)=>{const i=Math.min(179,Math.floor(90-la))*360+Math.min(359,Math.floor(lo+180));return B[i>>3]>>(i&7)&1};
const SL=[],CL=[],SO=[],CO=[],RN=[],N=75000,ga=Math.PI*(3-Math.sqrt(5));
for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,la=Math.asin(y),lo=((i*ga)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
 if(land(la*180/Math.PI,lo*180/Math.PI)){SL.push(y);CL.push(Math.cos(la));SO.push(Math.sin(lo));CO.push(Math.cos(lo));RN.push(Math.random())}}
const M=SL.length,PT=[];
for(let i=0;i<2600;i++){let la=Math.asin(Math.random()*2-1);if(Math.random()<.45)la=-Math.abs(la)*.9-.1;
 const k=Math.random(),pk=Math.random()<.012;
 PT.push({la,lo:Math.random()*6.283,r:1.02+Math.pow(Math.random(),2.2)*.55,sp:.5+Math.random(),ph:Math.random()*6.28,c:pk?'255,130,170':k<.55?'235,195,80':k<.85?'190,215,90':'120,225,200',s:pk?2.6:.6+Math.random()*1.3,pk})}

// ---- real baseline values (sources + dates shown on screen) ----
const GA=[
 {k:'oz',name:'Ozone layer',val:'105 DU',f:105/300,sub:'South Pole minimum, 17 Oct 2026 · NOAA. Under 220 DU = ozone hole'},
 {k:'co',name:'CO₂ layer',val:'429.1 ppm',f:(429.12-280)/170,sub:'Mauna Loa monthly mean, Jul 2026 · NOAA GML'},
 {k:'ho',name:'Ozone zone (hole)',val:'27.1 M km²',f:27.1/30,sub:'2026 maximum, 18 Sep · NASA/NOAA'},
 {k:'ef',name:'Your Earth effect',val:'—',f:.5,sub:'Water Meter, yesterday vs day before'}];
const gb=$('gauges');
GA.forEach(g=>gb.insertAdjacentHTML('beforeend','<div class="ga"><svg viewBox="0 0 34 34"><circle class="bg" cx="17" cy="17" r="13"/><circle class="fg" id="g_'+g.k+'" cx="17" cy="17" r="13" stroke-dasharray="0 82"/></svg><div><span class="w" id="v_'+g.k+'"></span><br><span class="d">'+g.name+'</span><br><span class="d2">'+g.sub+'</span></div></div>'));
function gauge(k,val,f){$('v_'+k).textContent=val;$('g_'+k).setAttribute('stroke-dasharray',(Math.max(.03,Math.min(1,f))*.8*82).toFixed(1)+' 82')}
GA.forEach(g=>gauge(g.k,g.val,g.f));

// ---- Water Meter -> Earth ----
let eff=0;
async function calcEff(){
 const el=$('eff');let head='WATER METER → EARTH',l1='Open ChatGPT, Claude or Gemini on two days to see your effect.',l2='';
 if(hasC)try{
  const days=await WM.loadDaysBySite(),per=WM.PER_QUERY_ML.direct.high+WM.PER_QUERY_ML.indirect.high;
  const ml=d=>{const o=days[WM.dateKey(new Date(Date.now()-d*864e5))];return o?Object.values(o).reduce((a,b)=>a+b,0)*per:0};
  const td=ml(0),ys=ml(1),db=ml(2);
  if(ys>0&&db>0){const r=(db-ys)/db;eff=Math.max(-1,Math.min(1,r/.5));
   l1='Yesterday vs day before: '+(r>=0?'−':'+')+Math.abs(Math.round(r*100))+'% estimated water.';
   gauge('ef',(r>=0?'−':'+')+Math.abs(Math.round(r*100))+'%',(eff+1)/2);
   l2=eff>.05?'Your Earth is brightening and greener, with less haze.':eff<-.05?'Your Earth is warming and hazier.':'Your Earth is unchanged.'}
  else{eff=0;gauge('ef','—',.5)}
  if(ys>0)l1+=' Today so far: '+Math.round(td/ys*100)+'% of yesterday.';
 }catch(e){l1='Could not read the Water Meter.'}
 el.textContent='';const a=document.createElement('span');a.className='w';a.textContent=head;const b=document.createElement('span');b.className='d';b.textContent=l1;const c=document.createElement('div');c.className='m';c.textContent=l2;const n=document.createElement('span');n.className='d';n.textContent='Virtual effect on this display only. It does not change the real atmosphere or save real water.';
 el.append(a,b,c,n)}
calcEff();if(hasC)chrome.storage.onChanged.addListener(calcEff);

// ---- view state ----
let W,H,D,cx,cy,R,zoom=1,rot=-.26,tilt=.38,drag=null,down=null,tgt=null,sel=null;const L={oz:true,co:true};
function rs(){D=Math.min(2,devicePixelRatio||1);W=cv.width=innerWidth*D;H=cv.height=innerHeight*D;cx=W/2;cy=H*.485}
addEventListener('resize',rs);rs();
$('bOz').onclick=e=>{L.oz=!L.oz;e.target.classList.toggle('on',L.oz)};$('bCo').onclick=e=>{L.co=!L.co;e.target.classList.toggle('on',L.co)};
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};down={x:e.clientX,y:e.clientY};tgt=null;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;rot+=(e.clientX-drag.x)*.006/zoom;tilt=Math.max(-.9,Math.min(1.2,tilt+(e.clientY-drag.y)*.004/zoom));drag={x:e.clientX,y:e.clientY}});
cv.addEventListener('pointerup',e=>{drag=null;if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5)click(e.clientX,e.clientY);down=null});
cv.addEventListener('wheel',e=>{e.preventDefault();tgt=null;zoom=Math.max(.6,Math.min(4,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
addEventListener('keydown',e=>{if(e.key==='Escape')closeInfo()});$('x').onclick=closeInfo;

// projection helpers (same maths as the land dots)
function proj(lat,lon){const la=lat*Math.PI/180,lo=lon*Math.PI/180,cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),st=Math.sin(tilt);
 const sn=Math.sin(lo)*cr+Math.cos(lo)*sr,cs=Math.cos(lo)*cr-Math.sin(lo)*sr,cl=Math.cos(la),Z0=cl*cs,Y=Math.sin(la)*ct-Z0*st,Z=Math.sin(la)*st+Z0*ct;
 return[cx+cl*sn*R,cy-Y*R,Z]}
function unproj(px,py){const X=(px*D-cx)/R,Yv=-(py*D-cy)/R,q=1-X*X-Yv*Yv;if(q<=0)return null;const Z=Math.sqrt(q),ct=Math.cos(tilt),st=Math.sin(tilt);
 const Y0=Yv*ct+Z*st,Z0=-Yv*st+Z*ct;return[Math.asin(Math.max(-1,Math.min(1,Y0)))*180/Math.PI,((Math.atan2(X,Z0)-rot)*180/Math.PI%360+540)%360-180]}
function inRing(lo,la,r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>la)!==(b[1]>la)&&lo<(b[0]-a[0])*(la-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function findCountry(lat,lon){for(const c of COUNTRIES)for(const p of c.p){let k=false;for(const r of p)if(inRing(lon,lat,r))k=!k;if(k)return c}return null}

function particles(front,t,n){
 const ct=Math.cos(tilt),st=Math.sin(tilt);
 for(let i=0;i<n;i++){const p=PT[i],lo=p.lo+t*.00004*p.sp+rot*.5,cl=Math.cos(p.la);
  const X=cl*Math.sin(lo),Y0=Math.sin(p.la),Z0=cl*Math.cos(lo),Y=Y0*ct-Z0*st,Z=Y0*st+Z0*ct;
  if((Z>=0)!==front)continue;const sx=cx+X*R*p.r,sy=cy-Y*R*p.r;
  if(!front&&Math.hypot(sx-cx,sy-cy)<R)continue;
  const a=(.5+.5*Math.abs(Math.sin(t*.002*p.sp+p.ph)))*(front?1:.7);
  if(p.pk){x.beginPath();x.arc(sx,sy,p.s*D*2.2,0,6.283);x.fillStyle='rgba('+p.c+','+(a*.18).toFixed(2)+')';x.fill()}
  x.fillStyle='rgba('+p.c+','+a.toFixed(2)+')';const s=p.s*D;x.fillRect(sx-s/2,sy-s/2,s,s)}}
function ring(rx,ry,tl,a0,txt,dash,al){
 x.save();x.translate(cx,cy);x.rotate(tl);x.scale(1,ry/rx);
 x.strokeStyle='rgba(230,176,74,'+al+')';x.lineWidth=D;x.setLineDash(dash.map(v=>v*D));x.beginPath();x.arc(0,0,rx,0,6.283);x.stroke();x.setLineDash([]);
 x.fillStyle='rgba(240,190,80,.6)';x.font=(11*D)+'px ui-monospace,monospace';x.textAlign='center';
 const st=13*D/rx;let a=a0;for(const ch of txt){x.save();x.rotate(a);x.translate(rx,0);x.rotate(Math.PI/2);x.fillText(ch,0,0);x.restore();a+=ch===' '?st*.6:st}x.restore()}
const T1='0910 0455 828 1297 6588 0AF3 77B2 91C0 4D18',T2='1E4A 9302 BB07 5521 E8D4 0C6F 7A19',T3='4410 2D9E 8801 F3A7 06C2 5B3D';
function outline(c){x.strokeStyle='rgba(255,210,90,.95)';x.lineWidth=1.6*D;x.shadowColor='#e6b04a';x.shadowBlur=8*D;
 for(const p of c.p)for(const r of p){x.beginPath();let pen=false;for(const q of r){const s=proj(q[1],q[0]);if(s[2]>0.02){pen?x.lineTo(s[0],s[1]):x.moveTo(s[0],s[1]);pen=true}else pen=false}x.stroke()}x.shadowBlur=0}
function holeZone(){const pts=[];let all=true;for(let i=0;i<=90;i++){const s=proj(-63.2,i*4-180);if(s[2]<=0)all=false;pts.push(s)}
 x.beginPath();let pen=false;for(const s of pts)if(s[2]>0){pen?x.lineTo(s[0],s[1]):x.moveTo(s[0],s[1]);pen=true}
 if(all)x.closePath();x.fillStyle='rgba(190,90,255,.22)';x.fill();x.strokeStyle='rgba(215,150,255,.8)';x.lineWidth=1.3*D;x.setLineDash([5*D,4*D]);x.stroke();x.setLineDash([])}

let t0=performance.now();
function frame(now){
 const t=now-t0;
 if(tgt&&!drag){const d=v=>((v+Math.PI*3)%(Math.PI*2))-Math.PI;rot+=d(tgt.r-rot)*.08;tilt+=(tgt.t-tilt)*.08;zoom+=(tgt.z-zoom)*.08}
 else if(!drag&&!sel)rot+=.0011;
 R=Math.min(W,H)*.31*zoom;x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
 const PN=Math.floor(PT.length*(.8-.3*eff));
 let g=x.createRadialGradient(cx,cy,R*.9,cx,cy,R*1.9);g.addColorStop(0,'rgba(60,140,200,.16)');g.addColorStop(.35,'rgba(200,170,60,'+(.07-.03*eff).toFixed(3)+')');g.addColorStop(1,'rgba(0,0,0,0)');
 x.fillStyle=g;x.fillRect(0,0,W,H);
 particles(false,t,PN);
 ring(R*1.95,R*1.25,-.28,t*.00006,T1+'  '+T2,[2,5],.3);ring(R*1.6,R*1.2,.62,-t*.00009,T2+'  '+T3,[1,4],.25);ring(R*2.45,R*1.35,.14,t*.00004,T3+'  '+T1,[1,7],.22);
 x.globalCompositeOperation='source-over';
 g=x.createRadialGradient(cx-R*.2,cy-R*.25,R*.1,cx,cy,R);g.addColorStop(0,'#03101e');g.addColorStop(.8,'#020a16');g.addColorStop(1,'#031a30');
 x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,6.283);x.fill();x.globalCompositeOperation='lighter';
 const cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),st=Math.sin(tilt),k=Math.max(1,R/300)*D*.9;
 for(let i=0;i<M;i++){
  const sn=SO[i]*cr+CO[i]*sr,cs=CO[i]*cr-SO[i]*sr,X=CL[i]*sn,Z0=CL[i]*cs,Y=SL[i]*ct-Z0*st,Z=SL[i]*st+Z0*ct;
  if(Z<.02)continue;const m=Math.pow(1-Z,1.6),r=RN[i],sp=r>.9;
  let R_=70+150*m+(sp?110:0)-(eff>0?eff*45:eff*80),G_=165+70*m+(sp?60:0)+(eff>0?eff*30:eff*40),Bl=255+(eff<0?eff*110:0);
  if(L.oz&&SL[i]<-.9){R_=200;G_=90;Bl=255}
  x.fillStyle='rgba('+Math.max(0,Math.min(255,R_|0))+','+Math.max(0,Math.min(255,G_|0))+','+Math.max(0,Math.min(255,Bl|0))+','+(.62+.38*Math.min(1,m*1.6+r*.6)).toFixed(2)+')';
  const s=k*(.75+r*.6+(sp?.7:0))*(.8+.4*m);x.fillRect(cx+X*R-s/2,cy-Y*R-s/2,s,s)}
 if(L.oz)holeZone();
 g=x.createRadialGradient(cx,cy,R*.9,cx,cy,R*1.1);g.addColorStop(0,'rgba(80,180,255,0)');g.addColorStop(.62,L.oz?'rgba(150,130,255,.34)':'rgba(90,190,255,.3)');g.addColorStop(1,'rgba(40,120,255,0)');
 x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*1.1,0,6.283);x.fill();
 if(L.co){g=x.createRadialGradient(cx,cy,0,cx,cy,R*1.3);g.addColorStop(0,'rgba(255,140,50,0)');g.addColorStop(.76,'rgba(255,140,50,0)');g.addColorStop(.8,'rgba(255,140,50,'+(.3-.12*eff).toFixed(2)+')');g.addColorStop(1,'rgba(255,100,30,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*1.3,0,6.283);x.fill()}
 particles(true,t,PN);
 if(sel)outline(sel.c);
 x.globalCompositeOperation='source-over';requestAnimationFrame(frame)}
requestAnimationFrame(frame);

// ---- country panel (live data; every part fails gracefully) ----
const ib=$('ib');
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function row(a,b){const r=el('div','r');r.append(el('span',null,a),el('span',null,b));return r}
async function getJ(u){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),7000);try{const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(tm)}}
const WC={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Rime fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',73:'Snow',75:'Heavy snow',80:'Showers',81:'Showers',82:'Heavy showers',95:'Thunderstorm',96:'Thunderstorm, hail',99:'Thunderstorm, hail'};
const fmt=n=>n==null?'unavailable':n>=1e9?(n/1e9).toFixed(2)+' B':n>=1e6?(n/1e6).toFixed(1)+' M':n.toLocaleString();
function closeInfo(){sel=null;tgt=null;$('info').hidden=true;document.body.classList.remove('sel')}
function click(px,py){const p=unproj(px,py);if(!p)return;const c=findCountry(p[0],p[1]);if(!c)return;sel={c};
 tgt={r:-p[1]*Math.PI/180,t:Math.max(-.9,Math.min(1.1,p[0]*Math.PI/180)),z:2};document.body.classList.add('sel');$('info').hidden=false;open_(c,p)}
async function open_(c,p){
 const mine=c;ib.textContent='';ib.append(el('h3',null,c.n),el('div','s','Loading live data…'));
 const F='name,capital,capitalInfo,latlng,population,area,region,subregion,flag,cca2';
 let rc=null;try{const r=await getJ(c.i?'https://restcountries.com/v3.1/alpha/'+c.i+'?fields='+F:'https://restcountries.com/v3.1/name/'+encodeURIComponent(c.n)+'?fields='+F);rc=Array.isArray(r)?r[0]:r}catch(e){}
 if(sel&&sel.c!==mine)return;
 const cap=rc&&rc.capital&&rc.capital[0],ll=rc&&rc.capitalInfo&&rc.capitalInfo.latlng&&rc.capitalInfo.latlng.length?rc.capitalInfo.latlng:rc&&rc.latlng?rc.latlng:[p[0],p[1]];
 const wb=ind=>rc&&rc.cca2?getJ('https://api.worldbank.org/v2/country/'+rc.cca2+'/indicator/'+ind+'?format=json&mrnev=1').then(r=>r&&r[1]&&r[1][0]?{v:r[1][0].value,y:r[1][0].date}:null):Promise.resolve(null);
 const [wx,fw,ws,dw,co,wp]=await Promise.allSettled([
  getJ('https://api.open-meteo.com/v1/forecast?latitude='+ll[0]+'&longitude='+ll[1]+'&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&past_days=7&forecast_days=7&timezone=auto'),
  wb('ER.H2O.INTR.PC'),wb('ER.H2O.FWST.ZS'),wb('SH.H2O.SMDW.ZS'),wb('EN.ATM.CO2E.PC'),
  getJ('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(cap||c.n))]);
 if(!sel||sel.c!==mine)return;
 const v=r=>r.status==='fulfilled'?r.value:null,yr=o=>o&&o.v!=null?' ('+o.y+')':'';
 ib.textContent='';ib.append(el('h3',null,(rc&&rc.flag?rc.flag+' ':'')+c.n),el('div','s',rc?[rc.subregion||rc.region,cap?'Capital: '+cap:''].filter(Boolean).join(' · '):'Country details unavailable (offline?)'));
 if(rc){ib.append(el('h4',null,'PEOPLE'),row('Population',fmt(rc.population)),row('Area',rc.area?Math.round(rc.area).toLocaleString()+' km²':'unavailable'),row('Density',rc.area&&rc.population?Math.round(rc.population/rc.area)+' / km²':'unavailable'))}
 const w=v(wx);ib.append(el('h4',null,'CLIMATE & WEATHER'+(cap?' · '+cap.toUpperCase():'')));
 if(w&&w.current){ib.append(row('Now',Math.round(w.current.temperature_2m)+'°C · '+(WC[w.current.weather_code]||'—')),row('Humidity / wind',w.current.relative_humidity_2m+'% · '+Math.round(w.current.wind_speed_10m)+' km/h'),row('Rain now',w.current.precipitation+' mm'));
  const cvs=document.createElement('canvas');cvs.width=560;cvs.height=140;ib.append(cvs,el('div','n','Daily high/low, 7 days past + 7 days forecast · Open-Meteo'));
  const g=cvs.getContext('2d'),hi=w.daily.temperature_2m_max,lo=w.daily.temperature_2m_min,mn=Math.min(...lo),mx=Math.max(...hi);
  [[hi,'#e6b04a'],[lo,'#5fd3dc']].forEach(([a,col])=>{g.strokeStyle=col;g.lineWidth=3;g.beginPath();a.forEach((q,i)=>{const X=10+i*(540/(a.length-1)),Y=125-(q-mn)/(mx-mn||1)*105;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.stroke()});
  g.strokeStyle='#3f7f7a';g.setLineDash([4,4]);g.beginPath();g.moveTo(10+7*(540/13),5);g.lineTo(10+7*(540/13),135);g.stroke()}
 else ib.append(el('div','n','Weather unavailable right now.'));
 const a=v(fw),b=v(ws),d=v(dw),e=v(co);
 ib.append(el('h4',null,'WATER'),row('Freshwater per person',a&&a.v!=null?Math.round(a.v).toLocaleString()+' m³/yr'+yr(a):'unavailable'),row('Water stress*',b&&b.v!=null?b.v.toFixed(1)+'%'+yr(b):'unavailable'),row('Safe drinking water',d&&d.v!=null?d.v.toFixed(0)+'% of people'+yr(d):'unavailable'),el('div','n','*Freshwater withdrawal as % of available resources. World Bank, latest year shown.'));
 ib.append(el('h4',null,'EMISSIONS'),row('CO₂ per person',e&&e.v!=null?e.v.toFixed(1)+' t/yr'+yr(e):'unavailable'));
 const s=v(wp);if(s){ib.append(el('h4',null,'LANDSCAPE · '+(cap||c.n).toUpperCase()));
  if(s.thumbnail&&/^https:\/\/upload\.wikimedia\.org\//.test(s.thumbnail.source)){const im=document.createElement('img');im.src=s.thumbnail.source;im.alt=(cap||c.n)+' (Wikipedia photo)';ib.append(im)}
  if(s.extract)ib.append(el('p',null,s.extract.length>260?s.extract.slice(0,257)+'…':s.extract),el('div','n','Wikipedia'))}
 ib.append(el('div','n','Live data from RestCountries, Open-Meteo, World Bank, Wikipedia. Requested only when you click a country; the capital\'s coordinates are sent to Open-Meteo.'))}

// decorative HUD
const hx=n=>Array.from({length:n},()=>Math.floor(Math.random()*65536).toString(16).padStart(4,'0').toUpperCase()).join(' ');
const fillHex=()=>{for(const [id,r,c] of [['hx1',2,6],['hx2',2,8],['hx3',3,12],['hx4',1,6]])$(id).textContent=Array.from({length:r},()=>hx(c)).join('\n')};fillHex();setInterval(fillHex,900);
const wv=$('wv');let ph=0;setInterval(()=>{ph+=.5;wv.setAttribute('points',Array.from({length:60},(_,i)=>(i*2.9)+','+(11+Math.sin(i*.5+ph)*4*Math.sin(i*.13+ph*.3)+(Math.random()-.5)*2)).join(' '))},120);
setInterval(()=>$('dec').textContent=Math.floor(Math.random()*9e8+1e8)+' '+Math.floor(Math.random()*900+100)+' '+Math.floor(Math.random()*9e4+1e4),700);
const mk=$('mk');setInterval(()=>mk.style.left=(16+((performance.now()/60)%82))+'%',50);
})();
