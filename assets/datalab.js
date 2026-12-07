/* BRIDGELAB 데이터 랩 · 2026-12-06
   assets/data/*.json(빌드 단계에서 미리 만든 공개용 집계)을 읽어 수치와 차트를 그립니다.
   외부 라이브러리 없이 SVG로 그립니다. 페이지 구분은 <body data-page="…">, 경로 기준은 <html data-root="…">입니다. */
(function(){
'use strict';
const ROOT=document.documentElement.getAttribute('data-root')||'';
const C=['#00A6A6','#114A8B','#0B1D3A','#7DB13E','#C9772B','#8B93A1'];
const nf=new Intl.NumberFormat('ko-KR');
const n=v=>v==null?'–':nf.format(v);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const jo=v=>(v/10000).toFixed(1);
const eok=v=>v==null?'–':(Math.abs(v)>=10000?(v/10000>=100?nf.format(Math.round(v/10000)):jo(v))+'조 원':nf.format(Math.round(v))+'억 원');
const short=v=>v>=1e8?(v/1e8)+'억':v>=1e4?(+(v/1e4).toFixed(1))+'만':nf.format(v);
const eokAx=v=>v>=10000?(+(v/10000).toFixed(1))+'조':nf.format(v)+'억';
const load=name=>fetch(ROOT+'assets/data/'+name+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();});
let uid=0;

/* ---------- 말풍선 ---------- */
let tip;
function tipShow(html,x,y){
  if(!tip){tip=document.createElement('div');tip.className='dl-tip';document.body.appendChild(tip);}
  tip.innerHTML=html;tip.classList.add('on');
  const w=tip.offsetWidth,h=tip.offsetHeight;
  let T=y-h-14;if(T<8)T=y+18;
  tip.style.left=Math.min(window.innerWidth-w-8,Math.max(8,x-w/2))+'px';tip.style.top=T+'px';
}
function tipHide(){if(tip)tip.classList.remove('on');}
window.addEventListener('scroll',tipHide,{passive:true});
function hover(el,fn){
  $$('.hit',el).forEach(r=>{
    const i=+r.getAttribute('data-i'),show=e=>tipShow(fn(i),e.clientX,e.clientY);
    r.addEventListener('pointermove',show);r.addEventListener('pointerdown',show);r.addEventListener('pointerleave',tipHide);
  });
}

/* ---------- 눈금·반응형 ---------- */
function niceStep(raw){if(raw<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;}
function nice(max,k){k=k||4;const step=niceStep((max||1)/k);return {max:step*Math.ceil((max||1)/step-1e-9),step:step};}
function niceK(max,k){const step=niceStep((max||1)/k);return {max:step*k,step:step};}
function resp(el,draw){
  /* 같은 요소에 다시 그릴 때는 그리기 함수만 바꾸고 크기 관찰자는 한 번만 겁니다 */
  el._draw=draw;el._lw=0;
  const run=()=>{const w=Math.round(el.clientWidth);if(!w||w===el._lw)return;el._lw=w;el._draw(w);};
  run();
  if(el._ro)return;el._ro=1;
  if('ResizeObserver' in window)new ResizeObserver(()=>requestAnimationFrame(run)).observe(el);
  else window.addEventListener('resize',run);
}
function path(pts,col,dash,w){
  if(pts.length<2)return '';
  return '<path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="'+col+'" stroke-width="'+(w||2.5)+'" stroke-linejoin="round" stroke-linecap="round"'+(dash?' stroke-dasharray="5 5"':'')+'/>';
}
function grid(sc,m,W,ih,yf){
  let s='';
  for(let t=0;t<=sc.max+sc.step*1e-6;t+=sc.step){
    const y=(m.t+ih-(t/sc.max)*ih).toFixed(1);
    s+='<line class="'+(t===0?'ax0':'ax')+'" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+y+'" y2="'+y+'"/><text x="'+(m.l-8)+'" y="'+(+y+4)+'" text-anchor="end">'+yf(t)+'</text>';
  }
  return s;
}
function hits(N,m,band,ih){let s='';for(let i=0;i<N;i++)s+='<rect class="hit" data-i="'+i+'" x="'+(m.l+band*i).toFixed(1)+'" y="'+m.t+'" width="'+band.toFixed(1)+'" height="'+ih+'"/>';return s;}
function legend(items){return '<div class="lg">'+items.map(d=>'<span'+(d.pt?' class="pt"':'')+'><i'+(d.line?' class="ln"':'')+(d.pt?'':' style="background:'+d.c+'"')+'></i>'+esc(d.name)+'</span>').join('')+'</div>';}

/* ---------- 세로 막대(+ 선 겹침) ----------
   o: labels, values, partial[색인], yfmt, vfmt, showVal, color, label, tip(i), line{values,yfmt}, lw(가로축 글자 폭) */
function bars(el,o){
  if(!el)return;el.classList.add('ch');
  resp(el,W=>{
    const H=o.h||(W<520?240:290),m={t:24,r:o.line?50:6,b:30,l:46};
    const N=o.values.length,iw=W-m.l-m.r,ih=H-m.t-m.b;
    const sc=nice(Math.max.apply(null,o.values),4),band=iw/N,bw=Math.max(3,Math.min(48,band*.68));
    const yf=o.yfmt||short,id='hx'+(++uid),col=o.color||C[0];
    let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.label||'')+'"><defs><pattern id="'+id+'" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="'+col+'" opacity=".16"/><rect width="2.5" height="6" fill="'+col+'" opacity=".75"/></pattern></defs>';
    s+=grid(sc,m,W,ih,yf);
    const every=Math.max(1,Math.ceil((o.lw||50)/band));
    o.values.forEach((v,i)=>{
      const x=m.l+band*i+(band-bw)/2,h=Math.max(0,(v/sc.max)*ih),y=m.t+ih-h,pt=o.partial&&o.partial.indexOf(i)>=0;
      s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="'+(pt?'url(#'+id+')':col)+'"/>';
      if((N-1-i)%every===0)s+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(H-9)+'" text-anchor="middle">'+esc(o.labels[i])+'</text>';
      if(o.showVal&&band>=40)s+='<text class="v" x="'+(x+bw/2).toFixed(1)+'" y="'+(y-6).toFixed(1)+'" text-anchor="middle">'+(o.vfmt||yf)(v)+'</text>';
    });
    if(o.line){
      const k=Math.round(sc.max/sc.step),s2=niceK(Math.max.apply(null,o.line.values),k);
      const pts=o.line.values.map((v,i)=>[m.l+band*i+band/2,m.t+ih-(v/s2.max)*ih]);
      const pi=o.partial&&o.partial.length?Math.min.apply(null,o.partial):N;
      s+=path(pts.slice(0,pi),C[1])+(pi<N&&pi>0?path(pts.slice(pi-1),C[1],true):'');
      pts.forEach(p=>{s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.2" fill="#fff" stroke="'+C[1]+'" stroke-width="2"/>';});
      for(let j=0;j<=k;j++){const y=m.t+ih-(j/k)*ih;s+='<text x="'+(W-m.r+8)+'" y="'+(y+4).toFixed(1)+'" text-anchor="start" fill="'+C[1]+'">'+(o.line.yfmt||short)(s2.step*j)+'</text>';}
    }
    s+=hits(N,m,band,ih)+'</svg>';
    el.innerHTML=(o.legend||'')+s;
    hover(el,i=>o.tip?o.tip(i):'<b>'+esc(o.labels[i])+'</b>'+n(o.values[i]));
  });
}

/* ---------- 누적 막대 ---------- o: labels, series[{name,values,color}], partial[], yfmt, pct, tip(i) */
function stack(el,o){
  if(!el)return;el.classList.add('ch');
  const N=o.labels.length,tot=o.labels.map((_,i)=>o.series.reduce((a,s)=>a+(s.values[i]||0),0));
  resp(el,W=>{
    const H=o.h||(W<520?250:300),m={t:14,r:6,b:30,l:46},iw=W-m.l-m.r,ih=H-m.t-m.b;
    const sc=o.pct?{max:100,step:25}:nice(Math.max.apply(null,tot),4),band=iw/N,bw=Math.max(3,Math.min(48,band*.68));
    const yf=o.pct?(v=>v+'%'):(o.yfmt||short);
    let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.label||'')+'">'+grid(sc,m,W,ih,yf);
    const every=Math.max(1,Math.ceil((o.lw||50)/band));
    for(let i=0;i<N;i++){
      const x=m.l+band*i+(band-bw)/2,pt=o.partial&&o.partial.indexOf(i)>=0;let acc=0;
      o.series.forEach(se=>{
        const v=o.pct?(tot[i]?(se.values[i]||0)/tot[i]*100:0):(se.values[i]||0),h=(v/sc.max)*ih,y=m.t+ih-(acc/sc.max)*ih-h;acc+=v;
        if(h>0)s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(0,h-1).toFixed(1)+'" fill="'+se.color+'"'+(pt?' opacity=".5"':'')+'/>';
      });
      if((N-1-i)%every===0)s+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(H-9)+'" text-anchor="middle">'+esc(o.labels[i])+'</text>';
    }
    s+=hits(N,m,band,ih)+'</svg>';
    el.innerHTML=legend(o.series.map(d=>({name:d.name,c:d.color})).concat(o.partial&&o.partial.length?[{name:o.partialName||'집계 중인 연도',pt:1}]:[]))+s;
    hover(el,i=>o.tip?o.tip(i,tot[i]):'<b>'+esc(o.labels[i])+'</b>'+o.series.map(se=>'<i style="background:'+se.color+'"></i>'+esc(se.name)+' '+n(se.values[i])).join('<br>'));
  });
}

/* ---------- 꺾은선(여러 계열) ---------- o: labels, series[{name,values,color}], partialFrom, yfmt, vfmt */
function lines(el,o){
  if(!el)return;el.classList.add('ch');
  resp(el,W=>{
    const H=o.h||(W<520?260:340),m={t:16,r:14,b:30,l:50},N=o.labels.length,iw=W-m.l-m.r,ih=H-m.t-m.b;
    const mx=Math.max.apply(null,o.series.map(s=>Math.max.apply(null,s.values)).concat([1]));
    const sc=nice(mx,4),yf=o.yfmt||short,xs=i=>m.l+(N>1?iw*i/(N-1):iw/2),ys=v=>m.t+ih-(v/sc.max)*ih;
    let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.label||'')+'">'+grid(sc,m,W,ih,yf);
    const every=Math.max(1,Math.ceil(46/(iw/Math.max(1,N-1))));
    o.labels.forEach((l,i)=>{if((N-1-i)%every===0)s+='<text x="'+xs(i).toFixed(1)+'" y="'+(H-9)+'" text-anchor="middle">'+esc(l)+'</text>';});
    const pf=o.partialFrom==null?N:o.partialFrom;
    o.series.forEach(se=>{
      const pts=se.values.map((v,i)=>[xs(i),ys(v)]);
      s+=path(pts.slice(0,pf),se.color,false,2.8)+(pf<N&&pf>0?path(pts.slice(pf-1),se.color,true,2.8):'');
      pts.forEach((p,i)=>{s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(i===N-1||i===pf-1?4:2.6)+'" fill="#fff" stroke="'+se.color+'" stroke-width="2"/>';});
    });
    s+='<line class="guide" x1="0" x2="0" y1="'+m.t+'" y2="'+(m.t+ih)+'" visibility="hidden"/><rect class="hit" x="'+m.l+'" y="'+m.t+'" width="'+iw+'" height="'+ih+'"/></svg>';
    el.innerHTML=legend(o.series.map(d=>({name:d.name,c:d.color,line:1})))+s;
    const svg=$('svg',el),g=$('.guide',el),hit=$('.hit',el);
    const mv=e=>{
      const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)*(W/r.width);
      const i=Math.max(0,Math.min(N-1,Math.round((px-m.l)/(iw/Math.max(1,N-1)))));
      g.setAttribute('x1',xs(i));g.setAttribute('x2',xs(i));g.setAttribute('visibility','visible');
      tipShow('<b>'+esc(o.labels[i])+(i>=pf?' (집계 중)':'')+'</b>'+o.series.map(se=>'<i style="background:'+se.color+'"></i>'+esc(se.name)+' '+(o.vfmt||n)(se.values[i])).join('<br>'),e.clientX,e.clientY);
    };
    hit.addEventListener('pointermove',mv);hit.addEventListener('pointerdown',mv);
    hit.addEventListener('pointerleave',()=>{g.setAttribute('visibility','hidden');tipHide();});
  });
}

