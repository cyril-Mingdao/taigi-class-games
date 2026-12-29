/*! 宗龍的台語課・學思達講義版面程式 © 2026 詹宗龍（臺中明道中學）。保留一切權利。 */
(function(){
  var d=document, sheets=[].slice.call(d.querySelectorAll('.sheet'));
  sheets.forEach(function(s){var w=d.createElement('div');w.className='wrap';s.parentNode.insertBefore(w,s);w.appendChild(s);});

  // 標題：整行不換行（「(一)」不會單獨落到下一行），太長就縮字
  function fitTitle(h){
    h.style.fontSize='';
    var fs=parseFloat(getComputedStyle(h).fontSize);
    for(var i=0;i<80;i++){
      if(h.scrollWidth<=h.clientWidth+1 && h.offsetHeight<=fs*1.25*1.45) break;
      fs-=0.5; h.style.fontSize=fs+'px';
    }
  }
  // 生份字表：一格放不下先縮字（最小 62%），仍放不下才折行
  function fitCells(s){
    [].forEach.call(s.querySelectorAll('.wt td.c'),function(td){
      var v=td.querySelector('.v'); if(!v) return;
      v.style.fontSize=''; td.style.whiteSpace='';
      var avail=td.clientWidth-5, w=v.offsetWidth;
      if(w>avail){ var r=avail/w; if(r>=0.8){ v.style.fontSize=(r*100)+'%'; } else { td.style.whiteSpace='normal'; } }
    });
  }
  // 造句表：每組第二列平分剩餘高度
  function fitRows(s){
    var st=s.querySelector('.st'); if(!st) return;
    var gb=[].slice.call(st.querySelectorAll('tr.gb'));
    gb.forEach(function(r){r.style.height='';});
    var H=s.querySelector('.stwrap').clientHeight, used=st.tHead?st.tHead.offsetHeight:0;
    [].forEach.call(st.querySelectorAll('tr.ga'),function(r){used+=r.offsetHeight;});
    var each=Math.max((H-used-2)/gb.length,10);
    gb.forEach(function(r){r.style.height=each+'px';});
    // 表格框線會多出幾 px 壓到頁尾：量實際底邊，超出多少就從各列平均扣回
    var wb=s.querySelector('.stwrap').getBoundingClientRect().bottom, tb=st.getBoundingClientRect().bottom;
    if(tb>wb){ each=Math.max(each-(tb-wb+1)/gb.length,10); gb.forEach(function(r){r.style.height=each+'px';}); }
  }
  function over(s){
    var inn=s.querySelector('.in');
    if(inn.scrollHeight>inn.clientHeight+1) return true;
    if([].some.call(inn.children,function(c){return c.offsetTop+c.offsetHeight>inn.clientHeight+1;})) return true;
    return hitFoot(s);
  }
  // 2026-12-01：版權頁尾不可壓到內文。.vwrap／.stwrap 是固定高度的框，裡面的表格溢出框外時
  // 框本身不算溢出（上面兩個檢查抓不到），所以逐一比對所有內文元素的底邊是否超過頁尾頂端。
  function hitFoot(s){
    var f=s.querySelector('.foot'); if(!f) return false;
    var top=f.getBoundingClientRect().top+parseFloat(getComputedStyle(f).paddingTop||0)*0.5;
    return [].some.call(s.querySelectorAll('.in *'),function(e){
      if(e===f||f.contains(e)) return false;
      var r=e.getBoundingClientRect();
      return r.height>0&&r.width>0&&r.bottom>top+0.5;
    });
  }
  window.HAK_HITFOOT=function(){return sheets.map(hitFoot);};
  // 整頁：內容太多就等比縮字，保證一節一張 A4
  function fit(s){
    var k=1; s.style.setProperty('--k','1');
    [].forEach.call(s.querySelectorAll('.fit'),fitTitle);
    fitCells(s);
    for(var i=0;i<30&&over(s);i++){ k-=0.02; s.style.setProperty('--k',k.toFixed(2)); fitCells(s); }
    fitRows(s);
    return {k:+k.toFixed(2),overflow:over(s)};
  }
  // 2026-12-17：講義一律左右滿版（紙張寬＝視窗寬，不設放大上限、不留灰邊）；改變視窗大小時停在原來讀到的地方
  function scale(){
    var avail=d.getElementById('pages').clientWidth; if(!avail) return;   // 個人分頁顯示中（#pages 藏起來）
    var se=d.scrollingElement||d.documentElement;
    var bar=d.querySelector('.bar'), top=bar?bar.offsetHeight:0, at=null;
    sheets.forEach(function(s){ var r=s.parentNode.getBoundingClientRect();
      if(!at&&se.scrollTop>0&&r.height>0&&r.bottom>top) at={w:s.parentNode,f:(top-r.top)/r.height}; });
    sheets.forEach(function(s){
      // 紙張四周的列印留白在螢幕上裁掉，只留 G px（列印與 PDF 仍是完整 A4）
      var G=10,inn=s.querySelector('.in'),x=Math.max(inn.offsetLeft-G,0),y=Math.max(inn.offsetTop-G,0),
          W=s.offsetWidth-2*x,H=s.offsetHeight-y-(G>>1),k=avail/W;
      s.style.transform='scale('+k+') translate('+(-x)+'px,'+(-y)+'px)'; s.parentNode.style.width=avail+'px'; s.parentNode.style.height=(H*k)+'px';
    });
    if(at){ var r=at.w.getBoundingClientRect(); se.scrollTop+=r.top+at.f*r.height-(bar?bar.offsetHeight:0); }
  }
  function run(){
    var rep={k:1,overflow:false,sheets:[]};
    sheets.forEach(function(s){var r=fit(s); rep.sheets.push(r); rep.k=Math.min(rep.k,r.k); rep.overflow=rep.overflow||r.overflow;});
    scale(); window.HAK_REPORT=rep; window.HAK_READY=true;
    if(/^#(personal|p|個人)$/.test(decodeURIComponent(location.hash))) view('p');
  }
  // 2026-12-28：只等這頁真正用到的字型（單課子集 HkT，見 tools/page_font.py），不再強制載入全站共用字型
  var ready=[];
  if(d.fonts){ if(sheets[0]){ var ff=getComputedStyle(sheets[0]).fontFamily.split(',')[0]; void d.body.offsetHeight; ready.push(d.fonts.load('16px '+ff,'臺台語')); } ready.push(d.fonts.ready); }
  Promise.all(ready).then(run,run);
  window.addEventListener('resize',function(){clearTimeout(scale.t);scale.t=setTimeout(scale,120);});

  // 下載 PDF：支援時跳「另存新檔」（預設桌面），否則一般下載
  // 2026-12-17：兩顆鈕——#dl 小組講義、#dlp 個人講義（<a href download>，這支程式沒載到也能下載）
  var tip=d.getElementById('tip');
  function say(t){tip.textContent=t;tip.hidden=false;clearTimeout(say.t);say.t=setTimeout(function(){tip.hidden=true;},2600);}
  // 2026-12-18：仿 chef-I 頂欄分頁「講義(小組)／講義(個人)」切換，#dl 下載目前分頁的 PDF（網址加 #personal 直接開個人）
  var pv=d.getElementById('pv'), pg=d.getElementById('pages'), sm=d.querySelector('.bar small'), cur='g',
      tabs=[].slice.call(d.querySelectorAll('.bar .tab')), sm0=sm?sm.textContent:'';
  function view(v){
    if(!pv) return; cur=v;
    tabs.forEach(function(t){t.setAttribute('aria-selected',t.getAttribute('data-v')===v?'true':'false');});
    pv.hidden=v!=='p'; pg.hidden=v==='p'; d.body.classList.toggle('vp',v==='p');
    if(sm) sm.textContent=v==='p'?sm0.replace(/共\s*\d+\s*頁/,pv.getAttribute('data-small')):sm0;
    var dl=d.getElementById('dl'); if(dl) dl.title='下載 PDF：學思達講義'+(v==='p'?'(個人)，每人一張、畫卡作答':'(小組)');
    if(v==='g') scale(); else fitTL();
    try{history.replaceState(null,'',location.pathname+location.search+(v==='p'?'#personal':''));}catch(x){}
    (d.scrollingElement||d.documentElement).scrollTop=0;
  }
  // 2026-12-18 個人分頁透明文字層：逐行用 scaleX 拉到 PDF 原本的行寬（寬度用 cqw，視窗縮放比例不變，仍於改大小時重算）
  function fitTL(){
    if(!pv||pv.hidden) return;
    [].forEach.call(pv.querySelectorAll('.tl>div'),function(e){
      var cw=e.parentNode.clientWidth; if(!cw) return;
      e.style.transform='none'; var ow=e.offsetWidth; if(!ow) return;
      e.style.transform='scaleX('+(parseFloat(e.getAttribute('data-w'))*cw/100/ow).toFixed(4)+')';
    });
  }
  window.addEventListener('resize',function(){clearTimeout(fitTL.t);fitTL.t=setTimeout(fitTL,150);});
  if(d.fonts&&d.fonts.ready) d.fonts.ready.then(fitTL);
  tabs.forEach(function(t){t.addEventListener('click',function(){view(t.getAttribute('data-v'));});});
  window.HAK_VIEW=view;
  function bind(b,get){
    if(!b) return;
    function plain(pdf,name){var a=d.createElement('a');a.href=pdf;a.download=name+'.pdf';d.body.appendChild(a);a.click();a.remove();say('已開始下載 PDF');}
    b.addEventListener('click',function(e){
      e.preventDefault();
      if(b.classList.contains('busy')) return;
      var x0=get(), pdf=x0[0], name=x0[1];
      var inFrame=false; try{inFrame=window.self!==window.top;}catch(x){inFrame=true;}
      if(!window.showSaveFilePicker||inFrame){plain(pdf,name);return;}
      var h;
      window.showSaveFilePicker({suggestedName:name+'.pdf',startIn:'desktop',types:[{description:'PDF 講義',accept:{'application/pdf':['.pdf']}}]})
      .then(function(x){h=x;b.classList.add('busy');return fetch(pdf);})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.blob();})
      .then(function(blob){return h.createWritable().then(function(w){return w.write(blob).then(function(){return w.close();});});})
      .then(function(){b.classList.remove('busy');say('已存檔：'+h.name);})
      .catch(function(err){b.classList.remove('busy');if(err&&err.name==='AbortError')return;plain(pdf,name);});
    });
  }
  bind(d.getElementById('dl'),function(){return cur==='p'&&pv?[pv.getAttribute('data-pdf'),pv.getAttribute('data-name')]:[HAK_PDF,HAK_NAME];});
  var pb=d.getElementById('dlp'); if(pb) bind(pb,function(){return [pb.getAttribute('href'),pb.getAttribute('download').replace(/\.pdf$/,'')];});   // 舊版頁面相容

  // QR code 鈕（2026-12-01）：點了全螢幕顯示本網頁 QR，再點一下畫面（或按 Esc）取消全螢幕
  var qb=d.getElementById('qrb'), qf=d.getElementById('qrfull'), qfs=false;
  function qrClose(){ if(qf.hidden) return; qf.hidden=true;
    if(qfs&&d.fullscreenElement&&d.exitFullscreen) d.exitFullscreen().catch(function(){}); qfs=false; }
  if(qb&&qf){
    qb.addEventListener('click',function(){
      qf.hidden=false; var el=d.documentElement;
      if(!d.fullscreenElement&&el.requestFullscreen) el.requestFullscreen().then(function(){qfs=true;}).catch(function(){});
    });
    qf.addEventListener('click',qrClose);
    d.addEventListener('keydown',function(e){ if(e.key==='Escape') qrClose(); });
    d.addEventListener('fullscreenchange',function(){ if(!d.fullscreenElement&&qfs){ qfs=false; qf.hidden=true; } });
  }

  // 全螢幕切換鈕（2026-12-02）：同一顆鈕 全螢幕 ⇄ 解除全螢幕；不支援的瀏覽器（iPhone Safari）藏起來
  var fb=d.getElementById('fsb');
  if(fb){
    var de=d.documentElement,
        canFs=!!(d.fullscreenEnabled||d.webkitFullscreenEnabled)&&!!(de.requestFullscreen||de.webkitRequestFullscreen);
    if(!canFs){ fb.hidden=true; }
    else{
      var fsEl=function(){ return d.fullscreenElement||d.webkitFullscreenElement; };
      var fsSync=function(){ var on=!!fsEl(), t=on?'解除全螢幕':'全螢幕';
        fb.classList.toggle('on',on); fb.setAttribute('aria-pressed',on?'true':'false');
        fb.title=t; fb.setAttribute('aria-label',t); fb.querySelector('.fs-t').textContent=t; };
      fb.addEventListener('click',function(){
        if(fsEl()){ (d.exitFullscreen||d.webkitExitFullscreen).call(d); }
        else{ var r=(de.requestFullscreen||de.webkitRequestFullscreen).call(de); if(r&&r.catch) r.catch(function(){}); }
      });
      d.addEventListener('fullscreenchange',fsSync); d.addEventListener('webkitfullscreenchange',fsSync);
      fsSync();
    }
  }
})();

