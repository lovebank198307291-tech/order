/* =====================================================================
   공통 틀 (hub.js) — 방 만들기 · 링크 공유 · 총무 비밀번호 · 실시간 저장
   앱 HTML에서:  <link rel="stylesheet" href="../hub.css">
                 <script src="../hub.js"></script>
                 <script> Hub.start({ ... }) </script>
   자세한 사용법은 apps/_template.html 참고
   ===================================================================== */
(function(){
const BASE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,"");
const FB="https://www.gstatic.com/firebasejs/10.12.2/";
const $=i=>document.getElementById(i);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const won=n=>"₩"+Math.round(n||0).toLocaleString("ko-KR");
const rid=(n=7)=>{const a="abcdefghjkmnpqrstuvwxyz23456789";let s="";for(const x of crypto.getRandomValues(new Uint8Array(n)))s+=a[x%a.length];return s};
const clone=o=>JSON.parse(JSON.stringify(o??null));
async function sha(t){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("hub:"+t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}

/* ---------- 이 폰에 기억하는 것 ---------- */
let LS={};try{LS=JSON.parse(localStorage.getItem("hub")||"{}")}catch(e){}
LS.rooms=LS.rooms||{};LS.admin=LS.admin||{};LS.pid=LS.pid||("p"+rid(10));
const saveLs=()=>{try{localStorage.setItem("hub",JSON.stringify(LS))}catch(e){}};saveLs();

/* ---------- 스크립트 불러오기 ---------- */
const load=src=>new Promise(r=>{const s=document.createElement("script");s.src=src;s.onload=()=>r(true);s.onerror=()=>r(false);document.head.appendChild(s)});
let rdb=null,ready=null;
function init(){if(ready)return ready;ready=(async()=>{
 if(!document.querySelector('link[href*="Noto+Sans+KR"]')){const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&display=swap";document.head.appendChild(l)}
 await load(BASE+"config.js");const C=window.FIREBASE_CONFIG||{};
 if(C.apiKey&&C.databaseURL&&await load(FB+"firebase-app-compat.js")&&await load(FB+"firebase-database-compat.js")){
  try{firebase.initializeApp(C);rdb=firebase.database()}catch(e){console.error(e)}}
 return !!rdb})();return ready}

/* ---------- 저장소 (Firebase / 연습 모드) ---------- */
const bc=("BroadcastChannel" in window)?new BroadcastChannel("hub_demo"):null;
const demoAll=()=>{try{return JSON.parse(localStorage.getItem("hub_demo")||"{}")}catch(e){return{}}};
const demoListeners=new Set();
function demoNotify(){demoListeners.forEach(f=>f())}
bc&&(bc.onmessage=demoNotify);addEventListener("storage",e=>{if(e.key==="hub_demo")demoNotify()});
function getAt(o,path){for(const k of path.split("/").filter(Boolean)){if(o==null)return null;o=o[k]}return o??null}
const Store={
 watch(path,cb,err){
  if(rdb){const r=rdb.ref(path),f=r.on("value",s=>cb(s.val()),err);return()=>r.off("value",f)}
  const f=()=>cb(clone(getAt(demoAll(),path)));demoListeners.add(f);setTimeout(f,0);return()=>demoListeners.delete(f)},
 async get(path){if(rdb)return (await rdb.ref(path).get()).val();return clone(getAt(demoAll(),path))},
 async set(path,val){
  if(rdb)return val==null?rdb.ref(path).remove():rdb.ref(path).set(val);
  const m=demoAll(),k=path.split("/").filter(Boolean);let o=m;for(let i=0;i<k.length-1;i++){o[k[i]]=o[k[i]]&&typeof o[k[i]]==="object"?o[k[i]]:{};o=o[k[i]]}
  if(val==null)delete o[k[k.length-1]];else o[k[k.length-1]]=clone(val);
  localStorage.setItem("hub_demo",JSON.stringify(m));bc&&bc.postMessage(1);demoNotify()}
};

/* ---------- 화면 도우미 ---------- */
function ui(){if($("hub-mdl"))return;document.body.insertAdjacentHTML("beforeend",'<div class="hub-mdl" id="hub-mdl"><div class="hub-sheet" id="hub-sheet"></div></div><div class="hub-toast" id="hub-toast"></div><div class="hub-show" id="hub-show"></div>');
 $("hub-mdl").addEventListener("click",e=>{if(e.target.id==="hub-mdl")closeSheet()})}
function toast(t){ui();const e=$("hub-toast");e.textContent=t;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),1900)}
function sheet(h){ui();$("hub-sheet").innerHTML=h;$("hub-mdl").classList.add("on")}
function closeSheet(){$("hub-mdl")&&$("hub-mdl").classList.remove("on")}
function show(h){ui();$("hub-show").innerHTML=h+'<button class="btn pri" style="min-height:56px;font-size:18px" onclick="Hub.hideShow()">닫기</button>';$("hub-show").classList.add("on")}
function hideShow(){$("hub-show")&&$("hub-show").classList.remove("on")}
async function copy(t){try{await navigator.clipboard.writeText(t);toast("복사했어요 · 카톡에 붙여넣기")}catch(e){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");toast("복사했어요")}catch(_){toast("복사가 막혔어요")}a.remove()}}
async function share(url,title,msg){const text=`[${title}] ${msg||"참여해 주세요"} 👇`;if(navigator.share){try{await navigator.share({title,text,url});return}catch(e){if(e.name==="AbortError")return}}copy(text+"\n"+url)}
/* QR 코드 — 방 링크를 큰 QR로 보여 주기 */
async function qr(url,title){if(!window.qrcode)await load(BASE+"qr.js");if(!window.qrcode){toast("QR을 못 불러왔어요");return}
 const q=qrcode(0,"M");q.addData(url);q.make();const img=q.createDataURL(10,4);
 show(`<div class="sl" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px">
  <div style="font-size:15px;font-weight:800;color:var(--sub)">휴대폰 카메라로 찍으면 바로 열려요</div>
  <h2 style="font-size:28px;line-height:1.2;color:var(--g2);margin:0">${esc(title)}</h2>
  <img src="${img}" alt="QR 코드" style="width:min(78vw,360px);height:auto;image-rendering:pixelated;border-radius:16px;box-shadow:0 6px 24px rgba(0,0,0,.12)">
  <div style="font-size:12.5px;color:var(--sub);word-break:break-all;max-width:360px">${esc(url)}</div>
  <div style="font-size:13px;color:var(--sub)">QR 이미지를 길게 누르면 저장할 수 있어요</div></div>`)}
function today(){const d=new Date();return `${d.getMonth()+1}/${d.getDate()}`}

/* ---------- 시작 ---------- */
let OPT=null,ROOM=null,unwatch=null;
function start(opt){OPT=Object.assign({askName:true,shareMsg:"참여해 주세요",roomTitle:()=>today()+" "+opt.title},opt);
 if(!/^[a-z0-9-]+$/.test(OPT.app))throw new Error("app 이름은 영문 소문자·숫자·- 만");
 document.title=OPT.title;
 init().then(live=>{if(!live)document.body.insertAdjacentHTML("afterbegin",'<div class="hub-demo">⚙ 연습 모드 — 이 폰에서만 저장돼요. config.js를 채우면 실시간으로 모여요.</div>');route()});
 addEventListener("hashchange",route);
 document.addEventListener("click",clicks);
}
function route(){unwatch&&unwatch();unwatch=null;ROOM=null;closeSheet();hideShow();
 const h=location.hash.slice(1);if(h.startsWith("r-"))enter(h.slice(2));else lobby()}
function appRoot(){let a=$("app");if(!a){a=document.createElement("main");a.id="app";document.body.appendChild(a)}return a}
function clearUI(){document.querySelectorAll(".hub-top,.hub-hero").forEach(e=>e.remove());document.body.classList.remove("hub-dockpad");appRoot().innerHTML="";document.querySelectorAll(".dock").forEach(e=>e.classList.add("hide"))}

/* 방 목록 / 새 방 */
function lobby(){clearUI();
 const mine=Object.entries(LS.rooms).filter(([k,r])=>r.app===OPT.app).sort((a,b)=>b[1].at-a[1].at).slice(0,15);
 document.body.insertAdjacentHTML("afterbegin",`<section class="hub-hero"><div class="wrap"><a class="hub-home" href="${BASE}" aria-label="처음 화면">⌂</a><h1>${esc(OPT.title)}</h1><p>${esc(OPT.desc||"방을 만들고 링크를 보내면 실시간으로 모여요.")}</p></div></section>`);
 appRoot().innerHTML=`<div class="btns" style="margin:4px 0 14px"><button class="btn pri" data-hub="new">＋ 새 방 만들기</button></div><div class="sec">최근 방</div><div class="box">${mine.length?mine.map(([k,r])=>`<div class="hub-rl"><a href="#r-${esc(k.split("/")[1])}">${esc(r.title)}<small>${new Date(r.at).toLocaleString("ko-KR",{month:"numeric",day:"numeric",hour:"numeric",minute:"2-digit"})}${LS.admin[k]?" · 총무":""}</small></a><button class="hub-x" data-forget="${esc(k)}">빼기</button></div>`).join(""):'<div class="empty" style="padding:14px">아직 없어요.</div>'}</div>`;
}
function newRoom(){
 sheet(`<h3>새 방 만들기</h3><label class="fld" for="hub-t">방 이름</label><input class="in" id="hub-t" maxlength="30" value="${esc(OPT.roomTitle())}">
 ${OPT.setup?`<div id="hub-setup">${OPT.setup.html}</div>`:""}
 <label class="fld" for="hub-pin">총무 비밀번호 (4자리 이상)</label><input class="in" id="hub-pin" type="password" inputmode="numeric" maxlength="12" placeholder="지우기·마감은 총무만">
 <div class="btns"><button class="btn pri" data-hub="create">방 만들고 링크 받기</button><button class="btn full" data-hub="close">취소</button></div>`);
 OPT.setup&&OPT.setup.mount&&OPT.setup.mount($("hub-setup"));
}
async function create(){
 const title=$("hub-t").value.trim()||OPT.title,pin=$("hub-pin").value.trim();
 let extra={};if(OPT.setup){try{extra=await OPT.setup.read($("hub-setup"))||{}}catch(e){toast(e.message||String(e));return}}
 if(pin.length<4){toast("총무 비밀번호를 4자리 이상 써 주세요");$("hub-pin").focus();return}
 const id=rid(7),key=OPT.app+"/"+id,ph=await sha(key+":"+pin);
 try{await Store.set("rooms/"+key+"/meta",{...extra,title,pin:ph,app:OPT.app,createdAt:Date.now()})}catch(e){console.error(e);toast("방을 못 만들었어요 · 설정 확인");return}
 LS.admin[key]=ph;LS.rooms[key]={app:OPT.app,title,at:Date.now()};saveLs();
 const url=location.origin+location.pathname+"#r-"+id;
 sheet(`<h3>방이 생겼어요 🎉</h3><div class="hub-link">${esc(url)}</div><div class="btns"><button class="btn pri" data-share="${esc(url)}" data-title="${esc(title)}">단톡방에 링크 보내기</button><button class="btn" data-qr="${esc(url)}" data-title="${esc(title)}">QR 보여주기</button><button class="btn" data-copy="${esc(url)}">링크 복사</button><button class="btn full" data-go="${esc(id)}">방으로 가기</button></div><div class="hint">총무 비밀번호는 이 폰에 기억돼요.</div>`);
}

/* 방 안 */
function enter(id){clearUI();const key=OPT.app+"/"+id;
 document.body.insertAdjacentHTML("afterbegin",`<header class="hub-top"><div class="hub-bar"><div style="display:flex;gap:10px;align-items:center"><a class="hub-home" href="#" aria-label="방 목록">‹</a><div><h1 id="hub-title">불러오는 중…</h1><div class="s" id="hub-sub"></div></div></div>
 <div class="hub-right"><div class="hub-live" id="hub-live"><i></i><span id="hub-livet">연결 중</span></div><button class="hub-hbtn" data-hub="qr" aria-label="QR 보여주기">QR</button><button class="hub-hbtn" data-hub="admin" id="hub-adm">총무</button></div></div>
 <div class="wrap">${OPT.askName?'<input class="hub-name" id="hub-name" placeholder="내 이름 (예: 홍길동)" maxlength="12" autocomplete="nickname">':""}<div id="hub-slot"></div></div></header>`);
 document.querySelectorAll(".dock").forEach(e=>{e.classList.remove("hide");document.body.classList.add("hub-dockpad")});
 const listeners=[];let first=true;
 const room=ROOM={id,key,app:OPT.app,pid:LS.pid,meta:null,data:{},isAdmin:!!LS.admin[key],
  url:location.origin+location.pathname+"#r-"+id,
  slot:$("hub-slot"),
  get name(){const i=$("hub-name");return i?i.value.trim():""},
  set name(v){const i=$("hub-name");if(i&&document.activeElement!==i)i.value=v||""},
  onChange(f){listeners.push(f);if(room.meta)f(room)},
  set(path,val){return Store.set(`rooms/${key}/data/${path}`,val).catch(e=>{console.error(e);toast("저장 실패 · 다시 해 주세요")})},
  get(path){return getAt(room.data,path)},
  share(){share(room.url,room.meta?room.meta.title:OPT.title,OPT.shareMsg)},
  copy,toast,
  refresh(){listeners.forEach(f=>f(room))}
 };
 if(OPT.askName){const i=$("hub-name");i.value=LS.lastName||"";let t;i.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>{LS.lastName=i.value.trim();saveLs();OPT.onName&&OPT.onName(room,i.value.trim())},450)})}
 setLive(false,"연결 중");const tm=setTimeout(()=>{if(!room.meta)setLive(false,"연결 안 됨")},10000);
 unwatch=Store.watch("rooms/"+key,v=>{clearTimeout(tm);
  if(!v||!v.meta){$("hub-title").textContent="없는 방";$("hub-sub").textContent="링크가 틀렸거나 지워진 방이에요";setLive(false,"없음");return}
  room.meta=v.meta;room.data=v.data||{};
  if(room.isAdmin&&LS.admin[key]!==v.meta.pin)room.isAdmin=false;
  LS.rooms[key]={app:OPT.app,title:v.meta.title,at:(LS.rooms[key]&&LS.rooms[key].at)||Date.now()};saveLs();
  $("hub-title").textContent=v.meta.title;document.title=v.meta.title+" · "+OPT.title;
  $("hub-sub").textContent=room.data._closed?"🔒 마감됨":(OPT.subtitle||"고르는 즉시 모두에게 보여요");
  $("hub-adm").textContent=room.isAdmin?"총무 ✓":"총무";
  setLive(true,rdb?"실시간":"연습");
  if(first){first=false;OPT.onRoom&&OPT.onRoom(room)}
  listeners.forEach(f=>f(room))},
  e=>{clearTimeout(tm);setLive(false,"연결 끊김");console.error(e)});
}
function setLive(on,t){const l=$("hub-live");if(!l)return;l.classList.toggle("on",on);$("hub-livet").textContent=t}
function adminSheet(){const r=ROOM;if(!r)return;
 if(r.isAdmin){sheet(`<h3>총무 메뉴</h3><div class="btns"><button class="btn pri" data-hub="sharelink">이 방 링크 보내기</button><button class="btn full" data-hub="qr">QR 보여주기</button><button class="btn" data-hub="toggleclose">${r.data._closed?"🔓 마감 풀기":"🔒 마감하기"}</button><button class="btn del" data-hub="wipe">전체 지우기</button><button class="btn full" data-hub="logout">총무 모드 끄기</button><button class="btn full" data-hub="close">닫기</button></div>`);return}
 sheet(`<h3>총무 비밀번호</h3><input class="in" id="hub-apin" type="password" inputmode="numeric" placeholder="방 만들 때 정한 비밀번호"><div class="btns"><button class="btn pri" data-hub="login">확인</button><button class="btn full" data-hub="sharelink">이 방 링크 보내기</button><button class="btn full" data-hub="close">취소</button></div>`);setTimeout(()=>$("hub-apin")&&$("hub-apin").focus(),80)}