/* ---------- 작은 추세선 ---------- */
function spark(el,vals){
  if(!el)return;el.classList.add('ch');
  resp(el,W=>{
    const H=46,mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals),rg=(mx-mn)||1,N=vals.length;
    const pts=vals.map((v,i)=>[4+(W-8)*i/Math.max(1,N-1),H-6-((v-mn)/rg)*(H-14)]),l=pts[N-1];
    el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'L'+l[0].toFixed(1)+' '+H+'L4 '+H+'Z" fill="'+C[0]+'" opacity=".1"/>'+path(pts,C[0],false,2)+'<circle cx="'+l[0].toFixed(1)+'" cy="'+l[1].toFixed(1)+'" r="3.5" fill="'+C[0]+'"/></svg>';
  });
}

/* ---------- 가로 막대 목록 ---------- items[{l,v,s}] */
function hbars(el,items,o){
  o=o||{};
  if(!el)return;
  const mx=Math.max.apply(null,items.map(d=>d.v).concat([1]));
  el.classList.add('hb');if(o.one)el.classList.add('hb--one');
  el.innerHTML=items.map(d=>'<div class="hb__r"><span class="hb__l" title="'+esc(d.l)+'">'+esc(d.l)+'</span><span class="hb__t"><i data-w="'+(d.v/mx*100).toFixed(1)+'"></i></span><span class="hb__v">'+(o.fmt?o.fmt(d.v,d):n(d.v))+(d.s?'<small>'+esc(d.s)+'</small>':'')+'</span></div>').join('');
  requestAnimationFrame(()=>requestAnimationFrame(()=>$$('i',el).forEach(i=>{i.style.width=i.getAttribute('data-w')+'%';})));
}

