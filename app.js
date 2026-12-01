const LEVELS=[
 {name:"Nivå 1 · Känn igen pengar",type:"recognize"},
 {name:"Nivå 2 · Räkna pengar",type:"count"},
 {name:"Nivå 3 · Vad räcker pengarna till?",type:"afford"},
 {name:"Nivå 4 · Handla en vara",type:"one"},
 {name:"Nivå 5 · Handla flera varor",type:"many"},
 {name:"Nivå 6 · Räkna växel",type:"change"},
 {name:"Nivå 7 · Pengamästaren",type:"mixed"}
];
const VALUES=[1,2,5,10,20,50,100,200,500];
const PRODUCTS=[
 {e:"🍎",n:"Äpple",p:7},{e:"🍌",n:"Banan",p:9},{e:"🥛",n:"Mjölk",p:18},{e:"🧃",n:"Juice",p:12},
 {e:"🥪",n:"Smörgås",p:24},{e:"🍦",n:"Glass",p:22},{e:"📘",n:"Bok",p:79},{e:"⚽",n:"Boll",p:129},
 {e:"✏️",n:"Penna",p:15},{e:"🧸",n:"Nalle",p:89},{e:"🎲",n:"Spel",p:149},{e:"🎧",n:"Hörlurar",p:199}
];
const $=s=>document.querySelector(s);let level=0,qs=[],idx=0,score=0,locked=false;let progress=load();
function load(){try{return JSON.parse(localStorage.getItem("pengamastaren-progress"))||{unlocked:0,best:{}}}catch{return{unlocked:0,best:{}}}}
function save(){localStorage.setItem("pengamastaren-progress",JSON.stringify(progress))}
function ri(a,b){return Math.floor(Math.random()*(b-a+1))+a}function pick(a){return a[ri(0,a.length-1)]}function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function money(v){return `${v} kr`}
function makeQ(type){
 if(type==="recognize"){const v=pick(VALUES);return{shop:`💵 Peng: <b>${v} kr</b>`,text:"Hur mycket är pengen värd?",ans:v,hint:`Titta på siffran. Den visar ${v} kronor.`}}
 if(type==="count"){const a=pick([1,2,5,10,20,50,100]),b=pick([1,2,5,10,20,50]);return{shop:`👛 I plånboken finns <b>${a} kr + ${b} kr</b>.`,text:"Hur mycket pengar finns det totalt?",ans:a+b,hint:`Räkna ${a} + ${b}.`}}
 if(type==="afford"){const p=pick(PRODUCTS.filter(x=>x.p<=100)),wallet=pick([20,50,100,200]);const yes=wallet>=p.p;return{shop:`${p.e} ${p.n}: <b>${p.p} kr</b><br>👛 Du har <b>${wallet} kr</b>.`,text:"Räcker pengarna?",ans:yes?1:0,bool:true,hint:`Jämför ${wallet} kr med ${p.p} kr. Är pengarna minst lika mycket som priset?`}}
 if(type==="one"){const p=pick(PRODUCTS.filter(x=>x.p<=150));return{shop:`${p.e} ${p.n}: <b>${p.p} kr</b>`,text:`Vad kostar ${p.n.toLowerCase()}n?`,ans:p.p,hint:`Läs prislappen bredvid ${p.e}.`}}
 if(type==="many"){const a=pick(PRODUCTS.filter(x=>x.p<100)),b=pick(PRODUCTS.filter(x=>x!==a&&x.p<100));return{shop:`${a.e} ${a.n}: <b>${a.p} kr</b><br>${b.e} ${b.n}: <b>${b.p} kr</b>`,text:"Vad kostar varorna tillsammans?",ans:a.p+b.p,hint:`Addera priserna: ${a.p} + ${b.p}.`}}
 if(type==="change"){const p=pick(PRODUCTS.filter(x=>x.p<100));const paid=pick([50,100,200].filter(x=>x>=p.p));return{shop:`${p.e} ${p.n}: <b>${p.p} kr</b><br>💵 Du betalar med <b>${paid} kr</b>.`,text:"Hur mycket får du tillbaka?",ans:paid-p.p,hint:`Räkna ${paid} − ${p.p}.`}}
 return makeQ(pick(["count","afford","many","change"]));
}
function makeQuestions(){const type=LEVELS[level].type;return Array.from({length:10},()=>makeQ(type))}
function choices(q){if(q.bool)return shuffle([{v:1,t:"Ja ✅"},{v:0,t:"Nej ❌"}]);const vals=new Set([q.ans]);const d=[-20,-10,-5,-2,-1,1,2,5,10,20];while(vals.size<4){const v=q.ans+pick(d);if(v>=0)vals.add(v)}return shuffle([...vals]).map(v=>({v,t:money(v)}))}
function levelMap(){const box=$("#levelGrid");box.innerHTML="";LEVELS.forEach((l,i)=>{const b=document.createElement("button"),open=i<=progress.unlocked,best=progress.best[i];b.type="button";b.disabled=!open;b.className=`level-button ${!open?"locked":best!==undefined?"done":""}`;b.innerHTML=`${open?"💰":"🔒"} Nivå ${i+1}<small>${l.name.split("·")[1].trim()}${best!==undefined?` · ⭐ ${best}`:""}</small>`;b.addEventListener("click",()=>start(i));box.appendChild(b)})}
function start(i){level=i;qs=makeQuestions();idx=0;score=0;$("#score").textContent=0;$("#home").classList.add("hidden");$("#finish").classList.add("hidden");$("#quiz").classList.remove("hidden");render()}
function render(){locked=false;const q=qs[idx];$("#progress").textContent=`Fråga ${idx+1} av 10`;$("#bar").style.width=`${(idx+1)*10}%`;$("#levelName").textContent=LEVELS[level].name;$("#shop").innerHTML=q.shop;$("#question").textContent=q.text;$("#hint").textContent=q.hint;$("#hint").classList.add("hidden");$("#nextBtn").classList.add("hidden");$("#feedback").className="feedback";$("#feedback").textContent="🌟 Ta det lugnt och räkna steg för steg.";const box=$("#answers");box.innerHTML="";choices(q).forEach(o=>{const b=document.createElement("button");b.type="button";b.textContent=o.t;b.addEventListener("click",()=>check(o.v,q));box.appendChild(b)})}
function check(v,q){if(locked)return;if(v===q.ans){locked=true;score++;$("#score").textContent=score;$("#feedback").className="feedback good";$("#feedback").textContent=q.bool?`🎉 Helt rätt! ${q.ans?"Pengarna räcker.":"Pengarna räcker inte."}`:`🎉 Helt rätt! Svaret är ${money(q.ans)}. Du fick en stjärna!`;$("#nextBtn").classList.remove("hidden")}else{$("#feedback").className="feedback try";$("#feedback").textContent=`💛 Bra försök! ${q.hint} Försök igen.`;$("#hint").classList.remove("hidden")}}
function finish(){progress.best[level]=Math.max(progress.best[level]||0,score);if(score>=7&&level<LEVELS.length-1)progress.unlocked=Math.max(progress.unlocked,level+1);save();$("#quiz").classList.add("hidden");$("#finish").classList.remove("hidden");$("#result").textContent=score>=7?`Du fick ${score} av 10 stjärnor. Nästa nivå är upplåst!`:`Du fick ${score} av 10. Få minst 7 rätt för att låsa upp nästa nivå.`;$("#nextLevelBtn").classList.toggle("hidden",level>=LEVELS.length-1||score<7)}
function home(){$("#quiz").classList.add("hidden");$("#finish").classList.add("hidden");$("#home").classList.remove("hidden");levelMap()}
$("#hintBtn").addEventListener("click",()=>$("#hint").classList.toggle("hidden"));$("#nextBtn").addEventListener("click",()=>{idx++;idx<10?render():finish()});$("#homeBtn").addEventListener("click",home);$("#finishHomeBtn").addEventListener("click",home);$("#retryBtn").addEventListener("click",()=>start(level));$("#nextLevelBtn").addEventListener("click",()=>start(Math.min(LEVELS.length-1,level+1)));$("#resetBtn").addEventListener("click",()=>{if(confirm("Vill du nollställa alla stjärnor och nivåer?")){progress={unlocked:0,best:{}};save();levelMap()}});levelMap();if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js"));