const LEVELS=[
 {name:"Nivå 1 · Känn igen pengar",type:"recognize"},
 {name:"Nivå 2 · Räkna pengar",type:"count"},
 {name:"Nivå 3 · Vad räcker pengarna till?",type:"afford"},
 {name:"Nivå 4 · Handla en vara",type:"one"},
 {name:"Nivå 5 · Handla flera varor",type:"many"},
 {name:"Nivå 6 · Räkna växel",type:"change"},
 {name:"Nivå 7 · Pengamästaren",type:"mixed"}
];

const DENOMS=[500,200,100,50,20,10,5,2,1];
const PRODUCTS=[
 {e:"🍎",n:"Äpple",p:7},{e:"🍌",n:"Banan",p:9},{e:"🥛",n:"Mjölk",p:18},{e:"🧃",n:"Juice",p:12},
 {e:"🥪",n:"Smörgås",p:24},{e:"🍦",n:"Glass",p:22},{e:"📘",n:"Bok",p:79},{e:"⚽",n:"Boll",p:129},
 {e:"✏️",n:"Penna",p:15},{e:"🧸",n:"Nalle",p:89},{e:"🎲",n:"Spel",p:149},{e:"🎧",n:"Hörlurar",p:199}
];

const $=s=>document.querySelector(s);
let level=0,qs=[],idx=0,score=0,locked=false;
let progress=load();