/* ---------- 값 채우기: data-k="키" (data-f: eok·jo·raw) ---------- */
function fill(obj,root){
  $$('[data-k]',root).forEach(e=>{
    const k=e.getAttribute('data-k'),v=k.split('.').reduce((a,p)=>a==null?a:a[p],obj);
    if(v==null)return;
    const f=e.getAttribute('data-f');
    e.textContent=f==='jo'?jo(v):f==='eok'?eok(v):f==='raw'||typeof v!=='number'?v:n(v);
  });
}
function fail(){$$('[data-chart],.olist,.dlist,.scards').forEach(e=>{if(!e.children.length)e.innerHTML='<p class="dl-msg">데이터를 불러오지 못했습니다. 잠시 후 다시 열어 주세요.</p>';});}
const byId=id=>document.getElementById(id);
const toDate=s=>{const p=String(s).split('.');return new Date(+p[0],+p[1]-1,+p[2]);};
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate());};

/* ================= 페이지별 ================= */
const PAGES={};

/* 메인 화면: 실시간 수치 띠 */
PAGES.home=()=>load('summary').then(s=>fill(s)).catch(()=>{});
/* 자료실: 데이터 랩 묶음의 수치 띠 */
PAGES.resources=PAGES.home;

/* 데이터 랩 개요 */
PAGES.hub=()=>Promise.all([load('summary'),load('programs'),load('keywords')]).then(([s,p,k])=>{
  fill(s);
  bars(byId('hub-monthly'),{labels:p.monthly.map(d=>d.ym.slice(2)),values:p.monthly.map(d=>d.n),label:'최근 12개월 월별 신규 공고 수',showVal:true,vfmt:n,lw:44,
    tip:i=>'<b>'+p.monthly[i].ym+'</b>신규 공고 '+n(p.monthly[i].n)+'건'});
  hbars(byId('hub-rise'),rise(k).slice(0,8).map(d=>({l:d.kw,v:d.x,s:n(d.a)+'건 → '+n(d.b)+'건'})),{fmt:v=>v.toFixed(1)+'배',one:true});
  $$('[data-rise-years]').forEach(e=>{e.textContent=riseYears(k).join('년 → ')+'년';});
});
function riseYears(k){const b=k.years.indexOf(k.partial_year)>0?k.years[k.years.indexOf(k.partial_year)-1]:k.years[k.years.length-1];return [b-5,b];}
function rise(k){
  const ry=riseYears(k),ia=k.years.indexOf(ry[0]),ib=k.years.indexOf(ry[1]),out=[];
  k.groups.forEach(g=>g.items.forEach(it=>{const a=it.n[ia],b=it.n[ib];if(a>=10&&b>0)out.push({kw:it.kw,a:a,b:b,x:b/a});}));
  return out.sort((p,q)=>q.x-p.x);
}

