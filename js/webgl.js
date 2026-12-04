/* =====================================================================
   webgl.js — cena 3D em WebGL puro (sem bibliotecas)
   Uma rede de 210 nós que muda de forma conforme o scroll:
     esfera (início) → reticulado de racks (serviços) → espiral (processo)
   O scrolly.js define Scene.target; aqui só suavizamos e desenhamos.
   ===================================================================== */
const Scene=(()=>{
const api={target:{w:[1,0,0],x:0,y:0,s:1,a:1,step:0},vel:0,frame(){}};
const cv=$("#gl"),gl=cv.getContext("webgl",{antialias:true,alpha:true});
if(!gl){cv.remove();return api}

try{
/* ---------- shaders ---------- */
const HEAD=`
attribute vec3 a0,a1,a2,b0,b1,b2;
attribute vec4 aI; // x=conjunto de arestas, y=semente, z=ordem na espiral, w=ordem no reticulado
uniform vec3 uW; uniform vec2 uRes,uOff;
uniform float uS,uYaw,uPit,uTime,uA,uStep,uVel,uPx;
varying float vA,vL;
vec3 mx(vec3 p,vec3 q,vec3 r){return p*uW.x+q*uW.y+r*uW.z;}
float wt(float s){return s<.5?uW.x:(s<1.5?uW.y:uW.z);}
vec3 rot(vec3 p){float c=cos(uYaw),s=sin(uYaw),c2=cos(uPit),s2=sin(uPit);
  vec3 q=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);return vec3(q.x,q.y*c2-q.z*s2,q.y*s2+q.z*c2);}
vec4 pj(vec3 p){float k=3./(3.-p.z),R=min(uRes.x,uRes.y)*.36*uS*k;
  return vec4(p.x*R/(uRes.x*.5)+uOff.x,-p.y*R/(uRes.y*.5)+uOff.y,0.,1.);}
float lit(){return uW.z*(1.-smoothstep(uStep,uStep+.04,aI.z))+uW.y*(1.-smoothstep(uStep,uStep+.08,aI.w));}
`;
const VS_PT=`void main(){vec3 p=rot(mx(a0,a1,a2));gl_Position=pj(p);float d=(p.z+1.)*.5,l=lit();
  vA=uA*(.35+.5*d)*(1.+l*1.5);vL=l;gl_PointSize=uPx*(1.4+d*2.4+l*3.)*(1.+uVel*.4);}`;
const VS_LN=`void main(){vec3 p=rot(mx(a0,a1,a2));gl_Position=pj(p);float d=(p.z+1.)*.5,l=lit();
  vA=uA*wt(aI.x)*(.1+.28*d)*(1.+l*2.5);vL=l;}`;
const VS_PK=`void main(){float t=fract(uTime*(.12+aI.y*.18)+aI.y*9.);
  vec3 p=rot(mix(mx(a0,a1,a2),mx(b0,b1,b2),t));gl_Position=pj(p);
  vA=uA*wt(aI.x)*sin(t*3.1416);vL=0.;gl_PointSize=uPx*(6.+uVel*4.);}`;
const FS_PT=`precision mediump float;varying float vA,vL;
  void main(){float a=smoothstep(.5,.15,length(gl_PointCoord-.5));
  gl_FragColor=vec4(mix(vec3(.61,.88,1.),vec3(1.),vL),a*vA);}`;
const FS_LN=`precision mediump float;varying float vA,vL;
  void main(){gl_FragColor=vec4(mix(vec3(.22,.74,.97),vec3(1.),vL),vA);}`;
const FS_PK=`precision mediump float;varying float vA,vL;
  void main(){float a=smoothstep(.5,0.,length(gl_PointCoord-.5));gl_FragColor=vec4(1.,1.,1.,a*vA);}`;

/* ---------- geometria: 3 formas para os mesmos 210 nós ---------- */
const N=210,P0=[],P1=[],P2=[],TT=[];
for(let i=0;i<N;i++){
  const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),t=i*2.39996;                    // esfera (Fibonacci)
  P0.push([Math.cos(t)*r,y,Math.sin(t)*r]);
  const ix=i%7,iy=Math.floor(i/7)%6,iz=Math.floor(i/42);                  // reticulado 7×6×5
  P1.push([(ix-3)*.42,(iy-2.5)*.42,(iz-2)*.42]);
  const u=i/(N-1),a=u*Math.PI*10;                                         // espiral de 5 voltas
  P2.push([Math.cos(a)*.85,(u-.5)*2.5,Math.sin(a)*.85]);
  TT.push([u,ix/6]);
}
const E=[];                                                               // [i, j, conjunto]
for(let i=0;i<N;i++){
  for(let j=i+1;j<N;j++)if(Math.hypot(P0[i][0]-P0[j][0],P0[i][1]-P0[j][1],P0[i][2]-P0[j][2])<.37)E.push([i,j,0]);
  const ix=i%7,iy=Math.floor(i/7)%6,iz=Math.floor(i/42);
  if(ix<6)E.push([i,i+1,1]);if(iy<5)E.push([i,i+7,1]);if(iz<4)E.push([i,i+42,1]);
  if(i<N-1)E.push([i,i+1,2]);if(i+42<N)E.push([i,i+42,2]);
}

/* ---------- buffers: 22 floats por vértice ---------- */
const F=22,ST=F*4,AT=[["a0",3,0],["a1",3,3],["a2",3,6],["b0",3,9],["b1",3,12],["b2",3,15],["aI",4,18]];
const vert=(i,j,set,seed)=>[...P0[i],...P1[i],...P2[i],...P0[j],...P1[j],...P2[j],set,seed,TT[i][0],TT[i][1]];
const mk=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b};
const dL=[],dP=[],dK=[],NK=80;
E.forEach(([i,j,s])=>dL.push(...vert(i,j,s,0),...vert(j,i,s,0)));
for(let i=0;i<N;i++)dP.push(...vert(i,i,-1,Math.random()));
for(let k=0;k<NK;k++){const [i,j,s]=E[Math.random()*E.length|0];dK.push(...vert(i,j,s,Math.random()))}
const bL=mk(dL),bP=mk(dP),bK=mk(dK),nL=E.length*2;

/* ---------- programas ---------- */
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
const prog=(vs,fs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,HEAD+vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  return{p,u:{},at:AT.map(([n,z,o])=>[gl.getAttribLocation(p,n),z,o])}};
const PP=prog(VS_PT,FS_PT),PL=prog(VS_LN,FS_LN),PK=prog(VS_PK,FS_PK);
const U=(P,n)=>(n in P.u)?P.u[n]:(P.u[n]=gl.getUniformLocation(P.p,n));

/* ---------- canvas ---------- */
const D=Math.min(devicePixelRatio||1,2);let W=1,H=1;
const resize=()=>{W=cv.width=Math.round(innerWidth*D);H=cv.height=Math.round(innerHeight*D);gl.viewport(0,0,W,H)};
addEventListener("resize",resize);resize();
gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);