/* pen-start：由 pen_sync.py 產生 */
(function(){var deck=function(){try{return parent!==window&&!!parent.document.getElementById('stage');}catch(e){return false;}};
window.PTR_OPT={skip:function(){return deck();},target:function(){return (function(q){return q&&!q.hidden?q:document.body;})(document.getElementById('qrfull'));},short:function(k){var b=document.querySelector('.bar');window.scrollBy({top:(k==='PageDown'?1:-1)*Math.max(120,innerHeight-(b?b.offsetHeight:0)-40),behavior:'smooth'});}};
(function(){var last={};window.addEventListener('keydown',function(e){var k=e.key,t=e.target;
if(k!=='ArrowUp'&&k!=='ArrowDown'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing||deck()||(function(q){return q&&!q.hidden;})(document.getElementById('qrfull')))return;
if(t&&t.closest&&t.closest('input:not([type=checkbox]):not([type=radio]):not([type=button]),textarea,select,[contenteditable=""],[contenteditable=true]'))return;
var b=(document.scrollingElement||document.documentElement);if(!b)return;e.preventDefault();e.stopImmediatePropagation();
var n=performance.now(),h=b.clientHeight,y=(n-last.t<500?last.y:b.scrollTop)+(k==='ArrowDown'?1:-1)*(e.repeat?45:Math.max(80,Math.round(h*.15)));
y=Math.max(0,Math.min(y,b.scrollHeight-h));last={y:y,t:n};b.scrollTo({top:y,behavior:e.repeat?'instant':'smooth'});},true);})();
})();
/* 簡報筆（詹宗龍，臺中明道中學；標準件 taigi-web-deck/assets/pointer.js）
   Page Up／Page Down 短按換頁（放開時換），按住 0.3 秒以上＝螢光筆／2 倍放大聚光燈，放開就恢復。
   短按時補送一個帶 short 記號的 keydown，由網頁原本的翻頁程式處理。單一文件的網頁直接放在最後即可。
   會捲動的網頁（學思達講義）先設 window.PTR_OPT＝{skip():true 就不處理, target():要放大的元素, short(k):短按時做的事}，三項都可省略。 */