/* 지원사업 공고 */
PAGES.programs=()=>load('programs').then(p=>{
  fill(p);
  bars(byId('pg-monthly'),{labels:p.monthly.map(d=>d.ym.slice(2)),values:p.monthly.map(d=>d.n),label:'월별 신규 공고 수',showVal:true,vfmt:n,lw:44,
    tip:i=>'<b>'+p.monthly[i].ym+'</b>접수 시작 공고 '+n(p.monthly[i].n)+'건'});
  hbars(byId('pg-bands'),p.deadline_bands.map(d=>({l:d.label,v:d.n})),{fmt:v=>n(v)+'건',one:true});
  /* 「기타」로 분류된 공고는 「그 밖의 유형」에 합쳐 보여 줍니다 */
  const etc=p.by_type.filter(d=>d.name==='기타'||d.name==='그 밖의 유형').reduce((a,d)=>a+d.n,0);
  hbars(byId('pg-type'),p.by_type.filter(d=>d.name!=='기타'&&d.name!=='그 밖의 유형').map(d=>({l:d.name,v:d.n})).concat(etc?[{l:'그 밖의 유형',v:etc}]:[]),{fmt:v=>n(v)+'건'});
  hbars(byId('pg-agency'),p.by_agency.map(d=>({l:d.name,v:d.n})),{fmt:v=>n(v)+'건'});
  const rg=byId('pg-region');
  if(rg){if(p.by_region&&p.by_region.length)hbars(rg,p.by_region.slice(0,12).map(d=>({l:d.name,v:d.n})),{fmt:v=>n(v)+'건'});else{const pn=rg.closest('.panel');if(pn)pn.hidden=true;}}
  /* 접수 중 목록: 방문 시점에 이미 마감된 건은 걸러 냅니다 */
  const t0=today(),all=p.open_list.map(d=>Object.assign({dd:Math.round((toDate(d.end)-t0)/864e5)},d)).filter(d=>d.dd>=0);
  const box=byId('pg-list'),q=byId('pg-q'),ty=byId('pg-ty'),sr=byId('pg-src'),cnt=byId('pg-cnt'),more=byId('pg-more');
  Array.from(new Set(all.map(d=>d.type).filter(Boolean))).sort().forEach(t=>{const o=document.createElement('option');o.value=o.textContent=t;ty.appendChild(o);});
  let lim=15;
  function draw(){
    const kw=q.value.trim().toLowerCase(),tv=ty.value,sv=sr.value;
    const r=all.filter(d=>(!kw||(d.title+' '+d.agency).toLowerCase().indexOf(kw)>=0)&&(!tv||d.type===tv)&&(!sv||d.src===sv));
    box.innerHTML=r.slice(0,lim).map(d=>'<div class="oitem"><span class="oitem__d'+(d.dd<=7?' hot':'')+'">'+(d.dd===0?'오늘':'D-'+d.dd)+'</span><div><div class="oitem__t"><a href="'+esc(d.url)+'" target="_blank" rel="noopener nofollow">'+esc(d.title)+'<span class="visually-hidden"> (새 창)</span></a></div><div class="oitem__m">'+(d.agency?'<span>'+esc(d.agency)+'</span>':'')+(d.type?'<span>'+esc(d.type)+'</span>':'')+'<span>'+esc(d.src)+'</span></div></div><span class="oitem__e">마감 '+esc(d.end)+'</span></div>').join('')||'<p class="dl-msg">조건에 맞는 공고가 없습니다.</p>';
    cnt.textContent=n(Math.min(lim,r.length))+'건 표시 / '+n(r.length)+'건';
    more.hidden=r.length<=lim;
  }
  [q,ty,sr].forEach(e=>e.addEventListener('input',()=>{lim=15;draw();}));
  more.addEventListener('click',()=>{lim+=15;draw();});
  draw();
});