function load(){
 try{return JSON.parse(localStorage.getItem("pengamastaren-progress"))||{unlocked:0,best:{}}}
 catch{return{unlocked:0,best:{}}}
}
function save(){localStorage.setItem("pengamastaren-progress",JSON.stringify(progress))}
function ri(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function pick(a){return a[ri(0,a.length-1)]}
function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function money(v){return `${v} kr`}

/* Visar sedlar och mynt visuellt. Sedlar är rektanglar, mynt är cirklar. */
function piece(value){
 const note=value>=20;
 const cls=note?"money-piece note":"money-piece coin";
 return `<span class="${cls}" aria-label="${value} kronor"><b>${value}</b><small>kr</small></span>`;
}

/* Bygger ett belopp med så få sedlar/mynt som möjligt. */
function amountPieces(amount){
 let left=amount;
 const out=[];
 for(const d of DENOMS){
  while(left>=d){out.push(d);left-=d}
 }
 return `<div class="money-row">${out.map(piece).join("")}</div>`;
}

/* Visar ett bestämt antal av samma mynt/sedel. */
function repeatedPieces(value,count){
 return `<div class="money-row">${Array.from({length:count},()=>piece(value)).join("")}</div>`;
}

function randomCountQuestion(){
 const denom=pick([1,2,5,10,20,50]);
 const count=ri(2,5);
 return {
  shop:`<div><b>Räkna pengarna:</b></div>${repeatedPieces(denom,count)}`,
  text:"Hur mycket pengar är det tillsammans?",
  ans:denom*count,
  hint:`Det finns ${count} stycken ${denom}-kronor. Räkna ${denom} + ${denom}${count>2?" + "+denom:""}${count>3?" + "+denom:""}${count>4?" + "+denom:""}.`
 };
}

function makeQ(type){
 if(type==="recognize"){
  const v=pick(DENOMS);
  return {shop:`<div><b>Vilken peng är det här?</b></div>${piece(v)}`,text:"Hur mycket är pengen värd?",ans:v,hint:"Titta på siffran på sedeln eller myntet."};
 }
 if(type==="count") return randomCountQuestion();
 if(type==="afford"){
  const p=pick(PRODUCTS.filter(x=>x.p<=100));
  const wallet=pick([20,50,100,200]);
  const yes=wallet>=p.p;
  return {shop:`${p.e} ${p.n}: <b>${p.p} kr</b><br><br><b>Du har:</b>${amountPieces(wallet)}`,text:"Räcker pengarna?",ans:yes?1:0,bool:true,hint:`Räkna värdet på pengarna och jämför med priset ${p.p} kr.`};
 }
 if(type==="one"){
  const p=pick(PRODUCTS.filter(x=>x.p<=150));
  return {shop:`${p.e} <b>${p.n}</b><br><br><b>Prislapp:</b> ${amountPieces(p.p)}`,text:`Hur många kronor kostar ${p.n.toLowerCase()}n?`,ans:p.p,hint:"Räkna ihop sedlarna och mynten på prislappen."};
 }
 if(type==="many"){
  const a=pick(PRODUCTS.filter(x=>x.p<100));
  const b=pick(PRODUCTS.filter(x=>x!==a&&x.p<100));
  return {shop:`${a.e} ${a.n}: <b>${a.p} kr</b><br>${b.e} ${b.n}: <b>${b.p} kr</b>`,text:"Vad kostar varorna tillsammans?",ans:a.p+b.p,hint:`Räkna ihop priserna ${a.p} kr och ${b.p} kr.`};
 }
 if(type==="change"){
  const p=pick(PRODUCTS.filter(x=>x.p<100));
  const paid=pick([50,100,200].filter(x=>x>=p.p));
  return {shop:`${p.e} ${p.n}: <b>${p.p} kr</b><br><br><b>Du betalar med:</b>${piece(paid)}`,text:"Hur mycket får du tillbaka?",ans:paid-p.p,hint:`Priset är ${p.p} kr. Räkna från ${p.p} upp till värdet på sedeln.`};
 }
 return makeQ(pick(["count","afford","many","change"]));
}

function makeQuestions(){return Array.from({length:10},()=>makeQ(LEVELS[level].type))}
function choices(q){
 if(q.bool)return shuffle([{v:1,t:"Ja ✅"},{v:0,t:"Nej ❌"}]);
 const vals=new Set([q.ans]);
 const d=[-20,-10,-5,-2,-1,1,2,5,10,20];
 while(vals.size<4){const v=q.ans+pick(d);if(v>=0)vals.add(v)}
 return shuffle([...vals]).map(v=>({v,t:money(v)}));
}

function ensureMoneyStyles(){
 if(document.getElementById("moneyStyles"))return;
 const s=document.createElement("style");s.id="moneyStyles";
 s.textContent=`.money-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;margin:12px 0}.money-piece{display:inline-flex;align-items:center;justify-content:center;gap:3px;font-weight:900;box-shadow:0 3px 7px #0002}.money-piece small{font-size:.65em}.money-piece.note{min-width:92px;height:46px;padding:6px 13px;border-radius:8px;background:#dcfce7;color:#14532d;border:3px solid #4ade80}.money-piece.coin{width:58px;height:58px;border-radius:50%;background:#fef3c7;color:#78350f;border:4px solid #f59e0b}.money-piece.coin:nth-child(even){background:#e5e7eb;border-color:#94a3b8;color:#334155}`;
 document.head.appendChild(s);
}

function levelMap(){
 const box=$("#levelGrid");box.innerHTML="";
 LEVELS.forEach((l,i)=>{
  const b=document.createElement("button"),open=i<=progress.unlocked,best=progress.best[i];
  b.type="button";b.disabled=!open;b.className=`level-button ${!open?"locked":best!==undefined?"done":""}`;
  b.innerHTML=`${open?"💰":"🔒"} Nivå ${i+1}<small>${l.name.split("·")[1].trim()}${best!==undefined?` · ⭐ ${best}`:""}</small>`;
  b.addEventListener("click",()=>start(i));box.appendChild(b);
 });
}
function start(i){level=i;qs=makeQuestions();idx=0;score=0;$("#score").textContent=0;$("#home").classList.add("hidden");$("#finish").classList.add("hidden");$("#quiz").classList.remove("hidden");render()}
function render(){
 locked=false;const q=qs[idx];
 $("#progress").textContent=`Fråga ${idx+1} av 10`;$("#bar").style.width=`${(idx+1)*10}%`;$("#levelName").textContent=LEVELS[level].name;
 $("#shop").innerHTML=q.shop;$("#question").textContent=q.text;$("#hint").textContent=q.hint;$("#hint").classList.add("hidden");$("#nextBtn").classList.add("hidden");
 $("#feedback").className="feedback";$("#feedback").textContent="🌟 Titta på sedlarna och mynten och räkna noggrant.";
 const box=$("#answers");box.innerHTML="";
 choices(q).forEach(o=>{const b=document.createElement("button");b.type="button";b.textContent=o.t;b.addEventListener("click",()=>check(o.v,q));box.appendChild(b)});
}
function check(v,q){
 if(locked)return;
 if(v===q.ans){locked=true;score++;$("#score").textContent=score;$("#feedback").className="feedback good";$("#feedback").textContent=q.bool?`🎉 Helt rätt! ${q.ans?"Pengarna räcker.":"Pengarna räcker inte."}`:`🎉 Helt rätt! Svaret är ${money(q.ans)}. Du fick en stjärna!`;$("#nextBtn").classList.remove("hidden")}
 else{$("#feedback").className="feedback try";$("#feedback").textContent=`💛 Bra försök! ${q.hint} Försök igen.`;$("#hint").classList.remove("hidden")}
}
function finish(){progress.best[level]=Math.max(progress.best[level]||0,score);if(score>=7&&level<LEVELS.length-1)progress.unlocked=Math.max(progress.unlocked,level+1);save();$("#quiz").classList.add("hidden");$("#finish").classList.remove("hidden");$("#result").textContent=score>=7?`Du fick ${score} av 10 stjärnor. Nästa nivå är upplåst!`:`Du fick ${score} av 10. Få minst 7 rätt för att låsa upp nästa nivå.`;$("#nextLevelBtn").classList.toggle("hidden",level>=LEVELS.length-1||score<7)}
function home(){$("#quiz").classList.add("hidden");$("#finish").classList.add("hidden");$("#home").classList.remove("hidden");levelMap()}

ensureMoneyStyles();
$("#hintBtn").addEventListener("click",()=>$("#hint").classList.toggle("hidden"));
$("#nextBtn").addEventListener("click",()=>{idx++;idx<10?render():finish()});
$("#homeBtn").addEventListener("click",home);$("#finishHomeBtn").addEventListener("click",home);
$("#retryBtn").addEventListener("click",()=>start(level));$("#nextLevelBtn").addEventListener("click",()=>start(Math.min(LEVELS.length-1,level+1)));
$("#resetBtn").addEventListener("click",()=>{if(confirm("Vill du nollställa alla stjärnor och nivåer?")){progress={unlocked:0,best:{}};save();levelMap()}});
levelMap();
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js"));
