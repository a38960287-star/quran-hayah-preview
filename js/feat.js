(()=>{"use strict";
const D=document,H=D.documentElement,$=(s,r=D)=>r.querySelector(s),AR=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const ls={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}},j(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}};
const PAGE=D.body.dataset.page||"";
/* ---- IndexedDB (mirror of reading position + saved ayahs) ---- */
const idb=new Promise(r=>{try{const q=indexedDB.open("qh",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
const put=async(k,v)=>{const db=await idb;if(!db)return;try{db.transaction("kv","readwrite").objectStore("kv").put(v,k)}catch(e){}};
const get=async k=>{const db=await idb;if(!db)return null;return new Promise(r=>{try{const q=db.transaction("kv").objectStore("kv").get(k);q.onsuccess=()=>r(q.result??null);q.onerror=()=>r(null)}catch(e){r(null)}})};
/* ---- prefs: text size + simple mode ---- */
const P=Object.assign({fs:100,simple:0},ls.j("qh_prefs",{}));
const apply=()=>{H.classList.remove("fs100","fs125","fs150");H.classList.add("fs"+P.fs);H.classList.toggle("simple",!!P.simple);ls.s("qh_prefs",JSON.stringify(P))};apply();
const toast=m=>{let t=$("#qhT");if(!t){t=D.createElement("div");t.id="qhT";t.setAttribute("role","status");D.body.append(t)}t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),2600)};
/* ---- position ---- */
const pos=()=>ls.j("qh_pos",null);
const savePos=(n,i,name,manual)=>{const p={n:+n,i:+i||0,name:name||"",t:Date.now()};ls.s("qh_pos",JSON.stringify(p));put("pos",p);if(manual){const a=ls.j("qh_saved",[]).filter(x=>!(x.n===p.n&&x.i===p.i));a.unshift(p);a.length=Math.min(a.length,100);ls.s("qh_saved",JSON.stringify(a));put("saved",a);toast("تم حفظ مكانك: "+(p.name||"سورة "+AR(p.n))+" آية "+AR((+p.i||0)+1))}};
get("pos").then(p=>{if(p&&!pos())ls.s("qh_pos",JSON.stringify(p))});
const curName=()=>{const s=$("#surahSel");return s&&s.selectedOptions[0]?s.selectedOptions[0].textContent.replace(/^[\d٠-٩]+[.\s-]*/,"").trim():""};
if(PAGE==="mushaf"){
 const pg=$("#mPage");let last=0;
 const note=()=>{const n=+ls.g("qh_msurah")||0;if(!n)return;const m=(ls.g("qh_ayi")||"").split(":");savePos(n,m[0]==n?+m[1]:last,curName())};
 pg.addEventListener("click",e=>{const a=e.target.closest(".ay");if(!a)return;last=+a.dataset.i;setTimeout(note,50)});
 setInterval(note,5000);
 const tb=$(".mtools");if(tb){const b=D.createElement("button");b.className="btn out sm";b.type="button";b.id="saveHere";b.textContent="احفظ مكاني";b.onclick=()=>{const n=+ls.g("qh_msurah")||0;if(!n)return;const m=(ls.g("qh_ayi")||"").split(":");savePos(n,m[0]==n?+m[1]:last,curName(),1)};
  const f=D.createElement("button");f.className="btn out sm";f.type="button";f.id="focusBtn";f.textContent="وضع التركيز";f.setAttribute("aria-pressed","false");f.onclick=()=>{const on=D.body.classList.toggle("focus");f.setAttribute("aria-pressed",on);f.textContent=on?"إنهاء التركيز":"وضع التركيز";if(on)scrollTo({top:0})};tb.append(b,f)}
 /* swipe between surahs */
 let x0=null,y0=0;pg.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 pg.addEventListener("touchend",e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)<90||Math.abs(dy)>50)return;const n=+ls.g("qh_msurah")||1;const go=dx>0?n+1:n-1;if(go<1||go>114)return;const sel=$("#surahSel");sel.value=go;sel.dispatchEvent(new Event("change"))},{passive:true});
}
/* ---- continue card (home + mushaf) ---- */
const cont=()=>{const p=pos();if(!p||!(PAGE==="home"||PAGE==="mushaf"||PAGE==="index"))return;const w=$("main .wrap")||$("main");if(!w||$("#qhCont"))return;
 const c=D.createElement("a");c.id="qhCont";c.className="qhcont";c.href="mushaf.html?s="+p.n+"&a="+p.i;c.innerHTML="<small>أكمل من حيث توقفت</small><b></b>";c.querySelector("b").textContent=(p.name||"سورة "+AR(p.n))+" · آية "+AR((+p.i||0)+1);
 if(PAGE==="mushaf"){c.addEventListener("click",e=>{e.preventDefault();const sel=$("#surahSel");sel.value=p.n;sel.dispatchEvent(new Event("change"));setTimeout(()=>{const a=$('#mPage .ay[data-i="'+p.i+'"]');if(a)a.scrollIntoView({behavior:"smooth",block:"center"})},1500)})}
 w.prepend(c)};