/* 국가 R&D */
PAGES.rnd=()=>load('rnd').then(r=>{
  fill(r);
  const pi=r.years.map((d,i)=>d.partial?i:-1).filter(i=>i>=0);
  bars(byId('rd-years'),{labels:r.years.map(d=>String(d.y)),values:r.years.map(d=>d.n),partial:pi,label:'연도별 과제 수와 정부연구비',
    line:{values:r.years.map(d=>d.gov_eok),yfmt:eokAx},
    legend:legend([{name:'과제 수(왼쪽)',c:C[0]},{name:'정부연구비(오른쪽)',c:C[1],line:1},{name:r.partial_year+'년은 집계 중',pt:1}]),
    tip:i=>'<b>'+r.years[i].y+'년'+(r.years[i].partial?' (집계 중)':'')+'</b>과제 '+n(r.years[i].n)+'건<br>정부연구비 '+eok(r.years[i].gov_eok)});
  const f=(v,d)=>eok(v);
  hbars(byId('rd-ministry'),r.by_ministry.map(d=>({l:d.name,v:d.gov_eok,s:n(d.n)+'건'})),{fmt:f});
  hbars(byId('rd-performer'),r.by_performer.map(d=>({l:d.name,v:d.gov_eok,s:n(d.n)+'건'})),{fmt:f});
  hbars(byId('rd-region'),r.by_region.slice().sort((a,b)=>b.gov_eok-a.gov_eok).slice(0,12).map(d=>({l:d.name,v:d.gov_eok,s:n(d.n)+'건'})),{fmt:f});
  hbars(byId('rd-field'),r.by_field.map(d=>({l:d.name,v:d.gov_eok,s:n(d.n)+'건'})),{fmt:f});
  const t=r.performer_trend;
  stack(byId('rd-trend'),{labels:t.map(d=>String(d.y)),pct:true,label:'연구수행주체별 정부연구비 비중',series:[
    {name:'기업',values:t.map(d=>d.corp_eok),color:C[0]},{name:'대학',values:t.map(d=>d.univ_eok),color:C[1]},
    {name:'출연연구소',values:t.map(d=>d.gri_eok),color:C[2]},{name:'기타',values:t.map(d=>d.etc_eok),color:C[5]}],
    tip:(i,tot)=>'<b>'+t[i].y+'년</b>'+[['기업','corp_eok',0],['대학','univ_eok',1],['출연연구소','gri_eok',2],['기타','etc_eok',5]].map(a=>'<i style="background:'+C[a[2]]+'"></i>'+a[0]+' '+(t[i][a[1]]/tot*100).toFixed(1)+'% · '+eok(t[i][a[1]])).join('<br>')});
});

