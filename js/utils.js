/* utils.js — atalhos e constantes (edite o WhatsApp e o e-mail aqui) */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const WA="5521990530602",MAIL="gabrieltrab911@gmail.com",RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const wl=m=>`https://wa.me/${WA}?text=${encodeURIComponent(m)}`,cl=(v,a,b)=>Math.min(Math.max(v,a),b);