async function clicks(e){const b=e.target.closest("button");if(!b)return;const s=b.dataset;
 if(s.share)return share(s.share,s.title,OPT.shareMsg);
 if(s.copy)return copy(s.copy);
 if(s.qr){closeSheet();return qr(s.qr,s.title)}
 if(s.go){closeSheet();location.hash="r-"+s.go;return}
 if(s.forget){delete LS.rooms[s.forget];saveLs();return lobby()}
 const r=ROOM;
 switch(s.hub){
  case "new":return newRoom();
  case "create":return create();
  case "close":return closeSheet();
  case "admin":return adminSheet();
  case "sharelink":closeSheet();return r&&r.share();
  case "qr":closeSheet();return r&&qr(r.url,r.meta?r.meta.title:OPT.title);
  case "login":{const h=await sha(r.key+":"+$("hub-apin").value.trim());if(h===r.meta.pin){LS.admin[r.key]=h;saveLs();r.isAdmin=true;closeSheet();$("hub-adm").textContent="총무 ✓";r.refresh();toast("총무 모드")}else toast("비밀번호가 달라요");return}
  case "logout":delete LS.admin[r.key];saveLs();r.isAdmin=false;closeSheet();$("hub-adm").textContent="총무";return r.refresh();
  case "toggleclose":closeSheet();return r.set("_closed",r.data._closed?null:true);
  case "wipe":if(!s.sure){b.dataset.sure=1;b.textContent="정말 모두 지울까요? 한 번 더";return}closeSheet();await Store.set(`rooms/${r.key}/data`,null);toast("모두 지웠어요");return;
 }
}
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="hub-apin")document.querySelector('[data-hub=login]').click()});

/* ---------- 메인 화면용 ---------- */
async function recent(){return Object.entries(LS.rooms).sort((a,b)=>b[1].at-a[1].at)}

window.Hub={start,qr,esc,won,rid,toast,sheet,closeSheet,show,hideShow,copy,share,today,recent,init,
 get pid(){return LS.pid},get room(){return ROOM},
 forget(k){delete LS.rooms[k];saveLs()}};
})();