/* 기술 키워드 */
PAGES.keywords=()=>load('keywords').then(k=>{
  fill(k);
  const items=[];k.groups.forEach(g=>g.items.forEach(it=>items.push(Object.assign({group:g.group},it))));
  const pfIdx=k.years.indexOf(k.partial_year),ry=riseYears(k),ia=k.years.indexOf(ry[0]),ib=k.years.indexOf(ry[1]);
  const side=byId('kw-groups'),q=byId('kw-q'),chart=byId('kw-chart'),tbl=byId('kw-table'),selBox=byId('kw-sel');
  let metric='n',sel=[];
  const want=(new URLSearchParams(location.search).get('kw')||'').split(',').filter(Boolean);
  (want.length?want:['AI 반도체','이차전지','양자컴퓨팅']).forEach(w=>{if(items.some(d=>d.kw===w)&&sel.length<5)sel.push(w);});
  if(!sel.length&&items.length)sel=[items[0].kw];
  side.innerHTML=k.groups.map(g=>'<div class="kw__g"><h3>'+esc(g.group)+'</h3><div class="kw__c">'+g.items.map(it=>'<button type="button" class="kwb" data-kw="'+esc(it.kw)+'" aria-pressed="false">'+esc(it.kw)+'</button>').join('')+'</div></div>').join('');
  function draw(){
    $$('.kwb',side).forEach(b=>{const i=sel.indexOf(b.getAttribute('data-kw'));b.setAttribute('aria-pressed',i>=0?'true':'false');b.style.setProperty('--kc',i>=0?C[i%C.length]:'');});
    const ss=sel.map((w,i)=>{const it=items.find(d=>d.kw===w);return {name:w,color:C[i%C.length],values:metric==='n'?it.n:it.gov_eok,it:it};});
    lines(chart,{labels:k.years.map(String),series:ss,partialFrom:pfIdx<0?null:pfIdx,yfmt:metric==='n'?short:eokAx,vfmt:metric==='n'?(v=>n(v)+'건'):eok,label:'선택한 키워드의 연도별 '+(metric==='n'?'과제 수':'정부연구비')});
    selBox.textContent=sel.length+'개 선택(최대 5개)';
    tbl.innerHTML='<thead><tr><th>키워드</th><th>'+ry[0]+'년 과제</th><th>'+ry[1]+'년 과제</th><th>증가 배수</th><th>'+ry[1]+'년 정부연구비</th></tr></thead><tbody>'+ss.map(s=>{
      const a=s.it.n[ia],b=s.it.n[ib],x=a?b/a:null;
      return '<tr><td><i style="background:'+s.color+'"></i>'+esc(s.name)+'</td><td>'+n(a)+'건</td><td>'+n(b)+'건</td><td class="'+(x==null?'':x>=1?'up':'down')+'">'+(x==null?'–':x.toFixed(1)+'배')+'</td><td>'+eok(s.it.gov_eok[ib])+'</td></tr>';}).join('')+'</tbody>';
  }
  side.addEventListener('click',e=>{
    const b=e.target.closest('.kwb');if(!b)return;const w=b.getAttribute('data-kw'),i=sel.indexOf(w);
    if(i>=0){if(sel.length>1)sel.splice(i,1);}else{if(sel.length>=5)sel.shift();sel.push(w);}
    draw();
  });
  $$('#kw-metric button').forEach(b=>b.addEventListener('click',()=>{
    metric=b.getAttribute('data-m');$$('#kw-metric button').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw();
  }));
  q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();$$('.kwb',side).forEach(b=>{b.hidden=!!v&&b.getAttribute('data-kw').toLowerCase().indexOf(v)<0;});$$('.kw__g',side).forEach(g=>{g.hidden=!$$('.kwb',g).some(b=>!b.hidden);});});
  draw();
  /* 순위 */
  hbars(byId('kw-rise'),rise(k).slice(0,10).map(d=>({l:d.kw,v:d.x,s:n(d.a)+'건 → '+n(d.b)+'건'})),{fmt:v=>v.toFixed(1)+'배',one:true});
  hbars(byId('kw-fund'),items.slice().sort((a,b)=>b.gov_eok[ib]-a.gov_eok[ib]).slice(0,10).map(d=>({l:d.kw,v:d.gov_eok[ib],s:n(d.n[ib])+'건'})),{fmt:v=>eok(v),one:true});
  $$('[data-rise-years]').forEach(e=>{e.textContent=ry.join('년 → ')+'년';});
  $$('[data-latest-full]').forEach(e=>{e.textContent=ry[1];});
});

