document.documentElement.className=document.documentElement.className.replace('no-js','js');
document.addEventListener('DOMContentLoaded',function(){
  var btn=document.querySelector('.nav-toggle'),nav=document.getElementById('site-nav');
  function setOpen(o){if(!nav)return;nav.classList.toggle('is-open',o);if(btn)btn.setAttribute('aria-expanded',o?'true':'false');}
  if(btn&&nav){
    btn.addEventListener('click',function(){setOpen(btn.getAttribute('aria-expanded')!=='true');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&btn.getAttribute('aria-expanded')==='true'){setOpen(false);btn.focus();}});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false);});
  }
  /* 등장 애니메이션 */
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&rv.length){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){io.observe(el);});
  }else{rv.forEach(function(el){el.classList.add('in');});}
  /* 현재 섹션을 메뉴에 표시 */
  var ids=['customers','process','data','cases','resources'].filter(function(i){return document.getElementById(i);});
  if(!nav||!ids.length||!('IntersectionObserver' in window))return;
  var vis={},cur='',links=nav.querySelectorAll('a:not(.cta)');
  function mark(id){if(id===cur)return;cur=id;links.forEach(function(a){if(id&&a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});}
  var so=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting;});mark(ids.filter(function(i){return vis[i];}).pop()||'');},{rootMargin:'-20% 0px -60% 0px'});
  ids.forEach(function(i){so.observe(document.getElementById(i));});
});
/* 방문 통계(구글 애널리틱스 4). ID가 비어 있으면 아무 일도 하지 않습니다. 운영 주소에서만 집계합니다. */
(function(){
  var ID='G-517X0XREPE';
  if(!/^G-[A-Z0-9]+$/.test(ID)||location.hostname!=='www.bridgelab.co.kr')return;
  var KEY='bl-stat-off',off=false;
  try{off=localStorage.getItem(KEY)==='1';}catch(e){}
  window['ga-disable-'+ID]=off;
  if(!off){
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('js',new Date());
    window.gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.appendChild(s);
  }
  document.addEventListener('DOMContentLoaded',function(){
    var box=document.querySelector('footer.ft .ft__in>div');
    if(!box)return;
    var p=document.createElement('p'),t=document.createElement('span'),b=document.createElement('button');
    b.type='button';b.style.cssText='margin-left:8px;padding:4px 0;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer';
    function show(){
      t.textContent=off?'이 브라우저의 방문 통계 수집을 중단했습니다.':'서비스 개선을 위해 구글 애널리틱스(쿠키 사용)로 방문 통계를 수집합니다.';
      b.textContent=off?'수집 허용':'수집 거부';
    }
    b.addEventListener('click',function(){
      off=!off;window['ga-disable-'+ID]=off;
      try{if(off)localStorage.setItem(KEY,'1');else localStorage.removeItem(KEY);}catch(e){}
      show();
    });
    show();p.className='ft__stat';p.appendChild(t);p.appendChild(b);
    if(!box.querySelector('a[href*="privacy/"]')){var a=document.createElement('a');a.href='/privacy/';a.textContent='개인정보처리방침';a.style.cssText='margin-left:12px;text-decoration:underline';p.appendChild(a);}
    box.appendChild(p);
  });
})();