if(PAGE==="mushaf"){const q=new URLSearchParams(location.search),s=+q.get("s"),a=+q.get("a");if(s>0&&s<=114){const t=setInterval(()=>{const sel=$("#surahSel");if(sel&&sel.options.length>10){clearInterval(t);sel.value=s;sel.dispatchEvent(new Event("change"));setTimeout(()=>{const e=$('#mPage .ay[data-i="'+a+'"]');if(e)e.scrollIntoView({block:"center"})},1800)}},300)}}
cont();
/* ---- settings panel ---- */
const b=D.createElement("button");b.id="qhAa";b.type="button";b.className="qhfab";b.setAttribute("aria-label","إعدادات القراءة");b.setAttribute("aria-expanded","false");b.textContent="أ";
const pn=D.createElement("div");pn.id="qhPanel";pn.hidden=true;pn.setAttribute("role","dialog");pn.setAttribute("aria-label","إعدادات القراءة");
pn.innerHTML='<h3>إعدادات القراءة</h3><div class="r"><span>حجم الخط</span><span class="g" id="qhFs"><button type="button" data-v="100">١٠٠٪</button><button type="button" data-v="125">١٢٥٪</button><button type="button" data-v="150">١٥٠٪</button></span></div><div class="r"><span>الوضع المبسّط</span><button type="button" id="qhSimple" aria-pressed="false"></button></div><h3>بياناتي</h3><div class="r"><button type="button" class="btn out sm" id="qhExp">تصدير JSON</button><button type="button" class="btn out sm" id="qhCode">رمز النسخ الاحتياطي</button></div><div class="r"><input id="qhImp" placeholder="الصق رمز النسخ الاحتياطي هنا" aria-label="رمز النسخ الاحتياطي"><button type="button" class="btn sm" id="qhImpB">استعادة</button></div><p class="n">كل بياناتك محفوظة على جهازك فقط.</p>';
D.body.append(b,pn);
const sync=()=>{pn.querySelectorAll("#qhFs button").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.v===+P.fs)));const s=$("#qhSimple");s.setAttribute("aria-pressed",String(!!P.simple));s.textContent=P.simple?"مفعّل":"متوقف"};sync();
b.onclick=()=>{pn.hidden=!pn.hidden;b.setAttribute("aria-expanded",String(!pn.hidden))};
D.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pn.hidden){pn.hidden=true;b.focus()}});
pn.addEventListener("click",e=>{const v=e.target.closest("#qhFs button");if(v){P.fs=+v.dataset.v;apply();sync()}});
$("#qhSimple").onclick=()=>{P.simple=P.simple?0:1;apply();sync()};
const KEYS=["qh_pos","qh_saved","qh_marks","qh_msurah","qh_ayi","qh_prefs","qh_recent","qh_mf","qh_pset","qh_fav","qh_streak","qh_visit"];
const dump=()=>{const o={app:"quran-hayah",v:1,at:new Date().toISOString(),data:{}};KEYS.forEach(k=>{const v=ls.g(k);if(v!==null)o.data[k]=v});return o};
$("#qhExp").onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(dump(),null,1)],{type:"application/json"})),a=D.createElement("a");a.href=u;a.download="quran-hayah-backup.json";D.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)};
const enc=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s)));const dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
$("#qhCode").onclick=async()=>{const c="QH1."+enc(JSON.stringify(dump().data));try{await navigator.clipboard.writeText(c);toast("تم نسخ رمز النسخ الاحتياطي")}catch(e){$("#qhImp").value=c;toast("انسخ الرمز من الحقل")}};
$("#qhImpB").onclick=()=>{try{const t=$("#qhImp").value.trim();if(!t.startsWith("QH1."))throw 0;const o=JSON.parse(dec(t.slice(4)));Object.keys(o).forEach(k=>{if(KEYS.includes(k)&&typeof o[k]==="string")ls.s(k,o[k])});toast("تمت الاستعادة، جارٍ إعادة التحميل");setTimeout(()=>location.reload(),900)}catch(e){toast("الرمز غير صالح")}};
})();
