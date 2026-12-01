(()=>{"use strict";"use strict";
const DUM=document.createElement("div"),PAGE=document.body.dataset.page||"home",$=(s,r=document)=>r.querySelector(s)||DUM,$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},j(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},sj(k,v){this.set(k,JSON.stringify(v))}};
const AR=n=>Number(n).toLocaleString("ar-EG");
const ic=(n,c="")=>`<i class="ic i-${n} ${c}" aria-hidden="true"></i>`;
const norm=x=>x.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"").replace(/[ٱأإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase();
const dkey=d=>d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
let tt;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2400)}
async function getJSON(u,ms=10000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error("http");return await r.json()}finally{clearTimeout(t)}}
const BSM_WORDS="بسم الله الرحمن الرحيم";
function stripBsm(t){const w=t.trim().split(/\s+/);return norm(w.slice(0,4).join(" "))===BSM_WORDS?{b:w.slice(0,4).join(" "),rest:w.slice(4).join(" ")}:{b:"",rest:t}}

/* ---------- الثيم ---------- */
const root=document.documentElement,tb=$("#themeBtn");
function setTheme(t){root.dataset.theme=t;ls.set("qh_theme",t);tb.innerHTML=ic(t==="dark"?"sun":"moon");tb.setAttribute("aria-label",t==="dark"?"التبديل إلى الوضع النهاري":"التبديل إلى الوضع الليلي")}
tb.onclick=()=>setTheme(root.dataset.theme==="dark"?"light":"dark");setTheme(root.dataset.theme==="light"?"light":"dark");
$("#burger").onclick=e=>{const o=$("#nav").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o)};

/* ---------- صفحات منفصلة ---------- */
let mInit=false;
function route(){$("#nav").classList.remove("open");$("#burger").setAttribute("aria-expanded","false");
 if(PAGE==="mushaf"&&!mInit){mInit=true;initMushaf()}if(PAGE==="adhkar")renderAz()}

/* ---------- الإحصائيات ---------- */
function setRecent(t){ls.set("qh_recent",t);$("#sRecent").textContent=t;$("#sRecent").title=t}
function updFav(){$("#sFav").textContent=AR(favs.length)+" فيديو"}
(function streak(){const t=dkey(new Date()),last=ls.get("qh_visit");let n=+ls.get("qh_streak")||0;
 if(last!==t){const y=new Date();y.setDate(y.getDate()-1);n=(last===dkey(y)&&n>0)?n+1:1;ls.set("qh_visit",t);ls.set("qh_streak",String(n))}
 $("#sStreak").textContent=AR(n||1)+" يوم متتالي"})();
setRecent(ls.get("qh_recent")||"لم تستمع بعد");

/* ---------- آية اليوم (النص من alquran.cloud فقط) ---------- */
const DAILY=["2:255","13:28","94:5-6","39:53","3:139","2:152","2:186","65:3","40:60","12:87","9:51","20:25-28","93:3-5","103:1-3","112:1-4","50:16","17:82","54:17","15:9","2:201","3:173","2:153","16:97","55:13","67:1-2","1:1-7","36:58","2:216","3:8","7:23"];
async function fetchAyah(s,a){const k=`qh_ay_${s}_${a}`,c=ls.j(k,null);if(c)return c;
 const j=await getJSON(`https://api.alquran.cloud/v1/ayah/${s}:${a}/quran-uthmani`),d=j.data;let t=d.text;if(!t)throw new Error("empty");
 if(d.numberInSurah===1&&s!==1&&s!==9)t=stripBsm(t).rest;const o={t,sn:d.surah.name,n:d.numberInSurah};ls.sj(k,o);return o}
async function fetchRef(ref){const [s,r]=ref.split(":"),[a,b]=r.split("-").map(Number),ns=[];for(let i=a;i<=(b||a);i++)ns.push(i);
 const ps=await Promise.all(ns.map(n=>fetchAyah(+s,n)));
 return{text:ps.map(p=>ps.length>1?`${p.t} ﴿${AR(p.n)}﴾`:p.t).join(" "),label:`${ps[0].sn} · ${ps.length>1?"الآيات":"الآية"} ${AR(a)}${b?"–"+AR(b):""}`}}
let dayData={text:"وَمَا كَانَ رَبُّكَ نَسِيًّا",label:"[مريم: 64]"};
function showDaily(){const t=dayData.text,e=$("#dText");e.textContent="﴿ "+t+" ﴾";e.classList.toggle("long",t.length>180);$("#dLabel").textContent=dayData.label}
(async function(){const now=new Date(),doy=Math.floor((now-new Date(now.getFullYear(),0,0))/864e5),ref=DAILY[doy%DAILY.length],ck=ls.j("qh_day",null);
 if(ck&&ck.k===dkey(now)){dayData=ck.d;showDaily();return}
 try{dayData=await fetchRef(ref);ls.sj("qh_day",{k:dkey(now),d:dayData});showDaily()}catch(e){showDaily()}})();
$("#dShare").onclick=async()=>{const x=`﴿ ${dayData.text} ﴾\n${dayData.label}\n— القرآن حياة`;
 if(navigator.share){try{await navigator.share({text:x,url:location.href.split("#")[0]});return}catch(e){if(e&&e.name==="AbortError")return}}
 try{await navigator.clipboard.writeText(x);toast("تم النسخ")}catch(e){const t=document.createElement("textarea");t.value=x;document.body.append(t);t.select();try{document.execCommand("copy");toast("تم النسخ")}catch(_){toast("تعذّر النسخ")}t.remove()}};

