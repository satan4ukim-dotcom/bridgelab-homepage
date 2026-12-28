/* 기술찾기: 검색어, 해결할 일, 적용 산업으로 목록을 추립니다. 자료는 화면 안(#tf-data)에 있어 외부로 요청하지 않습니다. */
(function(){
  const box=document.querySelector('.tf');if(!box)return;
  const $=s=>box.querySelector(s),$$=s=>[...box.querySelectorAll(s)];
  const flat=s=>s.toLowerCase().replace(/[\s·,()\/]+/g,'');
  const D=JSON.parse(document.getElementById('tf-data').textContent).map(d=>({...d,t:flat(d.t),k:d.k.toLowerCase().split(/\s+/),b:flat(d.b),g:flat(d.g)}));
  const list=$('.tf__l'),rows=new Map($$('.tf__l>a').map(a=>[+a.dataset.n,a])),order=[...rows.keys()];
  const q=$('#tq'),sj=$('#s-job'),si=$('#s-ind'),btn=$$('.tf__w button'),h=$('.tf__h h2'),cnt=$('.tf__h .basis'),reset=$('.js-reset'),none=$('.tf__0');
  const nameOf=(s,v)=>[...s.options].find(o=>o.value===v).textContent.replace(/ \(\d+\)$/,'');
  /* 찾는 뜻이 없는 말은 빼고, 조사를 떼어 비교합니다. */
  const STOP=/^(싶다|싶어요|싶습니다|싶은|방법|기술|특허|어떻게|하고|하는|있는|없는|없이|위한|대한|관련|찾기|찾는|문제|알고|만들고|해결|하고싶다|좀|더|수|것|및)$/;
  const VERB=[[/^(줄이|낮추|없애|막(고|는|아|으))[가-힣]*$/,'저감'],[/^(재|잴|재고|재는|측정)[가-힣]*$/,'측정'],[/^(검사)[가-힣]+$/,'검사'],[/^(부푸|부풀|부풂)[가-힣]*$/,'팽창'],[/^(시끄)[가-힣]*$/,'소음'],[/^(뜨거|발열)[가-힣]*$/,'발열']];
  const JOSA=/(으로|에서|까지|부터|에는|에게|이나|을|를|이|가|은|는|의|에|로|와|과|도)$/;
  function words(s){
    return s.toLowerCase().split(/[\s,·\/]+/).filter(w=>w&&!STOP.test(w)).map(w=>{
      const v=VERB.find(x=>x[0].test(w));if(v)return{a:[v[1]],weak:v[1]==='저감'||v[1]==='측정'};
      const c=w.replace(JOSA,'');return{a:c.length>1&&c!==w?[w,c]:[w]};});
  }
  function hit(d,w){let s=0;for(const x of w.a){
    if(d.t.includes(x))s=Math.max(s,6);if(d.k.some(k=>k===x))s=Math.max(s,5);else if(d.k.some(k=>k.includes(x)||(x.length>2&&k.length>1&&x.includes(k))))s=Math.max(s,4);
    if(d.b.includes(x))s=Math.max(s,2);if(d.g.includes(x))s=Math.max(s,1);}return s;}
  function search(text){
    const ws=words(text);if(!ws.length)return null;
    const need=ws.filter(w=>!w.weak),must=need.length?need:ws;
    const score=D.map(d=>{const m=must.map(w=>hit(d,w));return{n:d.n,m:m.filter(Boolean).length,s:m.reduce((a,b)=>a+b,0)+ws.filter(w=>w.weak).reduce((a,w)=>a+hit(d,w)/2,0)};});
    let r=score.filter(x=>x.m===must.length),part=false;
    if(!r.length&&must.length>1){const top=Math.max(...score.map(x=>x.m));if(top>0){r=score.filter(x=>x.m===top);part=true;}}
    const max=Math.max(0,...r.map(x=>x.s));
    /* 두 단어 이상이면 가장 잘 맞는 기술보다 점수가 크게 낮은 것은 뺍니다. */
    if(must.length>1)r=r.filter(x=>x.s>=max*.4);
    return{map:new Map(r.map(x=>[x.n,x.s])),part};
  }
  const st={job:'',ind:'',q:''};
  function draw(push){
    const f=st.q?search(st.q):null;
    const inQ=d=>!f||f.map.has(d.n),show=D.filter(d=>inQ(d)&&(!st.job||d.j===st.job)&&(!st.ind||d.i.includes(st.ind)));
    if(f)show.sort((a,b)=>f.map.get(b.n)-f.map.get(a.n)||order.indexOf(a.n)-order.indexOf(b.n));
    const on=new Set(show.map(d=>d.n));
    show.forEach(d=>list.appendChild(rows.get(d.n)));
    rows.forEach((a,n)=>{a.hidden=!on.has(n);});
    list.hidden=!show.length;none.hidden=!!show.length;
    const lab=[st.job&&nameOf(sj,st.job),st.ind&&nameOf(si,st.ind)].filter(Boolean).join(' · ');
    h.textContent=st.q?'「'+st.q+'」 검색 결과'+(lab?' · '+lab:''):lab||'전체 기술';
    cnt.textContent=show.length+'건'+(f&&f.part&&show.length?' · 입력한 단어 가운데 일부가 맞는 기술입니다.':'');
    reset.hidden=!(st.q||st.job||st.ind);sj.value=st.job;si.value=st.ind;
    btn.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.job||b.dataset.ind)&&b.dataset.job===st.job&&b.dataset.ind===st.ind)));
    $$('.tf__w i').forEach(i=>{const td=i.closest('button').dataset;i.className=on.has(+i.dataset.n)&&(!st.job||td.job===st.job)&&(!st.ind||td.ind===st.ind)?'':'off';});
    if(push){const u=new URLSearchParams();for(const k in st)if(st[k])u.set(k,st[k]);const s=u.toString();try{history.replaceState(null,'',s?'?'+s:location.pathname);}catch(e){}}
  }
  const go=()=>{const r=$('#result').getBoundingClientRect().top;if(r<0||r>innerHeight*.7)$('#result').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});h.focus({preventScroll:true});};
  let tm;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=q.value.trim();draw(1);},160);});
  $('.tf__q').addEventListener('submit',e=>{e.preventDefault();clearTimeout(tm);st.q=q.value.trim();draw(1);go();});
  $$('[data-q]').forEach(b=>b.addEventListener('click',()=>{q.value=st.q=b.dataset.q;st.job=st.ind='';draw(1);go();}));
  btn.forEach(b=>b.addEventListener('click',()=>{const same=b.getAttribute('aria-pressed')==='true';st.job=same?'':b.dataset.job;st.ind=same?'':b.dataset.ind;draw(1);}));
  sj.addEventListener('change',()=>{st.job=sj.value;draw(1);});si.addEventListener('change',()=>{st.ind=si.value;draw(1);});
  reset.addEventListener('click',()=>{st.q=st.job=st.ind=q.value='';draw(1);h.focus({preventScroll:true});});
  const u=new URLSearchParams(location.search),ok=(s,v)=>v&&[...s.options].some(o=>o.value===v)?v:'';
  st.q=(u.get('q')||'').trim();q.value=st.q;st.job=ok(sj,u.get('job'));st.ind=ok(si,u.get('ind'));
  draw();
})();
