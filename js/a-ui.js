(()=>{const D=document,PG=D.body.dataset.page||"home",$=(s,r=D)=>r.querySelector(s);
const LS={g:k=>{try{return localStorage.getItem(k)}catch(e){return null}},s:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const ic=n=>`<i class="ic i-${n}"></i>`;
const SUR=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
// weekly challenge: days visited this week
const wk=(()=>{const n=new Date(),d=new Date(n.getFullYear(),n.getMonth(),n.getDate()),sun=new Date(d);sun.setDate(d.getDate()-d.getDay());const k=sun.toISOString().slice(0,10);let o={};try{o=JSON.parse(LS.g("qh_week")||"{}")}catch(e){}if(o.k!==k)o={k,d:[]};const t=d.toISOString().slice(0,10);if(!o.d.includes(t))o.d.push(t);LS.s("qh_week",JSON.stringify(o));return o.d.length})();
// bottom nav
const nav=[["home","index.html","الرئيسية","mosque"],["mushaf","mushaf.html","المصحف","book"],["prayer","prayer.html","الصلاة","pin"],["adhkar","adhkar.html","الأذكار","flame"]];
const bn=D.createElement("nav");bn.className="bn";bn.setAttribute("aria-label","التنقل السفلي");
bn.innerHTML=nav.map(([k,h,t,i])=>`<a href="${h}" class="${PG===k?"on":""}"${PG===k?' aria-current="page"':""}><span class="ico">${ic(i)}</span>${t}</a>`).join("")+`<button type="button" id="moreBtn" aria-haspopup="dialog"><span class="ico">${ic("menu")}</span>المزيد</button>`;
D.body.append(bn);
// More sheet
const bg=D.createElement("div");bg.className="sh-bg";const sh=D.createElement("div");sh.className="sheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-label","المزيد");sh.id="moreSheet";
const items=[["about.html","عن القناة","رسالتنا ومبادئنا وفريقنا","star"],["contact.html","اتصل بنا","أرسل رسالة أو اطلب دعاء","ext"],["videos.html","الفيديوهات","تلاوات ودروس القناة","play"],["qa.html","الأسئلة الشائعة","إجابات بمصادرها","search"],["wird.html","الورد اليومي","خطتك اليومية للقراءة والذكر","mark"]];
const open=(el,b)=>{el.classList.add("open");b.classList.add("open")},close=()=>{D.querySelectorAll(".open").forEach(e=>e.classList.remove("open"))};
sh.innerHTML=`<div class="grip"></div><h2>المزيد</h2>`+items.map(([h,t,s,i])=>`<a class="mi" href="${h}"><span class="ico">${ic(i)}</span><span><b>${t}</b><small>${s}</small></span></a>`).join("")+`<button class="mi" type="button" id="openSet" style="width:100%;font:inherit;text-align:start;cursor:pointer"><span class="ico">${ic("reset")}</span><span><b>الإعدادات</b><small>تخصيص تجربتك</small></span></button><button class="mi" type="button" id="shareApp" style="width:100%;font:inherit;text-align:start;cursor:pointer"><span class="ico">${ic("share")}</span><span><b>مشاركة الموقع</b><small>انشر الخير مع من تحب</small></span></button>`;
D.body.append(bg,sh);
$("#moreBtn").onclick=()=>open(sh,bg);bg.onclick=close;
// Settings sheet
const st=D.createElement("div");st.className="sheet";st.id="setSheet";st.setAttribute("role","dialog");st.setAttribute("aria-label","الإعدادات");
let P={fs:100,simple:0};try{Object.assign(P,JSON.parse(LS.g("qh_prefs")||"{}"))}catch(e){}
const H=D.documentElement,apply=()=>{H.classList.remove("fs100","fs125","fs150");H.classList.add("fs"+P.fs);H.classList.toggle("simple",!!P.simple);LS.s("qh_prefs",JSON.stringify(P))};
const draw=()=>{st.innerHTML=`<div class="grip"></div><h2>الإعدادات</h2><div class="set-row"><b>حجم الخط</b><div class="seg" style="margin:0;min-width:210px">${[100,125,150].map(n=>`<button type="button" data-fs="${n}" class="${P.fs==n?"on":""}">${n}</button>`).join("")}</div></div><div class="set-row"><span><b>الوضع البسيط</b><br><small>واجهة مبسطة بأدوات أقل</small></span><button type="button" class="btn sm" id="simpleT">${P.simple?"مفعّل":"إيقاف"}</button></div><div class="set-row"><span><b>نسخ احتياطي</b><br><small>احفظ مكانك ومفضلاتك في رمز</small></span><button type="button" class="btn sm out" id="bk">نسخ الرمز</button></div><p style="text-align:center"><button type="button" class="btn" id="setX">إغلاق</button></p>`;
 st.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>{P.fs=+b.dataset.fs;apply();draw()});$("#simpleT",st).onclick=()=>{P.simple=P.simple?0:1;apply();draw()};$("#setX",st).onclick=close;
 $("#bk",st).onclick=()=>{const keys=["qh_pos","qh_saved","qh_marks","qh_prefs","qh_fav","qh_streak","qh_week"],o={};keys.forEach(k=>{const v=LS.g(k);if(v!==null)o[k]=v});const t=btoa(unescape(encodeURIComponent(JSON.stringify(o))));(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("تم نسخ رمز النسخة الاحتياطية"),()=>prompt("انسخ الرمز",t))}};
draw();D.body.append(st);$("#openSet").onclick=()=>{close();open(st,bg)};const aS=$("#ahSet");if(aS)aS.onclick=()=>open(st,bg);
function toast(m){const t=$("#toast");if(!t)return;t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
$("#shareApp").onclick=()=>{const u=location.origin+location.pathname.replace(/[^/]*$/,"");navigator.share?navigator.share({title:"القرآن حياة",url:u}).catch(()=>{}):navigator.clipboard&&navigator.clipboard.writeText(u).then(()=>toast("تم نسخ الرابط"))};
// Search overlay
const sr=D.createElement("div");sr.className="srch";sr.setAttribute("role","dialog");sr.setAttribute("aria-label","بحث");
sr.innerHTML=`<p style="text-align:end"><button class="ib" type="button" id="srX" aria-label="إغلاق">✕</button></p><form id="srF"><input id="srQ" type="search" placeholder="ابحث عن سورة أو رقم السورة…" autocomplete="off"></form><h3>اقتراحات البحث</h3><div class="chips"><a href="mushaf.html?s=2">سورة البقرة</a><a href="mushaf.html?s=18">سورة الكهف</a><a href="adhkar.html">أذكار الصباح</a><a href="prayer.html">مواقيت الصلاة</a><a href="qa.html">الأسئلة الشائعة</a></div><h3>نتائج</h3><div class="chips" id="srR"></div><h3>عمليات البحث الأخيرة <button class="btn sm out" type="button" id="srClr">مسح</button></h3><div class="chips" id="srH"></div>`;
D.body.append(sr);
const hist=()=>{try{return JSON.parse(LS.g("qh_sq")||"[]")}catch(e){return[]}};
const drawH=()=>{$("#srH",sr).innerHTML=hist().map(q=>`<a href="mushaf.html?s=${SUR.indexOf(q)+1}">${q}</a>`).join("")||"<small>لا شيء بعد</small>"};drawH();
const norm=s=>s.replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/^سوره\s*/,"").trim();
const srch=q=>{q=norm(q);if(!q){$("#srR",sr).innerHTML="";return}let r=[];if(/^\d+$/.test(q)&&+q>=1&&+q<=114)r=[+q-1];else SUR.forEach((n,i)=>{if(norm(n).includes(q))r.push(i)});$("#srR",sr).innerHTML=r.slice(0,12).map(i=>`<a href="mushaf.html?s=${i+1}" data-n="${SUR[i]}">${i+1}. سورة ${SUR[i]}</a>`).join("")||"<small>لا نتائج</small>"};
$("#srQ",sr).oninput=e=>srch(e.target.value);$("#srF",sr).onsubmit=e=>{e.preventDefault();const a=$("#srR a",sr);if(a){const h=hist().filter(x=>x!==a.dataset.n);h.unshift(a.dataset.n);LS.s("qh_sq",JSON.stringify(h.slice(0,5)));location.href=a.href}};
$("#srClr",sr).onclick=()=>{LS.s("qh_sq","[]");drawH()};$("#srX",sr).onclick=()=>sr.classList.remove("open");
D.querySelectorAll("[data-search]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();sr.classList.add("open");$("#srQ",sr).focus()}));
addEventListener("keydown",e=>{if(e.key==="Escape"){close();sr.classList.remove("open")}});
// home widgets
const cont=$("#ahCont");if(cont){let p=null;try{p=JSON.parse(LS.g("qh_pos")||"null")}catch(e){}if(p&&p.n){$("#ahCn",cont).textContent="سورة "+(SUR[p.n-1]||p.n);$("#ahCa",cont).textContent="الآية "+((+p.i||0)+1);$("#ahCb",cont).href="mushaf.html?s="+p.n}}
const w=$("#ahWk");if(w){const n=Math.min(wk,5);$("#ahWn",w).textContent=n+" / 5";$("#ahWb",w).style.width=(n*20)+"%"}
})();
/* share verse as image */
(()=>{const D=document,btn=D.getElementById("dShare");if(!btn)return;const BASE=(location.pathname.replace(/[^/]*$/,"")),img=n=>{const i=new Image();i.src=BASE+"assets/img/"+n;return i};
const hero=img("a-hero.webp"),sky=img("a-skyline.webp");
const S=[{n:"عاجي وذهبي"},{n:"فجر"},{n:"ضوء هادئ"}];let cur=0;
const bg=D.createElement("div");bg.className="sh-bg";const sh=D.createElement("div");sh.className="sheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-label","مشاركة الآية");
sh.innerHTML='<div class="grip"></div><h2>مشاركة الآية</h2><div class="seg" id="svS"></div><canvas id="svC" width="1080" height="1080" style="width:100%;max-width:420px;display:block;margin:auto;border-radius:18px;border:1px solid var(--bd)"></canvas><p style="text-align:center;margin-top:12px"><button class="btn" type="button" id="svSh">مشاركة</button> <button class="btn out" type="button" id="svDl">تحميل الصورة</button> <button class="btn out" type="button" id="svX">إغلاق</button></p>';
D.body.append(bg,sh);const C=sh.querySelector("#svC"),x=C.getContext("2d");
const wrap=(t,w)=>{const ws=t.split(" "),L=[];let l="";for(const a of ws){const tt=l?l+" "+a:a;if(x.measureText(tt).width>w&&l){L.push(l);l=a}else l=tt}if(l)L.push(l);return L};
const draw=()=>{const W=1080,t=(D.getElementById("dText").textContent||"").trim(),lb=(D.getElementById("dLabel").textContent||"").trim();x.direction="rtl";x.textAlign="center";
 if(cur===0){const g=x.createLinearGradient(0,0,0,W);g.addColorStop(0,"#fff8e8");g.addColorStop(1,"#f3dfae");x.fillStyle=g;x.fillRect(0,0,W,W);x.strokeStyle="#b8862b";x.lineWidth=8;x.strokeRect(36,36,W-72,W-72);x.lineWidth=2;x.strokeRect(58,58,W-116,W-116);if(sky.complete)x.drawImage(sky,0,W-250,W,250)}
 else if(cur===1){x.fillStyle="#f6d9a0";x.fillRect(0,0,W,W);if(hero.complete){const s=W/hero.naturalHeight*1.0;x.drawImage(hero,hero.naturalWidth*0.18,0,hero.naturalWidth*0.64,hero.naturalHeight,0,0,W,W*0.78)}const g=x.createLinearGradient(0,W*.3,0,W);g.addColorStop(0,"rgba(255,244,214,0)");g.addColorStop(.55,"rgba(255,244,214,.88)");g.addColorStop(1,"#fff1cf");x.fillStyle=g;x.fillRect(0,0,W,W)}
 else{const g=x.createRadialGradient(W/2,W*.35,80,W/2,W/2,W*.8);g.addColorStop(0,"#fffdf4");g.addColorStop(1,"#f1dcab");x.fillStyle=g;x.fillRect(0,0,W,W);x.strokeStyle="rgba(184,134,43,.55)";x.lineWidth=4;x.strokeRect(70,70,W-140,W-140);if(sky.complete){x.globalAlpha=.6;x.drawImage(sky,0,W-230,W,230);x.globalAlpha=1}}
 x.fillStyle="#4a3410";x.font="700 66px Amiri, serif";let lines=wrap(t,W-240),fs=66;while(lines.length>5&&fs>40){fs-=4;x.font="700 "+fs+"px Amiri, serif";lines=wrap(t,W-240)}
 const lh=fs*1.9,y0=W*.42-(lines.length-1)*lh/2;lines.forEach((l,i)=>x.fillText(l,W/2,y0+i*lh));
 x.font="600 38px Cairo, sans-serif";x.fillStyle="#7a5a14";x.fillText(lb,W/2,y0+lines.length*lh+10);
 x.font="700 44px Amiri, serif";x.fillStyle="#8a6414";x.fillText("القرآن حياة",W/2,150);x.font="600 26px Cairo, sans-serif";const u="a38960287-star.github.io",uw=x.measureText(u).width+40;x.fillStyle="rgba(255,248,232,.92)";x.fillRect(W/2-uw/2,W-84,uw,48);x.fillStyle="#7a5a14";x.fillText(u,W/2,W-50)};
const sg=sh.querySelector("#svS");S.forEach((s,i)=>{const b=D.createElement("button");b.type="button";b.textContent=s.n;b.onclick=()=>{cur=i;[...sg.children].forEach((c,j)=>c.classList.toggle("on",j===i));draw()};sg.append(b)});sg.children[0].classList.add("on");
const close=()=>{bg.classList.remove("open");sh.classList.remove("open")};bg.onclick=close;sh.querySelector("#svX").onclick=close;
const blob=()=>new Promise(r=>C.toBlob(r,"image/png"));
sh.querySelector("#svDl").onclick=async()=>{const b=await blob(),a=D.createElement("a");a.href=URL.createObjectURL(b);a.download="quran-hayah-ayah.png";a.click()};
sh.querySelector("#svSh").onclick=async()=>{const b=await blob(),f=new File([b],"quran-hayah-ayah.png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:"القرآن حياة"}).catch(()=>{});else sh.querySelector("#svDl").click()};
btn.addEventListener("click",async e=>{e.preventDefault();e.stopImmediatePropagation();try{await Promise.all([D.fonts.load("700 66px Amiri"),D.fonts.load("600 38px Cairo")])}catch(_){}bg.classList.add("open");sh.classList.add("open");draw()},true)})();
/* mushaf bottom tool bar */
(()=>{if((document.body.dataset.page||"")!=="mushaf")return;const D=document,bar=D.createElement("div");bar.className="mtb";
const it=[["بحث","search",()=>{const b=D.querySelector("[data-search]");(D.querySelector(".srch")||{}).classList&&D.querySelector(".srch").classList.add("open");const q=D.getElementById("srQ");q&&q.focus()}],["وضع التركيز","mosque",()=>{const f=D.getElementById("focusBtn");f&&f.click()}],["إشارة مرجعية","mark",()=>{const a=D.getElementById("mAdd");a&&a.click()}],["حجم الخط","reset",()=>{const f=D.getElementById("fPlus");f&&f.click()}]];
bar.innerHTML=it.map(([t,i])=>`<button type="button"><i class="ic i-${i}"></i><span>${t}</span></button>`).join("");[...bar.children].forEach((b,i)=>b.onclick=it[i][2]);D.body.append(bar)})();
