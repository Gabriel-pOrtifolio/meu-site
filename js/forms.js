/* forms.js — calculadora de custo, formulário de contato, horário de atendimento */
/* calculadora */
function calc(){const n=+$("#c1").value||0,h=+$("#c2").value||0,v=+$("#c3").value||0,p=+$("#c4").value||0,man=n*h*v*4.3,par=p*v*Math.max(n,1),tot=Math.round(man+par),f=x=>Math.round(x).toLocaleString("pt-BR");
 $("#out").textContent="R$ "+f(tot);$("#det").textContent=`≈ R$ ${f(man)} em tarefas manuais + R$ ${f(par)} em paradas. Estimativa simples.`;
 $("#cwa").href=wl(`Olá Gabriel! Usei a calculadora do site e minha perda estimada é R$ ${f(tot)}/mês. Quero reduzir esse custo.`);$("#cwa").target="_blank"}
$$("#calculadora input").forEach(i=>i.oninput=calc);calc();
/* formulário */
function build(){let ok=true;$("#e1").textContent=$("#e2").textContent="";
 if(!$("#nome").value.trim()){$("#e1").textContent="Informe seu nome.";ok=false}
 if($("#msg").value.trim().length<10){$("#e2").textContent="Descreva sua necessidade em pelo menos 10 caracteres.";ok=false}
 return ok?`Olá Gabriel! Me chamo ${$("#nome").value.trim()}.\nServiço: ${$("#srv").value}\n\n${$("#msg").value.trim()}`:null}
$("#form").onsubmit=e=>{e.preventDefault();const m=build();if(m)window.open(wl(m),"_blank","noopener")};
$("#mail").onclick=()=>{const m=build();if(m)location.href=`mailto:${MAIL}?subject=${encodeURIComponent("Orçamento: "+$("#srv").value)}&body=${encodeURIComponent(m)}`};
(()=>{const f=new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",hour:"numeric",hour12:false}).formatToParts(new Date()),d=f.find(x=>x.type==="weekday").value,h=+f.find(x=>x.type==="hour").value;
 $("#open").textContent=(!["Sat","Sun"].includes(d)&&h>=9&&h<18)?"· 🟢 online agora":"· 🔴 fora do horário"})();
$("#yr").textContent=new Date().getFullYear();