/* ---------- الفيديوهات ---------- */
const LIBRARY = [
  {id: "X2YnP50cwNU", t: "سورة البقرة كاملة", w: "مشاري راشد العفاسي", d: "2:21:21", c: "tilawa"},
  {id: "b4i7j6U7Ul8", t: "سورة البقرة (النسخة الأصلية)", w: "ماهر المعيقلي", d: "1:33:32", c: "tilawa"},
  {id: "fLHVCOLU_WI", t: "سورة الكهف كاملة", w: "مشاري راشد العفاسي", d: "39:37", c: "tilawa"},
  {id: "dZTfXiPSZyE", t: "سورة الرحمن", w: "مشاري راشد العفاسي", d: "22:58", c: "tilawa"},
  {id: "z8e7fi03ZlA", t: "سورة يس (مرتل)", w: "عبد الباسط عبد الصمد", d: "30:36", c: "tilawa"},
  {id: "QaQuR4Xr5zQ", t: "سورة الملك (مجوَّد)", w: "محمد صديق المنشاوي", d: "13:33", c: "tilawa"},
  {id: "68kwwq0NWeM", t: "سورة مريم كاملة", w: "أحمد العجمي", d: "28:45", c: "tilawa"},
  {id: "MO7tbUxaqwY", t: "سورة يوسف كاملة", w: "عبد الباسط عبد الصمد", d: "1:05:21", c: "tilawa"},
  {id: "WVO2Dx10d7E", t: "سورة طه", w: "مشاري راشد العفاسي", d: "48:12", c: "tilawa"},
  {id: "wRWcSKHabeQ", t: "سورة الفجر", w: "عبد الباسط عبد الصمد", d: "8:11", c: "tilawa"},
  {id: "qRRB3HP0Ahk", t: "سورة ق (مرتّل)", w: "محمود خليل الحصري", d: "12:50", c: "tilawa"},
  {id: "aGErsLzFq70", t: "سورة الواقعة", w: "مشاري راشد العفاسي", d: "17:17", c: "tilawa"},
  {id: "TzLbwJmqe1w", t: "سورة الإسراء كاملة", w: "أحمد العجمي", d: "39:17", c: "tilawa"},
  {id: "VdkNBdfi14Y", t: "سورة النبأ (مجوَّد)", w: "محمد صديق المنشاوي", d: "10:09", c: "tilawa"},
  {id: "1GrJkluQK_o", t: "كيف تعيش مرتاحًا في هذا الزمان الصعب", w: "محمد راتب النابلسي", d: "55:42", c: "dars"},
  {id: "eKuM3DJNelY", t: "الوصول إلى الله - درس مهم لكل مسلم", w: "محمد راتب النابلسي", d: "44:31", c: "dars"},
  {id: "yHI3pABLEuI", t: "هكذا عرفناهم ولهذا اتبعناهم", w: "عمر عبد الكافي", d: "42:19", c: "dars"},
  {id: "9CAFyojGeH0", t: "بالمؤمنين رؤوف رحيم", w: "عمر عبد الكافي", d: "38:07", c: "dars"},
  {id: "Gb4S3cPr1Rs", t: "معجزات الأنبياء عليهم السلام", w: "محمد العريفي", d: "1:12:45", c: "dars"},
  {id: "RJzlSvjRhm4", t: "لمن أراد أن يرضى الله عنه", w: "عائض القرني", d: "33:56", c: "dars"},
  {id: "I2xe6p5nsms", t: "أسباب السعادة في الدارين", w: "عبداللطيف الشاماني", d: "58:20", c: "dars"},
  {id: "pBqCT3DEHlQ", t: "أسباب السعادة في الإسلام", w: "فريد تريكي", d: "47:33", c: "dars"},
  {id: "jRP7vbRxJX0", t: "دعاء ليلة ٢٧ رمضان", w: "مشاري راشد العفاسي", d: "14:41", c: "dua"},
  {id: "S3W_xx9Cpbg", t: "دعاء القنوت", w: "مشاري راشد العفاسي", d: "7:52", c: "dua"},
  {id: "DwoBqmejUWI", t: "دعاء الوتر", w: "مشاري راشد العفاسي", d: "11:26", c: "dua"},
  {id: "MOcZO_c7fuY", t: "أدعية تريح القلب", w: "مشاري راشد العفاسي", d: "30:14", c: "dua"},
  {id: "_x-MfPJVIE4", t: "الرقية الشرعية كاملة", w: "مشاري راشد العفاسي", d: "1:59:03", c: "dua"},
  {id: "4mxByRIiRxM", t: "الرقية الشرعية (النسخة الأصلية)", w: "ماهر المعيقلي", d: "1:44:10", c: "dua"},
  {id: "LYWia1KToEE", t: "دعاء يوم الجمعة", w: "أدعية مأثورة", d: "12:35", c: "dua"},
  {id: "K_tBdjoA1Vo", t: "أجمل دعاء تسمعه", w: "مشاري راشد العفاسي", d: "18:47", c: "dua"}
];
const CATS=[["all","الكل"],["tilawa","تلاوات"],["dars","دروس"],["dua","أدعية"]],PER=8;
let vf="all",vq="",vp=1,favs=ls.j("qh_favs",[]).filter(id=>LIBRARY.some(v=>v.id===id)),playingId=null;
const vfilter=()=>LIBRARY.filter(v=>(vf==="all"||(vf==="fav"?favs.includes(v.id):v.c===vf))&&(!vq||norm(v.t+" "+v.w).includes(vq)));
function renderTabs(){const cats=CATS.filter(c=>c[0]==="all"||LIBRARY.some(v=>v.c===c[0]));if(favs.length)cats.push(["fav","★ المفضلة"]);if(!cats.some(c=>c[0]===vf))vf="all";
 $("#vTabs").innerHTML=cats.map(c=>`<button class="tab" role="tab" data-f="${c[0]}" aria-selected="${c[0]===vf}">${c[1]}</button>`).join("")}
function renderVideos(){playingId=null;const l=vfilter(),pages=Math.max(1,Math.ceil(l.length/PER));if(vp>pages)vp=pages;const g=$("#vGrid");g.textContent="";
 l.slice((vp-1)*PER,vp*PER).forEach((v,ix)=>{const c=document.createElement("article");c.className="vcard"+(ix===0&&vp===1&&vf==="all"&&!vq?" feat":"");c.dataset.id=v.id;
  c.innerHTML=`<div class="vmedia"><button class="vthumb" type="button" data-play aria-label="تشغيل"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg"><span class="vplay">${ic("play")}</span><span class="vdur"></span></button><button class="fav" type="button" data-fav aria-pressed="${favs.includes(v.id)}" aria-label="إضافة للمفضلة">${ic("star")}</button></div><div class="vinfo"><h3 class="vt"></h3><p class="vw"></p><div class="vact"><a class="btn sm" data-yt target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${v.id}">▶ شاهد على يوتيوب</a><button class="btn out sm" type="button" data-embed>تشغيل هنا</button></div></div>`;
  if(c.classList.contains("feat")){const bd=document.createElement("span");bd.className="newb";bd.textContent="✦ الأحدث";$(".vmedia",c).append(bd)}$(".vdur",c).textContent=v.d;$(".vt",c).textContent=v.t;$(".vw",c).textContent=v.w;$(".vthumb img",c).onerror=e=>e.target.remove();$(".vthumb",c).setAttribute("aria-label","تشغيل: "+v.t);g.append(c)});
 $("#vEmpty").hidden=l.length>0;
 const p=$("#vPager");p.textContent="";if(pages>1){const mk=(t,n,dis,cur)=>{const b=document.createElement("button");b.className="pg";b.type="button";b.textContent=t;b.disabled=dis;if(cur)b.setAttribute("aria-current","page");b.onclick=()=>{vp=n;renderVideos();$("#vGrid").scrollIntoView({behavior:"smooth",block:"start"})};p.append(b)};
  mk("السابق",vp-1,vp===1);for(let i=1;i<=pages;i++)mk(AR(i),i,false,i===vp);mk("التالي",vp+1,vp===pages)}}
function stopVideo(){if(playingId)renderVideos()}
function openVideo(id){const v=LIBRARY.find(x=>x.id===id);if(!v)return;
 if(!$(`.vcard[data-id="${id}"]`)){vf="all";vq="";$("#vSearch").value="";vp=Math.floor(LIBRARY.indexOf(v)/PER)+1;renderTabs();renderVideos()}
 else if(playingId&&playingId!==id)renderVideos();
 const c=$(`.vcard[data-id="${id}"]`);if(!c)return;playingId=id;c.classList.add("playing");try{au.pause()}catch(e){}
 $(".vmedia",c).innerHTML=`<div class="vtop"><a class="btn sm" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${id}">فتح على يوتيوب ${ic("ext")}</a><button class="btn out sm" type="button" data-alt>مشغّل بديل</button><button class="btn out sm" type="button" data-stop>إيقاف</button></div><div class="vfr"><iframe title="" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0"></iframe></div><p class="vnote">إن ظهر لك طلب «تأكيد أنك لست روبوت» فهو من يوتيوب بسبب شبكتك أو الـVPN ولا يمكن إصلاحه من الموقع. جرّب «مشغّل بديل» أو اضغط «شاهد على يوتيوب».</p>`;
 $("iframe",c).title=v.t;setRecent(v.t+" — "+v.w);c.scrollIntoView({behavior:"smooth",block:"nearest"})}
$("#vGrid").addEventListener("click",e=>{const c=e.target.closest(".vcard");if(!c)return;
 if(e.target.closest("[data-yt]"))return;
 if(e.target.closest("[data-play]"))window.open("https://www.youtube.com/watch?v="+c.dataset.id,"_blank","noopener");
 else if(e.target.closest("[data-embed]"))openVideo(c.dataset.id);
 else if(e.target.closest("[data-alt]")){const f=$("iframe",c);if(f)f.src=f.src.includes("nocookie")?f.src.replace("youtube-nocookie.com","www.youtube.com"):f.src.replace("www.youtube.com","youtube-nocookie.com")}
 else if(e.target.closest("[data-stop]"))renderVideos();
 else if(e.target.closest("[data-fav]")){const id=c.dataset.id,i=favs.indexOf(id);i<0?favs.push(id):favs.splice(i,1);ls.sj("qh_favs",favs);updFav();
  if(vf==="fav"||(i>=0&&favs.length===0)){renderTabs();renderVideos()}else{const b=e.target.closest("[data-fav]");b.setAttribute("aria-pressed",i<0);renderTabs()}}});
