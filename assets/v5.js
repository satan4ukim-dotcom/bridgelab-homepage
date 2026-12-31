/* 브릿지랩 홈페이지 v5 시안: 카드뉴스 펼쳐 보기, 서비스 패널, 목록 검색, 신청 양식 */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ROOT=document.documentElement.dataset.root||'';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* 카드뉴스 */
const strip=$('.strip');
if(strip){
  const v=$('.viewer'),img=$('img',v),pic=$('.viewer__img',v),big=$('.viewer__big',v),src=$('.viewer__src',v),h=$('h3',v),c=$('.viewer__c',v),[pv,nx]=$$('.viewer__nav .ibtn',v);let cur=null,i=1;
  const draw=()=>{const n=+cur.dataset.n,u=cur.dataset.u,f=ROOT+'assets/cards/'+cur.dataset.key+'/'+String(i).padStart(2,'0')+'.jpg';img.src=pic.href=big.href=f;img.alt=cur.dataset.title+' 카드'+(n>1?' '+i:'');h.textContent=cur.dataset.title;
    c.textContent=cur.dataset.d+(n>1?' · '+i+' / '+n+'장':'');v.classList.toggle('viewer--one',n<2);pv.hidden=nx.hidden=n<2;pv.disabled=i<=1;nx.disabled=i>=n;src.hidden=!u;if(u)src.href=u;};
  const close=()=>{if(!cur)return;cur.setAttribute('aria-expanded','false');v.hidden=true;cur.focus();cur=null;};
  strip.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b===cur)return close();if(cur)cur.setAttribute('aria-expanded','false');cur=b;i=1;b.setAttribute('aria-expanded','true');v.hidden=false;draw();v.scrollIntoView({block:strip.classList.contains('strip--grid')?'start':'nearest'});});
  pv.addEventListener('click',()=>{i--;draw();});nx.addEventListener('click',()=>{i++;draw();});
  $('.viewer__x',v).addEventListener('click',close);
  document.addEventListener('keydown',e=>{if(!cur)return;if(e.key==='Escape')close();else if(e.key==='ArrowRight'&&!nx.disabled){i++;draw();}else if(e.key==='ArrowLeft'&&!pv.disabled){i--;draw();}});
}

/* 목록 페이지: 분류와 검색 */
const box=$('[data-feed]');
if(box){
  const out=$('.feed',box),q=$('input[type=search]',box),cnt=$('.cnt',box),more=$('.js-more',box),STEP=30;let all=[],show=STEP;const st={g:'',k:'',r:''};
  const p=new URLSearchParams(location.search);st.g=p.get('g')||'';st.k=p.get('k')||'';st.r=p.get('r')||'';q.value=p.get('q')||'';
  const draw=()=>{
    const w=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const L=all.filter(x=>(!st.g||x.g.includes(st.g))&&(!st.k||(x.k||[]).includes(st.k))&&(!st.r||(x.r||[]).includes(st.r))&&w.every(t=>(x.t+' '+x.o).toLowerCase().includes(t)));
    cnt.textContent=L.length.toLocaleString('ko-KR')+'건';
    out.innerHTML=L.slice(0,show).map(x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener"><time>${x.d}</time><b>${esc(x.t)}</b><span>${esc(x.o)}</span></a>`).join('')||'<p class="empty">조건에 맞는 글이 없습니다. 분류를 「전체」로 변경하거나 검색어를 줄이시기 바랍니다.</p>';
    more.hidden=L.length<=show;
    document.dispatchEvent(new CustomEvent('feed',{detail:{list:L,all}}));
    $$('.chips button',box).forEach(b=>b.setAttribute('aria-pressed',st[b.dataset.f]===b.dataset.v));
    const u=new URLSearchParams();if(st.g)u.set('g',st.g);if(st.k)u.set('k',st.k);if(st.r)u.set('r',st.r);if(q.value.trim())u.set('q',q.value.trim());
    history.replaceState(null,'',location.pathname+(u+''?'?'+u:''));
  };
  fetch(ROOT+'assets/data/'+box.dataset.feed+'.json').then(r=>r.json()).then(d=>{all=d.items;draw();}).catch(()=>{});
  box.addEventListener('click',e=>{const b=e.target.closest('.chips button');if(b){st[b.dataset.f]=b.dataset.v;show=STEP;draw();}});
  q.addEventListener('input',()=>{show=STEP;draw();});more.addEventListener('click',()=>{show+=STEP;draw();});
}

/* 인사이트 목록: 분야와 검색. 주소 끝의 #cat=policy로도 분야를 고릅니다 */
const ps=$('[data-posts]');
if(ps){
  const L=$$('.posts a',ps),bs=$$('.chips button',ps),q=$('input[type=search]',ps),em=$('.empty',ps);let c='';
  const draw=()=>{const w=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;L.forEach(a=>{const ok=(!c||a.dataset.c===c)&&w.every(t=>a.dataset.q.includes(t));a.hidden=!ok;n+=ok;});em.hidden=n>0;bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));};
  const hash=()=>{const m=/#cat=(\w+)/.exec(location.hash);c=m&&bs.some(b=>b.dataset.c===m[1])?m[1]:'';draw();};
  bs.forEach(b=>b.addEventListener('click',()=>{c=b.dataset.c;history.replaceState(null,'',c?'#cat='+c:location.pathname+location.search);draw();}));
  q.addEventListener('input',draw);addEventListener('hashchange',hash);hash();
}

