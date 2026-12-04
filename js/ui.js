/* ui.js — menu, WhatsApp, texto dividido, preloader, digitação, mouse, cartões 3D, depoimentos */
$$("[data-wa]").forEach(a=>{a.href=wl(a.dataset.wa);a.target="_blank";a.rel="noopener"});
$("#burger").onclick=()=>$("#links").classList.toggle("open");
$$("#links a").forEach(a=>a.onclick=()=>$("#links").classList.remove("open"));
/* texto dividido em palavras */
$$(".sp").forEach(el=>{el.innerHTML=el.textContent.split(" ").map((w,i)=>`<span class="w"><span style="--i:${i}">${w}</span></span> `).join("")});
/* preloader */
let ready=false;
function go(){if(ready)return;ready=true;$("#pre").classList.add("out");document.body.classList.add("ready");setTimeout(()=>$("#h1").classList.add("in"),250);if(RM)ty.textContent=words[0];else tick()}
addEventListener("load",()=>setTimeout(go,RM?0:1400));setTimeout(go,3500);
/* digitação */
const words=["Redes estáveis","Suporte rápido","Automação com Python","Cabeamento organizado"],ty=$("#type");
let w=0,c=0,del=false;
function tick(){const s=words[w];c+=del?-1:1;ty.textContent=s.slice(0,c);let d=del?40:85;
 if(!del&&c===s.length){del=true;d=1400}else if(del&&c===0){del=false;w=(w+1)%words.length;d=300}setTimeout(tick,d)}
/* mouse */
let tx=0,ty2=0;
if(matchMedia("(pointer:fine)").matches)addEventListener("pointermove",e=>{$("#glow").style.transform=`translate(${e.clientX}px,${e.clientY}px)`;tx=e.clientX/innerWidth-.5;ty2=e.clientY/innerHeight-.5});
/* cartões 3D e botões magnéticos */
if(matchMedia("(pointer:fine)").matches&&!RM){
 $$(".tilt").forEach(el=>{el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.setProperty("--ry",((x-.5)*10)+"deg");el.style.setProperty("--rx",((.5-y)*10)+"deg");el.style.setProperty("--mx",x*100+"%");el.style.setProperty("--my",y*100+"%")});
  el.addEventListener("pointerleave",()=>{el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg")})});
 $$(".mag").forEach(el=>{el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.2}px,${(e.clientY-r.top-r.height/2)*.3}px)`});
  el.addEventListener("pointerleave",()=>el.style.transform="")})}
/* depoimentos */
(()=>{const S=$$(".slide"),D=$(".dots");let i=0,t;
 S.forEach((_,k)=>{const b=document.createElement("button");b.setAttribute("aria-label","Depoimento "+(k+1));b.onclick=()=>{sl(k);au()};D.appendChild(b)});
 function sl(k){i=k;S.forEach((s,j)=>s.classList.toggle("on",j===k));[...D.children].forEach((b,j)=>b.classList.toggle("on",j===k))}
 function au(){clearInterval(t);if(!RM)t=setInterval(()=>sl((i+1)%S.length),6000)}
 sl(0);au()})();
