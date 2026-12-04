/* =====================================================================
   scrolly.js — scrollytelling
   Todas as animações são guiadas pelo PROGRESSO do scroll (não por
   gatilhos de tempo), então reagem ao rolar para cima e para baixo.
   Um único loop lê o scroll, atualiza o DOM e pede um quadro ao WebGL.
   ===================================================================== */
(()=>{
const sm=t=>t*t*(3-2*t),lp=(a,b,t)=>a+(b-a)*t;
/* progresso de um elemento: 0 quando o topo está em a·vh, 1 quando chega a b·vh */
const P=(el,a,b)=>RM?1:cl((innerHeight*a-el.getBoundingClientRect().top)/(innerHeight*(a-b)),0,1);
const put=(el,k,v)=>{if(el["_"+k]!==v){el["_"+k]=v;el.style[k]=v}};

const words=$$(".sp:not(#h1)").map(el=>({el,w:[...el.querySelectorAll(".w>span")]}));
const rvs=$$(".rv"),nums=$$("[data-n]"),cards=$$(".sv"),sts=$$(".st");
const hc=$("#hc"),hs=$("#hs"),tr=$("#track"),ps=$("#ps"),num=$("#num"),mq=$(".mq div"),ba=$(".ba"),rng=$("#rng");

/* ---------- cena WebGL: um estado por seção ----------
   valores: [peso esfera, peso reticulado, peso espiral, x, y, escala, opacidade] */
const KEYS=[
  ["#home",   [1,0,0,  .38,0,1.05,1  ]],
  ["#sobre",  [1,0,0,  .55,0,.70, .30]],
  ["#hs",     [0,1,0,  0,  0,1.05,.85]],
  ["#ps",     [0,0,1,  0,  0,.95, .70]],
  ["#planos", [1,0,0,  0,  0,1.30,.16]],
  ["#contato",[1,0,0, -.40,0,1.10,.40]]
].map(([s,v])=>({el:$(s),v}));
let tops=[];
const measure=()=>{tops=KEYS.map(k=>k.el.getBoundingClientRect().top+scrollY)};

function scene(y,pHS,q){
  const L=y+innerHeight*.5,win=innerHeight*.8,v=KEYS[0].v.slice(),sj=[];
  for(let j=1;j<KEYS.length;j++){                                          // transição suave em cada fronteira de seção
    const s=sm(cl((L-tops[j])/win+.5,0,1));sj[j]=s;
    for(let n=0;n<7;n++)v[n]+=(KEYS[j].v[n]-KEYS[j-1].v[n])*s;
  }
  const mob=innerWidth<800,pan=(.5-pHS)*.7*v[1];                           // o reticulado acompanha o scroll horizontal
  const t=Scene.target;
  t.w=[v[0],v[1],v[2]];t.x=(mob?0:v[3])+pan*(mob?.4:1);t.y=v[4];
  t.s=v[5]*(mob?.9:1);t.a=v[6]*(mob?.75:1);t.step=lp(pHS,q,sj[3]);         // step: serviços acendem nós →, processo acende a espiral
}

/* ---------- antes/depois: o slider anda com o scroll até o usuário pegar ---------- */
let user=false;
const setBA=v=>{rng.value=v;$("#after").style.clipPath=`inset(0 0 0 ${v}%)`;$("#bar2").style.left=v+"%"};
rng.addEventListener("pointerdown",()=>user=true);
rng.addEventListener("input",e=>{user=true;setBA(e.target.value)});

/* ---------- loop ---------- */
let ly=scrollY,vel=0,mqx=0;
function update(){
  const y=scrollY,vh=innerHeight;
  vel+=((y-ly)-vel)*.15;ly=y;Scene.vel=vel;
  $("#bar").style.width=(y/Math.max(1,document.documentElement.scrollHeight-vh)*100)+"%";

  /* hero: sobe devagar e se dissolve */
  const f=cl(y/vh,0,1);
  hc.style.transform=`translateY(${y*.22}px) scale(${1-f*.07})`;hc.style.opacity=1-cl(y/(vh*.75),0,1);

  /* títulos: palavra por palavra, escalonadas pelo progresso */
  for(const {el,w} of words){
    const p=P(el,.95,.6),n=w.length;
    w.forEach((s,i)=>{const e=sm(cl(p*(n+3)-i,0,3)/3);put(s,"transform",e>=1?"none":`translateY(${(1-e)*112}%) rotate(${(1-e)*5}deg)`)});
  }
  /* blocos que entram */
  for(const el of rvs){const p=sm(P(el,.98,.72));if(el._p!==p){el._p=p;el.style.setProperty("--o",p);el.style.setProperty("--ty",(1-p)*40+"px")}}
  /* contadores */
  for(const el of nums){const v=Math.round(+el.dataset.n*sm(P(el.closest(".stat"),.95,.7)));if(el.textContent!=v)el.textContent=v}
  /* marquee: a velocidade acompanha o scroll (e inverte ao subir) */
  if(!RM){const half=mq.scrollWidth/2;mqx-=.6+vel*.4;mqx=-((((-mqx)%half)+half)%half);mq.style.transform=`translateX(${mqx}px)`}
  /* antes/depois */
  if(!user)setBA(95-85*sm(P(ba,.85,.2)));

  /* serviços: scroll vertical vira horizontal; cartões giram em direção ao centro */
  const r=hs.getBoundingClientRect(),p=cl(-r.top/(hs.offsetHeight-vh),0,1),span=Math.max(tr.scrollWidth-innerWidth,0);
  tr.style.transform=`translateX(${-p*span}px)`;$("#hbar").style.width=p*100+"%";
  for(const c of cards){
    const d=cl((c.offsetLeft+c.offsetWidth/2-p*span-innerWidth/2)/innerWidth,-1,1);
    c.style.setProperty("--sr",-d*18+"deg");c.style.setProperty("--ss",1-Math.abs(d)*.08);
  }
  /* processo: seção fixa; cada etapa entra e sai conforme o progresso */
  const r2=ps.getBoundingClientRect(),q=cl(-r2.top/(ps.offsetHeight-vh),0,1),qq=q*4;
  sts.forEach((s,k)=>{const d=qq-(k+.5);s.style.opacity=cl(1.5-Math.abs(d)*2.8,0,1);s.style.transform=`translateY(${-d*60}px)`});
  num.textContent="0"+(Math.min(3,Math.floor(qq))+1);$("#pbar").style.height=q*100+"%";

  scene(y,p,q);
}
function loop(){update();Scene.frame();requestAnimationFrame(loop)}

addEventListener("resize",measure);addEventListener("load",measure);
new ResizeObserver(measure).observe(document.body);
measure();loop();
})();
