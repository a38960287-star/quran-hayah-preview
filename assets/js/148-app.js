'use strict';
/* القرآن حياة v2 — app logic */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={
  get(k,d){try{const v=localStorage.getItem('qh:'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('qh:'+k,JSON.stringify(v))}catch(e){}}
};
const arNum=n=>Number(n).toLocaleString('ar-EG');
const fmtTime=d=>d?d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'}):'—';
function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(t._tm);t._tm=setTimeout(()=>t.hidden=true,2600)}
async function loadJSON(url){const r=await fetch(url);if(!r.ok)throw new Error(url);return r.json()}

const RECITERS=[
  {id:'alafasy',br:128,name:'مشاري راشد العفاسي',img:'assets/img/reciters/alafasy.jpg'},
  {id:'abdulbasitmurattal',br:192,name:'عبد الباسط عبد الصمد',img:'assets/img/reciters/abdulbasit.png'},
  {id:'minshawi',br:128,name:'محمد صديق المنشاوي',img:'assets/img/reciters/minshawi.jpg'},
  {id:'husary',br:128,name:'محمود خليل الحصري',img:'assets/img/reciters/husary.jpg'},
  {id:'mahermuaiqly',br:128,name:'ماهر المعيقلي',img:'assets/img/reciters/maher.jpg'},
  {id:'ahmedajamy',br:128,name:'أحمد بن علي العجمي',img:'assets/img/reciters/ajamy.png'},
  {id:'saoodshuraym',br:64,name:'سعود الشريم',img:'assets/img/reciters/shuraim.png'},
  {id:'abdurrahmaansudais',br:192,name:'عبد الرحمن السديس',img:'assets/img/reciters/sudais.jpg'},
];
let BISM='';

/* ================= tabs ================= */
$$('.nav-btn').forEach(b=>b.addEventListener('click',()=>{
  $$('.nav-btn').forEach(x=>x.classList.toggle('active',x===b));
  $$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+b.dataset.view));
  if(b.dataset.view==='quran')initQuran();
  window.scrollTo({top:0});
}));

/* ================= greeting ================= */
function renderGreeting(){
  const h=new Date().getHours();
  const part=h>=5&&h<12?'صباح الخير':h<17?'نهارك سعيد':'مساء الخير';
  const name=store.get('name','');
  $('#greeting').textContent=name?`${part} يا ${name}`:part;
}
renderGreeting();

/* ================= verse of the day ================= */
let VERSES=[];
async function initVerse(){
  try{
    VERSES=await loadJSON('assets/data/verses.json');
    const idx=Math.floor(Date.now()/86400000)%VERSES.length;
    const v=VERSES[idx];
    $('#verse-text').textContent='﴿ '+v.x+' ﴾';
    $('#verse-ref').textContent=`سورة ${v.n} · الآية ${arNum(v.a)}`;
    $('#verse-share').onclick=()=>shareText(`﴿ ${v.x} ﴾ — سورة ${v.n}، الآية ${v.a} | عبر تطبيق القرآن حياة`);
    $('#verse-goto').onclick=()=>{openSurah(v.s,v.a);$$('.nav-btn')[1].click();setTimeout(()=>{const el=$('#mushaf-body').querySelector(`[data-ayah="${v.a}"]`);if(el){el.scrollIntoView({block:'center'});el.style.background='rgba(212,175,55,.3)';setTimeout(()=>el.style.background='',1800)}},400)};
  }catch(e){$('#verse-text').textContent='تعذر تحميل آية اليوم'}
}
async function shareText(text){
  if(navigator.share){try{await navigator.share({text})}catch(e){}}
  else{try{await navigator.clipboard.writeText(text);toast('تم نسخ الآية للمشاركة')}catch(e){toast('تعذر النسخ')}}
}
initVerse();