$("#vTabs").addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(!b)return;vf=b.dataset.f;vp=1;renderTabs();renderVideos()});
$("#vSearch").addEventListener("input",e=>{vq=norm(e.target.value.trim());vp=1;renderVideos()});
if(PAGE==="videos"){renderTabs();renderVideos()}updFav();

/* ---------- مواقيت الصلاة (Aladhan) ---------- */
const PN=[["Fajr","الفجر","moon"],["Sunrise","الشروق","sunrise"],["Dhuhr","الظهر","sun"],["Asr","العصر","sun"],["Maghrib","المغرب","sunrise"],["Isha","العشاء","moon"]];
const DEF={geo:{lat:30.044,lon:31.236},cc:"EG",tz:"Africa/Cairo",label:"القاهرة، مصر"};
const PM={EG:5,SA:4,KW:9,QA:10,AE:16,TR:13,DZ:19,TN:18,MA:21,JO:23,SG:11,ID:20,MY:17,FR:12};
const P={place:(()=>{const p=ls.j("qh_pplace",null);return p&&p.geo?p:DEF})(),data:null,retry:null,dk:dkey(new Date())};
const pm=m=>$("#pMsg").textContent=m||"";
const secs=s=>{const [h,m]=s.split(" ")[0].split(":").map(Number);return h*3600+m*60};
const t12=s=>{const [h,m]=s.split(" ")[0].split(":").map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString("ar-EG",{hour:"numeric",minute:"2-digit"})};
const tzNow=tz=>{try{return new Date(new Date().toLocaleString("en-US",{timeZone:tz}))}catch(e){return new Date()}};
/* محرك حساب المواقيت المحلي: يعمل داخل المتصفح بلا خادم */
const PMETH={
 ummalqura:{n:"أم القرى (مكة المكرمة)",f:18.5,i:0,im:90},
 mwl:{n:"رابطة العالم الإسلامي",f:18,i:17},
 egypt:{n:"الهيئة المصرية العامة للمساحة",f:19.5,i:17.5},
 isna:{n:"أمريكا الشمالية ISNA",f:15,i:15},
 karachi:{n:"جامعة العلوم الإسلامية بكراتشي",f:18,i:18},
 kuwait:{n:"الكويت",f:18,i:17.5},
 qatar:{n:"قطر",f:18,i:0,im:90},
 dubai:{n:"دبي",f:18.2,i:18.2,adj:[0,0,3,1,3,0]},
 turkey:{n:"رئاسة الشؤون الدينية التركية",f:18,i:17,adj:[0,-7,5,5,7,0]},
 tunisia:{n:"تونس",f:18,i:18},
 algeria:{n:"الجزائر",f:18,i:17},
 morocco:{n:"المغرب",f:19,i:17,adj:[0,0,5,1,5,0]},
 jordan:{n:"الأردن",f:18,i:18},
 singapore:{n:"سنغافورة",f:20,i:18},
 jakim:{n:"ماليزيا (جاكيم)",f:20,i:18},
 kemenag:{n:"إندونيسيا (كمنج)",f:20,i:18},
 france:{n:"اتحاد المنظمات الإسلامية بفرنسا",f:12,i:12}
};
const PCC={EG:"egypt",SA:"ummalqura",KW:"kuwait",QA:"qatar",AE:"dubai",TR:"turkey",DZ:"algeria",TN:"tunisia",MA:"morocco",JO:"jordan",SG:"singapore",ID:"kemenag",MY:"jakim",FR:"france",PK:"karachi",IN:"karachi",BD:"karachi",US:"isna",CA:"isna"};
const PSET_DEF={m:"auto",a:1,off:[0,0,0,0,0,0],nt:0,mq:[0,0]};
const pset=()=>Object.assign({},PSET_DEF,ls.j("qh_pset",{}));
const dr=Math.PI/180,sinD=x=>Math.sin(x*dr),cosD=x=>Math.cos(x*dr),tanD=x=>Math.tan(x*dr),fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
function sunPos(jd){const D=jd-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*sinD(g)+.02*sinD(2*g),360),e=23.439-3.6e-7*D;let RA=Math.atan2(cosD(e)*sinD(L),cosD(L))/dr/15;RA=fix(RA,24);return{d:Math.asin(sinD(e)*sinD(L))/dr,eq:q/15-RA<-12?q/15-RA+24:(q/15-RA>12?q/15-RA-24:q/15-RA)}}
function jdate(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function tzOff(tz,y,m,d){if(!tz)return -new Date(y,m-1,d,12).getTimezoneOffset()/60;try{const dt=new Date(Date.UTC(y,m-1,d,12)),f=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric"}).formatToParts(dt),g=k=>+f.find(p=>p.type===k).value;return(Date.UTC(g("year"),g("month")-1,g("day"),g("hour"),g("minute"),g("second"))-dt.getTime())/36e5}catch(e){return -new Date(y,m-1,d,12).getTimezoneOffset()/60}}
function pcalc(lat,lon,y,m,d,tzo,mk,asr,off){const M=PMETH[mk]||PMETH.mwl,jd=jdate(y,m,d)-lon/360;
 const at=(ang,t,ccw)=>{const s=sunPos(jd+t/24),v=(-sinD(ang)-sinD(lat)*sinD(s.d))/(cosD(lat)*cosD(s.d));if(v<-1||v>1)return NaN;const T=Math.acos(v)/dr/15;return noon(t)+(ccw?-T:T)};
 const noon=t=>{const s=sunPos(jd+t/24);return 12+tzo-lon/15-s.eq};
 const rise=t=>at(.833,t,1),set=t=>at(.833,t,0);
 const asrT=t=>{const s=sunPos(jd+t/24),A=Math.atan(1/(asr+tanD(Math.abs(lat-s.d))))/dr,v=(sinD(A)-sinD(lat)*sinD(s.d))/(cosD(lat)*cosD(s.d));if(v<-1||v>1)return NaN;return noon(t)+Math.acos(v)/dr/15};
 let T={fajr:5,sunrise:6,dhuhr:12,asr:13,maghrib:18,isha:18};
 for(let k=0;k<2;k++){T={fajr:at(M.f,T.fajr,1),sunrise:rise(T.sunrise),dhuhr:noon(T.dhuhr),asr:asrT(T.asr),maghrib:set(T.maghrib),isha:M.im?NaN:at(M.i,T.isha,0)}}
 if(M.im)T.isha=T.maghrib+M.im/60;
 const night=fix(T.sunrise-T.maghrib,24);
 if(isNaN(T.fajr))T.fajr=T.sunrise-night*(M.f/60);
 if(isNaN(T.isha))T.isha=T.maghrib+night*((M.i||17)/60);
 const o=(off||[0,0,0,0,0,0]).map((v,i)=>v+((M.adj||[])[i]||0)),A=[T.fajr+o[0]/60,T.sunrise+o[1]/60,T.dhuhr+o[2]/60,T.asr+o[3]/60,T.maghrib+o[4]/60,T.isha+o[5]/60];
 return A.map(h=>{h=fix(h+.5/60,24);const mm=Math.floor(h*60);return String(Math.floor(mm/60)%24).padStart(2,"0")+":"+String(mm%60).padStart(2,"0")})}
function pmethodFor(pl){const s=pset();return s.m!=="auto"&&PMETH[s.m]?s.m:(PCC[pl.cc]||"mwl")}
function calcPrayer(pl){const s=pset(),n=pl.tz?tzNow(pl.tz):new Date(),y=n.getFullYear(),m=n.getMonth()+1,d=n.getDate(),tzo=tzOff(pl.tz,y,m,d),mk=pmethodFor(pl),r=pcalc(pl.geo.lat,pl.geo.lon,y,m,d,tzo,mk,s.a===2?2:1,s.off);
 let hj="";try{hj=new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric"}).format(n)}catch(e){}
 return{k:"l|"+pl.geo.lat+","+pl.geo.lon+"|"+y+m+d,t:{Fajr:r[0],Sunrise:r[1],Dhuhr:r[2],Asr:r[3],Maghrib:r[4],Isha:r[5]},tz:pl.tz||"",pk:pl.label,hj,mk,tzo,asr:s.a===2?2:1}}
function loadPrayer(){clearTimeout(P.retry);const pl=P.place;$("#pLabel").textContent=pl.label;{const pb=$("#pBand");if(pb)pb.textContent="في "+pl.label;}try{P.data=calcPrayer(pl);ls.sj("qh_pt4",P.data);buildPrayer();pm(navigator.onLine===false?"أنت غير متصل: المواقيت محسوبة على جهازك ولا تحتاج إنترنت.":"");howPrayer()}catch(e){P.data=null;$("#pGrid").textContent="";pm("تعذّر حساب المواقيت لهذا الموقع. جرّب اختيار مدينة أخرى.")}}
function howPrayer(){const d=P.data,b=$("#pHow");if(!d||!b.textContent&&!b.dataset.on)return;const M=PMETH[d.mk],g=P.place.geo;b.innerHTML=`<ul><li>الموقع: ${AR(g.lat)}، ${AR(g.lon)} (${P.place.label})</li><li>المنطقة الزمنية: ${d.tz||"منطقة جهازك الزمنية"} (فرق التوقيت ${AR(d.tzo)} ساعة)</li><li>طريقة الحساب: ${M.n} (الفجر ${AR(M.f)}°${M.im?"، العشاء بعد المغرب بـ"+AR(M.im)+" دقيقة":"، العشاء "+AR(M.i)+"°"})</li>${M.adj?"<li>تعديلات احتياطية رسمية لهذه الجهة (بالدقائق): "+M.adj.map(AR).join("، ")+"</li>":""}<li>مذهب العصر: ${d.asr===2?"الحنفي (ظل مثلين)":"الجمهور (ظل مثل)"}</li><li>المصدر: حساب فلكي محلي داخل متصفحك، لا يُرسل موقعك لأي خادم. قد يختلف عن مسجدك بدقيقة أو دقيقتين، فاضبط التعديل اليدوي عند الحاجة.</li></ul>`}
function initPSet(){if(PAGE!=="prayer")return;const s=pset(),ms=$("#pMeth"),as=$("#pAsr");if(!ms.options)return;ms.innerHTML='<option value="auto">تلقائي حسب بلدك</option>'+Object.entries(PMETH).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join("");ms.value=s.m;as.value=String(s.a);
 const offs=$$(".poff");offs.forEach((e,i)=>e.value=s.off[i]||0);
 const save=()=>{const o=pset();o.m=ms.value;o.a=+as.value;o.off=offs.map(e=>Math.max(-60,Math.min(60,+e.value||0)));ls.sj("qh_pset",o);loadPrayer()};
 ms.onchange=as.onchange=save;offs.forEach(e=>e.onchange=save);
 $("#pHowBtn").onclick=()=>{const b=$("#pHow");b.dataset.on=b.dataset.on?"":"1";b.hidden=!b.dataset.on;if(b.dataset.on)howPrayer()};
 const nb=$("#pNotif");nb.checked=!!s.nt&&"Notification"in window&&Notification.permission==="granted";
 nb.onchange=async()=>{const o=pset();if(nb.checked){if(!("Notification"in window)){nb.checked=false;pm("متصفحك لا يدعم الإشعارات.");return}const r=await Notification.requestPermission();if(r!=="granted"){nb.checked=false;pm("لم يُمنح إذن الإشعارات.");return}}o.nt=nb.checked?1:0;ls.sj("qh_pset",o)};
 const mqa=$("#pMq1"),mqb=$("#pMq2");mqa.value=s.mq[0];mqb.value=s.mq[1];mqa.onchange=mqb.onchange=()=>{const o=pset();o.mq=[+mqa.value,+mqb.value];ls.sj("qh_pset",o)};
 $("#pReset").onclick=()=>{ls.set("qh_pset","");initPSet();loadPrayer()}}
const notified={};
function notifyCheck(n,d){const s=pset();if(!s.nt||!("Notification"in window)||Notification.permission!=="granted")return;const h=n.getHours(),mq=s.mq,mute=mq[0]>mq[1]?(h>=mq[0]||h<mq[1]):(h>=mq[0]&&h<mq[1]);if(mute)return;
 const now=n.getHours()*60+n.getMinutes();for(const [k,nm] of PN){if(k==="Sunrise")continue;const [hh,mm]=d.t[k].split(":").map(Number);if(hh*60+mm===now){const key=dkey(n)+k;if(notified[key])continue;notified[key]=1;try{new Notification("حان الآن موعد صلاة "+nm,{body:P.place.label,icon:"/quran-hayah-preview/assets/img/icon-192.png",tag:key})}catch(e){}}}}

function qibla(la,lo){const r=Math.PI/180,f1=la*r,f2=21.4225*r,dl=(39.8262-lo)*r,y=Math.sin(dl)*Math.cos(f2),x=Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl);return(Math.atan2(y,x)/r+360)%360}
function buildPrayer(){const g=P.place.geo;$("#pHj").textContent=((P.data.hj?"التاريخ الهجري: "+P.data.hj+" — ":"")+"اتجاه القبلة: "+AR(Math.round(qibla(g.lat,g.lon)))+"° من الشمال باتجاه عقارب الساعة");$("#pGrid").innerHTML=PN.map(([k,n,i])=>`<div class="pc" data-k="${k}">${ic(i)}<b>${n}</b><span>${t12(P.data.t[k])}</span></div>`).join("");tick(true);ldPrayer()}
let lastCur="";
function ldPrayer(){if(PAGE!=="prayer"||!P.data)return;const d=P.data,g=P.place.geo,n=d.tz?tzNow(d.tz):new Date(),p2=x=>String(x).padStart(2,"0"),ds=n.getFullYear()+"-"+p2(n.getMonth()+1)+"-"+p2(n.getDate());
 const ev=PN.filter(x=>x[0]!=="Sunrise").map(([k,nm])=>({"@context":"https://schema.org","@type":"Event","name":"صلاة "+nm+" - "+P.place.label,"description":"موعد صلاة "+nm+" في "+P.place.label+" بحسب طريقة الحساب المعتمدة في بلدك.","startDate":ds+"T"+d.t[k].split(" ")[0]+":00","eventAttendanceMode":"https://schema.org/OfflineEventAttendanceMode","eventStatus":"https://schema.org/EventScheduled","location":{"@type":"Place","name":P.place.label,"address":P.place.label,"geo":{"@type":"GeoCoordinates","latitude":g.lat,"longitude":g.lon}},"organizer":{"@type":"Organization","name":"القرآن حياة","url":"https://a38960287-star.github.io/"},"image":"https://a38960287-star.github.io/assets/img/prayer-mosque.webp"}));
 let s=document.getElementById("ld-prayer");if(!s){s=document.createElement("script");s.type="application/ld+json";s.id="ld-prayer";document.head.append(s)}s.textContent=JSON.stringify(ev)}
function tick(force){const d=P.data;if(!d)return;if(dkey(new Date())!==P.dk){P.dk=dkey(new Date());loadPrayer();return}
 const n=d.tz?tzNow(d.tz):new Date(),now=n.getHours()*3600+n.getMinutes()*60+n.getSeconds();
 let nk=null,nt=0;for(const k of ["Fajr","Dhuhr","Asr","Maghrib","Isha"]){const s=secs(d.t[k]);if(s>now){nk=k;nt=s;break}}
 let diff;if(!nk){nk="Fajr";diff=86400-now+secs(d.t.Fajr)}else diff=nt-now;
 const hh=String(Math.floor(diff/3600)).padStart(2,"0"),mm=String(Math.floor(diff%3600/60)).padStart(2,"0"),ss=String(diff%60).padStart(2,"0");
 $("#pnName").textContent=PN.find(x=>x[0]===nk)[1];$("#pnCd").textContent=`بعد ${hh}:${mm}:${ss}`;$("#pnAt").textContent="الساعة "+t12(d.t[nk]);
 $$(".pc").forEach(e=>e.classList.toggle("on",e.dataset.k===nk));
 notifyCheck(n,d);
 let cur="Isha";for(const [k] of PN){if(secs(d.t[k])<=now)cur=k}
 if(force||cur!==lastCur){lastCur=cur;$("#sPrayer").textContent="الآن: "+(cur==="Sunrise"?"بعد الشروق":PN.find(x=>x[0]===cur)[1])}}
if(PAGE==="prayer"||PAGE==="home")setInterval(tick,1000);
const PLACES=`القاهرة|مصر|30.0444|31.2357|Africa/Cairo|EG
الإسكندرية|مصر|31.2001|29.9187|Africa/Cairo|EG
الجيزة|مصر|30.0131|31.2089|Africa/Cairo|EG
المنصورة|مصر|31.0409|31.3785|Africa/Cairo|EG
طنطا|مصر|30.7865|31.0004|Africa/Cairo|EG
أسيوط|مصر|27.1783|31.1859|Africa/Cairo|EG
الأقصر|مصر|25.6872|32.6396|Africa/Cairo|EG
أسوان|مصر|24.0889|32.8998|Africa/Cairo|EG
بورسعيد|مصر|31.2653|32.3019|Africa/Cairo|EG
السويس|مصر|29.9668|32.5498|Africa/Cairo|EG
الرياض|السعودية|24.7136|46.6753|Asia/Riyadh|SA
مكة المكرمة|السعودية|21.3891|39.8579|Asia/Riyadh|SA
المدينة المنورة|السعودية|24.5247|39.5692|Asia/Riyadh|SA
جدة|السعودية|21.4858|39.1925|Asia/Riyadh|SA
الدمام|السعودية|26.4207|50.0888|Asia/Riyadh|SA
دبي|الإمارات|25.2048|55.2708|Asia/Dubai|AE
أبوظبي|الإمارات|24.4539|54.3773|Asia/Dubai|AE
الدوحة|قطر|25.2854|51.531|Asia/Qatar|QA
الكويت|الكويت|29.3759|47.9774|Asia/Kuwait|KW
المنامة|البحرين|26.2285|50.586|Asia/Bahrain|BH
مسقط|عمان|23.588|58.3829|Asia/Muscat|OM
عمّان|الأردن|31.9454|35.9284|Asia/Amman|JO
القدس|فلسطين|31.7683|35.2137|Asia/Jerusalem|PS
غزة|فلسطين|31.5017|34.4668|Asia/Gaza|PS
بيروت|لبنان|33.8938|35.5018|Asia/Beirut|LB
دمشق|سوريا|33.5138|36.2765|Asia/Damascus|SY
بغداد|العراق|33.3152|44.3661|Asia/Baghdad|IQ
صنعاء|اليمن|15.3694|44.191|Asia/Aden|YE
الخرطوم|السودان|15.5007|32.5599|Africa/Khartoum|SD
طرابلس|ليبيا|32.8872|13.1913|Africa/Tripoli|LY
تونس|تونس|36.8065|10.1815|Africa/Tunis|TN
الجزائر|الجزائر|36.7538|3.0588|Africa/Algiers|DZ
الرباط|المغرب|34.0209|-6.8416|Africa/Casablanca|MA
الدار البيضاء|المغرب|33.5731|-7.5898|Africa/Casablanca|MA
نواكشوط|موريتانيا|18.0735|-15.9582|Africa/Nouakchott|MR
إسطنبول|تركيا|41.0082|28.9784|Europe/Istanbul|TR
أنقرة|تركيا|39.9334|32.8597|Europe/Istanbul|TR
لندن|بريطانيا|51.5072|-0.1276|Europe/London|GB
باريس|فرنسا|48.8566|2.3522|Europe/Paris|FR
برلين|ألمانيا|52.52|13.405|Europe/Berlin|DE
نيويورك|أمريكا|40.7128|-74.006|America/New_York|US
تورنتو|كندا|43.6532|-79.3832|America/Toronto|CA
إسلام آباد|باكستان|33.6844|73.0479|Asia/Karachi|PK
جاكرتا|إندونيسيا|-6.2088|106.8456|Asia/Jakarta|ID
كوالالمبور|ماليزيا|3.139|101.6869|Asia/Kuala_Lumpur|MY`.split("\n").map(l=>{const [n,c,la,lo,tz,cc]=l.split("|");return{n,c,lat:+la,lon:+lo,tz,cc,L:1}});
const chooseP=r=>{P.place={geo:{lat:+(+r.lat).toFixed(3),lon:+(+r.lon).toFixed(3)},cc:r.cc||"",tz:r.tz||"",label:[r.n,r.a&&r.a!==r.n?r.a:"",r.c].filter(Boolean).join("، ")};ls.sj("qh_pplace",P.place);$("#pRes").textContent="";$("#pCity").value="";pm("جارٍ التحميل…");loadPrayer()};
async function searchPlace(q){const parts=q.split(/[,،]/).map(s=>s.trim()).filter(Boolean),q0=norm(parts[0]),q1=parts[1]?norm(parts[1]):"";
 let out=PLACES.filter(p=>(norm(p.n).includes(q0)||norm(p.c)===q0||norm(p.c).includes(q0))&&(!q1||norm(p.c).includes(q1)));
 try{const j=await getJSON("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(parts[0])+"&count=8&language=ar&format=json",8000);
  (j.results||[]).forEach(r=>{if(q1&&!norm(r.country||"").includes(q1)&&!norm(r.admin1||"").includes(q1))return;if(out.some(o=>Math.abs(o.lat-r.latitude)<.3&&Math.abs(o.lon-r.longitude)<.3))return;out.push({n:r.name,a:r.admin1,c:r.country||"",lat:r.latitude,lon:r.longitude,tz:r.timezone,cc:r.country_code})})}catch(e){}
 return out.slice(0,10)}
$("#pForm").addEventListener("submit",async e=>{e.preventDefault();const q=$("#pCity").value.trim(),box=$("#pRes");box.textContent="";
 if(q.length<2){pm("اكتب اسم المدينة أو الدولة (بالعربي أو الإنجليزي).");return}
 pm("جارٍ البحث…");const q0=norm(q.split(/[,،]/)[0].trim()),ex=PLACES.find(p=>norm(p.n)===q0)||PLACES.find(p=>norm(p.c)===q0);if(ex){chooseP(ex);return}
 const r=await searchPlace(q);
 if(!r.length){pm("لم نجد هذا المكان. جرّب كتابة اسم المدينة فقط، أو بالإنجليزي، أو استخدم زر «موقعي».");return}
 if(r.length===1){chooseP(r[0]);return}
 pm("اختر المكان الصحيح من القائمة:");
 r.forEach(x=>{const b=document.createElement("button");b.type="button";b.append(x.n+" ");const sm=document.createElement("small");sm.textContent=[x.a&&x.a!==x.n?x.a:"",x.c].filter(Boolean).join("، ");b.append(sm);b.onclick=()=>chooseP(x);box.append(b)})});
$("#pGeo").addEventListener("click",()=>{if(!navigator.geolocation){pm("متصفحك لا يدعم تحديد الموقع.");return}pm("جارٍ تحديد موقعك… يرجى السماح بالوصول إلى الموقع.");
 navigator.geolocation.getCurrentPosition(p=>{P.place={geo:{lat:+p.coords.latitude.toFixed(3),lon:+p.coords.longitude.toFixed(3)},cc:"",tz:"",label:"موقعك الحالي"};ls.sj("qh_pplace",P.place);loadPrayer()},
  er=>pm(er.code===1?"تم رفض إذن الموقع. يمكنك كتابة مدينتك يدويًا.":"تعذّر تحديد موقعك. اكتب مدينتك يدويًا."),{timeout:10000,maximumAge:36e5})});
initPSet();if(PAGE==="prayer"||PAGE==="home")loadPrayer();

/* ---------- المصحف والتلاوة ---------- */
const REC=[{k:"alafasy",n:"مشاري العفاسي",s:[["ar.alafasy",128]]},{k:"minshawi",n:"المنشاوي (مجوَّد)",s:[["ar.minshawimujawwad",64],["ar.minshawi",128]]},{k:"husary",n:"الحصري",s:[["ar.husary",128]]},{k:"basit",n:"عبد الباسط (مرتّل)",s:[["ar.abdulbasit",192],["ar.abdulbasitmurattal",128]]},{k:"maher",n:"ماهر المعيقلي",s:[["ar.mahermuaiqly",128]]},{k:"ajamy",n:"أحمد العجمي",s:[["ar.ajamy",128],["ar.ahmedajamy",128]]}];
let SUR=[],cur=null,curN=0,marks=ls.j("qh_marks",[]);const au=$("#au"),A={n:0,srcs:[],i:0,ayah:false,ai:0,ab:0,rep:false,rate:1};let seeking=false;
const mm_=t=>$("#mMsg").textContent=t||"";
const rec=()=>REC.find(r=>r.k===$("#recSel").value)||REC[0];
const sname=n=>(SUR[n-1]&&SUR[n-1].name)||("سورة رقم "+AR(n));
async function initMushaf(){$("#recSel").innerHTML=REC.map(r=>`<option value="${r.k}">${r.n}</option>`).join("");$("#recSel").value=ls.get("qh_rec")||"alafasy";
 let L=ls.j("qh_list3",null);if(!L||L.length!==114){try{const j=await getJSON("https://api.alquran.cloud/v1/surah");L=j.data.map(s=>({n:s.number,name:s.name}));if(L.length!==114)throw new Error("n");ls.sj("qh_list3",L)}catch(e){L=null}}
 if(!L){L=Array.from({length:114},(_,i)=>({n:i+1,name:"سورة رقم "+AR(i+1)}));mm_("تعذّر تحميل أسماء السور الآن، تحقق من اتصالك. يمكنك اختيار السورة بالرقم.")}
 SUR=L;$("#surahSel").innerHTML=L.map(s=>`<option value="${s.n}">${AR(s.n)}. ${s.name}</option>`).join("");
 const qs=+new URLSearchParams(location.search).get("s"),last=(qs>=1&&qs<=114?qs:0)||+ls.get("qh_msurah")||1;$("#surahSel").value=last;openSurah(last);renderMarks()}
async function openSurah(n){n=+n;curN=n;$("#surahSel").value=n;ls.set("qh_msurah",String(n));const pg=$("#mPage");pg.innerHTML='<p class="note">جارٍ تحميل السورة…</p>';
 let d=ls.j("qh_s3_"+n,null);
 if(!d){try{const j=await getJSON(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`,20000),Y=j.data.ayahs;if(!Y||!Y.length)throw new Error("e");let b="";const t=Y.map(x=>x.text);
   if(n!==1&&n!==9){const r=stripBsm(t[0]);b=r.b;t[0]=r.rest}d={f:Y[0].number,t,name:j.data.name,b};ls.sj("qh_s3_"+n,d)}
  catch(e){if(curN===n)pg.innerHTML='<p class="note">تعذّر تحميل نص السورة الآن. لا نعرض نصًا ناقصًا — تحقق من اتصالك ثم اختر السورة مرة أخرى.</p>';return}}
 if(curN!==n)return;cur={n,f:d.f,t:d.t};
 pg.innerHTML="";const h=document.createElement("h2");h.textContent=d.name||sname(n);pg.append(h);
 if(d.b&&n!==1&&n!==9){const b=document.createElement("p");b.className="bsm";b.textContent=d.b;pg.append(b)}
 const tx=document.createElement("div");tx.className="mtext";tx.lang="ar";d.t.forEach((t,i)=>{const a=document.createElement("span");a.className="ay";a.dataset.i=i;a.append(t+" ");const s=document.createElement("span");s.className="an";s.textContent="﴿"+AR(i+1)+"﴾";a.append(s);tx.append(a," ")});pg.append(tx);hl()}
function renderMarks(){const m=$("#mMarks");m.textContent="";if(!marks.length){const p=document.createElement("p");p.className="note";p.style.textAlign="start";p.textContent="لا توجد علامات محفوظة بعد.";m.append(p);return}
 marks.forEach(x=>{const r=document.createElement("div"),o=document.createElement("button"),d=document.createElement("button");r.className="mk";o.className="o";o.type="button";o.textContent=AR(x.n)+". "+(x.name||sname(x.n));o.onclick=()=>openSurah(x.n);
  d.className="d";d.type="button";d.setAttribute("aria-label","حذف العلامة");d.innerHTML=ic("trash");d.onclick=()=>{marks=marks.filter(y=>y.n!==x.n);ls.sj("qh_marks",marks);renderMarks()};r.append(o,d);m.append(r)})}
$("#mAdd").onclick=()=>{if(!curN)return;if(marks.some(x=>x.n===curN)){toast("هذه السورة محفوظة مسبقًا");return}marks.push({n:curN,name:sname(curN)});ls.sj("qh_marks",marks);renderMarks();toast("تمت إضافة العلامة")};
/* الصوت */
const fmtT=s=>{if(!isFinite(s))return"00:00";s=Math.floor(s);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
const setPlay=p=>{$("#aPlay").innerHTML=ic(p?"pause":"play");$("#aPlay").setAttribute("aria-label",p?"إيقاف مؤقت":"تشغيل")};
function aList(){const o=[];rec().s.forEach(([ed,br])=>[br,128,64,192].forEach(b=>{if(!o.some(x=>x[1]===ed&&x[2]===b))o.push([0,ed,b])}));return o}
function hl(){$$("#mPage .ay.cur").forEach(x=>x.classList.remove("cur"));if(A.n!==curN||!A.ayah)return;const e=$(`#mPage .ay[data-i="${A.ai}"]`);if(e){e.classList.add("cur");try{e.scrollIntoView({behavior:"smooth",block:"center"})}catch(x){}}}
function playSurahAudio(n,i){stopVideo();Object.assign(A,{n,ayah:true,ai:i||0,ab:0});mm_("");playAyah()}
function playAyah(){if(!cur||cur.n!==A.n){failAudio();return}const L=aList();if(A.ab>=L.length){failAudio();return}au.src=`https://cdn.islamic.network/quran/audio/${L[A.ab][2]}/${L[A.ab][1]}/${cur.f+A.ai}.mp3`;au.defaultPlaybackRate=A.rate||1;au.playbackRate=A.rate||1;au.play().catch(()=>{});hl();ls.set("qh_ayi",curN+":"+A.ai)}
function failAudio(){au.removeAttribute("src");au.load();setPlay(false);mm_("تعذّر تحميل الصوت الآن، تحقق من اتصالك")}
au.addEventListener("error",()=>{if(!au.getAttribute("src"))return;A.ab++;playAyah()});
au.addEventListener("playing",()=>{setPlay(true);mm_("");setRecent(sname(A.n)+" — "+rec().n)});
au.addEventListener("pause",()=>setPlay(false));
au.addEventListener("ended",()=>{if(A.rep){A.ab=0;playAyah();return}if(A.ayah&&cur&&A.ai+1<cur.t.length){A.ai++;A.ab=0;playAyah()}else if(A.n<114)goSurah(A.n+1,true);else setPlay(false)});
au.addEventListener("timeupdate",()=>{let f=0;if(A.ayah&&cur){f=(A.ai+(au.duration?au.currentTime/au.duration:0))/cur.t.length;$("#aTime").textContent=`آية ${AR(A.ai+1)} / ${AR(cur.t.length)}`}else{f=au.duration?au.currentTime/au.duration:0;$("#aTime").textContent=fmtT(au.currentTime)+" / "+fmtT(au.duration)}if(!seeking)$("#aProg").value=Math.round(f*1000)});
$("#aProg").addEventListener("input",()=>{seeking=true});
$("#aProg").addEventListener("change",e=>{seeking=false;const v=e.target.value/1000;if(A.ayah&&cur){A.ai=Math.min(cur.t.length-1,Math.floor(v*cur.t.length));A.ab=0;playAyah()}else if(isFinite(au.duration))au.currentTime=v*au.duration});
$("#aVol").addEventListener("input",e=>{au.volume=e.target.value/100});
function goSurah(n,play){if(n<1||n>114)return;$("#surahSel").value=n;openSurah(n).then(()=>{if(play&&curN===n)playSurahAudio(n)})}
$("#mPage").addEventListener("click",e=>{const s=e.target.closest(".ay");if(!s||!cur)return;const i=+s.dataset.i;if(A.n===curN&&A.ayah&&A.ai===i&&au.getAttribute("src")&&!au.ended){au.paused?au.play().catch(()=>{}):au.pause();return}playSurahAudio(curN,i)});
let mf=+ls.get("qh_mf")||1;const setMf=v=>{mf=Math.max(.8,Math.min(1.8,v));document.documentElement.style.setProperty("--mf",mf);ls.set("qh_mf",String(mf))};setMf(mf);
$("#fPlus").onclick=()=>setMf(mf+.12);$("#fMinus").onclick=()=>setMf(mf-.12);
$("#repBtn").onclick=e=>{A.rep=!A.rep;e.currentTarget.setAttribute("aria-pressed",A.rep)};
$("#rateSel").onchange=e=>{A.rate=+e.target.value;au.playbackRate=A.rate;au.defaultPlaybackRate=A.rate};
$("#cpAyah").onclick=async()=>{if(!cur)return;const i=(A.n===curN&&A.ayah)?A.ai:0,t=cur.t[i]+" ﴿"+AR(i+1)+"﴾ — "+sname(curN);try{await navigator.clipboard.writeText(t);toast("تم نسخ الآية")}catch(x){toast("تعذّر النسخ")}};
$("#aPlay").onclick=()=>{if(au.getAttribute("src")&&A.n===curN&&A.ayah&&!au.ended){au.paused?au.play().catch(()=>{}):au.pause()}else playSurahAudio(curN||1,0)};
$("#aPrev").onclick=()=>goSurah(curN-1,!au.paused&&!!au.getAttribute("src"));
$("#aNext").onclick=()=>goSurah(curN+1,!au.paused&&!!au.getAttribute("src"));
$("#surahSel").onchange=e=>{const play=!au.paused&&!!au.getAttribute("src");goSurah(+e.target.value,play)};
$("#recSel").onchange=e=>{ls.set("qh_rec",e.target.value);if(!au.paused&&au.getAttribute("src"))playSurahAudio(curN)};

/* ---------- الأذكار ---------- */
const TAH="لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ";
const AQ=[{h:"آية الكرسي",q:"2:255",n:1},{h:"سورة الإخلاص",q:"112:1-4",n:3},{h:"سورة الفلق",q:"113:1-5",n:3},{h:"سورة الناس",q:"114:1-6",n:3}];
const ISTI={h:"سيد الاستغفار",t:"اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",n:1};
const RAD={h:"الرضا بالله ربًّا",t:"رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا",n:3};
const BSMD={h:"الحفظ من كل ضرر",t:"بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",n:3};
const AFI={h:"العافية",t:"اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ",n:3};
const YAH={h:"الاستغاثة",t:"يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",n:1};
const SUB={h:"التسبيح",t:"سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",n:100};
const TAHL={h:"التهليل",t:TAH,n:100};
const AZ={
 sabah:[...AQ,{h:"أذكار الصباح",t:"أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، "+TAH,n:1},{h:"أذكار الصباح",t:"اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",n:1},ISTI,RAD,BSMD,AFI,YAH,
  {h:"الإشهاد",t:"اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ",n:4},
  {h:"شكر النعمة",t:"اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ",n:1},SUB,TAHL],
 masaa:[...AQ,{h:"أذكار المساء",t:"أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، "+TAH,n:1},{h:"أذكار المساء",t:"اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",n:1},ISTI,RAD,BSMD,
  {h:"التعوّذ من شر ما خلق",t:"أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",n:3},AFI,YAH,
  {h:"الإشهاد",t:"اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ",n:4},
  {h:"شكر النعمة",t:"اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ",n:1},SUB],
 dua:[{h:"الصلاة على النبي ﷺ",t:"اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",n:10},
  {h:"الثبات على الدين",t:"يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ",n:1},
  {h:"العفو والعافية",t:"اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",n:1},
  {h:"الاستعاذة من الهم والحزن",t:"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",n:1},
  {h:"الإعانة على الطاعة",t:"اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",n:1},
  {h:"الكفاية بالحلال",t:"اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ",n:1},
  {h:"تيسير الأمور",t:"اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا",n:1},
  {h:"إصلاح الدين والدنيا والآخرة",t:"اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ، وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ",n:1},
  {h:"دعاء جامع",t:"اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي",n:1}]
};
const AZN={sabah:"أذكار الصباح",masaa:"أذكار المساء",dua:"أدعية متنوعة"};
let azTab=new Date().getHours()<12?"sabah":"masaa",azS=ls.j("qh_az4",{}),azTxt={};
function azState(){const t=dkey(new Date());if(!azS.d||azS.d!==t)azS={d:t};if(!azS[azTab])azS[azTab]={i:0,c:{}};return azS[azTab]}
const azSave=()=>ls.sj("qh_az4",azS);
function renderAz(){const st=azState(),L=AZ[azTab];if(st.i>=L.length)st.i=L.length-1;
 $("#azTabs").innerHTML=Object.keys(AZN).map(k=>`<button class="tab" role="tab" data-k="${k}" aria-selected="${k===azTab}">${AZN[k]}</button>`).join("");
 const it=L[st.i],cnt=st.c[st.i]||0,done=cnt>=it.n,box=$("#azBox");let body="";
 if(it.q){const x=azTxt[it.q];body=x==="err"?`<p class="azt q">تعذّر تحميل نص الآية الآن. يمكنك قراءتها من <a href="mushaf.html">المصحف</a>.</p>`:x?`<p class="azt q">${x.replace(/[<>&]/g,"")}</p>`:`<p class="azt q">جارٍ تحميل نص الآية…</p>`;
  if(!x)fetchRef(it.q).then(r=>{azTxt[it.q]=r.text;renderAz()}).catch(()=>{azTxt[it.q]="err";renderAz()})}
 else body=`<p class="azt q"></p>`;
 const all=L.every((x,i)=>(st.c[i]||0)>=x.n);
 box.innerHTML=`<div class="azcard" id="azCard" role="button" tabindex="0" aria-label="اضغط للعدّ"><h3></h3>${body}<div class="azm"><button class="azb" id="azSh" type="button" aria-label="مشاركة">${ic("share")}<span>مشاركة</span></button><div class="ring big" style="--p:${Math.round(Math.min(cnt,it.n)/it.n*100)}" role="img" aria-label="${Math.min(cnt,it.n)} من ${it.n}"><span><b>${AR(Math.min(cnt,it.n))}</b><small>من ${AR(it.n)} مرة</small></span></div><button class="azb" id="azLs" type="button" aria-label="استمع">${ic("head")}<span>استمع</span></button></div><div class="hint">${all?"أتممتَ "+AZN[azTab]+"، تقبّل الله منك 🤍":done?"تم هذا الذكر":"اضغط على البطاقة عند كل مرة"}</div></div>
 <div class="azc"><button class="btn out sm" id="azP" type="button">السابق</button><span class="hint" style="color:var(--mut)">الذكر ${AR(st.i+1)} من ${AR(L.length)}</span><button class="btn out sm" id="azN" type="button">التالي</button><button class="btn out sm" id="azCp" type="button">${ic("share")}نسخ الذكر</button><button class="btn sm" id="azR" type="button">${ic("reset")}إعادة التعيين</button></div>`;
 $("h3",box).textContent=it.h||"ذكر";if(!it.q)$(".azt",box).textContent=it.t}
function azTap(){const st=azState(),it=AZ[azTab][st.i];const c=st.c[st.i]||0;if(c>=it.n)return;st.c[st.i]=c+1;azSave();
 if(st.c[st.i]>=it.n){if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}renderAz();setTimeout(()=>{if(st.i<AZ[azTab].length-1&&azState()===st&&$("#adhkar").hidden===false){st.i++;azSave();renderAz()}},450)}else renderAz()}
$("#azBox").addEventListener("click",e=>{const st=azState();
 if(e.target.closest("#azP")){if(st.i>0){st.i--;azSave();renderAz()}}
 else if(e.target.closest("#azN")){if(st.i<AZ[azTab].length-1){st.i++;azSave();renderAz()}}
 else if(e.target.closest("#azSh")){const it=AZ[azTab][st.i],t=((it.h?it.h+"\n":"")+((it.q?azTxt[it.q]:it.t)||""))+"\n— القرآن حياة";if(navigator.share)navigator.share({text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast("تم نسخ الذكر"))}
 else if(e.target.closest("#azLs")){const it=AZ[azTab][st.i],t=(it.q?azTxt[it.q]:it.t)||"";if(!("speechSynthesis" in window)||!t){toast("القراءة الصوتية غير متاحة على هذا الجهاز");return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="ar-SA";u.rate=.85;const v=speechSynthesis.getVoices().find(x=>/^ar/i.test(x.lang));if(!v){toast("لا يوجد صوت عربي على هذا الجهاز");return}u.voice=v;speechSynthesis.speak(u)} else if(e.target.closest("#azCp")){const it=AZ[azTab][st.i],t=(it.q?azTxt[it.q]:it.t)||"";if(navigator.clipboard&&t)navigator.clipboard.writeText((it.h?it.h+"\n":"")+t).then(()=>toast("تم نسخ الذكر"),()=>toast("تعذّر النسخ"));else toast("تعذّر النسخ")} else if(e.target.closest("#azR")){azS[azTab]={i:0,c:{}};azSave();renderAz();toast("تمت إعادة التعيين")}
 else if(e.target.closest("a"))return;
 else if(e.target.closest("#azCard"))azTap()});
$("#azBox").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.id==="azCard"){e.preventDefault();azTap()}});
$("#azTabs").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b){azTab=b.dataset.k;renderAz()}});

/* ---------- تواصل (FormSubmit) ---------- */
$("#cMsg").addEventListener("input",e=>{$("#cCnt").textContent=AR(e.target.value.length)+" / "+AR(1000)});
$("#cForm").addEventListener("submit",async e=>{e.preventDefault();const st=$("#cSt"),v=id=>$(id).value.trim(),n=v("#cName"),m=v("#cMail"),t=v("#cMsg");
 const say=(x,c)=>{st.textContent=x;st.className="fst "+(c||"")};
 if($("#cHoney").value)return;
 if(!n){say("يرجى كتابة اسمك.","er");return}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)){say("يرجى إدخال بريد إلكتروني صحيح.","er");return}
 if(t.length<10){say("يرجى كتابة رسالة لا تقل عن ١٠ أحرف.","er");return}
 const last=+ls.get("qh_cts")||0;if(Date.now()-last<30000){say("يرجى الانتظار 30 ثانية بين الرسالة والأخرى.","er");return}
 const type=v("#cType"),subj=v("#cSubj")||"بدون عنوان",d={};
 d["نوع الرسالة"]=type;d["الموضوع"]=subj;d["الرسالة"]=t;d["الاسم"]=n;d["البريد الإلكتروني"]=m;
 d["الهاتف / واتساب"]=v("#cTel")||"لم يُذكر";d["الدولة والمدينة"]=v("#cPlace")||"لم تُذكر";d["طريقة الرد المفضلة"]=v("#cPref");
 d["تقييم الموقع"]=$("#cRate").value?"★".repeat(+$("#cRate").value)+" ("+$("#cRate").value+" من 5)":"لم يُقيَّم";
 try{d["وقت الإرسال (بتوقيت القاهرة)"]=new Date().toLocaleString("ar-EG",{timeZone:"Africa/Cairo",dateStyle:"full",timeStyle:"short"})}catch(x){d["وقت الإرسال (بتوقيت القاهرة)"]=new Date().toISOString()}
 d["الصفحة التي أُرسلت منها"]=location.href;
 d["لغة المتصفح والمنطقة الزمنية"]=(navigator.language||"")+" — "+((Intl.DateTimeFormat().resolvedOptions().timeZone)||"");
 d["الجهاز والمتصفح"]=$("#cDev").checked?(navigator.userAgent+" — الشاشة "+screen.width+"×"+screen.height):"لم يوافق على إرسال معلومات الجهاز";
 d._subject="📩 "+type+" — "+subj+" — من "+n;d._replyto=m;d._template="table";d._captcha="false";
 const b=$("#cBtn");b.disabled=true;say("جارٍ الإرسال...");
 try{const r=await fetch("https://formsubmit.co/ajax/a38960287@gmail.com",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(d)});
  const j=await r.json().catch(()=>({}));if(!r.ok||!(j.success===true||j.success==="true"))throw new Error("fail");
  ls.set("qh_cts",String(Date.now()));say("تم إرسال رسالتك بنجاح، شكرًا لتواصلك. سنرد عليك قريبًا بإذن الله.","ok");e.target.reset();$("#cCnt").textContent="٠ / ١٠٠٠"}
 catch(x){say("تعذّر الإرسال، يمكنك مراسلتنا عبر تعليقات قناة اليوتيوب","er")}
 b.disabled=false});