/* 양식의 data-recv 주소(build/receive/Code.gs)로 보내 담당자 메일로 접수합니다. 이 컴퓨터에서 시안을 볼 때는 보내지 않습니다 */
const LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const post=(form,m,d,ok)=>{
  const bt=$('button[type=submit]',form),f=new FormData(form),say=(t,k)=>{m.className='form__msg form__msg--'+k;m.textContent=t;m.hidden=false;};
  if(bt.disabled)return;
  if(LOCAL)return say('로컬에서 실행 중이므로 외부로 전송하지 않았습니다.','ok');
  const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);bt.disabled=true;say('입력한 내용을 보내고 있습니다.','ok');
  fetch(form.dataset.recv,{method:'POST',signal:c.signal,body:JSON.stringify({...d,agree:!!f.get('agree'),hp:f.get('hp')||''})})
    .then(r=>r.json()).then(r=>{if(!r.ok)throw 0;form.reset();say(ok,'ok');})
    .catch(()=>say('접수를 확인하지 못했습니다. 입력한 내용은 그대로 남아 있습니다. 잠시 뒤 다시 시도하거나 010-2960-8750으로 전화하시기 바랍니다.','err'))
    .finally(()=>{clearTimeout(t);bt.disabled=false;});
};

/* 상담 양식: 주소에 적힌 서비스, 고객 유형, 상담 내용을 미리 채우고, 신청하면 양식의 data-recv 주소로 보내 담당자 메일로 접수합니다(주소가 비어 있으면 메일 양식을 엽니다) */
const inq=$('#inq');
if(inq){
  const u=new URLSearchParams(location.search),svc=u.get('service'),issue=$('#f-issue'),ty=$('#f-type'),m=$('#inq-msg');
  if(svc&&!issue.value)issue.value='신청 서비스: '+svc.slice(0,60)+'\n\n';
  if(u.get('type')&&[...ty.options].some(o=>o.value===u.get('type')))ty.value=u.get('type');
  const tp=$$('input[name=topics]',inq);tp.forEach(i=>{if(i.value===u.get('topic'))i.checked=true;});
  const say=t=>{m.textContent=t;m.hidden=false;};
  inq.addEventListener('submit',e=>{
    e.preventDefault();if(!inq.reportValidity())return;
    const f=new FormData(inq),g=k=>f.get(k)||'',names=tp.filter(i=>i.checked).map(i=>$('b',i.closest('label')).textContent);
    const mail=()=>{const body=['기관·회사명: '+g('org'),'담당자: '+g('name'),'회신 이메일: '+g('email'),'상담할 내용: '+(names.join(', ')||'-'),'목표 일정: '+(g('due')||'-'),'','현재 현안:',g('issue')].join('\r\n');
      location.href='mailto:yongman@bridgelab.co.kr?subject='+encodeURIComponent('[현안 상담] '+g('type'))+'&body='+encodeURIComponent(body);
      say('메일 프로그램에 신청 내용을 입력했습니다. 열린 메일을 발송하면 접수됩니다. 메일 프로그램이 열리지 않으면 yongman@bridgelab.co.kr로 직접 발송하시기 바랍니다.');};
    if(!LOCAL){
      if(!inq.dataset.recv)return mail();
      post(inq,m,{type:g('type'),org:g('org'),name:g('name'),email:g('email'),issue:g('issue'),due:g('due'),topics:f.getAll('topics')},'상담 신청을 접수했습니다. 담당자가 내용을 확인한 뒤 입력하신 이메일로 답변드립니다.');
      return;
    }
    const d={type:g('type'),org:g('org'),name:g('name'),email:g('email'),issue:g('issue'),due:g('due'),topics:f.getAll('topics')};
    fetch(ROOT+'api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(r=>r.ok?r.json():Promise.reject())
      .then(()=>{say('신청 내용을 이 컴퓨터에 저장했습니다. 로컬에서 실행 중이므로 외부로 전송하지 않았습니다. 공개 사이트에서는 담당자 메일로 접수됩니다.');inq.reset();}).catch(mail);
  });
}

/* 서비스 직접 문의: 주소에 적힌 서비스를 미리 고르고, 문의를 담당자 메일로 접수합니다(접수 주소가 비어 있으면 메일 양식을 엽니다) */
const ak=$('#ask-form');
if(ak){
  const sv=$('#q-svc'),k=new URLSearchParams(location.search).get('service');
  if([...sv.options].some(o=>o.value===k))sv.value=k;
  ak.addEventListener('submit',e=>{
    e.preventDefault();if(!ak.reportValidity())return;
    const f=new FormData(ak),g=x=>f.get(x)||'',nm=sv.selectedOptions[0].textContent,m=$('.form__msg',ak);
    if(ak.dataset.recv)return post(ak,m,{kind:'ask',service:nm,org:g('org'),name:g('name'),email:g('email'),tel:g('tel'),issue:g('msg')},'문의를 접수했습니다. 담당자가 내용을 확인한 뒤 입력하신 이메일로 답변드립니다.');
    const body=['문의할 서비스: '+nm,'기관·회사명: '+g('org'),'담당자: '+g('name'),'회신 이메일: '+g('email'),'연락처: '+(g('tel')||'-'),'','문의 내용:',g('msg')].join('\r\n');
    location.href='mailto:yongman@bridgelab.co.kr?subject='+encodeURIComponent('[서비스 문의] '+nm+' · '+g('org'))+'&body='+encodeURIComponent(body);
    m.className='form__msg form__msg--ok';m.hidden=false;m.textContent='메일 프로그램에 문의 내용을 입력했습니다. 열린 메일을 발송하면 접수됩니다. 메일 프로그램이 열리지 않으면 010-2960-8750으로 전화하거나 yongman@bridgelab.co.kr로 직접 보내 주시기 바랍니다.';
  });
}

/* 공고 알림 신청: 담당자 메일로 접수합니다(접수 주소가 비어 있으면 메일 양식을 엽니다) */
const al=$('#alert-form');
if(al)al.addEventListener('submit',e=>{
  e.preventDefault();if(!al.reportValidity())return;
  const f=new FormData(al),sites=f.getAll('site'),m=$('.form__msg',al);
  m.hidden=false;
  if(!sites.length){m.className='form__msg form__msg--err';m.textContent='알림을 받을 사이트를 한 곳 이상 선택하시기 바랍니다.';return;}
  if(al.dataset.recv)return post(al,m,{kind:'alert',org:f.get('org'),name:f.get('name'),email:f.get('email'),kw:f.get('kw'),sites},'알림 신청을 접수했습니다. '+(al.dataset.note||''));
  const body=['기관·회사명: '+f.get('org'),'담당자: '+f.get('name'),'알림 받을 이메일: '+f.get('email'),'키워드: '+f.get('kw'),'사이트: '+sites.join(', '),'리마인드: 접수 마감 2주 전, 1주 전'].join('\r\n');
  location.href='mailto:yongman@bridgelab.co.kr?subject='+encodeURIComponent('[공고 알림 신청] '+f.get('org'))+'&body='+encodeURIComponent(body);
  m.className='form__msg form__msg--ok';m.textContent='메일 프로그램에 신청 내용을 입력했습니다. 열린 메일을 발송하면 접수됩니다. '+(al.dataset.note||'');
});
})();