/* ================= videos ================= */
let VIDEOS=[],videoFilter='الكل',videoGrid=false;
async function initVideos(){
  try{
    VIDEOS=await loadJSON('assets/data/videos.json');
    const cats=['الكل',...new Set(VIDEOS.map(v=>v.c))];
    $('#video-filters').innerHTML=cats.map(c=>`<button class="chip${c==='الكل'?' active':''}" data-c="${c}" type="button">${c}</button>`).join('');
    $('#video-filters').addEventListener('click',e=>{
      const b=e.target.closest('.chip');if(!b)return;
      videoFilter=b.dataset.c;$$('#video-filters .chip').forEach(x=>x.classList.toggle('active',x===b));renderVideos();
    });
    $('#video-layout').onclick=()=>{videoGrid=!videoGrid;$('#video-layout').textContent=videoGrid?'عرض شريط':'عرض مربعات';renderVideos()};
    renderVideos();
  }catch(e){$('#video-strip').innerHTML='<p>تعذر تحميل الفيديوهات</p>'}
}
function renderVideos(){
  const list=VIDEOS.filter(v=>videoFilter==='الكل'||v.c===videoFilter);
  const el=$('#video-strip');
  el.classList.toggle('grid',videoGrid);
  el.innerHTML=list.map(v=>`
    <button class="video-card" data-id="${v.id}" data-t="${encodeURIComponent(v.t)}" type="button">
      <div class="video-thumb">
        <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="${v.t.replace(/"/g,'')}" loading="lazy">
        <span class="video-play"><span>▶</span></span>
        ${v.d?`<span class="video-dur">${fmtDur(v.d)}</span>`:''}
      </div>
      <span class="video-title">${v.t}</span>
      <span class="video-cat">${v.c}</span>
    </button>`).join('');
  el.querySelectorAll('.video-card').forEach(c=>c.addEventListener('click',()=>openVideo(c.dataset.id,decodeURIComponent(c.dataset.t))));
}
function fmtDur(s){const m=Math.floor(s/60),h=Math.floor(m/60);return (h?h+':':'')+String(m%60).padStart(h?2:1,'0')+':'+String(s%60).padStart(2,'0')}
function openVideo(id,title){
  $('#video-frame').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${title.replace(/"/g,'')}" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  $('#video-title').textContent=title;
  $('#video-modal').hidden=false;
}
initVideos();

/* ---------- modals close ---------- */
$$('[data-close]').forEach(el=>el.addEventListener('click',()=>{
  const m=el.closest('.modal,.sheet');
  if(m){m.hidden=true;if(m.id==='video-modal')$('#video-frame').innerHTML=''}
}));

/* ================= prayer times ================= */
const PRAYERS=[['fajr','الفجر'],['sunrise','الشروق'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
let CITIES=[];
async function initPrayer(){
  try{CITIES=await loadJSON('assets/data/cities.json')}catch(e){CITIES=[]}
  const sel=$('#city-select');
  sel.innerHTML='<option value="">اختر المدينة يدويا…</option>'+CITIES.map((c,i)=>`<option value="${i}">${c.n}</option>`).join('');
  sel.onchange=()=>{const c=CITIES[sel.value];if(c){store.set('loc',{la:c.la,lo:c.lo,name:c.n});renderPrayer()}};
  $('#locate-auto').onclick=()=>{
    if(!navigator.geolocation)return toast('المتصفح لا يدعم تحديد الموقع');
    toast('جار تحديد موقعك…');
    navigator.geolocation.getCurrentPosition(
      p=>{store.set('loc',{la:p.coords.latitude,lo:p.coords.longitude,name:'موقعك الحالي'});renderPrayer();toast('تم تحديد موقعك')},
      ()=>toast('تعذر الوصول لموقعك، اختر المدينة يدويا'),
      {timeout:12000});
  };
  renderPrayer();
  setInterval(tickCountdown,1000);
}
function prayerTimes(){
  const loc=store.get('loc',{la:30.0444,lo:31.2357,name:'القاهرة، مصر'});
  const method=store.get('method','Egyptian');
  const coords=new adhan.Coordinates(loc.la,loc.lo);
  const params=adhan.CalculationMethod[method]();
  params.madhab=adhan.Madhab.Shafi;
  return {pt:new adhan.PrayerTimes(coords,new Date(),params),loc};
}
function renderPrayer(){
  try{
    const {pt,loc}=prayerTimes();
    $('#prayer-loc').textContent=loc.name;
    const next=pt.nextPrayer&&pt.nextPrayer();
    $('#prayer-table').innerHTML=PRAYERS.map(([k,n])=>{
      const t=pt[k];
      const isNext=next===k||(next==='none'&&k==='fajr');
      return `<tr class="${isNext?'next':''}"><td>${n}</td><td>${fmtTime(t)}</td></tr>`;
    }).join('');
    tickCountdown();
  }catch(e){}
}
function tickCountdown(){
  try{
    const {pt}=prayerTimes();
    const next=pt.nextPrayer&&pt.nextPrayer();
    if(!next||next==='none'){$('#prayer-next-name').textContent='الفجر غدا';$('#prayer-countdown').textContent='—';return}
    const t=pt[next];const names=Object.fromEntries(PRAYERS);
    const diff=t-new Date();
    if(diff<0)return;
    const h=Math.floor(diff/36e5),m=Math.floor(diff%36e5/6e4),s=Math.floor(diff%6e4/1e3);
    $('#prayer-next-name').textContent='متبقي على '+names[next];
    $('#prayer-countdown').textContent=`${arNum(String(h).padStart(2,'0'))}:${arNum(String(m).padStart(2,'0'))}:${arNum(String(s).padStart(2,'0'))}`;
  }catch(e){}
}
initPrayer();

/* ================= quran ================= */
let Q=null,TAF=null,curSurah=1;
const THEMES=['white','sepia','dark'];
async function initQuran(){
  if(Q)return;
  try{
    Q=await loadJSON('assets/data/quran.json');
    BISM=Q[0].a[0];
    $('#surah-select').innerHTML=Q.map(s=>`<option value="${s.n}">${s.n}. ${s.name}</option>`).join('');
    const last=store.get('bookmark',null);
    curSurah=last?last.s:1;
    $('#surah-select').value=curSurah;
    $('#surah-select').onchange=()=>openSurah(+$('#surah-select').value);
    applyMushafPrefs();
    renderSurah();
    $('#font-inc').onclick=()=>setScale(+.25);
    $('#font-dec').onclick=()=>setScale(-.25);
    $('#theme-cycle').onclick=()=>{
      const cur=store.get('theme','white');
      const next=THEMES[(THEMES.indexOf(cur)+1)%THEMES.length];
      store.set('theme',next);applyMushafPrefs();toast('لون القراءة: '+({white:'أبيض',sepia:'أصفر',dark:'أسود'}[next]));
    };
    $('#fullscreen').onclick=()=>{
      const m=$('#mushaf');m.classList.toggle('fullscreen-mushaf');
      $('#fullscreen').textContent=m.classList.contains('fullscreen-mushaf')?'إغلاق':'ملء';
    };
    if(last)setTimeout(()=>{const el=$('#mushaf-body').querySelector(`[data-ayah="${last.a}"]`);if(el)el.scrollIntoView({block:'center'})},300);
  }catch(e){$('#mushaf-body').textContent='تعذر تحميل المصحف، تحقق من الاتصال ثم أعد فتح الصفحة'}
}
function applyMushafPrefs(){
  $('#mushaf').className='mushaf theme-'+store.get('theme','white');
  $('#mushaf').style.setProperty('--mushaf-scale',store.get('fontScale',2));
}
function setScale(d){
  let s=store.get('fontScale',2)+d;s=Math.min(3.4,Math.max(1.2,Math.round(s*4)/4));
  store.set('fontScale',s);$('#mushaf').style.setProperty('--mushaf-scale',s);
}
function openSurah(n,ayah){curSurah=n;$('#surah-select').value=n;renderSurah();if(!ayah)window.scrollTo({top:0})}
function renderSurah(){
  const s=Q[curSurah-1];
  $('#mushaf-head').innerHTML=`سورة ${s.name}<small>${s.t} · ${arNum(s.a.length)} آية</small>`;
  $('#mushaf-bismillah').textContent=(s.n===9)?'':BISM;
  $('#mushaf-body').innerHTML=s.a.map((t,i)=>`<span class="ayah" data-ayah="${i+1}">${t}<span class="ayah-num">${arNum(i+1)}</span></span>`).join(' ');
  $('#mushaf-nav').innerHTML=`
    ${s.n>1?'<button class="btn btn-ghost btn-sm" id="prev-surah" type="button">السورة السابقة</button>':'<span></span>'}
    ${s.n<114?'<button class="btn btn-ghost btn-sm" id="next-surah" type="button">السورة التالية</button>':'<span></span>'}`;
  const p=$('#prev-surah'),n=$('#next-surah');
  if(p)p.onclick=()=>openSurah(s.n-1);
  if(n)n.onclick=()=>openSurah(s.n+1);
}
$('#mushaf-body').addEventListener('click',e=>{
  const el=e.target.closest('.ayah');if(!el||!Q)return;
  openAyahSheet(curSurah,+el.dataset.ayah);
});
async function openAyahSheet(sn,an){
  const s=Q[sn-1];
  $('#sheet-ayah').textContent='﴿ '+s.a[an-1]+' ﴾';
  $('#sheet-ref').textContent=`سورة ${s.name} · الآية ${arNum(an)}`;
  $('#sheet-tafsir').textContent='جار التحميل…';
  $('#ayah-sheet').hidden=false;
  try{
    if(!TAF)TAF=await loadJSON('assets/data/tafsir.json');
    $('#sheet-tafsir').textContent=(TAF[String(sn)]||[])[an-1]||'لا يوجد تفسير متاح لهذه الآية';
  }catch(e){$('#sheet-tafsir').textContent='تعذر تحميل التفسير'}
  $('#sheet-copy').onclick=async()=>{try{await navigator.clipboard.writeText(`﴿ ${s.a[an-1]} ﴾ — سورة ${s.name}، الآية ${an}`);toast('تم نسخ الآية')}catch(e){}};
  $('#sheet-share').onclick=()=>shareText(`﴿ ${s.a[an-1]} ﴾ — سورة ${s.name}، الآية ${an} | عبر تطبيق القرآن حياة`);
  $('#sheet-bookmark').onclick=()=>{store.set('bookmark',{s:sn,a:an});toast('تم حفظ العلامة عند هذه الآية')};
  $('#sheet-play').onclick=()=>{ $('#ayah-sheet').hidden=true; openReciterModal(sn,an); };
}

/* ================= audio player ================= */
let player={audio:null,reciter:store.get('reciter','alafasy'),sn:1,a:1,playing:false};
function surahOffset(n){let off=0;for(let i=0;i<n-1;i++)off+=Q[i].a.length;return off}
function openReciterModal(sn,an){
  player.sn=sn;player.a=an;
  $('#reciter-grid').innerHTML=RECITERS.map(r=>`
    <button class="reciter-card${r.id===player.reciter?' active':''}" data-id="${r.id}" type="button">
      <img src="${r.img}" alt="صورة ${r.name}" width="56" height="56"><span>${r.name}</span>
    </button>`).join('');
  $('#reciter-modal').hidden=false;
  $('#reciter-grid').querySelectorAll('.reciter-card').forEach(c=>c.addEventListener('click',()=>{
    player.reciter=c.dataset.id;store.set('reciter',player.reciter);
    $('#reciter-modal').hidden=true;playAyah();
  }));
}
function playAyah(){
  const r=RECITERS.find(x=>x.id===player.reciter)||RECITERS[0];
  const g=surahOffset(player.sn)+player.a;
  const url=`https://cdn.islamic.network/quran/audio/${r.br}/ar.${r.id}/${g}.mp3`;
  if(!player.audio){player.audio=new Audio();player.audio.addEventListener('ended',nextAyah);player.audio.addEventListener('error',()=>toast('تعذر تشغيل الصوت'))}
  player.audio.src=url;player.audio.play().catch(()=>toast('اضغط تشغيل مرة أخرى'));
  player.playing=true;
  $('#player-bar').hidden=false;
  $('#player-photo').src=r.img;
  $('#player-title').textContent=r.name;
  $('#player-sub').textContent=`سورة ${Q[player.sn-1].name} · الآية ${arNum(player.a)}`;
  $('#player-toggle').textContent='⏸';
  const el=$('#mushaf-body').querySelector(`[data-ayah="${player.a}"]`);
  if(el){$$('#mushaf-body .ayah').forEach(x=>x.style.background='');el.style.background='rgba(212,175,55,.3)';el.scrollIntoView({block:'center'})}
}
function nextAyah(){
  const s=Q[player.sn-1];
  if(player.a<s.a.length){player.a++;playAyah()}
  else if(player.sn<114){player.sn++;player.a=1;openSurah(player.sn);playAyah()}
  else stopPlayer();
}
$('#player-toggle').onclick=()=>{
  if(!player.audio)return;
  if(player.audio.paused){player.audio.play();$('#player-toggle').textContent='⏸'}
  else{player.audio.pause();$('#player-toggle').textContent='▶'}
};
function stopPlayer(){if(player.audio)player.audio.pause();$('#player-bar').hidden=true;$$('#mushaf-body .ayah').forEach(x=>x.style.background='')}
$('#player-stop').onclick=stopPlayer;

/* ================= settings ================= */
function initSettings(){
  $('#profile-name').value=store.get('name','');
  $('#profile-name').addEventListener('change',e=>{store.set('name',e.target.value.trim());renderGreeting();toast('تم حفظ الاسم')});
  const photo=store.get('photo',null);
  if(photo)$('#profile-photo').src=photo;
  $('#profile-upload').addEventListener('change',e=>{
    const f=e.target.files[0];if(!f)return;
    const rd=new FileReader();
    rd.onload=()=>{
      const img=new Image();
      img.onload=()=>{
        const c=document.createElement('canvas');const m=Math.min(img.width,img.height);
        c.width=c.height=256;const x=c.getContext('2d');
        x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,256,256);
        const url=c.toDataURL('image/jpeg',.85);
        store.set('photo',url);$('#profile-photo').src=url;toast('تم حفظ الصورة');
      };
      img.src=rd.result;
    };
    rd.readAsDataURL(f);
  });
  $('#set-theme').value=store.get('theme','white');
  $('#set-theme').onchange=e=>{store.set('theme',e.target.value);if(Q)applyMushafPrefs()};
  $('#set-fontsize').value=String(store.get('fontScale',2));
  $('#set-fontsize').onchange=e=>{store.set('fontScale',+e.target.value);if(Q)applyMushafPrefs()};
  $('#set-method').value=store.get('method','Egyptian');
  $('#set-method').onchange=e=>{store.set('method',e.target.value);renderPrayer();toast('تم تحديث طريقة الحساب')};
}
initSettings();

/* ================= support form ================= */
$('#support-form').addEventListener('submit',async e=>{
  e.preventDefault();
  const f=e.target,btn=$('#support-submit');
  btn.disabled=true;btn.textContent='جار الإرسال…';
  const fd=new FormData(f);
  const payload={
    name:fd.get('name'),phone:fd.get('phone'),email:fd.get('email'),
    'نوع الاستفسار':fd.get('type'),message:fd.get('message'),
    _subject:'دعم - تطبيق القرآن حياة: '+fd.get('type'),
  };
  if(fd.get('allow_device')){
    payload['معلومات الجهاز']=JSON.stringify({ua:navigator.userAgent,screen:screen.width+'x'+screen.height,lang:navigator.language,platform:navigator.platform,tz:Intl.DateTimeFormat().resolvedOptions().timeZone});
  }
  if(fd.get('allow_location')&&navigator.geolocation){
    try{
      const p=await new Promise((res,rej)=>navigator.geolocation.getCurrentPosition(res,rej,{timeout:8000}));
      payload['الموقع التقريبي']=`${p.coords.latitude}, ${p.coords.longitude}`;
    }catch(err){payload['الموقع التقريبي']='رفض المستخدم أو تعذر الوصول'}
  }
  try{
    const r=await fetch('https://formsubmit.co/ajax/a38960287@gmail.com',{
      method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(payload)});
    if(!r.ok)throw new Error();
    $('#success-modal').hidden=false;f.reset();
  }catch(err){toast('تعذر الإرسال، حاول مرة أخرى')}
  btn.disabled=false;btn.textContent='إرسال إلى الدعم';
});

/* ================= pwa ================= */
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{})}