/* مشاركة الموقع + حالة الاتصال */
window.addEventListener("offline",()=>toast("أنت غير متصل بالإنترنت"));window.addEventListener("online",()=>toast("عاد الاتصال بالإنترنت"));
const shb=$("#shareSite");if(shb)shb.onclick=async()=>{const u="https://a38960287-star.github.io/";try{if(navigator.share){await navigator.share({title:"القرآن حياة",url:u})}else{await navigator.clipboard.writeText(u);toast("تم نسخ رابط الموقع")}}catch(x){}};

/* ---------- ظهور تدريجي + زر الأعلى ---------- */
(function(){const els=$$(".sc,.cc,.st,.txt,.dcard,.fcard,.qlink,.pc,.vcard,.fitem");if(!("IntersectionObserver"in window)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{rootMargin:"0px 0px -6% 0px"});
 els.forEach(e=>{e.classList.add("rv");io.observe(e)});
 const mo=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.matches&&n.matches(".vcard,.pc")){n.classList.add("rv");requestAnimationFrame(()=>n.classList.add("in"))}})));
 ["#vGrid","#pGrid"].forEach(s=>{const e=$(s);if(e!==DUM)mo.observe(e,{childList:true})})})();
(function(){const b=$("#toTop");if(b===DUM)return;addEventListener("scroll",()=>b.classList.toggle("on",scrollY>600),{passive:true});b.onclick=()=>scrollTo({top:0,behavior:"smooth"})})();
route();
})();

;(()=>{if("serviceWorker"in navigator)addEventListener("load",()=>{const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register("/quran-hayah-preview/sw.js",{updateViaCache:"none"}).then(g=>{g.update&&g.update()}).catch(()=>{});navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had||window.__qhr)return;window.__qhr=1;const b=document.createElement("button");b.className="btn";b.textContent="تحديث جديد متاح، اضغط للتحديث";b.style.cssText="position:fixed;top:72px;inset-inline:16px;z-index:70";b.onclick=()=>location.reload();document.body.appendChild(b)})});let dp;addEventListener("beforeinstallprompt",e=>{e.preventDefault();dp=e;addEventListener("pointerdown",()=>{if(!dp||document.getElementById("qhInstall"))return;const b=document.createElement("button");b.id="qhInstall";b.className="btn";b.textContent="أضف إلى الشاشة الرئيسية";b.style.cssText="position:fixed;bottom:16px;inset-inline-start:16px;z-index:60";b.onclick=async()=>{dp.prompt();await dp.userChoice;b.remove();dp=null};document.body.appendChild(b)},{once:true})})})();