/* 투자조합 */
PAGES.funds=()=>load('funds').then(f=>{
  fill(f);
  const ys=f.years,pi=ys.map((d,i)=>d.partial?i:-1).filter(i=>i>=0),lb=ys.map(d=>String(d.y));
  const cn=byId('fd-count');
  if(f.kinds&&f.kinds.length&&ys[0].by_kind){
    const cols=[C[0],C[1],C[3],C[5],C[4]];
    stack(cn,{labels:lb,partial:pi,label:'결성 연도별 조합 수',series:f.kinds.map((kd,j)=>({name:kd,color:cols[j%cols.length],values:ys.map(d=>{const m=(d.by_kind||[]).find(x=>x.kind===kd);return m?m.n:0;})})),
      tip:(i,tot)=>'<b>'+ys[i].y+'년'+(ys[i].partial?' (집계 중)':'')+'</b>조합 '+n(tot)+'개<br>'+(ys[i].by_kind||[]).map(x=>esc(x.kind)+' '+n(x.n)+'개').join('<br>')});
  }else bars(cn,{labels:lb,values:ys.map(d=>d.n),partial:pi,label:'결성 연도별 조합 수',tip:i=>'<b>'+ys[i].y+'년</b>조합 '+n(ys[i].n)+'개'});
  bars(byId('fd-size'),{labels:lb,values:ys.map(d=>d.size_eok),partial:pi,color:C[1],yfmt:eokAx,label:'결성 연도별 결성액',
    legend:legend([{name:'결성액',c:C[1]},{name:f.partial_year+'년은 집계 중',pt:1}]),
    tip:i=>'<b>'+ys[i].y+'년'+(ys[i].partial?' (집계 중)':'')+'</b>결성액 '+eok(ys[i].size_eok)+'<br>조합 '+n(ys[i].n)+'개'});
  const MG={'VC':'벤처투자회사(VC)','AC':'창업기획자(AC)','공공AC':'공공 창업기획자','LLC':'유한회사형(LLC)','CVC':'기업형 벤처캐피털(CVC)','기술지주':'기술지주회사','신기사':'신기술사업금융회사','기타':'그 밖의 운용사','미상':'유형 미확인'};
  hbars(byId('fd-mgr'),f.by_manager_type.map(d=>({l:MG[d.name]||d.name,v:d.n,s:eok(d.size_eok)})),{fmt:v=>n(v)+'개'});
  hbars(byId('fd-status'),f.by_status.map(d=>({l:d.name==='불명'?'상태 미확인':d.name,v:d.n})),{fmt:v=>n(v)+'개'});
  hbars(byId('fd-bands'),f.size_bands.map(d=>({l:d.label,v:d.n})),{fmt:v=>n(v)+'개',one:true});
});