function draw(P,buf,mode,n,s){
  gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);
  for(const [l,z,o] of P.at){if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,gl.FLOAT,false,ST,o*4)}
  gl.uniform3fv(U(P,"uW"),s.w);gl.uniform2f(U(P,"uRes"),W,H);gl.uniform2fv(U(P,"uOff"),s.off);
  gl.uniform1f(U(P,"uS"),s.s);gl.uniform1f(U(P,"uA"),s.a);gl.uniform1f(U(P,"uStep"),s.step);
  gl.uniform1f(U(P,"uYaw"),s.yaw);gl.uniform1f(U(P,"uPit"),s.pit);gl.uniform1f(U(P,"uTime"),s.time);
  gl.uniform1f(U(P,"uVel"),s.vel);gl.uniform1f(U(P,"uPx"),D);
  gl.drawArrays(mode,0,n);
}

/* ---------- quadro: suaviza o alvo definido pelo scroll ---------- */
const cur={w:[1,0,0],x:0,y:0,s:1,a:1,step:0};let T=0,time=0,mx=0,my=0;
api.frame=()=>{
  const g=api.target,k=RM?1:.07;
  for(let i=0;i<3;i++)cur.w[i]+=(g.w[i]-cur.w[i])*k;
  for(const n of["x","y","s","a"])cur[n]+=(g[n]-cur[n])*k;
  cur.step+=(g.step-cur.step)*(RM?1:.2);
  if(!RM){T+=.004;time+=.016}
  mx+=(tx-mx)*.05;my+=(ty2-my)*.05;                                       // parallax do mouse
  const s={w:cur.w,off:[cur.x,cur.y],s:cur.s,a:cur.a,step:cur.step,time,
    yaw:T+scrollY*.0012+mx*.6,pit:.25+my*.35,vel:cl(Math.abs(api.vel)/40,0,1)};
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  draw(PL,bL,gl.LINES,nL,s);draw(PP,bP,gl.POINTS,N,s);draw(PK,bK,gl.POINTS,NK,s);
};
}catch(err){console.warn("WebGL indisponível:",err);cv.remove();api.frame=()=>{}}
return api;
})();