(()=>{
const O=window.PTR_OPT||{};
const PT={m:'',x:null,y:null,pts:[],raf:0,cv:null,pend:null,on:0};
function ptMove(e){(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(v=>{PT.x=v.clientX;PT.y=v.clientY;if(PT.m==='PageUp')PT.pts.push({x:PT.x,y:PT.y,t:performance.now()})})}
function ptStart(k){PT.m=k;PT.pts=[];PT.t=performance.now();
 if(!PT.cv){const c=PT.cv=document.createElement('canvas');c.id='ptr';c.setAttribute('aria-hidden','true');c.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;z-index:2147483647;cursor:none;touch-action:none;display:none';
  if('popover' in c)c.popover='manual';c.addEventListener('pointermove',ptMove);['mousedown','pointerdown','click'].forEach(n=>c.addEventListener(n,e=>{e.preventDefault();e.stopPropagation()}));document.documentElement.append(c)}
 PT.cv.style.display='block';if(PT.cv.showPopover)try{PT.cv.showPopover()}catch(e){}
 PT.raf=requestAnimationFrame(ptDraw)}
function ptUnzoom(){const z=PT.z;if(!z)return;PT.z=null;z.el.style.transform=z.old[0];z.el.style.transformOrigin=z.old[1];if(z.clip)document.documentElement.style.overflowX=z.old[2]}
/* 放大的中心：頁面有捲動時要加上捲動量，不然會放大到別的地方 */
function ptZoom(x,y,k){let z=PT.z;if(!z){const el=O.target&&O.target()||document.body,h=document.documentElement,b=el.getBoundingClientRect(),fx=getComputedStyle(el).position==='fixed',v=e=>getComputedStyle(e).overflowX==='visible';
  z=PT.z={el,fx,l:b.left+(fx?0:scrollX),t:b.top+(fx?0:scrollY),clip:el===document.body&&v(h)&&v(el),old:[el.style.transform,el.style.transformOrigin,h.style.overflowX]};if(z.clip)h.style.overflowX='hidden'}
 z.el.style.transformOrigin=`${x+(z.fx?0:scrollX)-z.l}px ${y+(z.fx?0:scrollY)-z.t}px`;z.el.style.transform=`scale(${k})`}
function ptStop(){if(PT.pend){clearTimeout(PT.pend.tm);PT.pend=null}if(!PT.m)return;PT.m='';PT.pts=[];cancelAnimationFrame(PT.raf);ptUnzoom();
 if(PT.cv.hidePopover)try{PT.cv.hidePopover()}catch(e){}PT.cv.style.display='none'}
function ptDraw(){if(!PT.m)return;const c=PT.cv,W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,2),g=c.getContext('2d'),now=performance.now(),x=PT.x??W/2,y=PT.y??H/2,m=Math.min(W,H);
 if(c.width!==Math.round(W*q)||c.height!==Math.round(H*q)){c.width=Math.round(W*q);c.height=Math.round(H*q)}
 g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);
 if(PT.m==='PageUp'){/* 螢光筆：粗筆跡，停 2.4 秒後淡掉；粉紅在黑、白、黃底都看得到 */
  c.style.opacity=.5;const L=3000,F=600,P=PT.pts=PT.pts.filter(p=>now-p.t<L),R=m*.045;g.lineCap=g.lineJoin='round';g.lineWidth=R;
  const old=P.filter(p=>now-p.t>L-F),nw=P.slice(Math.max(0,old.length-1));g.lineCap='butt';
  for(let i=1;i<old.length;i++){g.strokeStyle=`rgba(255,45,149,${(L-(now-old[i].t))/F})`;g.beginPath();g.moveTo(old[i-1].x,old[i-1].y);g.lineTo(old[i].x,old[i].y);g.stroke()}
  g.lineCap='round';g.strokeStyle=g.fillStyle='#ff2d95';if(nw.length>1){g.beginPath();g.moveTo(nw[0].x,nw[0].y);nw.slice(1).forEach(p=>g.lineTo(p.x,p.y));g.stroke()}
  g.beginPath();g.arc(x,y,R/2,0,6.284);g.fill()}
 else{c.style.opacity=1;let k=Math.min(1,(now-PT.t)/160);k=1-(1-k)*(1-k);ptZoom(x,y,1+k);
  const r=m*.3,z=g.createRadialGradient(x,y,r*.93,x,y,r);z.addColorStop(0,'rgba(0,0,0,0)');z.addColorStop(1,'rgba(0,0,0,.86)');g.fillStyle=z;g.fillRect(0,0,W,H)}
 PT.raf=requestAnimationFrame(ptDraw)}
addEventListener('mousemove',e=>{if(!PT.m){PT.x=e.clientX;PT.y=e.clientY}},{capture:true,passive:true});
addEventListener('keydown',e=>{const k=e.key;if(e.short||k!=='PageUp'&&k!=='PageDown'||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||O.skip&&O.skip())return;
 e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;ptStop();PT.pend={k,at:e.timeStamp,hold:false,tm:setTimeout(()=>{if(PT.pend){PT.pend.hold=true;ptStart(k)}},300)}},true);
addEventListener('keyup',e=>{const p=PT.pend;if(!p||e.key!==p.k)return;e.preventDefault();e.stopImmediatePropagation();ptStop();if(!p.hold||e.timeStamp-p.at<300){/* 電腦忙時計時器會先跑，用按鍵時間判斷才準 */if(O.short)return O.short(p.k);const v=new KeyboardEvent('keydown',{key:p.k,bubbles:true,cancelable:true});v.short=true;document.body.dispatchEvent(v)}},true);
addEventListener('blur',ptStop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)ptStop()});
})();
/* pen-end */