/* 정책·통계 */
PAGES.policy=()=>load('policy').then(p=>{
  fill(p);
  const bd=byId('po-budget');
  if(bd){
    if(p.budget&&p.budget.length)bd.innerHTML=p.budget.map(b=>'<div class="kpi"><div class="kpi__l">'+esc(b.fy)+'년 '+esc(b.label)+'</div><div class="kpi__v">'+jo(b.value_eok)+'<small>조 원</small></div><div class="kpi__n">'+(b.prev_eok?'전년 '+jo(b.prev_eok)+'조 원':'')+(b.chg_pct!=null?' · '+(b.chg_pct>0?'+':'')+b.chg_pct+'%':'')+'<br>'+esc(b.basis||'')+(b.source?' · '+esc(String(b.source).split(' 「')[0]):'')+'</div></div>').join('');
    else{const sc=bd.closest('[data-budget-sec]');if(sc)sc.hidden=true;}
  }
  const a=p.archive;
  bars(byId('po-year'),{labels:a.by_year.map(d=>String(d.y)),values:a.by_year.map(d=>d.n),showVal:true,vfmt:n,h:230,label:'발간 연도별 문서 수',tip:i=>'<b>'+a.by_year[i].y+'년</b>'+n(a.by_year[i].n)+'건'});
  hbars(byId('po-type'),a.by_type.slice(0,8).map(d=>({l:d.name,v:d.n})),{fmt:v=>n(v)+'건'});
  hbars(byId('po-pub'),a.by_publisher.map(d=>({l:d.name,v:d.n})),{fmt:v=>n(v)+'건'});
  byId('po-recent').innerHTML=a.recent.map(d=>'<li><time>'+esc(d.date)+'</time><div><a href="'+esc(d.url)+'" target="_blank" rel="noopener nofollow">'+esc(d.title)+'<span class="visually-hidden"> (새 창)</span></a><span>'+esc(d.publisher)+'</span></div></li>').join('');
  const pr=p.press;
  bars(byId('po-press'),{labels:pr.monthly.map(d=>d.ym.slice(2)),values:pr.monthly.map(d=>d.n),color:C[1],h:230,lw:44,label:'월별 수집 문서 수',tip:i=>'<b>'+pr.monthly[i].ym+'</b>'+n(pr.monthly[i].n)+'건'});
  hbars(byId('po-org'),pr.by_org.map(d=>({l:d.name,v:d.n})),{fmt:v=>n(v)+'건'});
  hbars(byId('po-asm'),p.assembly.by_publisher.map(d=>({l:d.name,v:d.n})),{fmt:v=>n(v)+'건'});
  const ks=byId('po-kosis');
  ks.innerHTML=p.kosis.map((d,i)=>{
    let v=d.value,u=d.unit;
    if(u==='억원'&&v>=10000){v=jo(v);u='조 원';}else if(u==='개'&&v>=10000){v=(v/10000).toFixed(1);u='만 개';}else v=typeof v==='number'?(Number.isInteger(v)?n(v):v.toFixed(1)):v;
    return '<div class="scard"><div class="scard__l">'+esc(d.title)+'</div><div class="scard__v">'+v+'<small>'+esc(u)+'</small></div><div class="scard__p">'+esc(d.period)+'년 기준</div><div id="po-sp'+i+'"></div><div class="scard__s">'+esc(d.org)+' 「'+esc(d.table)+'」 · KOSIS</div></div>';}).join('');
  p.kosis.forEach((d,i)=>{if(d.trend&&d.trend.length>1)spark(byId('po-sp'+i),d.trend.map(t=>t.v));});
});

/* 상담 요청 양식: 로컬 실행 시에는 이 컴퓨터에 저장하고, 그 밖에는 메일 양식을 엽니다. 외부 서버로 전송하지 않습니다. */
PAGES.contact=()=>{
  const fm=byId('inq'),msg=byId('inq-msg');if(!fm)return Promise.resolve();
  const tp=new URLSearchParams(location.search).get('topic');
  if(tp){const c=$('input[name=topics][value="'+tp.replace(/"/g,'')+'"]',fm);if(c)c.checked=true;}
  const local=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const say=(ok,html)=>{msg.className='form__msg form__msg--'+(ok?'ok':'err');msg.innerHTML=html;msg.hidden=false;msg.scrollIntoView({block:'center',behavior:'smooth'});};
  fm.addEventListener('submit',e=>{
    e.preventDefault();
    if(!fm.reportValidity())return;
    const fd=new FormData(fm),d={type:fd.get('type'),org:fd.get('org'),name:fd.get('name'),email:fd.get('email'),issue:fd.get('issue'),due:fd.get('due')||'',topics:fd.getAll('topics')};
    const mail=()=>{
      const body='기관·회사명: '+d.org+'\r\n담당자: '+d.name+'\r\n회신 이메일: '+d.email+'\r\n관심 자료: '+(d.topics.join(', ')||'-')+'\r\n목표 일정: '+(d.due||'-')+'\r\n\r\n현재 현안:\r\n'+d.issue+'\r\n';
      location.href='mailto:yongman@bridgelab.co.kr?subject='+encodeURIComponent('[현안 상담] '+d.type)+'&body='+encodeURIComponent(body);
      say(true,'<b>메일 프로그램에 요청 내용을 옮겨 적었습니다.</b><br>열린 메일을 보내면 접수됩니다. 메일 프로그램이 열리지 않으면 yongman@bridgelab.co.kr로 직접 보내 주세요.');
    };
    if(!local)return mail();
    fetch(ROOT+'api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
      .then(r=>r.ok?r.json():Promise.reject())
      .then(()=>{say(true,'<b>요청 내용을 이 컴퓨터에 저장했습니다.</b><br>로컬 실행 중이므로 외부로 전송하지 않았습니다. 공개 사이트에서는 같은 내용으로 메일 양식이 열립니다.');fm.reset();})
      .catch(mail);
  });
  return Promise.resolve();
};

document.addEventListener('DOMContentLoaded',()=>{
  const pg=document.body.getAttribute('data-page'),fn=PAGES[pg];
  if(fn)fn().catch(err=>{if(window.console)console.warn('데이터 랩:',err&&err.message);fail();});
});
})();
