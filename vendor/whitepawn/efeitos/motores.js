/* Efeitos vivos dos tabuleiros do WhitePawn, usados com autorizacao (ver LEIA-ME.txt). FXH vem de src/efeitos.js. */
const WPFX=(FXH=>{
let HD,UD,cae,VD,uae,jD,dae,hae,h2,fae,oi,ai,Bk,pae,gae,mae,ZD,yae,bae;
HD = 200; UD = (e, t = 0, r = 1)=>Math.min(r, Math.max(t, e)); cae = (e)=>1 - (1 - e) ** 3; VD = (e)=>e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2; uae = (e)=>e * e; jD = (e, t)=>e < 0 || e > t ? 0 : Math.sin(Math.PI * e / t); dae = function(e, t, r) { return e < 0 ? 0 : Math.exp(-r * 2 * Math.PI * t * e) * Math.sin(2 * Math.PI * t * e); }; hae = function(e) { return ()=>{ e |= 0, e = e + 1831565813 | 0; let t = Math.imul(e ^ e >>> 15, 1 | e); return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; const zD = 1, WD = -1; h2 = function(e, t, r) { const n = Math.hypot(e, t) || 1; return { ry: zD * r * (e / n), rx: WD * r * (t / n) }; }; let qk; fae = (()=>{ const e = [ -.38, -.5, .78 ], t = Math.hypot(...e); return e.map((r)=>r / t); })(); oi = (e)=>e.charCodeAt(0) - 97; ai = (e)=>Number(e[1]) - 1; qk = (e, t)=>String.fromCharCode(97 + e) + (t + 1); Bk = []; for(let e = 0; e < 8; e++)for(let t = 0; t < 8; t++)Bk.push(qk(t, e)); pae = (e)=>(oi(e) + ai(e)) % 2 === 1; gae = function(e = !0) { const t = (n)=>e ? oi(n) : 7 - oi(n), r = (n)=>e ? 7 - ai(n) : ai(n); return { whiteBottom: e, col: t, row: r, cell: (n)=>[ (t(n) + .5) / 8, (r(n) + .5) / 8 ], vec: (n, s)=>[ t(s) - t(n), r(s) - r(n) ] }; }; mae = function(e, t) { const r = new Set; for (const n of Bk)Math.max(Math.abs(oi(n) - oi(e)), Math.abs(ai(n) - ai(e))) === t && r.add(n); return r; }; ZD = function(e, t) { const r = oi(t) - oi(e), n = ai(t) - ai(e); if (!(r === 0 || n === 0 || Math.abs(r) === Math.abs(n))) return []; const s = Math.sign(r), i = Math.sign(n), o = []; for(let a = oi(e) + s, l = ai(e) + i; a !== oi(t) || l !== ai(t); a += s, l += i)o.push(qk(a, l)); return o; }; yae = ()=>({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 0, sy: 0, dark: 0, axis: null }); bae = function(e, t, r, n, s, i, o, a) { const l = VD(UD(t / r)), c = Math.abs(n) > Math.abs(s), u = c ? h2(Math.sign(n), 0, 360 * i * l) : h2(0, Math.sign(s) || 1, 360 * i * l); e.rx += u.rx, e.ry += u.ry, e.z += o * a * jD(t, r), e.axis = c ? "y" : "x"; };
const PIX={jj:gae,j3:UD,j4:Bk,j5:bae,j6:oi,j7:ai,j8:jD,j9:uae,ja:h2,jb:ZD,jc:mae,jd:dae,je:pae,jf:cae,jg:hae,jh:VD,ji:HD,jk:fae,jl:yae,ds:()=>FXH.audio(),dt:()=>FXH.muted(),jm:3};
const M={};
M["abyss"]=()=>{const S=t=>t-Math.floor(t),g=(t,a,e)=>{const o=Math.min(1,Math.max(0,(e-t)/(a-t)));return o*o*(3-2*o)},f=(t,a)=>S(Math.sin(t*127.1+a*311.7)*43758.5453);const y=[[1.987,.987,.074],[3.011,1.028,.093],[3.978,1.031,.081],[5.013,2.999,.071],[3.983,4.969,.079]];function A(t){return t=S(t),g(0,.15,t)*(1-g(.15,.9,t))}const z=.45,k=.38;function J(t){return y.map((a,e)=>S(t/(5.5+2.5*f(e,31))+f(e,32)))}const F=(t,a)=>1+a*k*(A(t)-z),j=26,_=9,p=.14;function R(t){if(f(t,40)>.72)return null;const a=f(t,41)<.6?"lure":"lantern",e=[2+Math.floor(5*f(t,42)),2+Math.floor(5*f(t,43))],o=f(t,44)<.5?0:1,c=f(t,45)<.5?-1:1,i=f(t,46)<.5?-1:1,l=o===0?[c,0]:[0,c],n=o===0?[0,i]:[i,0],s=(d,b)=>{const w=d[0]!==0?0:1;return(b?-d[w]:d[w])>0?7.7-e[w]:e[w]-.3},r=Math.min(s(l,!0),1.2+2.2*f(t,47)),x=Math.min(s(n,!1),1.2+2.2*f(t,48)),v=r+x,m=Math.max(v/18,a==="lure"?.24+.1*f(t,49):.42+.14*f(t,49));return{id:t*2+(a==="lantern"?1:0),kind:a,born:t*j+f(t,50)*j*.25+(t===0?_:0),j:e,d1:l,d2:n,len1:r,length:v,speed:m}}function M(t,a){const[e,o]=t.j,{d1:c,d2:i,len1:l}=t;if(a<=l-p)return{x:e-c[0]*(l-a),y:o-c[1]*(l-a),dx:c[0],dy:c[1]};if(a>=l+p)return{x:e+i[0]*(a-l),y:o+i[1]*(a-l),dx:i[0],dy:i[1]};const n=(a-(l-p))/(2*p),s=e-c[0]*p,r=o-c[1]*p,x=e+i[0]*p,v=o+i[1]*p,m=2*(1-n)*(e-s)+2*n*(x-e),d=2*(1-n)*(o-r)+2*n*(v-o),b=Math.hypot(m,d)||1;return{x:(1-n)**2*s+2*n*(1-n)*e+n*n*x,y:(1-n)**2*r+2*n*(1-n)*o+n*n*v,dx:m/b,dy:d/b}}function T(t){for(let a=Math.floor(t/j)-1;a<=Math.floor(t/j);a++){const e=R(a);if(!e)continue;const o=t-e.born,c=e.length/e.speed;if(o<0||o>c||e.born+c>1800)continue;const i=g(0,2,o)*g(0,2.5,c-o),l=[];if(e.kind==="lure"){const n=Math.min(e.length,e.speed*(o-1.2*Math.sin(o*.5))),s=M(e,Math.max(0,n)),r=.006*Math.sin(o*1.1);l.push({x:s.x-s.dy*r,y:s.y+s.dx*r,b:i*(.8+.2*Math.sin(o*1.7))})}else{const n=e.speed*o;for(let s=0;s<4;s++){const r=M(e,Math.max(0,n-s*.065));l.push({x:r.x,y:r.y,b:i*(.85+.15*Math.sin(o*2.3+s*1.7))*(1-s*.12)})}}return{id:e.id,kind:e.kind,age:o,x0:M(e,0).x,lights:l}}return null}function N(t){return{t,fade:g(0,4,t),beats:J(t),creature:T(t)}}const C={t:0,fade:0,beats:J(0),creature:null},D=.9;function I(t,a,e,o){const c=a+.5,i=e+.5;for(let s=0;s<y.length;s++){const r=y[s][0],x=y[s][1];Math.abs(r-c)>1.6||Math.abs(x-i)>1.6||o(r,x,.42*F(t.beats[s],t.fade),.45,!1)}const l=t.creature?.lights;if(!l)return;const n=D/l.length;for(const s of l)s.b>.02&&Math.abs(s.x-c)<1.5&&Math.abs(s.y-i)<1.5&&o(s.x,s.y,n*s.b,.45,!1)}const $="/img/boards/fx/abyss",q={still:"/img/boards/abyss.webp",textures:{uBase:`${$}/base.webp`,uGlow:`${$}/glow.webp`}},B={key:{angle:135,sheen:.16,shade:.24},balance:[244,249,255],shadow:{x:.01,y:.014,blur:.018,alpha:.28,color:[6,22,36],contact:{y:.006,blur:.005,alpha:.44}},glow:[168,234,248],tint:[214,244,252],ambient:.05,rim:{color:[190,242,255],width:.04,base:.05}},u={cell:.45,drift:[.025,.03],core:1.8,halo:.5,colors:[[.2,.95,1],[.95,.35,.95],[.5,1,.6]]},G=.07,O=.3,H={color:[.6,1,.86],size:[.016,.11,.55]},U={color:[.42,.74,1],size:[.009,.05,.5]},W=["uL0","uL1","uL2","uL3"],Y=[-9,-9,0];function V(t,a){const e=t.beats,o=t.creature?.lights,c=t.creature?.kind==="lantern"?U:H,i={uT:t.t,uLive:a?1:0,uFade:t.fade,uJa:[e[0],e[1],e[2]],uJb:[e[3],e[4],0],uLC:c.color,uLS:c.size};for(let l=0;l<4;l++)i[W[l]]=o?.[l]?[o[l].x,o[l].y,o[l].b]:Y;return i}const h=t=>Number.isInteger(t)?`${t}.`:`${t}`,L=t=>`vec3(${t.map(h).join(", ")})`,K=`precision highp float;
varying vec2 v;
uniform sampler2D uBase, uGlow;
uniform float uT, uLive, uFade;
uniform vec3 uJa, uJb;              // where each jellyfish is in its beat, 0..1
uniform vec3 uL0, uL1, uL2, uL3;    // a creature's lights: x, y (squares), brightness
uniform vec3 uLC, uLS;              // their colour; core radius, halo radius, halo strength

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }
vec4 hash41(float p){
  vec4 p4 = fract(vec4(p) * vec4(.1031, .1030, .0973, .1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}

// the plankton in the seams (twin of dots.py): along each seam's centre line,
// one speck in some cells, drifting with the line's current, pulsing
vec3 seamDots(vec2 p, float t, float plate, float pix2){
  vec3 sum = vec3(0.);
  for (int axis = 0; axis < 2; axis++) {
    float across = axis == 0 ? p.x : p.y;
    float along = axis == 0 ? p.y : p.x;
    float k = clamp(floor(across + .5), 1., 7.);
    float off = across - k;
    if (abs(off) > .1) continue;
    float line = k + float(axis)*8.;
    vec4 lh = hash41(line*7.31 + 3.7);
    float vel = (lh.x < .5 ? -1. : 1.) * (${h(u.drift[0])} + ${h(u.drift[1])}*lh.y);
    float u = along - vel*t;
    float c0 = floor(u / ${h(u.cell)});
    for (int i = -1; i <= 1; i++) {
      float c = c0 + float(i);
      vec4 h = hash41(line*997. + c);
      float alive = smoothstep(.3, .4, h.x);
      if (alive <= 0.) continue;
      vec4 g = hash41(line*997. + c + 461.);
      float side = (h.z - .5)*.024 + .004*sin(t*(.4 + .4*g.w) + 6.2832*g.w);
      vec2 q = vec2(off - side, u - (c + .15 + .7*h.y)*${h(u.cell)});
      // a speck smaller than a pixel spreads over one, as bright in all
      float r2 = (.006 + .006*h.w)*(.006 + .006*h.w);
      float c2 = r2 + .5*pix2, h2 = r2*6.25 + .5*pix2;
      float d2 = dot(q, q);
      if (d2 > h2*6.4) continue;
      float beat = .5 + .5*sin(t*(.3 + .5*g.y) + 6.2832*g.z);
      float b = alive * (.35 + .65*beat*beat);
      vec3 col = g.x < .45 ? ${L(u.colors[0])} : g.x < .75 ? ${L(u.colors[1])} : ${L(u.colors[2])};
      float core = exp(-d2/c2) * r2/c2;
      float halo = exp(-d2/h2) * r2*6.25/h2;
      sum += b * ((col*.5 + .5)*core*${h(u.core)}*(1. - plate) + col*halo*${h(u.halo)}*(1. - .7*plate));
    }
  }
  return sum;
}

// a jellyfish's swell (twin of swell in abyssScene.js)
float swell(float x){ x = fract(x); return smoothstep(0., .15, x) * (1. - smoothstep(.15, .9, x)); }

// x: how much of the glow here is this jellyfish's; y: its swell against the
// still's, running out along the tentacles a little behind the bell
vec2 jelly(vec2 p, vec3 j, float beat){
  float d = length(p - j.xy);
  float w = 1. - smoothstep(j.z*2.6, j.z*5.5, d);
  if (w <= 0.) return vec2(0.);
  float lag = max(0., d/j.z - .8) * .07;
  return vec2(w, w*(swell(beat - lag) - ${h(z)}));
}

// faint light from far above, falling from the top left: soft shafts that
// waver sideways, slowly
float rays(vec2 p, float t){
  float a = (p.x + p.y) * .7071;
  float c = (p.y - p.x) * .7071;
  float sway = .3*sin(t*.09 + a*.2) + .18*sin(t*.13 - a*.11 + 1.3);
  float n = .65*vnoise(vec2(c*.9 + sway, a*.3 + t*.012)) + .35*vnoise(vec2(c*2.1 - sway*1.4 + 3.1, a*.45 - t*.02));
  return smoothstep(.5, .86, n);
}

// one of a creature's lights, down in the seams: its glow reaches the plates' edges
vec3 deepLight(vec2 p, vec3 L, float plate, float pix2){
  vec2 q = p - L.xy;
  float d2 = dot(q, q);
  float c2 = uLS.x*uLS.x + .5*pix2;
  float core = exp(-d2/c2) * uLS.x*uLS.x/c2;
  float halo = exp(-d2/(uLS.y*uLS.y));
  return L.z * ((uLC*.4 + .6)*core*(1. - plate) + uLC*halo*uLS.z*(1. - .75*plate));
}

${y.map((t,a)=>`const vec3 J${a} = ${L(t)};`).join(`
`)}

void main(){
  vec2 p = v*8.;
  float t = uT*uLive;
  // a pixel's size in squares, squared: v.x is gl_FragCoord.x over the canvas' width
  float pix = 8.*max(v.x, 1e-4)/gl_FragCoord.x;
  float pix2 = pix*pix;
  vec4 B = texture2D(uBase, v);
  float plate = clamp(B.a*2. - 1., 0., 1.);
  vec3 glow = texture2D(uGlow, v).rgb;

  // the jellyfish swell and ebb, the seams' glow breathes around them (only
  // where there is glow: most of the board is plates)
  float k = 1.;
  if (uFade > 0. && glow.r + glow.g + glow.b > .004) {
    vec2 jl = jelly(p, J0, uJa.x) + jelly(p, J1, uJa.y) + jelly(p, J2, uJa.z) + jelly(p, J3, uJb.x) + jelly(p, J4, uJb.y);
    float breath = (vnoise(p*.55 + vec2(t*.021, -t*.017)) - .5) * 2.;
    k += uFade*(${h(k)}*jl.y + ${h(O)}*breath*(1. - min(jl.x, 1.)));
  }
  vec3 col = B.rgb + glow*k;

  // the light from above on the plates
  if (uFade > 0.) col *= 1. + uFade*${h(G)}*rays(p, t)*vec3(.92, 1., 1.06);

  col += seamDots(p, t, plate, pix2);
  if (uL0.z > 0.) col += deepLight(p, uL0, plate, pix2) + deepLight(p, uL1, plate, pix2) + deepLight(p, uL2, plate, pix2) + deepLight(p, uL3, plate, pix2);
  gl_FragColor = vec4(col, 1.);
}`;function P(){}function Q(){}const E="/sounds/board-skins/abyss",X={bed:`${E}/bed.mp3`,events:[0,1].map(t=>`${E}/glint_${t}.mp3`),eventsOf:t=>{const a=t.creature;return a?[{id:a.id,age:a.age,x:a.x0,gain:.7}]:[]}},tt={id:"abyss",assets:q,shader:K,uniforms:V,scene:N,restScene:C,drawGround:P,drawFilm:Q,light:B,lightsFor:I,ambient:X,fps:24};
return{"DOTS":u,"SHADER":K,"ambient":X,"assets":q,"default":tt,"drawFilm":Q,"drawGround":P,"light":B,"uniforms":V}};
M["autumn"]=()=>{const O=t=>t-Math.floor(t),i=(t,e)=>O(Math.sin(t*127.1+e*311.7)*43758.5453);const h=[Math.cos(.52),Math.sin(.52)],M=[-h[1],h[0]],x=-1.5,T=8*(h[0]+h[1])+1.5,g=13,m=3.6,N=t=>t*g+i(t,41)*g*.5;function R(t){for(let e=Math.floor(t/g)-1;e<=Math.floor(t/g);e++){const s=t-N(e);if(s<0||s>m)continue;const o=.6+.4*i(e,42);return{id:e,age:s,strength:Math.sin(Math.PI*s/m)**2*o,band:x+(T-x)*(s/m)}}return null}const y=[{x:5.975,y:2.079,half:.48},{x:5.031,y:.961,half:.42},{x:6.93,y:6.96,half:.32},{x:6.077,y:4.991,half:.48}],B=15;function C(t){const e=[];for(let s=Math.floor(t/g)-1;s<=Math.floor(t/g);s++){const o=N(s),r=i(s,51)<.55?2:1;for(let a=0;a<r;a++){const n=s*4+a,l=2.6+.8*i(n,54),c=t-o-.15-.6*a-.4*i(n,55);if(c<0||c>B/l)continue;const u=-3+6*i(n,53),d=6.2832*i(n,56),w=-7.5+l*c,b=.35*Math.sin(c*1.9+d),W=4+h[0]*w+M[0]*(u+b),_=4+h[1]*w+M[1]*(u+b),p=.12+.3*(.5+.5*Math.sin(c*2+d))**1.5,$=i(n,57)<.5?-1:1;e.push({id:n,sprite:Math.floor(i(n,52)*y.length),x:W,y:_,h:p,spin:6.2832*i(n,58)+$*c*(1.4+2*p),flip:Math.cos(c*(4+3*i(n,59))+d),scale:1+.3*p})}}return e}function J(t){return{t,gust:R(t),flyers:C(t)}}const k={t:0,gust:null,flyers:[]};function P(){}const I="/img/boards/fx/autumn",D={still:"/img/boards/autumn.webp",textures:{uBare:`${I}/bare.webp`,uLeaves:`${I}/leaves.webp`}},U={key:{angle:135,sheen:.24,shade:.22},balance:[255,246,234],shadow:{x:.012,y:.017,blur:.016,alpha:.28,color:[44,24,12],contact:{y:.006,blur:.005,alpha:.44}},glow:[255,234,206],tint:[255,241,224],ambient:.03,rim:{color:[255,238,214],width:.036,base:.05}};function z(t,e){const s=t.gust;return{uT:t.t,uLive:e?1:0,uGust:[s?s.strength:0,s?s.band:-9,0]}}const S=t=>`${t}`,H=`precision highp float;
varying vec2 v;
uniform sampler2D uBare, uLeaves;
uniform float uT, uLive;
uniform vec3 uGust;   // strength, where its band is along the wind

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

const vec2 WIND = vec2(${S(h[0])}, ${S(h[1])});

void main(){
  vec2 p = v*8.;
  vec3 col = texture2D(uBare, v).rgb;
  // the corner this point's leaves lie on, and how they stir: always a
  // little, lifting and fluttering as the gust's band passes the corner
  vec2 J = clamp(floor(p + .5), 1., 7.);
  float h = hash12(J*1.7 + 3.1);
  float d = (dot(J, WIND) - uGust.y) / 1.4;
  float g = uGust.x * exp(-d*d);
  float s = (.12 + g) * uLive;
  float ang = s*(.06 + .05*h)*sin(uT*(6. + 3.*h) + 6.2832*h) + g*.1*(h - .5)*uLive;
  vec2 rel = p - J - WIND*g*.018*uLive;
  float c = cos(ang), sn = sin(ang);
  vec2 q = J + vec2(c*rel.x + sn*rel.y, -sn*rel.x + c*rel.y);
  vec4 lf = texture2D(uLeaves, q/8.);
  gl_FragColor = vec4(mix(col, lf.rgb, lf.a), 1.);
}`;let f=null,v=[];function G(){return f?f.complete&&f.naturalWidth?f:null:(typeof Image>"u"||(f=new Image,f.decoding="async",f.src=D.textures.uLeaves),null)}function E(t,e){const s=y[e],o=t.naturalWidth/8;return{sx:(s.x-s.half)*o,sy:(s.y-s.half)*o,sw:2*s.half*o,sh:2*s.half*o}}function F(t,e){if(v[e])return v[e];const{sx:s,sy:o,sw:r,sh:a}=E(t,e),n=document.createElement("canvas");n.width=Math.ceil(r),n.height=Math.ceil(a);const l=n.getContext("2d");return l.drawImage(t,s,o,r,a,0,0,n.width,n.height),l.globalCompositeOperation="source-in",l.fillStyle="rgb(40,22,10)",l.fillRect(0,0,n.width,n.height),v[e]=n}function A(t,e,s,o,r,a){t.translate(e,s),t.rotate(o.spin);const n=2*y[o.sprite].half*r*o.scale;return t.scale(Math.max(.12,Math.abs(a))*Math.sign(a||1),1),n}function V(t,e,s){const o=G();if(!o)return;const r=8192;for(const a of e.flyers){const n=F(o,a.sprite);t.save(),t.shadowColor=`rgba(40,22,10,${(.34*(1-a.h/1.2)).toFixed(3)})`,t.shadowBlur=s*(.01+.05*a.h),t.shadowOffsetX=r;const l=A(t,(a.x+.5*a.h)*s-r,(a.y+.7*a.h)*s,a,s,a.flip);t.drawImage(n,-l/2,-l/2,l,l),t.restore()}}function X(t,e,s){const o=G();if(o)for(const r of e.flyers){const{sx:a,sy:n,sw:l,sh:c}=E(o,r.sprite);t.save();const u=A(t,r.x*s,r.y*s,r,s,r.flip);t.drawImage(o,a,n,l,c,-u/2,-u/2,u,u),r.flip<0&&(t.globalAlpha=.3*Math.min(1,-r.flip*2),t.drawImage(F(o,r.sprite),-u/2,-u/2,u,u)),t.restore()}}const L="/sounds/board-skins/autumn",Y={bed:`${L}/bed.mp3`,events:[0,1].map(t=>`${L}/gust_${t}.mp3`),eventsOf:t=>t.gust?[{id:t.gust.id,age:t.gust.age,x:2,gain:.6+.4*i(t.gust.id,42)}]:[]},j={id:"autumn",assets:D,shader:H,uniforms:z,scene:J,restScene:k,drawGround:V,drawFilm:X,light:U,lightsFor:P,ambient:Y,fps:30};
return{"SHADER":H,"ambient":Y,"assets":D,"default":j,"drawFilm":X,"drawGround":V,"light":U,"uniforms":z}};
M["balloon_clown"]=()=>{const{jd:T,j3:b,j8:W,ja:o0,je:m0,jf:D,jh:G,jb:w0,jg:k0,j9:v0}=PIX;const E0="balloon_clown",P0=3,I0="/img/boards/fx/balloon_clown",S=o=>`${I0}/${o}.webp?v=${P0}`,l0=["foil_L","foil_O","foil_S","foil_E","foil_R"],A0=[.5,.5,.5,.5,.27],X=[262,356,268,270,284].map(o=>o/420*1.05),n0=.06,i0={front:[S("front_0"),S("front_1")],under:{plate:S("pit"),parts:{}},props:Object.fromEntries(["glove",...l0].map(o=>[o,S(o)]))},O0=o=>m0(o)?"cream":"color",C0={JABS:[.5,1,1.5],WIND:[2,2.375],KO:2.5,FLY:[2.5,2.875],PING:3,BELL:[3.25,3.5,3.75],RETURN:[4,5.25],WAH:[5.5,5.75,6,6.25],RISE:[6.375,6.875],OUT:[7,7.125,7.25,7.375,7.5],BACK:7.75};function r0(o,s,c=.13,t=.06,r=.22){if(o<s-c||o>s+t+r)return 0;if(o<s)return D((o-(s-c))/c);if(o<s+t)return 1-.06*Math.sin((o-s)/t*Math.PI);const n=(o-s-t)/r;return 1-n*n}const R0=(o,s)=>[o,...w0(o,s),s],c0={move(o,s,c){const{q:t}=c,r=o.to;return{dur:.6,reveal:n=>.1*W(n,.3),piece(n,i){if(n!==r)return null;const e=T(i,8,.38);return{sx:.1*e,sy:-.13*e}},tile(n,i,e){if(n!==r)return;const a=T(e,9,.38);i.z+=-.045*t*a,i.sx+=.04*a,i.sy-=.03*a}}},capture(o,s,c){const{q:t}=c,r=o.to,n=s.cell(r),i=o.captured||"bp",e=s.col(r)<4?-1:1;return{dur:.8,reveal:a=>.2*W(a,.4),show:(a,h,f,d)=>T0(a,f,n,h,d.pieceImg(i),e),piece(a,h){if(a!==r)return null;const f=T(h-.05,7,.4);return{sx:-.06*f,sy:.09*f}},tile(a,h,f){if(a!==r)return;const d=T(f,7,.35);h.z+=.12*t*d;const y=o0(e,0,-10*d);h.ry+=y.ry}}},castle(o,s,c){const{q:t}=c;if(!o.rook)return c0.move(o,s,c);const r=o.to,n=o.rook[1],i=Math.sign(s.col(n)-s.col(r))||1,e=[(s.cell(r)[0]+s.cell(n)[0])/2,s.cell(r)[1]-.04],a=R0(o.from,o.rook[0]);return{dur:.6,reveal:h=>.1*W(h,.3),show:(h,f,d)=>F0(h,e[0]*d,e[1]*d,d/8,f-.12),piece(h,f){const d=W(f-.02,.32);return h===r?{rz:14*i*d,x:.07*i*d}:h===n?{rz:-14*i*d,x:-.07*i*d}:null},tile(h,f,d){const y=a.indexOf(h);if(y<0)return;const m=T(d-y*.04,9,.4);f.z+=-.03*t*m,f.sx+=.03*m,f.sy-=.02*m}}},check(o,s,c){const{q:t}=c,r=o.king,n=o.checker||o.to,i=.18,e=s.vec(n,r),a=Math.hypot(e[0],e[1])||1;return{dur:1.6,reveal:h=>.1*W(h,1.2),show(h,f,d,y){W0(h,d,s.cell(n),s.cell(r),f,i,y.img("glove")),t0(h,d,s.cell(r),f-i-.05)},piece(h,f){if(h!==r)return null;const d=T(f-i,6,.3);return{x:e[0]/a*.12*d,y:e[1]/a*.12*d,rz:18*d*(Math.sign(e[0])||1),sx:.08*d,sy:-.1*d}},tile(h,f,d){if(h!==r)return;const y=T(d-i,7,.35),m=o0(e[0],e[1],8*y);f.rx+=m.rx,f.ry+=m.ry,f.z+=-.03*t*y}}},mate(o,s,c){const{q:t,B:r}=c,n=C0,i=o.king,e=o.to,a=s.cell(i),h=s.cell(e),f=a[0]*r,d=a[1]*r,y=l=>l>=n.BACK?G(b((l-n.BACK)/.5)):0,m=s.vec(e,i),E=Math.hypot(m[0],m[1])||1,u=[m[0]/E,m[1]/E],w=[-u[1],u[0]],B=Math.abs(u[0])>.3?Math.sign(u[0]):s.col(i)>=4?-1:1,F=[0,.14,-.16],N=Math.min(u[0]>1e-6?(r-f)/u[0]/t:u[0]<-1e-6?f/-u[0]/t:99,u[1]>1e-6?(r-d)/u[1]/t:u[1]<-1e-6?d/-u[1]/t:99),U=N+1.6,j=[a[0]+u[0]*(N-.4)/8,a[1]+u[1]*(N-.4)/8],R=X.reduce((l,p)=>l+p,0)+n0*4,O=s.row(i)<=3?1:-1,L=d-t*1.4,H=Math.max(t*2.05-d,-.35*t),q=n.RISE[1],d0=l=>H*(1-G(b((l-n.RISE[0])/(n.RISE[1]-n.RISE[0])))),Q=Math.min(r-t*(R/2+.2),Math.max(t*(R/2+.2),f)),e0=[];{let l=Q-R*t/2;X.forEach(p=>{e0.push([l+p*t/2,L]),l+=(p+n0)*t})}const _=n.RETURN[0],Y=n.RETURN[1],V=Math.abs(u[0])>.3?Math.sign(u[0]):f<r/2?-1:1,p0=Math.min(-.5*t,Q-f-R*t/2)-.15*t,u0=Math.max(.5*t,Q-f+R*t/2)+.15*t,M0=V>0?r-f-p0+.3*t:-(f+u0+.3*t),J=(l,p=0)=>{const M=b((l-p-_)/(Y-_)),P=1+1.4*(M-1)**3+.4*(M-1)**2,g=Math.max(0,l-p-_),$=O*t*.45*Math.sin(Math.PI*Math.min(1,P)),K=t*.1*Math.sin(2*Math.PI*.9*g)*(1-M)**1.2;return[M0*(1-P),$+K+d0(l),M]},y0=l=>{const[p,M]=J(l);return[a[0]+p/r,a[1]+M/r]},a0=(l,p=0)=>(J(l,p)[0]-J(l-1/30,p)[0])*30/t,g0=l=>{let p=0,M=0,P=0,g=0,$=1,K=0;if(l<n.KO){n.JABS.forEach((v,I)=>{const A=T(l-v,5,.32)*(.8+.25*I);p+=u[0]*.13*A+w[0]*F[I]*.4*A,M+=u[1]*.13*A+w[1]*F[I]*.4*A,g+=(I%2?-1:1)*B*15*A});const k=b((l-n.JABS[2]-.15)/.3);g+=k*7*Math.sin(2*Math.PI*1.6*(l-n.JABS[2]))}else if(l<_){const k=1-(1-b((l-n.FLY[0])/(n.FLY[1]-n.FLY[0])))**1.3;p=u[0]*U*k,M=u[1]*U*k,P=1.6*k,g=B*600*k,l>=n.FLY[1]&&($=0)}else{const[k,v,I]=J(l);p=k/t,M=v/t,P=1.4*(1-G(b((l-(q-.6))/.6)));const A=l-_;g=b(a0(l,.08)/6,-1,1)*16+V*4*Math.sin(2*Math.PI*1.1*A+.6)*(1-I)**.6;const z=b((l-Y)/.4)*(1-b((l-n.RISE[0])/.4));g+=V*6*Math.sin(2*Math.PI*.7*(l-Y))*z,K=-.06*T(l-q,4,.4),n.WAH.forEach(x=>g+=B*5*W(l-x,.16))}const C=1-y(l);return{x:p*C,y:M*C,z:P*C,rz:g*C,op:$,sx:K*C,sy:K*C}},b0=l=>{let p=0;return n.JABS.forEach(M=>p+=.07*W(l-M+.12,.3)),p-=.09*G(b((l-n.WIND[0])/(n.WIND[1]-n.WIND[0])))*(l<n.KO-.1?1:0),p+=l>=n.KO-.1?-.09*(1-D(b((l-n.KO+.1)/.1)))+.12*W(l-n.KO+.1,.45):0,p};return{dur:n.BACK+.8,clip:!0,reveal:l=>.35*W(l-n.KO,1.2),above(l){if(l<_-.02||l>n.BACK+.6)return null;const[p,M]=J(l);return{kx:f+p,ky:d+M,wx:Q,wy:L,total:R,LW:X,GAP:n0,letters:X.map((P,g)=>{const $=.025*(V>0?g:4-g),[K,C,k]=J(l,$),v=l>=n.OUT[g],I=b((l-n.OUT[g]+.06)/.06),A=Math.max(0,l-_),z=b(a0(l,$)/6,-1,1)*10;return{s:v?0:(1+.08*(1-k))*(1+.14*I),sx:1,sy:1,op:v?0:1,dxp:K,dyp:C+t*.05*Math.sin(2*Math.PI*1.3*A+g)*(1-k),rise:0,rot:z+Math.sin(l*1.8+g*1.4)*2.2,bob:Math.sin(l*1.6+g*1.3)*.03*k}})}},show(l,p,M,P){const g=M/8,$=v=>[a[0]+w[0]*F[v]*g/M,a[1]+w[1]*F[v]*g/M];n.JABS.forEach((v,I)=>{const A=r0(p,v);A>0&&Z(l,M,h,$(I),A,P.img("glove"),1),s0(l,M,$(I),u,p-v,I===2?1.25:1)});const K=b((p-n.WIND[0])/.15)*(p<n.KO-.12?1:0);K>0&&Z(l,M,h,a,.04+.02*Math.sin(p*90),P.img("glove"),1.25,K);const C=r0(p,n.KO,.12,.28,.3);C>0&&Z(l,M,h,a,C,P.img("glove"),1.25),s0(l,M,a,u,p-n.KO,2),t0(l,M,a,p-n.JABS[2]-.08,n.KO-n.JABS[2]),B0(l,j[0]*M,j[1]*M,g*.42,p-n.PING),t0(l,M,y0(p),p-Y-.05,n.OUT[0]-Y);const k=e0.map(([v,I],A)=>{const[z,x]=J(n.OUT[A]);return[v+z,Math.max(I+x,-.25*t)]});N0(l,M,p,k,n.OUT,r)},piece(l,p){if(l===i)return{...g0(p),gray:.45*b((p-n.KO)/.3)*(1-y(p))};if(l===e){const M=b0(p);return{x:u[0]*M,y:u[1]*M,warm:.55*W(p-.2,n.FLY[1]+.4)}}return null},tile(l,p,M){l===i&&(n.JABS.forEach((K,C)=>{const k=T(M-K,7,.35)*(.8+.25*C),v=o0(u[0],u[1],7*k);p.rx+=v.rx,p.ry+=v.ry,p.z+=-.035*t*k}),p.z+=-.04*t*T(M-q,7,.35));const P=s.cell(l),g=Math.hypot((P[0]-a[0])*8,(P[1]-a[1])*8),$=T(M-n.KO-g*.07,6,.3)*Math.exp(-g*.3);p.z+=-.07*t*$}}}};function $0(o){const s=c=>c&&c.complete&&c.naturalWidth>0;return{draw(c,t,r,n){const i=n.now/1e3;c.globalCompositeOperation="source-over";const e=Math.sin(i*.5)*t*.006,a=Math.cos(i*.37)*t*.006,h=1.03;s(o.plate)?c.drawImage(o.plate,-t*(h-1)/2+e,-t*(h-1)/2+a,t*h,t*h):(c.fillStyle="#222",c.fillRect(0,0,t,t)),c.fillStyle=`rgba(14,10,18,${(.84-.62*(n.reveal||0)).toFixed(3)})`,c.fillRect(0,0,t,t)}}}const K0=o=>o&&o.complete&&o.naturalWidth>0;function h0(o,s,c,t,r,n=0,i=1,e=1,a=1){if(!K0(s))return;const h=r*s.naturalHeight/s.naturalWidth;o.save(),o.globalAlpha=b(i),o.translate(c,t),o.rotate(n),o.scale(e,a),o.drawImage(s,-r/2,-h/2,r,h),o.restore()}function f0(o,s,c,t,r,n,i){o.save(),o.globalAlpha=b(i),o.translate(s,c),o.rotate(r),o.fillStyle=n,o.beginPath();for(let e=0;e<10;e++){const a=e%2?t*.45:t,h=e/10*Math.PI*2-Math.PI/2;o.lineTo(Math.cos(h)*a,Math.sin(h)*a)}o.closePath(),o.fill(),o.strokeStyle="rgba(120,70,0,0.55)",o.lineWidth=t*.12,o.stroke(),o.restore()}function T0(o,s,c,t,r,n){const i=s/8,e=b(t/.8);if(e>=1)return;const a=c[0]*s+n*i*4.6*D(e),h=c[1]*s-i*2.2*e+i*2.4*e*e,f=1+.7*Math.sin(Math.PI*Math.min(1,e*1.3));o.save(),o.globalAlpha=.5*(1-e),o.strokeStyle="#ffffff",o.lineCap="round",o.lineWidth=i*.03;for(let d=-1;d<=1;d++)o.beginPath(),o.moveTo(a-n*i*.45,h+d*i*.15),o.lineTo(a-n*i*(.45+.5*(1-e)),h+d*i*.15+i*.1),o.stroke();o.restore(),h0(o,r,a,h,i*.95*f,n*Math.PI*5*e,1-b((e-.7)/.3))}function F0(o,s,c,t,r){if(r<0||r>.4)return;const n=1-r/.4,i=.5+r*2;f0(o,s,c,t*.16*i,r*4,"#ffe066",n),o.save(),o.globalAlpha=n,o.strokeStyle="#fff3b0",o.lineWidth=t*.025,o.lineCap="round";for(let e=0;e<6;e++){const a=e/6*Math.PI*2;o.beginPath(),o.moveTo(s+Math.cos(a)*t*.2*i,c+Math.sin(a)*t*.2*i),o.lineTo(s+Math.cos(a)*t*.32*i,c+Math.sin(a)*t*.32*i),o.stroke()}o.restore()}function W0(o,s,c,t,r,n,i){const e=r<n?D(r/n):r<n+.14?1-.06*Math.sin((r-n)/.14*Math.PI):r<n+.42?1-v0((r-n-.14)/.28):0;e>.001&&Z(o,s,c,t,e,i,1);const a=t[0]*s,h=t[1]*s,f=Math.hypot(a-c[0]*s,h-c[1]*s)||1;s0(o,s,t,[(a-c[0]*s)/f,(h-c[1]*s)/f],r-n,1)}function Z(o,s,c,t,r,n,i=1,e=1){if(r<=.001)return;const a=s/8,h=c[0]*s,f=c[1]*s,d=t[0]*s-h,y=t[1]*s-f,m=Math.hypot(d,y)||1,E=d/m,u=y/m,w=a*.25,B=Math.max(w,m-a*.5),F=w+(B-w)*r,N=h+E*F,U=f+u*F,j=F-a*.32*i,R=Math.max(4,Math.round((j-w)/(a*.12)));if(o.save(),o.globalAlpha=b(e),j>w){o.strokeStyle="#cfd6de",o.lineWidth=a*.035,o.lineJoin="round",o.lineCap="round",o.shadowColor="rgba(0,0,0,0.35)",o.shadowBlur=a*.05,o.beginPath();for(let O=0;O<=R;O++){const L=w+(j-w)*(O/R),H=(O%2?1:-1)*a*.1*(O===0||O===R?0:1);o.lineTo(h+E*L-u*H,f+u*L+E*H)}o.stroke()}o.shadowColor="rgba(0,0,0,0.4)",o.shadowBlur=a*.08,o.shadowOffsetY=a*.04,h0(o,n,N-E*a*.1,U-u*a*.1,a*.68*i,Math.atan2(u,E),e),o.restore()}function s0(o,s,c,t,r,n=1){const i=.2*Math.sqrt(n);if(!(r>0&&r<i))return;const e=s/8,a=c[0]*s,h=c[1]*s;o.save(),o.globalAlpha=1-r/i,o.strokeStyle="#fff6d8",o.lineWidth=e*.03*Math.sqrt(n),o.lineCap="round";const f=n>1.5?11:7;for(let d=0;d<f;d++){const y=Math.atan2(t[1],t[0])+(d-(f-1)/2)*(n>1.5?.5:.35);o.beginPath(),o.moveTo(a+Math.cos(y)*e*.35*n,h+Math.sin(y)*e*.35*n),o.lineTo(a+Math.cos(y)*e*(.48+r)*n,h+Math.sin(y)*e*(.48+r)*n),o.stroke()}o.restore()}function t0(o,s,c,t,r=1.25){if(t<0||t>r)return;const n=s/8,i=b(t/.1)*b((r-t)/.3);for(let e=0;e<3;e++){const a=t*7+e*(Math.PI*2/3);f0(o,c[0]*s+Math.cos(a)*n*.34,c[1]*s-n*.42+Math.sin(a)*n*.1,n*.085,t*5+e,"#ffd23f",i*(.6+.4*Math.sin(a)))}}function B0(o,s,c,t,r){if(r<0||r>.5)return;const n=r<.12?D(r/.12):1-G((r-.12)/.38),i=t*n;o.save(),o.translate(s,c),o.rotate(r*2.2),o.globalCompositeOperation="lighter";const e=o.createRadialGradient(0,0,0,0,0,i*.8);e.addColorStop(0,`rgba(255,250,225,${.85*n})`),e.addColorStop(1,"rgba(255,240,190,0)"),o.fillStyle=e,o.beginPath(),o.arc(0,0,i*.8,0,Math.PI*2),o.fill(),o.fillStyle=`rgba(255,252,236,${n})`,o.beginPath();for(let a=0;a<8;a++){const h=a/8*Math.PI*2,f=a%2?i*.12:a%4?i*.6:i;o.lineTo(Math.cos(h)*f,Math.sin(h)*f)}o.closePath(),o.fill(),o.restore()}function N0(o,s,c,t,r,n){const i=s/n,e=s/8;t.forEach(([a,h],f)=>{const d=c-r[f];if(d<0||d>1.2)return;const y=a*i,m=h*i,E=b(1-d/.12);if(E>0){o.save(),o.globalCompositeOperation="lighter";const w=o.createRadialGradient(y,m,0,y,m,e*.75);w.addColorStop(0,`rgba(255,246,220,${.9*E})`),w.addColorStop(1,"rgba(255,246,220,0)"),o.fillStyle=w,o.beginPath(),o.arc(y,m,e*.75,0,Math.PI*2),o.fill(),o.restore()}const u=k0(500+f);for(let w=0;w<9;w++){const B=u()*Math.PI*2,F=1+u()*1.6,N=(1-Math.exp(-2.4*d))/2.4,U=y+Math.cos(B)*F*e*N,j=m+Math.sin(B)*F*e*N+1.8*e*d*d,R=b(1-(d-.5)/.7);o.save(),o.globalAlpha=R,o.translate(U,j),o.rotate(B+d*(6+u()*8));const O=o.createLinearGradient(-e*.07,0,e*.07,0);O.addColorStop(0,"#8a6418"),O.addColorStop(.5,"#ffe7a6"),O.addColorStop(1,"#b8841f"),o.fillStyle=O,o.beginPath(),o.ellipse(0,0,e*(.05+u()*.04),e*.025,0,0,Math.PI*2),o.fill(),o.restore()}})}function j0(o){const s=document.createElement("div");s.className="wp-bfx-word",s.style.display="none";const c=document.createElementNS("http://www.w3.org/2000/svg","svg");s.appendChild(c);const t=l0.map(r=>{const n=document.createElement("img");return n.src=i0.props[r],n.alt="",n.draggable=!1,s.appendChild(n),n});return o.appendChild(s),{wordEl:s,svg:c,letters:t,shown:!1}}function _0(o,s,{B:c,q:t}){if(!s){o.shown&&(o.shown=!1,o.wordEl.style.display="none",o.svg.innerHTML="");return}o.shown=!0,o.wordEl.style.display="block",o.wordEl.style.width=`${c}px`,o.wordEl.style.height=`${c}px`;const r=t*1.05;let n=s.wx-s.total*t/2,i="";s.letters.forEach((e,a)=>{const h=s.LW[a]*t,f=o.letters[a],d=s.wy-r/2+(e.rise+e.bob)*t;if(f.style.width=`${h}px`,f.style.height=`${r}px`,f.style.opacity=e.op.toFixed(3),f.style.transform=`translate(${(n+(e.dxp||0)).toFixed(1)}px, ${(d+(e.dyp||0)).toFixed(1)}px) rotate(${e.rot.toFixed(2)}deg) scale(${(e.s*(e.sx||1)).toFixed(3)}, ${(e.s*(e.sy||1)).toFixed(3)})`,e.op>.05){const y=n+h*A0[a]+(e.dxp||0),m=d+r*.92+(e.dyp||0),E=s.kx,u=s.ky-t*.05;i+=`<path d="M${y.toFixed(1)} ${m.toFixed(1)} Q ${((y+E)/2+Math.sin(a*1.9)*t*.12).toFixed(1)} ${((m+u)/2).toFixed(1)} ${E.toFixed(1)} ${u.toFixed(1)}" fill="none" stroke="rgba(255,244,214,${(.75*e.op).toFixed(2)})" stroke-width="${Math.max(1,t*.014).toFixed(2)}"/>`}n+=h+s.GAP*t}),o.svg.setAttribute("width",String(c)),o.svg.setAttribute("height",String(c)),o.svg.innerHTML=i}const U0={id:E0,assets:i0,tileClass:O0,fx:c0,createUnder:$0,mountAbove:j0,drawAbove:_0,frontLayers:2,shadeMax:.92,shadowAlpha:[.5,.35]};
return{"LW":X,"MATE":C0,"TIE":A0,"assets":i0,"createUnder":$0,"default":U0,"drawAbove":_0,"fx":c0,"id":E0,"mountAbove":j0,"punchExt":r0,"tileClass":O0}};
M["beach"]=()=>{const E=e=>e-Math.floor(e),c=(e,t)=>E(Math.sin(e*127.1+t*311.7)*43758.5453),p=(e,t,o)=>{const a=Math.min(1,Math.max(0,(o-e)/(t-e)));return a*a*(3-2*a)};const O=e=>2.5+e*16+c(e,1)*4;function R(e){if(e<0)return null;const t=O(e);if(t+22.4>1800)return null;const o=c(e,2)<.2;return{id:e,born:t,reach:o?1.5+.5*c(e,3):.55+.6*c(e,3),phase:6.2832*c(e,4),big:o}}function k(e,t){return 1+.16*Math.sin(e*.9+t)+.09*Math.sin(e*2.3+1.7*t)+.05*Math.sin(e*4.1-t)}function W(e,t){return e<=0||e>=7?0:e<2.8?t*Math.sin(Math.PI/2*(e/2.8)):e<2.8+.6?t:t*(1-((e-2.8-.6)/3.6)**1.5)}function _(e){const t=[],o=Math.floor((e-2.5)/16);for(let a=o+1;a>=o-2&&t.length<2;a--){const n=R(a);if(!n)continue;const s=e-n.born;s<0||s>22.4||t.push({id:n.id,age:s,reach:n.reach,phase:n.phase,big:n.big})}return t}function H(e,t,o,a=1){let n=0;for(const s of e.swashes){const i=W(s.age,s.reach*k(o,s.phase)),l=8-t+.45*a;n=Math.max(n,p(0,.12,i-l))}return n}const C=.34,U=1.5,M=8.35;function $(e){const t=[{x:M,wait:0,look:0}],o=2+Math.floor(2*c(e,41));for(let a=0;a<o;a++){const n=7-a,s=a===o-1;t.push({x:n+.5+.22*(c(e,55+a)-.5),wait:s?1.4+1.2*c(e,46):.5+.7*c(e,47+a),look:s?1:0})}return o>2&&c(e,50)<.5&&t.push({x:7.5+.2*(c(e,51)-.5),wait:.4+.4*c(e,51),look:0}),t.push({x:M,wait:0,look:0}),t}const L=e=>Math.abs(e)/U+.15;function P(e){const t=R(e);if(!t||c(e,40)>C)return null;const o=$(e);let a=0;for(let i=1;i<o.length;i++)a+=L(o[i].x-o[i-1].x)+o[i-1].wait;const n=t.born+7+.8+1.5*c(e,52),s=R(e+1);return!s||n+a>s.born-.2?null:{id:e,born:n,life:a,stops:o,seam:1+Math.floor(7*c(e,53)),facing:c(e,54)<.5?1:-1}}function z(e){const t=Math.floor((e-2.5)/16);for(let o=t;o>=t-1;o--){const a=P(o);if(!a)continue;const n=e-a.born;if(n<0||n>a.life)continue;let s=0,i=0;for(let l=1;l<a.stops.length;l++){const r=a.stops[l-1],m=a.stops[l],d=r.wait;if(n<s+d){const h=n-s,S=r.look*p(.2,.55,h)*p(d,d-.35,h);return D(a,r.x,i,0,S)}s+=d;const g=L(m.x-r.x);if(n<s+g){const h=(n-s)/g,S=1-(1-h)**2.4,y=(m.x-r.x)*S,F=Math.min(1,2.4*(1-h)**1.4+.1);return D(a,r.x+y,i+Math.abs(y),F,0)}s+=g,i+=Math.abs(m.x-r.x)}}return null}function D(e,t,o,a,n){return{id:e.id,x:t,y:e.seam,facing:e.facing,stride:o/.07*Math.PI,speed:a,claws:n}}function N(e,t,o){return .5+.5*Math.sin(e*2.3+t*3.1+o*1.7)*Math.sin(e*1.3-o*2.2)}function B(e){return{t:e,fade:p(0,3,e),swashes:_(e),crab:z(e)}}const Y={t:0,fade:0,swashes:[],crab:null};function G(e,t,o,a){if(!e.swashes.length)return;const n=Math.max(H(e,t+.5,o+.5,1),H(e,t+1,o+.5,0)*.6);n>.01&&a(t+1,o+.5,n*(.22+.16*N(e.t,t,o)),.5,!1)}const A="/img/boards/fx/beach",q={still:"/img/boards/beach.webp",textures:{uDry:"/img/boards/beach.webp",uWet:`${A}/wet.webp`,uAux:`${A}/map.webp`}},V={key:{angle:135,sheen:.22,shade:.18},balance:[255,252,244],shadow:{x:.012,y:.016,blur:.016,alpha:.25,color:[72,56,34],contact:{y:.006,blur:.005,alpha:.4}},glow:[214,244,240],tint:[236,250,248],ambient:.03,rim:{color:[226,252,248],width:.036,base:.04}},x=e=>e?[e.age,e.reach,e.phase]:[0,0,0];function J(e,t){return{uT:e.t,uLive:t?1:0,uFade:e.fade,uS0:x(e.swashes[0]),uS1:x(e.swashes[1])}}const w={scale:.42,speed:.22,gain:.1},v={scale:1.3,speed:1.1,gain:.14},f=e=>Number.isInteger(e)?`${e}.`:`${e}`,j=`precision highp float;
varying vec2 v;
uniform sampler2D uDry, uWet, uAux;
uniform float uT, uLive, uFade;
uniform vec3 uS0, uS1;   // the swashes on the board: age (s), reach (squares, 0 = none), the shape of its front

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

const float RUSH = ${f(2.8)}, HOLD = ${f(.6)}, DRAIN = ${f(3.6)}, LIFE = ${f(7)};
const float CLIMB = ${f(.45)}, DRY = ${f(11)}, GLASSY = ${f(1.3)};

// twins of profile() and front() in beachScene.js
float profile(float u, float ph){ return 1. + .16*sin(u*.9 + ph) + .09*sin(u*2.3 + 1.7*ph) + .05*sin(u*4.1 - ph); }
float front(float a, float R){
  if (a <= 0. || a >= LIFE) return 0.;
  if (a < RUSH) return R*sin(1.5707963*a/RUSH);
  if (a < RUSH + HOLD) return R;
  return R*(1. - pow((a - RUSH - HOLD)/DRAIN, 1.5));
}

// foam: a lace of bubbles, the contour lines of two noises
float lace(vec2 q){
  float n = .62*vnoise(q) + .38*vnoise(q*2.13 + 3.7);
  float m = .62*vnoise(q*1.71 + 9.1) + .38*vnoise(q*3.9 + 1.3);
  return max(1. - smoothstep(.02, .11, abs(n - .5)), (1. - smoothstep(.01, .07, abs(m - .5)))*.8);
}

// One swash over the point d squares in from the sea, u along it, on ground
// that rises 0 (sand) .. 1 (a plate's top): the water on it, how far behind
// the front, its foam, and the wet it leaves (glassy, then only dark).
void swash(vec3 S, float d, float u, float rise, vec2 p, inout float water, inout float deep,
           inout float foam, inout float glassy, inout float damp){
  if (S.y <= 0.) return;
  float a = S.x;
  float R = S.y*profile(u, S.z);
  float dd = d + CLIMB*rise;
  if (dd > R + .12) return;
  float F = front(a, R);
  float behind = F - dd;
  float cover = smoothstep(0., .014, behind);
  water = max(water, cover);
  deep = max(deep, behind*cover);
  // its foam, while there is any (the sand drying after it needs none)
  if (a < RUSH + HOLD + 6.) {
    // the lace rides in with the water; laid out by the distance in from the
    // edge, not the climb, or a plate's bevel squeezes it into rings
    float l = lace(vec2((d - F*.8)*11., u*11.) + S.z*7.);
    // foam at its front while it runs in: a bright edge, a lace trailing
    // behind it (a narrower one as it slows), gone as it draws back
    float s = clamp(a/RUSH, 0., 1.);
    float band = mix(.24, .09, s)*(.6 + .8*vnoise(vec2(u*3.1, a*.8 + S.z)));
    float run = 1. - smoothstep(RUSH + HOLD*.5, RUSH + HOLD + 1.2, a);
    float edge = exp(-(behind - .012)*(behind - .012)/.0004);
    float trail = smoothstep(0., .02, behind)*(1. - smoothstep(0., band, behind));
    foam = max(foam, run*max(edge*(.62 + .38*l), trail*l*.9));
    // the line of foam it leaves where it stopped, melting away
    float since = a - RUSH;
    float mark = exp(-(dd - R)*(dd - R)/.0011)*smoothstep(-.5, 0., since)*exp(-max(0., since - HOLD)/1.6);
    foam = max(foam, mark*(.3 + .7*l)*.85);
  }
  // wet where it has been: glassy while the water is on it and a moment after,
  // then only dark, drying in patches (the glazed plates sooner than the sand)
  if (a < RUSH) {
    glassy = max(glassy, cover);
    damp = max(damp, cover);
  } else {
    float reached = smoothstep(0., .015, R - dd);
    float tout = RUSH + HOLD + DRAIN*pow(clamp(1. - dd/R, 0., 1.), 1./1.5);
    float after = max(0., a - tout);
    float dry = DRY*(.55 + .9*vnoise(p*2.3 + S.z))*(1. - .55*rise);
    glassy = max(glassy, reached*exp(-after/GLASSY));
    damp = max(damp, reached*(1. - smoothstep(0., dry, after)));
  }
}

// caustic light (after Dave Hoskins' tileable water caustic, the lagoon's,
// one iteration less): p already scaled, t already sped up
float caustic(vec2 p, float t){
  float tt = t + 23.;
  vec2 q = mod(p*6.28318530718, 6.28318530718) - 20.;
  vec2 i = q;
  float c = 1.;
  for (int n = 0; n < 4; n++) {
    float tn = tt * (1. - 3.5/float(n + 1));
    i = q + vec2(cos(tn - i.x) + sin(tn + i.y), sin(tn - i.y) + cos(tn + i.x));
    c += 1./length(vec2(q.x/(sin(i.x + tn)/.0625), q.y/(cos(i.y + tn)/.0625)));
  }
  c /= 4.;
  c = 1.17 - pow(c, 1.4);
  float a = abs(c); a = a*a; a = a*a;
  return a*a;
}

void main(){
  vec2 p = v*8.;
  vec3 aux = texture2D(uAux, v).rgb;
  float rise = aux.r;
  float water = 0., deep = 0., foam = 0., glassy = 0., damp = 0.;
  swash(uS0, 8. - p.x, p.y, rise, p, water, deep, foam, glassy, damp);
  swash(uS1, 8. - p.x, p.y, rise, p, water, deep, foam, glassy, damp);
  // the water's skin: small ripples running with it, the bottom wavering under them
  vec2 g = vec2(0.);
  float sheen = 0.;
  if (water > 0.) {
    // fine crests along the front, running in with it
    vec2 r = vec2(p.x*16. + uT*2.2, p.y*5.);
    float n0 = vnoise(r), n1 = vnoise(r + vec2(.3, 0.)), n2 = vnoise(r + vec2(0., .3));
    g = vec2(n1 - n0, n2 - n0);
    // the side of a ripple that faces the sun (top left) catches it
    sheen = clamp(-(g.x + .4*g.y)*2.5, -1., 1.);
  }
  vec3 dry = texture2D(uDry, v).rgb;
  vec3 wet = texture2D(uWet, v + g*.0016*water).rgb;
  vec3 col = mix(dry, min(dry, wet), damp);
  col = mix(col, wet, glassy);
  // the sea water itself: clear, a breath of green where it is deeper, the sun on its ripples
  float tint = water*clamp(deep*.9 + (1. - rise)*.15, 0., .3);
  col = mix(col, col*vec3(.86, .97, .98) + vec3(.0, .025, .035), tint);
  col += water*sheen*vec3(.035, .04, .04);
  // the sun through the running water's ripples, on the ground under it
  if (water > 0.) {
    float lit = smoothstep(.3, .6, dot(col, vec3(.3, .55, .15)));
    col += vec3(.95, 1., .96)*min(caustic(p*${f(v.scale)} + vec2(uT*.35, 0.), uT*${f(v.speed)}), 1.2)
      *${f(v.gain)}*water*clamp(deep*4., 0., 1.)*lit;
  }
  // light playing over the teal glaze, a little less under the water
  if (aux.g > .01 && uFade > 0.) {
    col += vec3(.92, 1., .97)*min(caustic(p*${f(w.scale)}, uT*${f(w.speed)}), 1.2)*${f(w.gain)}*aux.g*uFade*(1. - .5*water);
  }
  col = mix(col, vec3(.975, .985, .97), clamp(foam, 0., 1.)*.92);
  gl_FragColor = vec4(col, 1.);
}`,T=.15,u={hi:"#f7bc93",mid:"#e78a5d",lo:"#b65d3a"},Z="#c86f47";function K(e){e.moveTo(-.5,.04),e.bezierCurveTo(-.5,.28,-.3,.37,0,.37),e.bezierCurveTo(.3,.37,.5,.28,.5,.04),e.bezierCurveTo(.5,-.24,.26,-.35,0,-.35),e.bezierCurveTo(-.26,-.35,-.5,-.24,-.5,.04),e.closePath()}function Q(e,t){for(const o of[-1,1])for(let a=0;a<4;a++){const n=.16-a*.13,s=.32*t.speed*Math.sin(t.stride+a*Math.PI*.5+(o>0?Math.PI:0)),i=-.25-a*.22+s,l=o*(.46+.3*Math.cos(i)),r=n+.3*Math.sin(i)+.06;e.moveTo(o*.42,n),e.lineTo(l,r),e.lineTo(l+o*.22*Math.cos(i-.9),r+.22*Math.sin(i-.9))}}function X(e,t){for(const o of[-1,1]){const a=t.claws,n=o*(.4+.08*a),s=.5+.06*a;e.moveTo(o*.28,.3),e.lineTo(n,s);const i=o*(.27+.06*a),l=.7+.08*a,r=o*(.5-.3*a);e.moveTo(i+.15*Math.cos(r),l+.15*Math.sin(r)),e.ellipse(i,l,.15,.095,r,0,Math.PI*2)}}function b(e,t,o,a){const n=T*o;e.save(),e.translate(t.x*o,t.y*o),e.scale(n,n*t.facing),e.beginPath(),a(e),e.restore()}function ee(e,t,o){const a=T*o,n=t.x*o,s=t.y*o,i=e.createRadialGradient(n+.12*a,s+.16*a,0,n+.12*a,s+.16*a,.85*a);i.addColorStop(0,"rgba(72,52,30,0.3)"),i.addColorStop(.55,"rgba(72,52,30,0.14)"),i.addColorStop(1,"rgba(72,52,30,0)"),e.fillStyle=i,e.beginPath(),e.ellipse(n+.12*a,s+.16*a,.85*a,.62*a,0,0,Math.PI*2),e.fill(),e.lineCap="round",e.lineJoin="round",b(e,t,o,r=>Q(r,t)),e.strokeStyle=Z,e.lineWidth=Math.max(.8,.075*a),e.stroke(),b(e,t,o,r=>X(r,t)),e.lineWidth=Math.max(1,.11*a),e.stroke(),e.fillStyle=u.mid,e.fill(),b(e,t,o,K);const l=e.createRadialGradient(n-.18*a,s-.16*a,.04*a,n,s,.62*a);l.addColorStop(0,u.hi),l.addColorStop(.5,u.mid),l.addColorStop(1,u.lo),e.fillStyle=l,e.fill(),e.strokeStyle="rgba(120,56,30,0.45)",e.lineWidth=Math.max(.6,.035*a),e.stroke(),e.fillStyle="#2b211c";for(const r of[-1,1])e.beginPath(),e.arc(n+r*.15*a,s+.37*a*t.facing,Math.max(.9,.065*a),0,Math.PI*2),e.fill()}function te(e,t,o){t.crab&&ee(e,t.crab,o)}function ae(){}const I="/sounds/board-skins/beach",oe=e=>Math.min(1,.2+.45*e.reach)*(.85+.15*c(e.id,9)),ne={bed:`${I}/bed.mp3`,events:[0,1].map(e=>`${I}/swash_${e}.mp3`),eventsOf:e=>e.swashes.filter(t=>t.big&&t.age<.5).map(t=>({id:t.id,age:t.age,x:7.6,gain:oe(t)}))},se={id:"beach",assets:q,shader:j,uniforms:J,scene:B,restScene:Y,drawGround:te,drawFilm:ae,light:V,lightsFor:G,ambient:ne,fps:24};
return{"GLAZE":w,"SHADER":j,"SWASH_LIGHT":v,"ambient":ne,"assets":q,"default":se,"drawFilm":ae,"drawGround":te,"light":V,"swashGain":oe,"uniforms":J}};
M["candy"]=()=>{const F=n=>n-Math.floor(n),l=(n,t)=>F(Math.sin(n*127.1+t*311.7)*43758.5453);function S(n){return{x:4+3.2*Math.sin(n*.071+.6),y:4+2.8*Math.sin(n*.053+2.1)}}const f=11,c=.45,D=1.4,m=.18,I=.05,M=3.2,b=1.2,w=[[250,150,184],[255,216,108],[143,220,184],[140,189,247],[199,163,245],[250,247,240],[255,171,115]],O=n=>n*f+l(n,31)*f*.5;function E(n){return l(n,30)>.78?null:{id:n,x:1+6*l(n,32),y:1+6*l(n,33),count:10+Math.floor(7*l(n,34)),born:O(n)}}function _(n){const t=[];for(let o=Math.floor(n/f)-1;o<=Math.floor(n/f);o++){const a=E(o);if(a)for(let i=0;i<a.count;i++){const e=o*64+i,s=.28*l(e,41),h=n-a.born-s;if(h<0||h>c+M+b)continue;const v=.55*Math.sqrt(l(e,42)),y=6.2832*l(e,43),H=a.x+v*Math.cos(y),k=a.y+v*Math.sin(y),A=.12*(l(e,44)-.5);let d,u;if(h<c){const r=h/c;d=D*(1-r*r),u=A*(1-r)}else{const r=(h-c)/m;d=r<1?I*(.6+.4*l(e,45))*4*r*(1-r):0,u=.03*Math.min(1,r)*(l(e,46)-.5)}const P=(l(e,47)-.5)*9,z=Math.min(1,Math.max(0,h-c)/m),g=l(e,48)<.25;t.push({id:e,x:H+u,y:k+u*.6,h:d,angle:6.2832*l(e,49)+P*(1-z)*Math.max(0,c-h),len:g?0:.09+.03*l(e,50),w:g?.036:.03+.006*l(e,51),color:w[Math.floor(l(e,52)*w.length)],alpha:Math.min(1,h/.08)*(1-Math.min(1,Math.max(0,h-c-M)/b)),ball:g})}}return t}function $(n){for(let t=Math.floor(n/f)-1;t<=Math.floor(n/f);t++){const o=E(t);if(!o)continue;const a=n-o.born-c;if(a>=0&&a<1)return{id:t,age:a,x:o.x}}return null}function B(n){return{t:n,light:S(n),sprinkles:_(n),landing:$(n)}}const N={t:0,light:S(0),sprinkles:[],landing:null};function R(n,t,o,a){a(n.light.x,n.light.y,.9,2.5,!1)}const G={still:"/img/boards/candy.webp",textures:{uBoard:"/img/boards/candy.webp",uAux:"/img/boards/fx/candy/map.webp"}},C={key:{angle:135,sheen:.22,shade:.18},balance:[255,249,246],shadow:{x:.01,y:.014,blur:.016,alpha:.24,color:[58,24,18],contact:{y:.006,blur:.005,alpha:.42}},glow:[255,242,238],tint:[255,246,242],ambient:.03,rim:{color:[255,247,243],width:.036,base:.04}};function U(n,t){return{uT:n.t,uLive:t?1:0,uLight:[n.light.x,n.light.y,3.2]}}const W=`precision highp float;
varying vec2 v;
uniform sampler2D uBoard, uAux;
uniform float uT, uLive;
uniform vec3 uLight;   // the sheen light: x, y over the board, its height (squares)

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

void main(){
  vec2 p = v*8.;
  vec3 col = texture2D(uBoard, v).rgb;
  vec3 a = texture2D(uAux, v).rgb;
  vec2 nxy = (a.rg - .5)*2.;
  vec3 n = vec3(nxy, sqrt(max(0., 1. - dot(nxy, nxy))));
  float glossy = smoothstep(.62, .7, a.b);                 // the glaze and the hard candies
  float fondant = 1. - smoothstep(.06, .12, abs(a.b - .5));

  // the sheen light, seen straight from above: its reflection's half vector
  vec3 L = normalize(vec3(uLight.xy - p, uLight.z));
  vec3 H = normalize(L + vec3(0., 0., 1.));
  float nh = max(dot(n, H), 0.);
  float nh2 = nh*nh, nh4 = nh2*nh2, nh8 = nh4*nh4, nh16 = nh8*nh8, nh32 = nh16*nh16;
  // on the tops only: the rims and the pooled glaze already catch the light in
  // the picture, more on them reads as lumps
  float top = smoothstep(.93, .99, n.z);
  vec3 sheen = vec3(1., .97, .96) * glossy * top * (nh32*nh32*.42 + nh16*.035);

  // sugar on the fondant: a crystal here and there, each tilted its own way,
  // flashing when the light's reflection lines up with it
  vec2 g = p / .045, c = floor(g);
  vec2 f = fract(g) - .5 - (vec2(hash12(c + 3.1), hash12(c + 5.7)) - .5)*.6;
  float has = step(hash12(c), .3);
  vec2 tilt = (vec2(hash12(c + 7.3), hash12(c + 9.1)) - .5)*.62 + .012*vec2(sin(uT*2.3 + 6.2832*hash12(c + 1.7)), cos(uT*1.9 + 6.2832*hash12(c + 2.9)));
  vec3 cn = normalize(vec3(tilt, 1.));
  float flash = pow(max(dot(cn, H), 0.), 900.);
  float spot = exp(-dot(f, f) / .012);
  vec3 sugar = vec3(1.) * flash * spot * has * fondant * 1.6;

  gl_FragColor = vec4(col + (sheen + sugar) * uLive, 1.);
}`,L=(n,t)=>`rgba(${n[0]},${n[1]},${n[2]},${t.toFixed(3)})`,x=[.5,.7];function p(n,t,o,a,i,e){if(n.save(),n.translate(a,i),n.rotate(t.angle),n.beginPath(),t.ball)n.arc(0,0,t.w*o*e/2,0,Math.PI*2);else{const s=(t.len-t.w)*o*e/2,h=t.w*o*e/2;n.moveTo(-s,-h),n.lineTo(s,-h),n.arc(s,0,h,-Math.PI/2,Math.PI/2),n.lineTo(-s,h),n.arc(-s,0,h,Math.PI/2,Math.PI*3/2),n.closePath()}n.restore()}function T(n,t,o){const a=1+.25*t.h,i=t.x*o,e=t.y*o;p(n,t,o,i,e,a),n.fillStyle=L(t.color,t.alpha),n.fill();const s=t.color.map(h=>Math.round(h+(255-h)*.6));n.save(),n.clip(),p(n,t,o,i-t.w*o*.28,e-t.w*o*.28,a*.55),n.fillStyle=L(s,t.alpha*.75),n.fill(),n.restore()}function V(n,t,o){const a=.006+.5*t.h;n.save(),n.globalAlpha=t.alpha*.36*(1-Math.min(1,t.h/1.6)),n.filter=`blur(${(o*(.004+.03*t.h)).toFixed(1)}px)`,p(n,t,o,(t.x+x[0]*a)*o,(t.y+x[1]*a)*o,1),n.fillStyle="rgb(58,24,18)",n.fill(),n.restore()}function Y(n,t,o){for(const a of t.sprinkles)V(n,a,o);for(const a of t.sprinkles)a.h===0&&T(n,a,o)}function j(n,t,o){for(const a of t.sprinkles)a.h>0&&T(n,a,o)}const J="/sounds/board-skins/candy",K={events:[0,1,2].map(n=>`${J}/patter_${n}.mp3`),eventsOf:n=>n.landing?[{id:n.landing.id,age:n.landing.age,x:n.landing.x,gain:.7+.3*l(n.landing.id,35)}]:[]},Q={id:"candy",assets:G,shader:W,uniforms:U,scene:B,restScene:N,drawGround:Y,drawFilm:j,light:C,lightsFor:R,ambient:K,fps:30};
return{"SHADER":W,"ambient":K,"assets":G,"default":Q,"drawFilm":j,"drawGround":Y,"light":C,"uniforms":U}};
M["cherry_blossom"]=()=>{const Q=t=>t-Math.floor(t),m=(t,o)=>Q(Math.sin(t*127.1+o*311.7)*43758.5453),S=(t,o,e)=>{const n=Math.min(1,Math.max(0,(e-t)/(o-t)));return n*n*(3-2*n)};const tt=t=>S(0,3,t)*(1-S(1797,1800,t));const b=[Math.cos(2.45),Math.sin(2.45)],B=[-b[1],b[0]],x=[.48,.62],M=26,E=5,L=t=>t*M+8+m(t,21)*M*.5,J=t=>.6+.4*m(t,22),I=t=>t>=0&&L(t)+E<1797;function ot(t){for(let o=Math.floor((t-8)/M)-1;o<=Math.floor((t-8)/M);o++){if(!I(o))continue;const e=t-L(o);if(!(e<0||e>E))return{id:o,age:e,strength:Math.sin(Math.PI*e/E)**2*J(o)}}return null}function et(t,o){let e=0;const n=E,s=a=>a/2-n/(4*Math.PI)*Math.sin(2*Math.PI*a/n);for(let a=Math.floor((t-8)/M)-1;a<=Math.floor((o-8)/M);a++){if(!I(a))continue;const l=L(a),r=Math.min(n,Math.max(0,t-l)),c=Math.min(n,Math.max(0,o-l));c>r&&(e+=(s(c)-s(r))*J(a))}return e}const y=[{pts:[[10.4,-.9,.2],[9.2,-.35,.16],[8.35,.05,.13],[7.7,.5,.11],[6.95,.55,.085],[6.3,.85,.065],[5.7,.8,.045],[5.15,1,.03]],on:-1},{pts:[[10.6,.9,.19],[9.5,1.25,.15],[8.7,1.9,.12],[8.05,2.2,.095],[7.5,2.85,.07],[7.05,3.1,.05],[6.75,3.55,.03]],on:-1},{pts:[[7.7,.5,.07],[7.45,1.1,.06],[6.85,1.45,.045],[6.4,1.95,.035],[5.9,2.1,.025]],on:0},{pts:[[8.35,.05,.05],[8.1,-.4,.03]],on:0},{pts:[[6.95,.55,.04],[6.75,.12,.025]],on:0},{pts:[[5.7,.8,.03],[5.42,.45,.02]],on:0},{pts:[[8.05,2.2,.05],[8.25,2.8,.03]],on:1},{pts:[[7.5,2.85,.04],[7.8,3.3,.025]],on:1},{pts:[[6.85,1.45,.035],[7,1.95,.022]],on:2}],N=3,nt=[[.5,.62,.74,.86,1],[.5,.62,.74,.86,1],[.45,.7,1],[1],[1],[1],[1],[1],[1]];function st(t){return()=>{t=t+1831565813>>>0;let o=t;return o=Math.imul(o^o>>>15,o|1),o^=o+Math.imul(o^o>>>7,o|61),((o^o>>>14)>>>0)/4294967296}}function at(t,o){const e=t.length-1,n=Math.min(e-1e-6,o*e),s=Math.floor(n),a=n-s,[l,r]=t[s],[c,i]=t[s+1];return[l+(c-l)*a,r+(i-r)*a,Math.atan2(i-r,c-l)]}const p=t=>Math.round(t*1e4)/1e4,Y=.62,Z=.5,g=.07,W=.012,P=.03,F=(()=>{const t=st(14),o=[];return y.forEach((e,n)=>{for(const s of nt[n]){const[a,l,r]=at(e.pts,s),c=s===1?0:(t()<.5?-1:1)*(.04+.08*t()),i=[];for(let u=0;u<4;u++){const d=t()*6.2832,w=u===0?0:.08+.06*t(),R=u===0?.1+.03*t():.07+.04*t();i.push([Math.cos(d)*w,Math.sin(d)*w,R,.7+.3*t()].map(p))}const f=Math.max(...i.map(([u,d,w])=>Math.hypot(u,d)+w))+g+W+P+.01;o.push({limb:n,x:p(a-Math.sin(r)*c),y:p(l+Math.cos(r)*c),discs:i,reach:p(f),w:p(.7+.8*t()),ph:p(6.2832*t())})}}),o})(),A=y.map(({pts:t})=>{const o=g+.02;return[p(Math.min(...t.map(([e,,n])=>e-n))-o),p(Math.min(...t.map(([,e,n])=>e-n))-o),p(Math.max(...t.map(([e,,n])=>e+n))+o),p(Math.max(...t.map(([,e,n])=>e+n))+o)]}),T=(()=>{let t=Math.min(...A.map(e=>e[0])),o=Math.max(...A.map(e=>e[3]));for(const e of F)t=Math.min(t,e.x-e.reach),o=Math.max(o,e.y+e.reach);return{x:p(t-.3),y:p(o+.3)}})();function rt(t,o,e){const n=[];for(let s=0;s<N;s++){const a=m(s,31),l=(.011+.016*o)*Math.sin(t*(.31+.07*s)+6.2832*a)+.004*Math.sin(t*(.83+.11*s)+2+3*a);n.push(e*(l-.012*o))}return n}function ct(t,o,e,n){const s=t-e[0],a=o-e[1],l=n[0]-e[0],r=n[1]-e[1],c=Math.min(1,Math.max(0,(s*l+a*r)/(l*l+r*r))),i=Math.hypot(s-l*c,a-r*c),f=e[2]+(n[2]-e[2])*c;return 1-S(f-g,f+g,i)}const k=new Float64Array(y.length),_=new Float64Array(y.length);function lt(t,o,e){for(let n=0;n<y.length;n++){const{on:s,pts:a}=y[n];let l=s>=0?k[s]:o,r=s>=0?_[s]:e;if(n<N){const c=Math.cos(t.limbs[n]),i=Math.sin(t.limbs[n]),f=l-a[0][0],u=r-a[0][1];l=a[0][0]+f*c+u*i,r=a[0][1]-f*i+u*c}k[n]=l,_[n]=r}}function it(t,o,e){if(!(t.fade>0))return 0;const n=o-t.shift[0],s=e-t.shift[1];if(n<T.x||s>T.y)return 0;lt(t,n,s);let a=0;for(let r=0;r<y.length;r++){const c=k[r],i=_[r],f=A[r];if(c<f[0]||c>f[2]||i<f[1]||i>f[3])continue;const u=y[r].pts;for(let d=0;d+1<u.length;d++)a=Math.max(a,ct(c,i,u[d],u[d+1])*Y)}const l=W+P*t.stir;for(let r=0;r<F.length;r++){const c=F[r];let i=k[c.limb]-c.x,f=_[c.limb]-c.y;if(!(i*i+f*f>=c.reach*c.reach)){i-=l*Math.sin(t.t*c.w+c.ph),f-=l*Math.cos(t.t*c.w*1.3+c.ph);for(let u=0;u<c.discs.length;u++){const d=c.discs[u];a=Math.max(a,(1-S(d[2]-g,d[2]+g,Math.hypot(i-d[0],f-d[1])))*d[3]*Z)}}}return a*t.fade}const X=(t,o,e)=>1-it(t,o,e),ht=.035,ft=.06,v=2.6,ut=1.2,z=2.5,C=18+z;function O(t,o,e){const n=i=>m(t,i),s=e?7+2.5*n(1):8+3*n(1);if(o<0||o+s+7+z>1797)return null;const a=e?.5+.2*n(2):.26+.16*n(2),l=.5+7*(1-n(3)**1.6),r=.5+7*n(4)**1.6,c=n(9)<.7;return{id:t,born:o,flight:s,speed:a,sx:l-b[0]*a*s,sy:r-b[1]*a*s,h0:1.3+.6*n(5),amp:.18+.22*n(6),ws:1.2+.8*n(7),ph:6.2832*n(8),rocks:c,tilt:.7+.5*n(10),turns:Math.max(2,Math.round(s*(1.4+1.2*n(11))/Math.PI)),spin0:6.2832*n(12),spinRate:(n(13)<.5?-1:1)*(.25+.5*n(14)),rest:3.5+3*n(15),size:.15+.05*n(16),tint:Math.floor(n(17)*3)}}const dt=.35;function G(t,o){if(!t)return null;const e=o-t.born;if(e<0||e>t.flight+t.rest+z)return null;const n=Math.min(e,t.flight),s=n/t.flight,a=t.speed*n+dt*et(t.born,t.born+n),l=t.amp*Math.sin(t.ws*n+t.ph)*(1-s),r=t.rocks?t.tilt*Math.sin(t.ws*n+t.ph+1.2)*(1-s):t.ph+(t.turns*Math.PI-t.ph)*s;return{id:t.id,x:t.sx+b[0]*a+B[0]*l,y:t.sy+b[1]*a+B[1]*l,h:t.h0*(1-s),spin:t.spin0+t.spinRate*n,flip:Math.cos(r),lean:Math.sin(r),size:t.size,tint:t.tint,alpha:S(0,ut,e)*(1-S(t.flight+t.rest,t.flight+t.rest+z,e)),landed:e>=t.flight}}function pt(t){const o=[];for(let e=Math.floor((t-C)/v);e<=Math.floor(t/v);e++){if(e<0||m(e,60)<.3)continue;const n=G(O(e,1+e*v+m(e,61)*v*.8,!1),t);n&&o.push(n)}for(let e=Math.floor((t-C-8)/M)-1;e<=Math.floor((t-8)/M);e++){if(!I(e))continue;const n=m(e,24)<.5?2:3;for(let s=0;s<n;s++){const a=1e5+e*4+s,l=G(O(a,L(e)+.4+.7*s+.4*m(a,0),!0),t);l&&o.push(l)}}return o}function bt(t){const o=ot(t),e=o?o.strength:0,n=tt(t),s={t,fade:n,stir:e,breeze:o,limbs:rt(t,e,n),shift:[b[0]*.05*e*n,b[1]*.05*e*n],sway:n*(ht+ft*e),petals:pt(t)};for(const a of s.petals)a.sun=X(s,a.x+x[0]*a.h,a.y+x[1]*a.h);return s}const mt={t:0,fade:0,stir:0,breeze:null,limbs:[0,0,0],shift:[0,0],sway:0,petals:[]};function yt(){}const D="/img/boards/fx/cherry_blossom",Mt={still:"/img/boards/cherry_blossom.webp",textures:{uBare:`${D}/bare.webp`,uBloom:`${D}/bloom.webp`,uShade:`${D}/shade.webp`}},gt={key:{angle:135,sheen:.22,shade:.2},balance:[255,250,250],shadow:{x:.012,y:.016,blur:.016,alpha:.26,color:[52,28,38],contact:{y:.006,blur:.005,alpha:.42}},glow:[255,240,245],tint:[255,246,248],ambient:.03,rim:{color:[255,242,246],width:.036,base:.04},sun:{shade:[168,163,171]}};function wt(t){return{uT:t.t,uFade:t.fade,uSway:t.sway,uLimb:[t.limbs[0],t.limbs[1],t.limbs[2]],uWind:[t.shift[0],t.shift[1],t.stir]}}const $t=1.2,h=t=>{const o=`${t}`;return/[.e]/.test(o)?o:`${o}.`},$=(t,o)=>`vec2(${h(t)}, ${h(o)})`;function St(){const t=[];y.forEach((o,e)=>{const n=o.on>=0?`q${o.on}`:"p";e<N?t.push(`  vec2 q${e} = unturn(${n}, ${$(o.pts[0][0],o.pts[0][1])}, uLimb.${"xyz"[e]});`):t.push(`  vec2 q${e} = ${n};`);const[s,a,l,r]=A[e];t.push(`  if (q${e}.x > ${h(s)} && q${e}.x < ${h(l)} && q${e}.y > ${h(a)} && q${e}.y < ${h(r)}) {`);for(let c=0;c+1<o.pts.length;c++){const[i,f,u]=o.pts[c],[d,w,R]=o.pts[c+1];t.push(`    s = max(s, seg(q${e}, ${$(i,f)}, ${$(d,w)}, ${h(u)}, ${h(R)}) * ${h(Y)});`)}t.push("  }")});for(const o of F){t.push(`  d = q${o.limb} - ${$(o.x,o.y)};`),t.push(`  if (dot(d, d) < ${h(o.reach*o.reach)}) {`),t.push(`    d -= fl*vec2(sin(uT*${h(o.w)} + ${h(o.ph)}), cos(uT*${h(o.w)}*1.3 + ${h(o.ph)}));`);for(const[e,n,s,a]of o.discs)t.push(`    s = max(s, disc(d, ${$(e,n)}, ${h(s)}) * ${h(a*Z)});`);t.push("  }")}return t.join(`
`)}const vt=`precision highp float;
varying vec2 v;
uniform sampler2D uBare, uBloom, uShade;
uniform float uT, uFade, uSway;
uniform vec3 uLimb;   // how far each limb has turned
uniform vec3 uWind;   // the breeze's push on the tree (x, y), and its stir

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

const float SOFT = ${h(g)};
const vec2 WIND = ${$(b[0],b[1])};

// a limb's piece: a soft line from a to b, its width going from wa to wb
float seg(vec2 q, vec2 a, vec2 b, float wa, float wb){
  vec2 pa = q - a, ba = b - a;
  float k = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
  float w = mix(wa, wb, k);
  return 1. - smoothstep(w - SOFT, w + SOFT, length(pa - ba*k));
}
// one blossom's shade
float disc(vec2 q, vec2 c, float r){ return 1. - smoothstep(r - SOFT, r + SOFT, length(q - c)); }
// back about o by a: into a limb's rest frame
vec2 unturn(vec2 q, vec2 o, float a){ float c = cos(a), s = sin(a); vec2 d = q - o; return o + vec2(d.x*c + d.y*s, -d.x*s + d.y*c); }

// how deep in the tree's shade the board is (twin of treeShade in cherry_blossomScene.js)
float treeShade(vec2 p){
  if (uFade <= 0.) return 0.;
  p -= uWind.xy;
  if (p.x < ${h(T.x)} || p.y > ${h(T.y)}) return 0.;
  float fl = ${h(W)} + ${h(P)}*uWind.z;
  float s = 0.;
  vec2 d;
${St()}
  return s * uFade;
}

void main(){
  vec2 p = v*8.;
  vec3 col = texture2D(uBare, v).rgb;
  // the big blossom on this point's corner, turned a little about it (twin of blossomAngle)
  vec2 J = clamp(floor(p + .5), 1., 7.);
  float ang = uSway * sin(uT*(.45 + .35*hash12(J*1.7 + 3.1)) + 6.2832*hash12(J + 11.3));
  vec2 rel = p - J;
  float c = cos(ang), s = sin(ang);
  vec4 bl = texture2D(uBloom, (J + vec2(c*rel.x + s*rel.y, -s*rel.x + c*rel.y)) / 8.);
  // and it rocks a little with the air: one side lifts into the light and
  // brightens, the other dips
  float rock = uSway * ${h($t)} * sin(uT*(.6 + .3*hash12(J + 5.7)) + 6.2832*hash12(J*2.3 + 1.9));
  bl.rgb *= 1. + rock * dot(rel, -WIND) / .26;
  col = mix(col, bl.rgb, bl.a);
  // the tree's shade: the sun taken away where it lies
  vec3 shade = texture2D(uShade, v).rgb;
  col *= mix(vec3(1.), shade, treeShade(p));
  gl_FragColor = vec4(col, 1.);
}`,xt=[{base:"#efb3c7",tip:"#fde6ed",back:["#ead0d9","#f8eef1"]},{base:"#eaa2ba",tip:"#fbd9e4",back:["#e5c3cf","#f6e5eb"]},{base:"#f2c3d2",tip:"#fff0f4",back:["#ecd6dd","#fbf3f5"]}],Et="rgba(178,96,126,0.42)";function j(t){t.beginPath(),t.moveTo(-.5,0),t.bezierCurveTo(-.4,-.13,-.08,-.37,.2,-.35),t.bezierCurveTo(.42,-.33,.53,-.17,.5,-.06),t.lineTo(.42,0),t.lineTo(.5,.06),t.bezierCurveTo(.53,.17,.42,.33,.2,.35),t.bezierCurveTo(-.08,.37,-.4,.13,-.5,0),t.closePath()}const H=new WeakMap;function Ft(t){let o=H.get(t);return o||(o=xt.map(e=>{const n=t.createLinearGradient(-.5,0,.5,0);n.addColorStop(0,e.base),n.addColorStop(.55,e.tip),n.addColorStop(1,e.tip);const s=t.createLinearGradient(-.5,0,.5,0);return s.addColorStop(0,e.back[0]),s.addColorStop(1,e.back[1]),{face:n,back:s}}),H.set(t,o),o)}function V(t,o,e,n,s){t.translate(o,e),t.rotate(n.spin);const a=n.size*s;t.scale(a,a*Math.max(.14,Math.abs(n.flip)))}function K(t,o,e,n,s){const a=Ft(t)[o.tint];t.save(),t.globalAlpha=o.alpha,V(t,n,s,o,e),j(t),t.fillStyle=o.flip<0?a.back:a.face,t.fill();const l=o.lean*(o.flip<0?-1:1),r=(1-o.sun)*.42+Math.max(0,-l)*.12;l>.05&&(t.fillStyle=`rgba(255,252,250,${(.16*l*o.sun).toFixed(3)})`,t.fill()),r>.01&&(t.fillStyle=`rgba(74,46,66,${r.toFixed(3)})`,t.fill()),t.strokeStyle=Et,t.lineWidth=1.1/(o.size*e),t.stroke(),t.restore()}const U=8192;function At(t,o,e){const n=(o.landed?.32:.24*(1-.35*o.h))*o.sun*o.alpha;if(n<.01)return;t.save(),t.shadowColor=`rgba(58,26,40,${n.toFixed(3)})`,t.shadowBlur=e*(o.landed?.006:.008+.07*o.h),t.shadowOffsetX=U;const s=o.landed?.008:x[0]*o.h,a=o.landed?.011:x[1]*o.h;V(t,(o.x+s)*e-U,(o.y+a)*e,o,e),j(t),t.fillStyle="#000",t.fill(),t.restore()}function Tt(t,o,e){for(const n of o.petals)At(t,n,e);for(const n of o.petals)n.landed&&K(t,n,e,n.x*e,n.y*e)}function kt(t,o,e){for(const n of o.petals)n.landed||K(t,n,e,n.x*e,n.y*e)}const q="/sounds/board-skins/cherry_blossom",_t={bed:`${q}/bed.mp3`,events:[0,1].map(t=>`${q}/breeze_${t}.mp3`),eventsOf:t=>t.breeze?[{id:t.breeze.id,age:t.breeze.age,x:6.5,gain:.6+.4*m(t.breeze.id,22)}]:[]},zt={id:"cherry_blossom",assets:Mt,shader:vt,uniforms:wt,scene:bt,restScene:mt,drawGround:Tt,drawFilm:kt,light:gt,lightsFor:yt,sunAt:X,ambient:_t,fps:30};
return{"SHADER":vt,"ambient":_t,"assets":Mt,"default":zt,"drawFilm":kt,"drawGround":Tt,"light":gt,"uniforms":wt}};
M["christmas"]=()=>{const P=t=>t-Math.floor(t),s=(t,o)=>P(Math.sin(t*127.1+o*311.7)*43758.5453),W=(t,o,e)=>{const n=Math.min(1,Math.max(0,(e-t)/(o-t)));return n*n*(3-2*n)};const F=t=>W(0,4,t)*W(1800,1796,t),f=(t,o)=>(t-o*Math.floor(t/o+.001))/o;function U(t){if(t<56)return{x:1+Math.floor(t/8),y:t%8+.5,vertical:!0};const o=t-56;return{x:o%8+.5,y:1+Math.floor(o/8),vertical:!1}}const C=Array.from({length:112},(t,o)=>o).filter(t=>f(t*t*17+t*71+11,97)<.62).map(t=>{const o=f(t*t*23+t*41+5,89);return{id:t,...U(t),color:o<.42?0:o<.66?1:o<.86?2:3}}),$=Array.from({length:112},(t,o)=>C.find(e=>e.id===o)||null);function R(t,o){const e=.55+.5*f(t*t*61+t*29+3,239),n=6.2831853*f(t*t*37+t*113+7,251),a=6.2831853*f(t*t*43+t*19+13,233);return .6+.4*(.65*Math.sin(o*e+n)+.35*Math.sin(o*e*1.618+a))}function j(t,o,e=F(o)){const n=R(t,0);return n+(R(t,o)-n)*e}const T=[{x:.9782,y:.957,r:.1484},{x:1.94,y:4.9533,r:.1379},{x:1.961,y:5.9598,r:.1538},{x:6.9373,y:1.9601,r:.1311}],x=8,h=2.4,A=3,V=1796-h,I=.16,Y=t=>s(t,25)<I&&!(t>0&&s(t-1,25)<I);function Z(t){if(t<=0||t>=h)return 0;const o=t/h,e=o<.3?o/.3:1-(o-.3)/.7;return e*e*(3-2*e)}function J(t){for(let o=Math.floor((t-A)/x)-1;o<=Math.floor((t-A)/x);o++){if(o<0)continue;const e=A+o*x+s(o,21)*x*.45,n=t-e;if(n<0||n>h||e>V)continue;const a=T[Math.floor(s(o,22)*T.length)],l=.7+.3*s(o,23);return{id:o,age:n,x:a.x,y:a.y,r:a.r,strength:Z(n)*l,angle:.35*(s(o,24)-.5)+.18*(n/h),chime:Y(o)}}return null}const b=[Math.cos(.7),Math.sin(.7)],m=.22,v=[6.5,10],y=1.6,Q=.9,z=[.42,.56];function X(t){const o=[],e=Math.max(0,Math.floor((t-v[1]-y)/m)),n=Math.floor(t/m);for(let a=e;a<=n;a++){const l=a*m+s(a,1)*m,r=v[0]+(v[1]-v[0])*s(a,2),c=t-l;if(c<0||c>r+y||l+r+y>1800-.5)continue;const D=-.2+8.4*s(a,3),N=-.2+8.4*s(a,4),K=.09+.08*s(a,5),u=Math.min(c,r),M=K*(r-u),E=Math.sin(u*(.55+.5*s(a,6))+6.2832*s(a,7))*(.04+.07*s(a,8))*(1-u/r),g=D-b[0]*M-b[1]*E,p=N-b[1]*M+b[0]*E;if(g<-.4||p<-.4||g>8.4||p>8.4)continue;const i=1-u/r,O=.05+.024*s(a,9);let q=Math.min(1,c/1.4)*(.55+.4*(1-i)),k=O*(1+1.1*i);if(c>r){const d=(c-r)/y;q*=1-d*d*(3-2*d),k*=1-.35*d}const G=i*Q,H={x:g+z[0]*G,y:p+z[1]*G,r:k*(1.05+.5*i),alpha:q*.32*(1-i)**3.5};o.push({id:a,x:g,y:p,z:i,r:k,alpha:q,shadow:H})}return o}function tt(t){return{t,wake:F(t),glint:J(t),flakes:X(t)}}const ot={t:0,wake:0,glint:null,flakes:[]};function w(t,o,e){const n=$[t];n&&e(n.x,n.y,.5*j(t,o.t,o.wake),.55,!1)}function et(t,o,e,n){o>=1&&w((o-1)*8+e,t,n),o<=6&&w(o*8+e,t,n),e>=1&&w(56+(e-1)*8+o,t,n),e<=6&&w(56+e*8+o,t,n)}const at={still:"/img/boards/christmas.webp",textures:{uBoard:"/img/boards/christmas.webp",uGlow:"/img/boards/fx/christmas/glow.webp"}},nt={key:{angle:135,sheen:.2,shade:.18},balance:[255,249,240],shadow:{x:.01,y:.014,blur:.016,alpha:.24,color:[40,30,20],contact:{y:.006,blur:.005,alpha:.42}},glow:[255,198,128],tint:[255,230,196],ambient:.03,rim:{color:[255,216,160],width:.036,base:.04}};function st(t,o){const e=t.glint;return{uT:t.t,uLive:o?1:0,uWake:o?t.wake:0,uGlint:e?[e.x,e.y,e.strength]:[0,0,0],uGlintS:e?[e.r,e.angle,0]:[.1,0,0]}}const rt=`precision highp float;
varying vec2 v;
uniform sampler2D uBoard, uGlow;
uniform float uT, uLive, uWake;
uniform vec3 uGlint;    // a bauble's glint: x, y (squares), strength
uniform vec3 uGlintS;   // its bauble's size (squares), the star's turn

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

// christmasScene.js hm: an integer hash, exact in float32 for the bulbs' ids
float hm(float x, float m){ return (x - m*floor(x/m + .001))/m; }

// a fairy light's level at t, 0.2..1 (christmasScene.js bulbLevel)
float level(float id, float t){
  float w = .55 + .5*hm(id*id*61. + id*29. + 3., 239.);
  float a = 6.2831853*hm(id*id*37. + id*113. + 7., 251.);
  float b = 6.2831853*hm(id*id*43. + id*19. + 13., 233.);
  return .6 + .4*(.65*sin(t*w + a) + .35*sin(t*w*1.618 + b));
}

// sugar in the icing: a crystal here and there, flashing now and then as it
// catches the light. Only where the board is white on a gingerbread square.
vec3 sugar(vec2 p, float t){
  vec2 c = floor(p/.05);
  vec2 at = (c + .5 + (vec2(hash12(c + 3.1), hash12(c + 5.7)) - .5)*.4)*.05;
  // read before any branch: inside one a texture's mip level is undefined
  vec3 u = texture2D(uBoard, at/8.).rgb;
  if (hash12(c) > .1 || mod(floor(at.x) + floor(at.y), 2.) < .5) return vec3(0.);
  float icing = smoothstep(.72, .86, min(u.r, min(u.g, u.b)));
  float tw = max(0., sin(t*(.35 + .6*hash12(c + 9.2)) + 6.2832*hash12(c + 1.3)));
  tw *= tw; tw *= tw; tw *= tw; tw *= tw;          // a short flash
  // a soft point with four short rays, a pixel or two across on a phone; the
  // rays fade out well inside the crystal's cell
  vec2 q = p - at;
  float d2 = dot(q, q);
  float core = exp(-d2/.00007);
  float arms = (exp(-abs(q.x)/.006)*exp(-q.y*q.y/.000005) + exp(-abs(q.y)/.006)*exp(-q.x*q.x/.000005))*exp(-d2/.0003);
  return vec3(1., .97, .9)*(core*.8 + arms*.5)*tw*icing;
}

// a bauble catching the light: a soft star on its highlight
vec3 glint(vec2 p){
  vec2 q = p - uGlint.xy;
  float r = uGlintS.x;
  float ca = cos(uGlintS.y), sa = sin(uGlintS.y);
  q = vec2(ca*q.x - sa*q.y, sa*q.x + ca*q.y);
  float rr = r*r;
  // past twice its bauble's size the star adds nothing: skip the rest there
  if (dot(q, q) > rr*4.) return vec3(0.);
  float bloom = exp(-dot(q, q)/(rr*.12));
  float core = exp(-dot(q, q)/(rr*.012));
  float plus = exp(-abs(q.x)/(r*.2))*exp(-q.y*q.y/(rr*.0007)) + exp(-abs(q.y)/(r*.2))*exp(-q.x*q.x/(rr*.0007));
  vec2 d = vec2(q.x + q.y, q.x - q.y)*.70710678;
  float diag = exp(-abs(d.x)/(r*.09))*exp(-d.y*d.y/(rr*.0004)) + exp(-abs(d.y)/(r*.09))*exp(-d.x*d.x/(rr*.0004));
  return vec3(1., .96, .88)*(bloom*.16 + core*.6 + plus*.5 + diag*.22)*uGlint.z;
}

void main(){
  vec2 p = v*8.;
  float t = uT*uLive;
  vec3 col = texture2D(uBoard, v).rgb;
  vec3 glow = texture2D(uGlow, v).rgb;
  // the nearest bulb's site: the middle of a vertical seam or a horizontal one
  vec2 sv = vec2(clamp(floor(p.x + .5), 1., 7.), clamp(floor(p.y), 0., 7.) + .5);
  vec2 sh = vec2(clamp(floor(p.x), 0., 7.) + .5, clamp(floor(p.y + .5), 1., 7.));
  float id = length(p - sv) < length(p - sh) ? (sv.x - 1.)*8. + floor(sv.y) : 56. + (sh.y - 1.)*8. + floor(sh.x);
  // the still has every bulb at its level at t = 0: add the difference
  col += glow*(level(id, t) - level(id, 0.))*uWake;
  col += sugar(p, t)*uWake;
  if (uGlint.z > 0.) col += glint(p);
  gl_FragColor = vec4(col, 1.);
}`,S={};function _(t,o){if(S[t])return S[t];if(typeof document>"u")return null;const e=document.createElement("canvas");e.width=e.height=64;const n=e.getContext("2d"),a=n.createRadialGradient(32,32,0,32,32,32);for(const[l,r]of o)a.addColorStop(l,r);return n.fillStyle=a,n.fillRect(0,0,64,64),S[t]=e,e}const lt=[[0,"rgba(255,255,255,1)"],[.3,"rgba(250,253,255,0.96)"],[.5,"rgba(242,248,255,0.55)"],[.75,"rgba(232,242,255,0.14)"],[1,"rgba(232,242,255,0)"]],ct=[[0,"rgba(46,32,24,1)"],[.4,"rgba(46,32,24,0.6)"],[1,"rgba(46,32,24,0)"]];function L(t,o,e,n,a,l,r){l<.004||(t.globalAlpha=l,t.drawImage(o,(e-a)*r,(n-a)*r,2*a*r,2*a*r))}function it(t,o,e){const n=o.flakes.length?_("shadow",ct):null;if(n){for(const a of o.flakes)L(t,n,a.shadow.x,a.shadow.y,a.shadow.r,a.shadow.alpha,e);t.globalAlpha=1}}function ft(t,o,e){const n=o.flakes.length?_("flake",lt):null;if(n){for(const a of o.flakes)a.z===0&&L(t,n,a.x,a.y,a.r,a.alpha,e);for(const a of o.flakes)a.z>0&&L(t,n,a.x,a.y,a.r,a.alpha,e);t.globalAlpha=1}}const B="/sounds/board-skins/christmas",ht={bed:`${B}/bed.mp3`,events:[0,1,2].map(t=>`${B}/chime_${t}.mp3`),eventsOf:t=>{const o=t.glint;return o&&o.chime?[{id:o.id,age:o.age,x:o.x,gain:.7+.3*s(o.id,26)}]:[]}},ut={id:"christmas",assets:at,shader:rt,uniforms:st,scene:tt,restScene:ot,drawGround:it,drawFilm:ft,light:nt,lightsFor:et,ambient:ht,fps:24};
return{"SHADER":rt,"ambient":ht,"assets":at,"default":ut,"drawFilm":ft,"drawGround":it,"light":nt,"uniforms":st}};
M["clockwork"]=()=>{const{j3:k,j4:v,j5:I,j6:O,j7:R,j8:$,j9:z,ja:A,jb:K,jc:U,jd:P,je:G,jf:_,jg:W,jh:F}=PIX;const B="clockwork",S=2,V="/img/boards/fx/clockwork",L=c=>`${V}/${c}.webp?v=${S}`,Q={front:[L("front_0"),L("front_1"),L("front_2")],back:L("back"),under:{plate:L("mainplate"),parts:Object.fromEntries(["balance_wheel","barrel","ratchet","center_wheel","gear_big","gear_small","escape_wheel","bridge","pallet"].map(c=>[c,L(c)]))}},J=c=>G(c)?"gold":"steel",N=c=>c.q,D={move(c,l,h){const u=N(h),y=c.from,f=c.to,[e,o]=l.vec(y,f),r=U(f,1);return{dur:.7,reveal:i=>.25*$(i,.4),mult:i=>1+3*Math.exp(-i*5),tile(i,t,M){if(i===y&&I(t,M,.36,e,o,1,.04,u),i===f&&(t.z+=-.035*u*P(M,9,.4)),r.has(i)){const n=l.vec(i,f),s=A(n[0],n[1],1.4*P(M-.02,9,.45));t.rx+=s.rx,t.ry+=s.ry}}}},capture(c,l,h){const u=N(h),y=c.to,f=U(y,1),[e,o]=l.cell(y),r=t=>t<=0?0:t<.07?_(t/.07):t<.24?1:t<.36?1-F((t-.24)/.12):-.25*P(t-.36,8,.45),i=t=>t<.03?0:t<.17?F((t-.03)/.14):t<.21?1:t<.36?1-F((t-.21)/.15):0;return{dur:.8,reveal:t=>.5*$(t,.5),mult:t=>1+8*Math.exp(-t*4),glows:[{dur:.7,rgb:"255,170,70",alpha:t=>.8*$(t,.6)**.7,at:()=>[[e,o,.14]]}],tile(t,M,n){if(t===y&&(M.z+=-.14*u*r(n),M.rz+=40*i(n)),f.has(t)){const s=l.vec(t,y),x=A(s[0],s[1],5*r(n-.02));M.rx+=x.rx,M.ry+=x.ry}}}},castle(c,l,h){const u=N(h),y=c.from,f=c.rook?.[0];if(!f)return D.move(c,l,h);const e=Math.sign(l.col(f)-l.col(y))||1,o=K(y,f),[r,i]=l.cell(y),[t]=l.cell(f),M=.04*(o.length+1);return{dur:.9,reveal:n=>.3*$(n,.6),mult:n=>1+4*Math.exp(-n*4),glows:[{dur:.7,rgb:"255,200,110",alpha:n=>.5*$(n,.6),at:n=>[[r+(t-r)*k(n/.46),i,.09]]}],tile(n,s,x){n===y&&I(s,x,.34,e,0,1,.04,u),n===f&&I(s,x-M,.34,e,0,1,.04,u);const a=o.indexOf(n);if(a>=0){const p=A(e,0,6*$(x-.04*(a+1),.2));s.ry+=p.ry}}}},check(c,l,h){const u=N(h),y=c.king,f=c.line||[],[e,o]=l.cell(y);return{dur:1.9,reveal:r=>.2*$(r,1.6),glows:[{dur:1.8,rgb:"255,64,28",alpha:r=>(.6+.4*Math.cos(2*Math.PI*2.5*r))*k(r/.06)*k((1.75-r)/.5),at:()=>[[e,o,.17],[e,o,.08]]}],tile(r,i,t){if(r===y){i.z+=.09*u*$(t,1.6)**.5;const n=2.2*Math.exp(-t*2.6)*k((1.6-t)/.4);i.rx+=n*Math.sin(2*Math.PI*11*t),i.ry+=n*Math.sin(2*Math.PI*9*t+1)}const M=f.indexOf(r);if(M>=0){const n=l.vec(r,y),s=A(n[0],n[1],13*$(t-.05-M*.07,.45));i.rx+=s.rx,i.ry+=s.ry}t<.3&&(i.z+=.006*u*Math.sin(2*Math.PI*30*t+v.indexOf(r))*(1-t/.3))}}},mate(c,l,h){const u=N(h),y=h.w,f=c.king,e=T,o=a=>Math.hypot(O(a)-O(f),R(a)-R(f)),r=Math.max(...v.map(o)),[i,t]=l.cell(f),M=W(7),n=Object.fromEntries(v.map(a=>[a,M()*6.28])),s=X(),x=i<.5?1:-1;return{dur:e.END,reveal:a=>(a<e.TEN?.3*a/e.TEN:.3*k(1-(a-e.TEN)/.6))+.12*s(a)/100,mult:a=>(a<e.TEN?1+30*k(a/e.TEN)**2:1+30*k(1-(a-e.TEN)/.5)**2)+25*$(a-e.LAND,.5),overlay:e.BACK,glows:[{dur:e.TEN+.5,rgb:"255,90,40",alpha:a=>a<e.TEN?(a/e.TEN)**1.5*(.6+.4*Math.sin(a*60)):k(1-(a-e.TEN)/.4),at:()=>[[i,t,.2]]},{dur:e.SHUT+.2,rgb:"255,110,40",alpha:a=>s(a)/100*(.18+.22*$(a-e.LAND,.4)+.04*Math.sin(a*40)),at:()=>[[i,t,.08]]}],piece(a,p){if(a!==f||p<e.BELL||p>=e.BACK+.21)return null;const d=z(k((p-e.FALL[0])/(e.FALL[1]-e.FALL[0]))),b=.06*$(p-e.BELL,.12)-.75*d,m=s(p)*Math.PI/180;return{z:-.001,x:0,y:y/2*(1-Math.cos(m))/u-.34*d,rz:x*40*d,sx:b,sy:b,dim:.9*d,op:p<e.FALL[1]?1-d**3:0}},tile(a,p,d){const w=o(a);if(d<e.TEN){const g=(d/e.TEN)**2;p.rx+=1.6*g*Math.sin(2*Math.PI*15*d+n[a]),p.ry+=1.6*g*Math.sin(2*Math.PI*13*d+n[a]*2),p.z+=.012*u*g*Math.sin(2*Math.PI*21*d+n[a])}const b=a===f?[0,1]:l.vec(f,a),m=e.SPREAD*w/r;I(p,d-(e.WAVE+m),e.TURN,b[0],b[1],.5,.15,u),I(p,d-(e.BACK+m),e.TURN,b[0],b[1],.5,.15,u);const E=Math.hypot(O(a)-3.5,R(a)-3.5);if(p.z-=.06*u*$(d-e.BELL-E*.045,.28),a===f){const g=s(d),j=A(0,1,g);p.rx+=j.rx,p.ry+=j.ry;const H=g*Math.PI/180;p.y-=y/2*(1-Math.cos(H)),p.z-=y/2*Math.sin(H)}}}}},T={TEN:1,WAVE:1,SPREAD:.6,TURN:.42,HANDS:2,TICKS:[2.25,2.55,2.85],BELL:3.15,FALL:[3.27,3.63],LAND:3.63,SHUT:4.15,BACK:4.45,END:5.7};function X(){const c=T;return l=>{if(l<c.BELL||l>c.SHUT+.2)return 0;const h=100*z(k((l-c.BELL)/.16))-12*P(l-c.BELL-.16,3.5,.3);return Math.max(0,h*(1-_(k((l-c.SHUT)/.14))))}}function Y(c){const l=T,h=[...l.TICKS,l.BELL];let u=0;for(const f of h)u+=_(k((c-f)/.07)),u+=.25*P(c-f-.07,9,.3);return{minute:336+6*u,hour:358+2*u/4}}const C=[{k:"ratchet",x:.17,y:.17,r:.14,w:-2*Math.PI/240},{k:"barrel",x:.25,y:.47,r:.21,w:2*Math.PI/420},{k:"center_wheel",x:.53,y:.49,r:.2,w:-2*Math.PI/80},{k:"gear_big",x:.75,y:.27,r:.135,w:2*Math.PI/22},{k:"gear_small",x:.85,y:.53,r:.085,w:-2*Math.PI/7},{k:"center_wheel",x:.43,y:.83,r:.11,w:2*Math.PI/30},{k:"gear_small",x:.47,y:.15,r:.07,w:2*Math.PI/12},{k:"escape_wheel",x:.66,y:.76,r:.1,escape:!0},{k:"pallet",x:.785,y:.735,h:.16,pallet:!0,rot0:-1.35},{k:"balance_wheel",x:.88,y:.87,r:.15,balance:!0}],Z=[{x:.64,y:.37,len:.36,a:-.75},{x:.3,y:.62,len:.38,a:.35},{x:.74,y:.64,len:.3,a:1.05}];function q(c){const l={phase:C.map((o,r)=>r*1.7%6),beat:0,swing:0},h=new Map;let u=0;function y(o,r,i,t,M,n){const s=Math.ceil(M*2+Math.abs(n)),x=document.createElement("canvas");x.width=Math.ceil(i+2*s),x.height=Math.ceil(t+2*s);const a=x.getContext("2d");return a.imageSmoothingQuality="high",a.shadowColor="rgba(0,0,0,0.55)",a.shadowBlur=M,a.shadowOffsetY=n,a.drawImage(r,s,s,i,t),h.set(o,{c:x,pad:s}),h.get(o)}const f=(o,r,i,t,M,n)=>h.get(o)||y(o,r,i,t,M,n),e=o=>o&&o.complete&&o.naturalWidth>0;return{draw(o,r,i,t){u!==r&&(h.clear(),u=r);const M=t.mult*t.run*i;l.phase=l.phase.map((s,x)=>s+(C[x].w||0)*M),l.beat+=5*M,l.swing+=2*Math.PI*2.5*t.run*i,o.globalCompositeOperation="source-over",e(c.plate)?o.drawImage(c.plate,0,0,r,r):(o.fillStyle="#222",o.fillRect(0,0,r,r)),o.fillStyle="rgba(6,8,12,0.3)",o.fillRect(0,0,r,r),C.forEach((s,x)=>{const a=c.parts[s.k];if(!e(a))return;let p;if(s.escape){const E=Math.floor(l.beat),g=l.beat-E;p=(E+_(k(g/.25)))*(2*Math.PI/30)}else s.balance?p=3.2*t.run*Math.sin(l.swing):s.pallet?p=s.rot0+.16*t.run*Math.tanh(4*Math.sin(l.swing)):p=l.phase[x];let d,w,b;s.pallet?(w=s.h*r,d=w*a.naturalWidth/a.naturalHeight,b=-w*.27):(d=w=s.r*2*r,b=-w/2);const m=f(`${s.k}:${d.toFixed(0)}`,a,d,w,r*.012,r*.004);o.save(),o.translate(s.x*r,s.y*r),o.rotate(p),o.drawImage(m.c,-d/2-m.pad,b-m.pad),o.restore()});const n=c.parts.bridge;if(e(n))for(const s of Z){const x=s.len*r,a=x*n.naturalHeight/n.naturalWidth,p=f(`bridge:${x.toFixed(0)}`,n,x,a,r*.014,r*.005);o.save(),o.translate(s.x*r,s.y*r),o.rotate(s.a),o.drawImage(p.c,-x/2-p.pad,-a/2-p.pad),o.restore()}o.fillStyle=`rgba(5,6,9,${(.86-.66*(t.reveal||0)).toFixed(3)})`,o.fillRect(0,0,r,r)}}}function e0(c,l,h,u){const y=()=>{c.style.display!=="none"&&(c.style.display="none",c.innerHTML="")};if(l==null)return y();const f=k((l-T.HANDS)/.15)*k((T.BACK-l)/.2);if(f<=.001)return y();c.style.display="block",c.style.opacity=String(f);const e=h/2,{minute:o,hour:r}=Y(l),i=`wp-bfx-hg-${u}`,t=`wp-bfx-hl-${u}`,M=(p,d,w)=>{const b=p*Math.PI/180,m=e+Math.sin(b)*d,E=e-Math.cos(b)*d,g=e+Math.sin(b)*d*.78,j=e-Math.cos(b)*d*.78;return`<line x1="${e-Math.sin(b)*d*.12}" y1="${e+Math.cos(b)*d*.12}" x2="${m}" y2="${E}" stroke="url(#${i})" stroke-width="${w}" stroke-linecap="round"/><circle cx="${g}" cy="${j}" r="${w*2.4}" fill="none" stroke="url(#${i})" stroke-width="${w*.9}"/>`},n=l-T.BELL,s=n>0?Math.exp(-n*2.4):0,x=n>0?h*(.05+.85*(1-Math.exp(-n*2.2))):0,a=n>0?Math.exp(-n*1.8):0;c.innerHTML=`<defs><linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${e-h*.32}" y1="${e-h*.32}" x2="${e+h*.32}" y2="${e+h*.32}"><stop offset="0" stop-color="#fff0c8"/><stop offset="1" stop-color="#c9953e"/></linearGradient>
    <radialGradient id="${t}"><stop offset="0" stop-color="rgba(255,228,170,.95)"/><stop offset="1" stop-color="rgba(255,228,170,0)"/></radialGradient></defs>
    <circle cx="${e}" cy="${e}" r="${h*.3}" fill="url(#${t})" opacity="${(s*.75).toFixed(3)}"/>
    <circle cx="${e}" cy="${e}" r="${x}" fill="none" stroke="rgba(255,226,160,${(a*.85).toFixed(3)})" stroke-width="${h*.012*(.4+a)}"/>
    <circle cx="${e}" cy="${e}" r="${x*.86}" fill="none" stroke="rgba(255,226,160,${(a*.35).toFixed(3)})" stroke-width="${h*.006}"/>
    <g filter="drop-shadow(0 2px 2px rgba(0,0,0,.5))">${M(r,h*.2,h*.011)}${M(o,h*.3,h*.0075)}
    <circle cx="${e}" cy="${e}" r="${h*.016}" fill="url(#${i})"/></g>`}const a0={id:B,assets:Q,tileClass:J,fx:D,createUnder:q,drawOverlay:e0,frontLayers:3};
return{"MATE":T,"assets":Q,"createUnder":q,"default":a0,"drawOverlay":e0,"fx":D,"handsAt":Y,"id":B,"tileClass":J,"trapdoor":X}};
M["cosmos"]=()=>{const b=e=>e-Math.floor(e),o=(e,t)=>b(Math.sin(e*127.1+t*311.7)*43758.5453);function x(e){for(let t=Math.floor(e/7)-1;t<=Math.floor(e/7);t++){const a=t*7+o(t,61)*7*.7,c=.9+.5*o(t,62),s=e-a;if(s<0||s>c)continue;const n=.25+.9*o(t,63),i=Math.cos(n),l=Math.sin(n),h=o(t,64)<.5,v=h?-.6:.5+6*o(t,65),u=h?.5+5*o(t,65):-.6,g=7+4*o(t,66),r=s/c,f=g*(1-(1-r)**1.6),m=Math.min(1,r/.08)*Math.min(1,(1-r)/.3)*(.7+.3*o(t,67));return{id:t,age:s,k:r,x:v+i*f,y:u+l*f,dx:i,dy:l,trail:.9+1.8*Math.min(1,r*3),bright:m}}return null}function S(e){return{t:e,star:x(e)}}const w={t:0,star:null};function y(e,t,a,c){const s=e.star;!s||s.bright<.02||c(s.x,s.y,2.2*s.bright,.9,!0)}const d="/img/boards/fx/cosmos",E={still:"/img/boards/cosmos.webp",textures:{uSpace:`${d}/space.webp`,uPlates:`${d}/plates.webp`}},k={key:{angle:135,sheen:.2,shade:.22},balance:[247,245,255],shadow:{x:.01,y:.014,blur:.016,alpha:.24,color:[20,12,48],contact:{y:.006,blur:.005,alpha:.42}},glow:[200,184,255],tint:[228,216,255],ambient:.06,rim:{color:[236,228,255],width:.042,base:.06}};function R(e,t){const a=e.star;return{uT:e.t,uLive:t?1:0,uStar:a?[a.x,a.y,a.dx]:[-9,-9,1],uStarB:a?[a.dy,a.bright,a.trail]:[0,0,1]}}const M=`precision highp float;
varying vec2 v;
uniform sampler2D uSpace, uPlates;
uniform float uT, uLive;
uniform vec3 uStar;    // shooting star: head x, y, direction x
uniform vec3 uStarB;   // direction y, brightness, trail length

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }
float fbm(vec2 p){ return .5*vnoise(p) + .25*vnoise(p*2.03 + 7.) + .125*vnoise(p*4.01 + 13.); }

// twinkling stars: one per small cell in some cells, each on its own beat
vec3 twinkles(vec2 p, float t, float cellSize, float seed){
  vec2 g = p / cellSize;
  vec2 c = floor(g);
  float h = hash12(c + seed);
  if (h > .42) return vec3(0.);
  vec2 f = fract(g) - .5 - (vec2(hash12(c + seed + 3.1), hash12(c + seed + 5.7)) - .5) * .7;
  vec2 q = f * cellSize;
  float b = hash12(c + seed + 9.2);
  b = .25 + .75*b*b*b;
  float tw = .55 + .45*sin(t*(.8 + 2.2*hash12(c + seed + 1.3)) + 6.2832*hash12(c + seed + 7.7));
  float core = exp(-dot(q, q) / .00003);
  vec3 tint = mix(vec3(.78, .84, 1.), vec3(1., .9, .82), hash12(c + seed + 2.9));
  return tint * core * b * mix(1., tw, uLive);
}

// the shooting star: a bright head and a trail fading behind it
vec3 streak(vec2 p){
  if (uStarB.y <= 0.) return vec3(0.);
  vec2 head = uStar.xy, dir = vec2(uStar.z, uStarB.x);
  vec2 rel = p - head;
  float along = -dot(rel, dir);                    // 0 at the head, growing back along the trail
  float side = dot(rel, vec2(-dir.y, dir.x));
  float a = clamp(along / uStarB.z, 0., 1.);
  float w = .014 + .022*a;
  float line = along > 0. && along < uStarB.z ? exp(-(side*side)/(w*w)) * pow(1. - a, 1.6) : 0.;
  float glow = exp(-dot(rel, rel) / .006);
  float core = exp(-dot(rel, rel) / .0006);
  return (vec3(.84, .80, 1.)*line*1.3 + vec3(.9, .86, 1.)*glow*.8 + vec3(1.)*core*1.6) * uStarB.y;
}

void main(){
  vec2 p = v*8.;
  float t = uT*uLive;
  vec2 cell = floor(p);
  vec2 f = fract(p) - .5;
  float glass = mod(cell.x + cell.y, 2.) > .5 ? 1. : 0.;
  float edge = .465 - max(abs(f.x), abs(f.y));
  vec4 P = texture2D(uPlates, v);

  // open space: the nebula breathes, the stars twinkle
  vec3 space = texture2D(uSpace, v).rgb;
  space *= mix(1., .82 + .36*fbm(p*.6 + vec2(t*.018, -t*.013)), uLive);
  vec3 stars = twinkles(p, t, .11, 0.) + .6*twinkles(p, t, .07, 17.);
  vec3 star = streak(p);

  // inside the glass: its own stars, a faint shimmer drifting deeper (slower)
  // than they do, and the shooting star seen through it
  vec3 plate = P.rgb;
  float inside = glass * smoothstep(.03, .08, edge);
  vec3 deep = vec3(.42, .30, .66) * .07 * smoothstep(.45, .8, fbm(p*1.3 + vec2(t*.006, t*.004))) * uLive;
  plate += (stars*.55 + deep + star*.75) * inside;

  vec3 col = mix(space + stars + star, plate, P.a);
  gl_FragColor = vec4(col, 1.);
}`;function z(){}function B(){}const p="/sounds/board-skins/cosmos",L={bed:`${p}/bed.mp3`,events:[0,1].map(e=>`${p}/star_${e}.mp3`),eventsOf:e=>e.star?[{id:e.star.id,age:e.star.age,x:e.star.x,gain:.6+.4*o(e.star.id,68)}]:[]},T={id:"cosmos",assets:E,shader:M,uniforms:R,scene:S,restScene:w,drawGround:z,drawFilm:B,light:k,lightsFor:y,ambient:L,fps:30};
return{"SHADER":M,"ambient":L,"assets":E,"default":T,"drawFilm":B,"drawGround":z,"light":k,"uniforms":R}};
M["crystal_cave"]=()=>{const w=t=>t-Math.floor(t),i=(t,e)=>w(Math.sin(t*127.1+e*311.7)*43758.5453),c=(t,e,o)=>{const a=Math.min(1,Math.max(0,(o-t)/(e-t)));return a*a*(3-2*a)};const b=t=>c(0,4,t)*c(1800,1796,t);function v(t){return{x:4+3.4*Math.sin(t*.047+.9),y:4+3*Math.sin(t*.061+2.3)}}const f=[[7,2],[2,3],[5,4],[7,4],[7,6],[4,7]],x=.4,y=.55;function C(t,e){const o=7+4*i(t,41);return Math.sin(6.2832*e/o+6.2832*i(t,42))}const u=34,g=7,m=1.5,k=t=>c(0,m,t)*Math.exp(-Math.max(0,t-m)/1.8)*c(g,g-1.5,t);function E(t){for(let e=Math.floor(t/u)-1;e<=Math.floor(t/u);e++){if(e<1||i(e,50)>.75)continue;const o=t-(e*u+i(e,51)*u*.6);if(o<0||o>g)continue;const a=Math.floor(i(e,52)*f.length),[s,n]=f[a];return{id:e,age:o,cluster:a,x:s,y:n,swell:k(o)}}return null}function G(t){const e=b(t),o=E(t),a=f.map(([s,n],l)=>{const h=o&&o.cluster===l?o.swell:0;return{x:s,y:n,glow:1+e*(x*C(l,t)*(1-h)+y*h)}});return{t,wake:e,glint:v(t),clusters:a,chime:o}}const M={t:0,wake:0,glint:v(0),clusters:f.map(([t,e])=>({x:t,y:e,glow:1})),chime:null},_=1.4;function A(t,e,o,a){const s=e+.5,n=o+.5;for(const r of t.clusters)Math.abs(r.x-s)<1.6&&Math.abs(r.y-n)<1.6&&a(r.x,r.y,.45*r.glow,.7,!1);const l=t.glint,h=c(0,_,Math.hypot(l.x-s,l.y-n));a(l.x,l.y,.5*t.wake*h,1.6,!1)}const p="/img/boards/fx/crystal_cave",W={still:"/img/boards/crystal_cave.webp",textures:{uBoard:"/img/boards/crystal_cave.webp",uGlow:`${p}/glow.webp`,uAux:`${p}/map.webp`}},L=1.4,S={key:{angle:135,sheen:.2,shade:.22},balance:[248,245,255],shadow:{x:.01,y:.014,blur:.016,alpha:.24,color:[28,16,48],contact:{y:.006,blur:.005,alpha:.42}},glow:[204,170,255],tint:[232,220,255],ambient:.05,rim:{color:[236,226,255],width:.04,base:.05}},z=["uC0","uC1","uC2","uC3","uC4","uC5"];function R(t,e){const o={uT:t.t,uWake:e?t.wake:0,uGlowGain:L,uGlint:[t.glint.x,t.glint.y,2.6]};return t.clusters.forEach((a,s)=>o[z[s]]=[a.x,a.y,e?a.glow:1]),o}const H=`precision highp float;
varying vec2 v;
uniform sampler2D uBoard, uGlow, uAux;
uniform float uT, uWake, uGlowGain;
uniform vec3 uGlint;                        // the glint light: x, y over the board, its height (squares)
uniform vec3 uC0, uC1, uC2, uC3, uC4, uC5;  // the clusters: junction x, y, glow (1 as in the picture)

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }
float fbm2(vec2 p){ return .65*vnoise(p) + .35*vnoise(p*2.07 + 7.3); }

// how much of a cluster's light this is: all of it close by, none past its glow
float near(vec3 c, vec2 p){ return smoothstep(.62, .32, length(p - c.xy)); }

void main(){
  vec2 p = v*8.;
  float t = uT;
  vec3 still = texture2D(uBoard, v).rgb;
  vec3 col = still;
  vec3 glow = texture2D(uGlow, v).rgb / uGlowGain;
  // the facets at full resolution: a smaller mip level would blend a facet's
  // number with its neighbours' and give its pixels different beats
  vec3 a = texture2D(uAux, v, -3.).rgb;

  // the crystals' own light: the sparks in the seams brighten and dim as a
  // slow field drifts over them, a cluster breathes as a whole
  if (glow.r + glow.g + glow.b > .004) {
    float k = 1. + .8*(vnoise(p*3.3 + vec2(t*.13, -t*.09)) - .5)*2.*uWake;
    k = mix(k, uC0.z, near(uC0, p));
    k = mix(k, uC1.z, near(uC1, p));
    k = mix(k, uC2.z, near(uC2, p));
    k = mix(k, uC3.z, near(uC3, p));
    k = mix(k, uC4.z, near(uC4, p));
    k = mix(k, uC5.z, near(uC5, p));
    col += glow*(k - 1.);
  }

  // the amethyst: where the picture is its deep purple (blue well over green;
  // the pale plates, the floor and the cyan crystals are not), ridges and all,
  // so a light inside it lifts the whole stone and does not draw the ridges
  // out as dark lines. Each facet also has its own number, a tilt and a beat,
  // and a soft dome over it (1 in its middle, 0 on the ridges). Read from the
  // still, not from the breathing glow: a crystal's blue halo on the floor
  // would otherwise pass for amethyst at the top of a breath.
  float am = smoothstep(.22, .3, still.b - still.g)*uWake;
  if (am > .002) {
    float dome = a.g;
    vec2 seed = floor(p)*vec2(17.3, 31.1) + floor(a.r*255. + .5);
    // a slow light drifting through the plates, each facet it reaches
    // glowing a little more or less on its own beat
    float tide = smoothstep(.46, .78, fbm2(p*.24 + vec2(t*.019, -t*.013)));
    float beat = sin(t*(.45 + .4*hash12(seed + 2.7)) + 6.2832*hash12(seed + 9.1));
    float inner = tide*am*(.62 + .38*beat*dome);
    col = col*(1. + .11*inner) + vec3(.026, .008, .052)*inner;
    // a glint: the facet lights up from within while the glint light's
    // reflection lines up with its tilt, softly to its ridges
    vec3 n = normalize(vec3((vec2(hash12(seed), hash12(seed + 5.3)) - .5)*.7, 1.));
    vec3 H = normalize(normalize(vec3(uGlint.xy - p, uGlint.z)) + vec3(0., 0., 1.));
    float g = max(dot(n, H), 0.);
    g *= g; g *= g; g *= g; g *= g; g *= g; g *= g; g *= g; g *= g;   // ^256
    g *= dome*dome*am;
    col = col*(1. + .26*g) + vec3(.7, .64, .9)*.035*g;
  }

  // a faint violet glow wandering along the seams
  if (a.b*uWake > .002) {
    float drift = smoothstep(.5, .82, fbm2(p*.5 + vec2(-t*.025, t*.018)));
    col += vec3(.2, .07, .4)*drift*a.b*.3*uWake;
  }
  gl_FragColor = vec4(col, 1.);
}`;function I(){}function T(){}const d="/sounds/board-skins/crystal_cave",D={bed:`${d}/bed.mp3`,events:[0,1,2].map(t=>`${d}/chime_${t}.mp3`),eventsOf:t=>{const e=t.chime;return e?[{id:e.id,age:e.age,x:e.x,gain:.7+.3*i(e.id,53)}]:[]}},F={id:"crystal_cave",assets:W,shader:H,uniforms:R,scene:G,restScene:M,drawGround:I,drawFilm:T,light:S,lightsFor:A,ambient:D,fps:24};
return{"GLOW_GAIN":L,"SHADER":H,"ambient":D,"assets":W,"default":F,"drawFilm":T,"drawGround":I,"light":S,"uniforms":R}};
M["desert"]=()=>{const _=t=>t-Math.floor(t),n=(t,e)=>_(Math.sin(t*127.1+e*311.7)*43758.5453),r=(t,e,s)=>{const o=Math.min(1,Math.max(0,(s-t)/(e-t)));return o*o*(3-2*o)};const c=[Math.cos(.7),Math.sin(.7)],k=[.52,.66],x=3,v=1800,g=44,u=6,m=-2.5,A=8*(c[0]+c[1])+2.5,F=1.7,w=8;function q(t){if(t<0||t>0&&n(t,30)>.84)return null;const e=t===0?w:w+t*g+n(t,31)*g*.35;return e%v+u+S>v-x?null:e}const M=t=>m+(A-m)*(t/u);function T(t){const e=Math.floor((t-w)/g);for(let s=e-1;s<=e;s++){const o=q(s);if(o===null)continue;const i=t-o;if(i<0||i>u)continue;const f=i/u;return{id:s,age:i,strength:r(0,.15,f)*(1-r(.8,1,f))*(.7+.3*n(s,32)),band:M(i)}}return null}const S=6.5,p=[1.1,4],I=[1.6,1],N=[.36,.12],W=t=>[p[0]+p[1]*n(t,36),p[0]+p[1]*n(t,37)];function L(t,e){const s=q(t);if(s===null)return null;const[o,i]=W(t),f=s+u*(o*c[0]+i*c[1]-m)/(A-m),h=e-f;if(h<0||h>S)return null;const l=h/S,d=.7+(n(t,33)-.5)*.8,y=(I[0]+I[1]*n(t,34))*(l+.25*l*l),D=(n(t,35)-.5)*.7*Math.sin(Math.PI*l);return{id:t,x:o+Math.cos(d)*y-Math.sin(d)*D,y:i+Math.sin(d)*y+Math.cos(d)*D,r:(N[0]+N[1]*n(t,38))*(.85+.3*l),age:h,strength:r(0,.2,l)*(1-r(.55,1,l))*(.8+.2*n(t,32)),spin:n(t,39)<.5?1:-1}}function $(t){const e=Math.floor((t-w)/g);for(let s=e-1;s<=e;s++){const o=L(s,t);if(o)return o}return null}function E(t){return{t,fade:r(0,x,t)*(1-r(v-x,v,t)),gust:T(t),swirl:$(t)}}const O={t:0,fade:0,gust:null,swirl:null};function R(){}const z={still:"/img/boards/desert.webp",textures:{uBoard:"/img/boards/desert.webp",uAux:"/img/boards/fx/desert/map.webp"}},G={key:{angle:135,sheen:.24,shade:.2},balance:[255,249,238],shadow:{x:.012,y:.017,blur:.016,alpha:.27,color:[66,34,16],contact:{y:.006,blur:.005,alpha:.44}},glow:[255,238,212],tint:[255,245,228],ambient:.03,rim:{color:[255,242,218],width:.036,base:.05}};function U(t){const e=t.gust,s=t.swirl;return{uT:t.t,uFade:t.fade,uGust:[e?e.strength:0,e?e.band:-99,0],uSwirl:s?[s.x,s.y,s.r]:[-9,-9,.5],uSpin:s?[s.age,s.strength,s.spin]:[0,0,1]}}const a=t=>Number.isInteger(t)?`${t}.`:`${t}`,H=.015,B=.26,P=.34,C=.16,V=1.2,Y=`precision highp float;
varying vec2 v;
uniform sampler2D uBoard, uAux;
uniform float uT, uFade;
uniform vec3 uGust;    // its strength, where its band is along the wind
uniform vec3 uSwirl;   // the dust devil: x, y, its radius (squares)
uniform vec3 uSpin;    // its age (s), how much dust it holds, which way it turns

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

const vec2 WIND = vec2(${a(c[0])}, ${a(c[1])});
const vec2 SHADOW = vec2(${a(k[0])}, ${a(k[1])});
const vec3 SAND = vec3(1., .97, .9);
// the dust in the sun, and on its side away from the sun
const vec3 DUST_COL = vec3(.97, .9, .78);
const vec3 DUST_DIM = vec3(.72, .58, .44);

// Sand streaming along one seam (across: from its middle, squares): wisps a
// fraction of a square in length, carried along at speed squares a second,
// each feathered at both ends, wandering a little across the seam, a fine
// grain in it. They come and go in patches that drift on more slowly than
// the sand, so some stretches lie still. x: the wisps, y: the same a hair
// toward the shade side (their edge away from the sun).
vec2 streamers(float along, float across, float speed, float lane, float t, float gust){
  float open = smoothstep(.34 - .2*gust, .64 - .2*gust, vnoise(vec2((along - t*speed*.3)*.7, lane)));
  if (open <= 0.) return vec2(0.);
  float run = along - t*speed;
  float cell = floor(run / .45);
  vec2 s = vec2(0.);
  for (int i = -1; i <= 1; i++) {
    float k = cell + float(i);
    float h = hash12(vec2(k, lane));
    if (h > .62 + .3*gust) continue;
    float mid = (k + .2 + .6*hash12(vec2(k + 3.1, lane))) * .45;
    float hl = .1 + .12*hash12(vec2(k + 5.7, lane));
    float x = (run - mid) / hl;
    if (abs(x) >= 1.) continue;
    float c = (hash12(vec2(k + 9.3, lane)) - .5)*.05 + .008*sin(run*9. + h*6.2832);
    float w = .008 + .006*hash12(vec2(k + 1.9, lane));
    float env = (1. - x*x) * (1. - x*x) * (.55 + .45*h);
    float d = (across - c) / w;
    float e = (across - c - .005) / w;
    s += vec2(exp(-d*d), exp(-e*e)) * env;
  }
  float grain = vnoise(vec2(run*34., lane*2.3 + across*90.));
  return s * (.5 + .5*grain) * open;
}

// The dust a devil holds at q (from its middle, in radii): a ring of it,
// thickest a little in from its rim, the inside turning faster than the rim,
// so its fine dust winds into soft spiral streaks as it turns.
float dust(vec2 q, float age, float spin){
  float l = length(q);
  float turn = spin * age * (1.5 + 1.2/(1. + l*l*5.));
  float c = cos(turn), s = sin(turn);
  vec2 w = vec2(c*q.x + s*q.y, -s*q.x + c*q.y);
  float rag = vnoise(w*2.4 + 3.7);
  // a thin veil over its eye, so it never looks like a hole
  float ring = (.3 + .7*smoothstep(.08, .5, l)) * (1. - smoothstep(.5, 1.05, l + (rag - .5)*.35));
  float soft = vnoise(w*4.5 + 1.3);
  float fine = smoothstep(.5, .85, vnoise(w*13. + 9.1));
  return ring * (.35*soft + .65*fine + .15);
}

void main(){
  vec2 p = v*8.;
  float t = uT;
  vec3 aux = texture2D(uAux, v).rgb;
  vec2 uv = v;
  vec2 fp = abs(fract(p) - .5);

  // the gust where it is passing now: a band along the wind
  float gd = (dot(p, WIND) - uGust.y) / ${a(F)};
  float g = uGust.x * exp(-gd*gd);

  // ---- the heat: the dark dunes hold more of it; it rises in slow pockets
  // drifting down the wind, and a gust blows it thin. Over the plates' tops
  // only (their outlines and the seams stay crisp), and not over the cacti.
  float plate = 1. - smoothstep(.3, .42, max(fp.x, fp.y));
  float dark = step(.5, fract((floor(p.x) + floor(p.y))*.5));
  float pocket = smoothstep(.25, .75, vnoise(p*.6 - WIND*t*.12 + vec2(3.1, 7.7)));
  float heat = plate * (.3 + .7*dark) * (.35 + .65*pocket) * (1. - .75*g) * (1. - aux.g) * uFade;
  if (heat > .001) {
    vec2 h = p*7.;
    vec2 d = vec2(vnoise(h + vec2(t*.7, -t*.3)) - vnoise(h*1.3 + vec2(7.3 - t*.4, t*.6)),
                  vnoise(h + vec2(5.2 - t*.5, 1.3 + t*.5)) - vnoise(h*1.3 + vec2(2.1 + t*.45, 9.4 - t*.4)));
    uv += d * heat * ${a(H)} / 8.;
  }

  // ---- the devil's air bends the light a little as it turns
  vec2 q = (p - uSwirl.xy) / uSwirl.z;
  float k = uSpin.y * uFade;
  bool devil = k > .001 && dot(q, q) < 2.;
  // its shadow reaches further, away from the sun
  vec2 sd = normalize(SHADOW + WIND*.25);
  float sl = ${a(V)} / uSwirl.z;
  float sa = dot(q, sd);
  bool shade = k > .001 && sa > 0. && sa < sl && abs(dot(q, vec2(-sd.y, sd.x))) < 2.5;
  if (devil) {
    float l = length(q) + 1e-3;
    float bend = smoothstep(0., .3, l) * (1. - smoothstep(.3, 1.1, l));
    uv += vec2(-q.y, q.x)/l * uSpin.z * bend * k * .004 / 8.;
  }

  vec3 col = texture2D(uBoard, uv).rgb;

  // ---- sand streaming along the seams, with the wind's part along each
  if (aux.r > .01 && uFade > 0.) {
    float hz = smoothstep(.36, .44, fp.y);
    float vt = smoothstep(.36, .44, fp.x);
    float row = floor(p.y + .5), cl = floor(p.x + .5);
    float sp = .55 + .9*g;
    vec2 s = vec2(0.);
    if (hz > 0.) s += hz * streamers(p.x, p.y - row, sp*WIND.x, row*7.3, t, g);
    if (vt > 0.) s += vt * streamers(p.y, p.x - cl, sp*WIND.y, cl*5.1 + 20., t, g);
    s /= max(1., hz + vt);
    float a = ${a(B)} * (1. + .6*g) * aux.r * uFade;
    col *= 1. + SAND*min(s.x, 1.)*a;
    col *= 1. - .35*a*max(s.y - s.x, 0.);
  }

  // ---- the dust devil: its shadow on the ground (a column of dust, the sun
  // up left, leaning a little down the wind), then its dust
  if (shade) {
    // a slim streak from its foot, widening and fading as the column
    // rises; it sways a little as the column turns
    float u = sa / sl;
    vec2 off = q - sd*sa + vec2(-sd.y, sd.x)*sin(uSpin.x*2.3 + u*3.)*.18*u;
    float wide = .2 + .32*u;
    float sh = exp(-dot(off, off)/(wide*wide)) * smoothstep(0., .25, u) * (1. - smoothstep(.5, 1., u));
    col *= 1. - ${a(C)}*sh*k;
  }
  if (devil) {
    float lit = clamp(.55 - .6*dot(q, normalize(SHADOW)), 0., 1.);
    col = mix(col, mix(DUST_DIM, DUST_COL, lit), dust(q, uSpin.x, uSpin.z) * k * ${a(P)});
  }

  gl_FragColor = vec4(col, 1.);
}`;function j(){}function J(){}const b="/sounds/board-skins/desert",K={bed:`${b}/bed.mp3`,events:[0,1].map(t=>`${b}/gust_${t}.mp3`),eventsOf:t=>t.gust?[{id:t.gust.id,age:t.gust.age,x:W(t.gust.id)[0],gain:.6+.4*n(t.gust.id,32)}]:[]},Q={id:"desert",assets:z,shader:Y,uniforms:U,scene:E,restScene:O,drawGround:j,drawFilm:J,light:G,lightsFor:R,ambient:K,fps:24};
return{"DEVIL_SHADE":C,"DEVIL_SHADOW":V,"DRIFT":B,"DUST":P,"HEAT":H,"SHADER":Y,"ambient":K,"assets":z,"default":Q,"drawFilm":J,"drawGround":j,"light":G,"uniforms":U}};
M["engine"]=()=>{const{j4:J,ji:ne,jj:Lt,jk:A,j3:lt,jl:wt}=PIX;const re=()=>{try{return!!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches}catch{return!1}};let le=0;function pe(x,{reducedMotion:Y=re(),riders:T=new Map,board:Tt=()=>null,frame:Dt=()=>null,pieceSrc:Nt=()=>""}={}){const mt=++le,v=t=>{const e=document.createElement("div");return e.className=t,e},F=v(`wp-bfx wp-bfx--${x.id} is-loading`),D=v("wp-bfx__world");F.appendChild(D);const N=document.createElement("canvas");N.className="wp-bfx__under",D.appendChild(N);const $t=v("wp-bfx__tiles");D.appendChild($t);const j=document.createElementNS("http://www.w3.org/2000/svg","svg");j.classList.add("wp-bfx__overlay"),j.style.display="none",D.appendChild(j);const Z=v(`wp-bfx-film wp-bfx-film--${x.id}`),K=v("wp-bfx-film__above");Z.appendChild(K);const V=v("wp-bfx-film__plane"),W=v("wp-bfx-film__plane");K.append(V,W);const G=document.createElement("canvas");G.className="wp-bfx-film__show",V.appendChild(G);const _t=x.mountAbove?.(W,mt)??null,Rt=[[V,x.showZ??.95],[W,x.aboveZ??.9]],vt=v("wp-bfx-film__vignette"),it=v("wp-bfx-film__bar is-top"),Mt=v("wp-bfx-film__bar is-bot");Z.append(vt,it,Mt);const E=document.createElement("canvas");E.className="wp-bfx-grain",E.width=320,E.height=320;const H=t=>{const e=new Image;return e.decoding="async",e.src=t,e},Xt=[...x.assets.front,...x.assets.back?[x.assets.back]:[]].map(H),ct={plate:H(x.assets.under.plate),parts:Object.fromEntries(Object.entries(x.assets.under.parts||{}).map(([t,e])=>[t,H(e)]))},Ut=Object.fromEntries(Object.entries(x.assets.props||{}).map(([t,e])=>[t,H(e)])),ft=new Map,$={reveal:0,mult:1,run:1,now:0,B:0,img:t=>Ut[t],pieceImg(t){return ft.has(t)||ft.set(t,H(Nt(t))),ft.get(t)}},Yt=x.createUnder(ct),Ft=t=>t.decode?t.decode().catch(()=>{}):new Promise(e=>t.onload=t.onerror=e),Gt=Promise.all(Xt.map(Ft)).then(()=>Q?!1:(F.classList.remove("is-loading"),yt(),!0));for(const t of[ct.plate,...Object.values(ct.parts)])Ft(t).then(()=>yt());const tt={},Ht=x.frontLayers||1;for(const t of J){const e=v(`wp-bfx__tile ${x.tileClass(t)}`),r=Array.from({length:Ht},(o,d)=>`<div class="wp-bfx__img wp-bfx__l${d}"></div>`).join("");e.innerHTML=`<div class="wp-bfx__face wp-bfx__front">${r}<div class="wp-bfx__spec"></div><div class="wp-bfx__shade"></div></div><div class="wp-bfx__face wp-bfx__back"><div class="wp-bfx__img"></div><div class="wp-bfx__spec"></div><div class="wp-bfx__shade"></div></div><div class="wp-bfx__edge et"></div><div class="wp-bfx__edge eb"></div><div class="wp-bfx__edge el"></div><div class="wp-bfx__edge er"></div>`,$t.appendChild(e);const s=e.querySelector(".wp-bfx__front"),c=e.querySelector(".wp-bfx__back");tt[t]={el:e,front:s,back:c,fImgs:[...s.querySelectorAll(".wp-bfx__img")],bImg:c.querySelector(".wp-bfx__img"),fShade:s.querySelector(".wp-bfx__shade"),fSpec:s.querySelector(".wp-bfx__spec"),bShade:c.querySelector(".wp-bfx__shade"),bSpec:c.querySelector(".wp-bfx__spec"),edges:[...e.querySelectorAll(".wp-bfx__edge")],axis:"x",last:""}}let l=0,p=0,b=0,h=0,et=0,q=1600,O=Lt(!0);const Qt=x.shadeMax??.88,[Jt,Kt]=x.shadowAlpha||[.55,.4];function St(t,e,r){!r&&t.axis===e||(t.axis=e,t.back.style.transform=`${e==="x"?"rotateX(180deg)":"rotateY(180deg)"} translateZ(${h/2}px)`)}function Vt(t,e){if(!(t>0))return;const r=O.whiteBottom!==e;if(t===l&&!r)return;l=t,$.B=l,O=Lt(e),p=l/8;const s=p*.035;b=p-s,h=p*.07,et=p*.5,q=l*2.3,F.style.setProperty("--wp-bfx-persp",`${q}px`);const c=Math.min(2,globalThis.devicePixelRatio||1);for(const i of[N,G])i.width=Math.round(l*c),i.height=Math.round(l*c),i.style.width=`${l}px`,i.style.height=`${l}px`;N.style.transform=`translateZ(${-et}px) scale(${(q+et)/q})`,j.setAttribute("width",String(l)),j.setAttribute("height",String(l)),j.setAttribute("viewBox",`0 0 ${l} ${l}`),j.style.transform=`translateZ(${h/2+1}px)`;const o=b/p,d=l*o;for(const i of J){const u=tt[i],y=O.col(i)*p,f=O.row(i)*p;Object.assign(u.el.style,{left:`${y+s/2}px`,top:`${f+s/2}px`,width:`${b}px`,height:`${b}px`});const _=`${-y*o}px ${-f*o}px`;u.fImgs.forEach((I,C)=>{I.style.backgroundImage=`url(${x.assets.front[C]})`,I.style.backgroundSize=`${d}px ${d}px`,I.style.backgroundPosition=_}),x.assets.back&&(u.bImg.style.backgroundImage=`url(${x.assets.back})`,u.bImg.style.backgroundSize=`${d}px ${d}px`,u.bImg.style.backgroundPosition=_),u.front.style.transform=`translateZ(${h/2}px)`,St(u,u.axis,!0);const[M,S,k,P]=u.edges;Object.assign(M.style,{left:"0",top:`${(b-h)/2}px`,width:`${b}px`,height:`${h}px`,transform:`rotateX(90deg) translateZ(${b/2}px)`,filter:"brightness(1.15)"}),Object.assign(S.style,{left:"0",top:`${(b-h)/2}px`,width:`${b}px`,height:`${h}px`,transform:`rotateX(-90deg) translateZ(${b/2}px)`,filter:"brightness(.6)"}),Object.assign(k.style,{left:`${(b-h)/2}px`,top:"0",width:`${h}px`,height:`${b}px`,transform:`rotateY(-90deg) translateZ(${b/2}px)`,filter:"brightness(1.0)"}),Object.assign(P.style,{left:`${(b-h)/2}px`,top:"0",width:`${h}px`,height:`${b}px`,transform:`rotateY(90deg) translateZ(${b/2}px)`,filter:"brightness(.7)"}),u.last=""}for(const i of T.keys())i.__wpBfx=null;r&&kt(),yt(),at()}let z=[];function Wt(t,{delayMs:e=ne}={}){if(Y||!l)return;const s=(x.fx[t.kind]||x.fx.move)(t,O,{q:p,w:b,T:h,B:l});s&&(z.push({...s,t0:performance.now()+e}),at())}function kt(){z.length&&(z=[],at())}const m=N.getContext("2d"),st=G.getContext("2d"),It=E.getContext("2d");let pt=null,te=0,B=0,Ot=0,dt=0,xt=!0,Q=!1,bt=!0,ot=!1,Ct=!1;function jt(t,e,r){const s=N.width;if(!s)return;Yt.draw(m,s,t,$);const c=s/l;for(const o of r)m.save(),r.length<=12&&(m.filter=`blur(${(3+o.h*.12)*c}px)`),m.fillStyle=`rgba(0,0,0,${r.length<=12?Jt:Kt})`,m.translate(o.x*c,o.y*c),m.rotate(o.rz),m.fillRect(-o.wx*c/2,-o.wy*c/2,o.wx*c,o.wy*c),m.restore();m.globalCompositeOperation="lighter";for(const o of e){const d=o.alpha(o.t);if(!(d<=0))for(const[i,u,y]of o.at(o.t)){const f=m.createRadialGradient(i*s,u*s,0,i*s,u*s,y*s);f.addColorStop(0,`rgba(${o.rgb},${d})`),f.addColorStop(1,`rgba(${o.rgb},0)`),m.fillStyle=f,m.fillRect(i*s-y*s,u*s-y*s,2*y*s,2*y*s)}}m.globalCompositeOperation="source-over"}function qt(t,e){e.axis&&St(t,e.axis);let r=`translate3d(${e.x.toFixed(2)}px, ${e.y.toFixed(2)}px, ${e.z.toFixed(2)}px) rotateZ(${e.rz.toFixed(2)}deg) rotateX(${e.rx.toFixed(2)}deg) rotateY(${e.ry.toFixed(2)}deg)`;(e.sx||e.sy)&&(r+=` scale(${(1+e.sx).toFixed(4)}, ${(1+e.sy).toFixed(4)})`);const s=`${r}|${e.dark.toFixed(3)}`;if(s===t.last)return;t.last=s,t.el.classList.toggle("is-flat",!(Math.abs(e.x)+Math.abs(e.y)+Math.abs(e.z)+Math.abs(e.rx)+Math.abs(e.ry)+Math.abs(e.rz)>.01)),t.el.style.transform=r;const o=new DOMMatrix(`rotateZ(${e.rz}deg) rotateX(${e.rx}deg) rotateY(${e.ry}deg)`).transformPoint(new DOMPoint(0,0,1)),d=o.x*A[0]+o.y*A[1]+o.z*A[2],i=A[2];t.fShade.style.opacity=lt((i-d)*1.25+e.dark,0,Qt).toFixed(3),t.fSpec.style.opacity=lt((d-i)*3.2,0,.55).toFixed(3),t.bShade.style.opacity=lt((i+d)*1.25,0,.88).toFixed(3),t.bSpec.style.opacity=lt((-d-i)*3.2,0,.55).toFixed(3)}function zt(t,e,r,s,c){const o=l/2,d=l*.45,i=p*.5,u=p*.84;for(const[y,f]of T){if(!y.isConnected){T.delete(y);continue}let _=0,M=0,S=0,k=0,P=0,I=0,C=1,a=0,n=0,g=0;for(const U of s){const w=U.piece?.(f,(c-U.t0)/1e3);w&&(_+=w.x||0,M+=w.y||0,S+=w.z||0,k+=w.rz||0,P+=w.sx||0,I+=w.sy||0,w.op!=null&&(C=Math.min(C,w.op)),a=Math.max(a,w.gray||0),n=Math.max(n,w.dim||0),g=Math.max(g,w.warm||0))}const nt=S<0?S*p:Math.max(r,t[f]||0)+S*p,R=e[f]||[0,0],ht=Math.abs(nt)>.05||Math.abs(R[0]+_*p)>.05||Math.abs(R[1]+M*p)>.05;let L="";if(ht||Math.abs(k)>.01||Math.abs(P)>5e-4||Math.abs(I)>5e-4){const U=q/(q-nt),w=O.col(f)*p,Bt=O.row(f)*p,oe=o+(w+R[0]+_*p+i-o)*U,ae=d+(Bt+R[1]+M*p+u-d)*U;L=`translate(${(oe-w-i).toFixed(2)}px, ${(ae-Bt-u).toFixed(2)}px) scale(${U.toFixed(4)}) rotate(${k.toFixed(2)}deg) scale(${(1+P).toFixed(4)}, ${(1+I).toFixed(4)})`}const X=[];a>.01&&X.push(`grayscale(${a.toFixed(2)})`);const rt=(1-.18*a)*(1-n)*(1+.08*g);Math.abs(rt-1)>.005&&X.push(`brightness(${rt.toFixed(3)})`),g>.01&&X.push(`sepia(${(.25*g).toFixed(3)})`);const At=X.join(" "),Zt=C<.999?C.toFixed(3):"",Et=`${L}|${At}|${Zt}`;y.__wpBfx!==Et&&(y.__wpBfx=Et,y.style.transform=L,y.style.filter=At,y.style.opacity=Zt)}}function ut(t,e=!1){const r=Tt(),s=Dt(),c=t||e?"hidden":"";if(s&&s.style.overflow!==c&&(s.style.overflow=c),t){const o=`translate(${(l/2-t.fx).toFixed(2)}px, ${(l/2-t.fy).toFixed(2)}px) scale(${t.zoom.toFixed(4)})`,d=`${t.fx.toFixed(2)}px ${t.fy.toFixed(2)}px`,i=t.blur>.3?`blur(${t.blur.toFixed(1)}px)`:"";for(const f of[D,r])f&&(f.style.transformOrigin=d,f.style.transform=o);const u=t.fx+t.zoom*(l/2-t.fx)+(l/2-t.fx),y=t.fy+t.zoom*(l/2-t.fy)+(l/2-t.fy);for(const[f,_]of Rt){const M=q/(q-_*p)-1;f.style.transformOrigin=d,f.style.transform=`translate(${(M*(u-l/2)).toFixed(2)}px, ${(M*(y-l*.45)).toFixed(2)}px) ${o}`}for(const f of[F,K,r])f&&f.style.filter!==i&&(f.style.filter=i);ot||(ot=!0,Z.classList.add("is-rolling"))}else if(ot){ot=!1;for(const o of[D,r,V,W])o&&(o.style.transform="",o.style.transformOrigin="");for(const o of[F,K,r])o&&(o.style.filter="");Z.classList.remove("is-rolling")}}function ee(t){const e=`${(t*11).toFixed(2)}%`;if(it.style.height!==e&&(it.style.height=Mt.style.height=e),vt.style.opacity=(t*.9).toFixed(3),E.style.opacity=(t*.09).toFixed(3),t<=.01||te++&1)return;pt||=It.createImageData(320,320);const r=pt.data;for(let s=0;s<r.length;s+=4){const c=128+(Math.random()-.5)*255;r[s]=r[s+1]=r[s+2]=c,r[s+3]=255}It.putImageData(pt,0,0)}function se(t){if(B=0,Q||!l)return;const e=Math.min(.05,(t-(Ot||t))/1e3);Ot=t,$.now=t,z=z.filter(a=>(t-a.t0)/1e3<=a.dur);const r={};let s=1,c=1,o=0,d=0,i=null,u=null,y=!1,f=0,_=null;const M=[],S=[];for(const a of z){const n=(t-a.t0)/1e3;if(!(n<0)){S.push(a),a.mult&&(s=Math.max(s,a.mult(n))),a.run&&(c=Math.min(c,a.run(n))),a.reveal&&(o=Math.max(o,a.reveal(n))),a.lift&&(d=Math.max(d,a.lift(n))),a.overlay&&n<=a.overlay&&(i=n),a.cam&&(u=a.cam(n)),a.clip&&(y=!0),a.bars&&(f=Math.max(f,a.bars(n))),a.above&&(_=a.above(n)||_);for(const g of a.glows||[])n<=g.dur&&M.push({...g,t:n});for(const g of J)a.tile(g,r[g]||=wt(),n)}}$.mult=s,$.run=c,$.reveal=o;const k=z.length>0,P={},I={},C=[];for(const a in r){const n=r[a],g=Math.max(Math.abs(n.rx%360),Math.abs(n.ry%360)),nt=Math.min(90,g>180?360-g:g)*Math.PI/180;if(P[a]=n.z+b/2*Math.sin(nt),I[a]=[n.x,n.y],Math.abs(n.z)>.3||g>.5){const R=(O.col(a)+.5)*p+n.x,ht=(O.row(a)+.5)*p+n.y,L=et+n.z+h/2,X=Math.abs(Math.cos(n.ry*Math.PI/180)),rt=Math.abs(Math.cos(n.rx*Math.PI/180));C.push({x:R-A[0]/A[2]*L*.5,y:ht-A[1]/A[2]*L*.5,wx:b*Math.max(X,h/b),wy:b*Math.max(rt,h/b),rz:n.rz*Math.PI/180,h:L})}}if((k||t-dt>=33)&&(jt(k?e:Math.min(.1,(t-(dt||t))/1e3),M,C),dt=t),k||bt){for(const n of J)qt(tt[n],r[n]||wt());zt(P,I,d*p,S,t),x.drawOverlay?.(j,i,l,mt),ut(u,y),ee(f),_t&&x.drawAbove(_t,_,{B:l,q:p});const a=S.filter(n=>n.show);if(a.length||Ct){const n=G.width;st.clearRect(0,0,n,n);for(const g of a)st.save(),g.show(st,(t-g.t0)/1e3,n,$),st.restore();Ct=a.length>0}}bt=k,Pt()}function Pt(){B||Q||Y||!xt||!l||(B=requestAnimationFrame(se))}function at(){bt=!0,Pt()}function yt(){if(!(Q||!l)&&(Y||!B)){$.mult=1,$.run=Y?0:1,$.reveal=0,$.now=performance.now(),jt(0,[],[]);for(const t of J)qt(tt[t],wt());zt({},{},0,[],$.now),ut(null)}}let gt=null;return typeof IntersectionObserver=="function"&&(gt=new IntersectionObserver(t=>{xt=t.some(e=>e.isIntersecting),xt&&at()}),gt.observe(F)),Y&&F.classList.add("is-still"),{el:F,film:Z,layers:[F,Z,E],ready:Gt,riders:T,layout:Vt,play:Wt,rest:kt,dispose(){Q=!0,B&&cancelAnimationFrame(B),B=0,gt?.disconnect(),z=[],ut(null);for(const t of T.keys())t.style.transform="",t.style.filter="",t.style.opacity="";T.clear(),F.remove(),Z.remove(),E.remove()}}}
return{"createBoardFx":pe}};
M["garden"]=()=>{const F=t=>t-Math.floor(t),c=(t,o)=>F(Math.sin(t*127.1+o*311.7)*43758.5453),M=(t,o,e)=>{const n=Math.min(1,Math.max(0,(e-t)/(o-t)));return n*n*(3-2*n)};function u(t,o){let e=F(t*.1031),n=F(o*.1031),s=e;const a=e*(n+33.33)+n*(s+33.33)+s*(e+33.33);return e+=a,n+=a,s+=a,F((e+n)*s)}function L(t,o){const e=Math.floor(t),n=Math.floor(o);let s=t-e,a=o-n;s=s*s*(3-2*s),a=a*a*(3-2*a);const r=u(e,n)+(u(e+1,n)-u(e,n))*s,f=u(e,n+1)+(u(e+1,n+1)-u(e,n+1))*s;return r+(f-r)*a}const H=(t,o)=>.5*L(t,o)+.25*L(t*2.03+7,o*2.03+7)+.125*L(t*4.01+13,o*4.01+13),z=[-.9,-1],R=[4.3,6.6],x=3,I=14,Y=4.2,K=[.8,.6],tt=t=>t*I+c(t,21)*I*.5;function ot(t){for(let o=Math.floor(t/I)-1;o<=Math.floor(t/I);o++){const e=t-tt(o);if(!(e<0||e>Y))return{id:o,age:e,strength:Math.sin(Math.PI*e/Y)**2*(.6+.4*c(o,22))}}return null}function et(t,o){const e=1+.6*o;return[(.09*Math.sin(.37*t)+.05*Math.sin(.83*t+1.3))*e+K[0]*.16*o,(.07*Math.sin(.29*t+.6)+.04*Math.sin(.71*t+2.1))*e+K[1]*.16*o]}const N=.34,O=.5,P=[.6,.8];function nt(t,o,e,n,s){const a=t/N,r=o/N,f=Math.floor(a),p=Math.floor(r);let h=0;for(let l=-1;l<=1;l++)for(let d=-1;d<=1;d++){const g=f+d,i=p+l,v=u(g+9,i+9),y=M(v-.2,v+.1,e*1.15);if(y<=0)continue;const b=u(g+5.1,i+5.1),m=Math.sin(n*(1.5+2*b)+6.2832*b),S=u(g,i)+s*m,J=u(g+17.3,i+17.3)+s*Math.cos(n*(1.3+2*b)+4*b),k=6.2832*u(g+3.7,i+3.7)+s*3*m,D=(.6+.45*b)*y,q=a-g-S,A=r-i-J,$=(q*Math.cos(k)+A*Math.sin(k))/D,Q=-q*Math.sin(k)+A*Math.cos(k);if(Math.abs($)>=1)continue;const B=.05+.16*u(g+7.9,i+7.9);h=Math.max(h,1-M(-B,B,Math.abs(Q)-D*.42*(1-$*$)))}return h}function st(t,o,e,n){const s=t*P[0]+o*P[1],a=-t*P[1]+o*P[0],r=s/1.35/O,f=a/O,p=Math.floor(r),h=Math.floor(f);let l=0;for(let d=-1;d<=1;d++)for(let g=-1;g<=1;g++){const i=p+g,v=h+d;if(u(i+50,v+50)>.42)continue;const y=u(i+46.1,v+46.1),b=u(i+41,v+41)+n*Math.sin(e*(2.1+2*y)+6.2832*y),m=u(i+58.3,v+58.3)+n*Math.cos(e*(1.9+2*y)+4*y),S=.16+.16*y;l=Math.max(l,(1-M(S*.4,S,Math.hypot(r-i-b,f-v-m)))*(.6+.4*y))}return l}function at(t,o,e){if(!(t.fade>0))return 0;const n=o-t.sway[0],s=e-t.sway[1],a=Math.hypot(n-z[0],s-z[1])+(H(n*.8+3,s*.8+3)-.44)*2.4,r=1-M(R[0],R[1],a);if(r<=0)return 0;const f=.05+.08*t.stir,p=M(.3,.6,H(n*1.3+5,s*1.3+5)),h=Math.max(nt(n,s,r*(.35+.9*p),t.t,f),M(.65,1,r)),l=M(.55,1,r),d=l>0?st(n-t.sway[0]*.3,s-t.sway[1]*.3,t.t*1.2,f*1.5):0;return h*(1-d*l)*t.fade}const _=(t,o,e)=>1-at(t,o,e),T=22,G=["brimstone","white","orangeTip"];function U(t,o){return t===0?[-.5,o]:t===1?[o,-.5]:t===2?[8.5,o]:[o,8.5]}function C(t,o){const e=Math.floor(c(t,73)*4),n=(e+2+(c(t,77)<.3?c(t,78)<.5?1:3:0))%4,[s,a]=U(e,1+6*c(t,74)),[r,f]=U(n,1+6*c(t,75)),p=r-s,h=f-a,l=Math.hypot(p,h),d=(c(t,76)-.5)*2.4*Math.sin(Math.PI*o)+.35*Math.sin(Math.PI*3*o+6*c(t,79))*Math.sin(Math.PI*o);return[s+p*o-h/l*d,a+h*o+p/l*d,l]}function rt(t){for(let o=Math.floor(t/T)-1;o<=Math.floor(t/T);o++){if(c(o,71)>.8)continue;const e=o*T+c(o,72)*T*.4,n=.8+.4*c(o,80),s=C(o,0)[2]/n,a=t-e;if(a<0||a>s)continue;const r=a/s,[f,p]=C(o,r),[h,l]=C(o,Math.min(1,r+.02)),[d,g]=C(o,Math.max(0,r-.02)),i=6*c(o,81),v=.1*Math.sin(a*3.1+i)+.05*Math.sin(a*7.3+2*i),y=.1*Math.cos(a*2.7+i)+.05*Math.sin(a*6.1+3*i),b=Math.sin(a*1.9+i)>.55,m=.5+.5*Math.cos(a*Math.PI*2*5.5);return{id:o,age:a,kind:G[Math.floor(c(o,82)*G.length)],x:f+v,y:p+y,heading:Math.atan2(l-g,h-d)+.25*Math.sin(a*2.3+i),open:b?.94:.16+.84*m,height:.45+.22*Math.sin(a*1.3+i)+.08*Math.sin(a*3.7),span:.52+.1*c(o,83)}}return null}const j=[.5,.7];function it(t){const o=ot(t),e=o?o.strength:0,n={t,fade:M(0,x,t),stir:e,breeze:o,sway:et(t,e),butterfly:rt(t)},s=n.butterfly;return s&&(s.sun=_(n,s.x,s.y),s.shadowSun=_(n,s.x+j[0]*s.height,s.y+j[1]*s.height)),n}const ht={t:0,fade:0,stir:0,breeze:null,sway:[0,0],butterfly:null};function ft(){}const lt={still:"/img/boards/garden.webp",textures:{uSun:"/img/boards/garden.webp",uShade:"/img/boards/fx/garden/shade.webp"}},ct=.8,ut={key:{angle:135,sheen:.22,shade:.2},balance:[255,251,241],shadow:{x:.012,y:.017,blur:.016,alpha:.26,color:[30,38,16],contact:{y:.006,blur:.005,alpha:.42}},glow:[255,246,222],tint:[255,249,232],ambient:.03,rim:{color:[255,250,234],width:.036,base:.04},sun:{shade:[167,175,192]}};function dt(t,o){return{uT:t.t,uLive:o?1:0,uFade:t.fade,uSway:[t.sway[0],t.sway[1],t.stir]}}const w=t=>Number.isInteger(t)?`${t}.`:`${t}`,pt=`precision highp float;
varying vec2 v;
uniform sampler2D uSun, uShade;
uniform float uT, uLive, uFade;
uniform vec3 uSway;   // the crown's sway x, y, and the breeze's stir

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }
float fbm(vec2 p){ return .5*vnoise(p) + .25*vnoise(p*2.03 + 7.) + .125*vnoise(p*4.01 + 13.); }

// the shade picture is lit by the window as much as by the sky: tip it to the sky's blue
const vec3 SKY = vec3(.95, .99, 1.07);
const vec2 CROWN = vec2(${w(z[0])}, ${w(z[1])});
const vec2 CROWN_R = vec2(${w(R[0])}, ${w(R[1])});

// the crown's leaves: a pointed oval of shade per cell (twin of leafShapes in gardenScene.js)
float leafShapes(vec2 q, float density, float t, float flutter){
  vec2 g = q / ${w(N)}, c = floor(g);
  float s = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 k = c + vec2(float(i), float(j));
    float h2 = hash12(k + 9.);
    float grow = smoothstep(h2 - .2, h2 + .1, density*1.15);
    if (grow <= 0.) continue;
    float h = hash12(k + 5.1);
    float wob = sin(t*(1.5 + 2.*h) + 6.2832*h);
    vec2 o = vec2(hash12(k) + flutter*wob, hash12(k + 17.3) + flutter*cos(t*(1.3 + 2.*h) + 4.*h));
    float a = 6.2832*hash12(k + 3.7) + flutter*3.*wob;
    float len = (.6 + .45*h)*grow;
    vec2 r = g - k - o;
    float u = (r.x*cos(a) + r.y*sin(a)) / len;
    float w = -r.x*sin(a) + r.y*cos(a);
    if (abs(u) >= 1.) continue;
    float soft = .05 + .16*hash12(k + 7.9);
    s = max(s, 1. - smoothstep(-soft, soft, abs(w) - len*.42*(1. - u*u)));
  }
  return s;
}

// the sun through the gaps: round flecks drawn out along the light (twin of flecks in gardenScene.js)
float flecks(vec2 q, float t, float flutter){
  vec2 g = vec2(dot(q, vec2(.6, .8)) / 1.35, dot(q, vec2(-.8, .6))) / ${w(O)}, c = floor(g);
  float s = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 k = c + vec2(float(i), float(j));
    if (hash12(k + 50.) > .42) continue;
    float h = hash12(k + 46.1);
    vec2 o = vec2(hash12(k + 41.) + flutter*sin(t*(2.1 + 2.*h) + 6.2832*h), hash12(k + 58.3) + flutter*cos(t*(1.9 + 2.*h) + 4.*h));
    float r = .16 + .16*h;
    s = max(s, (1. - smoothstep(r*.4, r, length(g - k - o))) * (.6 + .4*h));
  }
  return s;
}

// how deep in the tree's shade the board is (twin of leafShade in gardenScene.js)
float leafShade(vec2 p){
  if (uFade <= 0.) return 0.;
  vec2 q = p - uSway.xy;
  float d = length(q - CROWN) + (fbm(q*.8 + 3.) - .44)*2.4;
  float crown = 1. - smoothstep(CROWN_R.x, CROWN_R.y, d);
  if (crown <= 0.) return 0.;
  float flutter = .05 + .08*uSway.z;
  float clump = smoothstep(.3, .6, fbm(q*1.3 + 5.));
  float leaves = max(leafShapes(q, crown*(.35 + .9*clump), uT, flutter), smoothstep(.65, 1., crown));
  float inner = smoothstep(.55, 1., crown);
  float sun = inner > 0. ? flecks(q - uSway.xy*.3, uT*1.2, flutter*1.5) : 0.;
  return leaves * (1. - sun*inner) * uFade;
}

void main(){
  vec3 sun = texture2D(uSun, v).rgb;
  vec3 shade = texture2D(uShade, v).rgb * SKY;
  gl_FragColor = vec4(mix(sun, shade, leafShade(v*8.)*${w(ct)}), 1.);
}`,gt={brimstone:{fore:["#f2e27a","#e6d86b"],hind:["#eedd78","#e0d36a"],tip:null,spot:"#e0893c",body:"#6b6236"},white:{fore:["#faf8f0","#e6e4da"],hind:["#f5f3e9","#e2e0d4"],tip:"#4d4d48",spot:"#33332f",body:"#3e3d38"},orangeTip:{fore:["#faf8f0","#e8e6dc"],hind:["#f4f2e6","#e0ded1"],tip:"#ee8a32",spot:"#2f2f2c",body:"#3e3d38"}};function E(t){t.moveTo(.02,-.06),t.bezierCurveTo(.12,-.26,.34,-.34,.5,-.27),t.bezierCurveTo(.52,-.16,.47,-.05,.39,.01),t.bezierCurveTo(.27,.03,.12,.03,.02,0),t.closePath()}function W(t){t.moveTo(.02,-.01),t.bezierCurveTo(.2,-.05,.37,.03,.35,.15),t.bezierCurveTo(.33,.27,.16,.31,.04,.16),t.closePath()}function Z(t){t.ellipse(0,-.03,.026,.17,0,0,Math.PI*2),t.moveTo(.028,-.2),t.arc(0,-.2,.028,0,Math.PI*2)}function X(t,o,e,n,s){t.translate(o,e),t.rotate(n.heading+Math.PI/2);const a=n.span*s*(.92+.16*n.height);t.scale(a,a)}function yt(t,o,e){const n=.3*o.shadowSun;if(n<.01)return;const s=8192;t.save(),t.shadowColor=`rgba(26,34,12,${n.toFixed(3)})`,t.shadowBlur=e*(.02+.05*o.height),t.shadowOffsetX=s,X(t,(o.x+j[0]*o.height)*e-s,(o.y+j[1]*o.height)*e,o,e),t.beginPath();for(const a of[-1,1])t.save(),t.scale(a*Math.max(.3,o.open),1),E(t),W(t),t.restore();Z(t),t.fillStyle="#000",t.fill(),t.restore()}function vt(t,o,e){const n=gt[o.kind],s=1-(.84+.16*o.open)*(.6+.4*o.sun);t.save(),X(t,o.x*e,o.y*e,o,e);for(const a of[-1,1]){t.save(),t.scale(a*o.open,1);for(const[r,[f,p]]of[[W,n.hind],[E,n.fore]]){const h=t.createLinearGradient(0,0,.5,0);h.addColorStop(0,p),h.addColorStop(.3,f),h.addColorStop(1,f),t.beginPath(),r(t),t.fillStyle=h,t.fill()}t.save(),t.beginPath(),E(t),t.clip(),n.tip&&(t.fillStyle=n.tip,t.beginPath(),t.arc(.5,-.27,o.kind==="orangeTip"?.22:.13,0,Math.PI*2),t.fill(),o.kind==="orangeTip"&&(t.fillStyle="#5a5650",t.beginPath(),t.arc(.53,-.28,.07,0,Math.PI*2),t.fill())),t.fillStyle=n.spot,t.beginPath(),t.arc(.25,-.15,.022,0,Math.PI*2),t.fill(),t.restore(),t.beginPath(),E(t),W(t),s>.01&&(t.fillStyle=`rgba(22,30,14,${s.toFixed(3)})`,t.fill()),t.strokeStyle="rgba(70,62,40,0.35)",t.lineWidth=.012,t.stroke(),t.restore()}t.beginPath(),Z(t),t.fillStyle=n.body,t.fill(),t.strokeStyle=n.body,t.lineWidth=.008,t.beginPath();for(const a of[-1,1])t.moveTo(a*.012,-.22),t.quadraticCurveTo(a*.03,-.3,a*.075,-.36);t.stroke(),t.restore()}function bt(t,o,e){o.butterfly&&yt(t,o.butterfly,e)}function Mt(t,o,e){o.butterfly&&vt(t,o.butterfly,e)}const V="/sounds/board-skins/garden",wt={bed:`${V}/bed.mp3`,events:[0,1].map(t=>`${V}/rustle_${t}.mp3`),eventsOf:t=>t.breeze?[{id:t.breeze.id,age:t.breeze.age,x:1.5,gain:.6+.4*c(t.breeze.id,22)}]:[]},mt={id:"garden",assets:lt,shader:pt,uniforms:dt,scene:it,restScene:ht,drawGround:bt,drawFilm:Mt,light:ut,lightsFor:ft,sunAt:_,ambient:wt,fps:30};
return{"SHADER":pt,"ambient":wt,"assets":lt,"default":mt,"drawFilm":Mt,"drawGround":bt,"light":ut,"uniforms":dt}};
M["honeycomb"]=()=>{const j=t=>t-Math.floor(t),i=(t,e)=>j(Math.sin(t*127.1+e*311.7)*43758.5453),x=(t,e,n)=>{const o=Math.min(1,Math.max(0,(n-t)/(e-t)));return o*o*(3-2*o)},U=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);function O(t){return{x:4+2.9*Math.sin(t*.047+.8)+.5*Math.sin(t*.11+2),y:4+2.6*Math.sin(t*.037+2.3)+.4*Math.sin(t*.09+.4)}}const F=[.035,.035],_=[.42,.3],A=9,u=4.2,m=.9,M=1.2,k=2.6,B=u+m+M+k,b=.43,T=.5,J=[[-1,0],[0,-1],[1,0],[0,1]];function K(t){if(i(t,40)>.72)return null;const e=Math.floor(8*i(t,41)),n=Math.floor(8*i(t,42));let o=Math.floor(4*i(t,43));(o===0&&e===0||o===2&&e===7)&&(o=2-o),(o===1&&n===0||o===3&&n===7)&&(o=4-o);const[a,s]=J[o],l=(i(t,44)-.5)*.52,c=t*A+i(t,45)*A*.5;return c+B>1800?null:{id:t,born:c,cx:e+.5-s*l,cy:n+.5+a*l,dx:a,dy:s,r:.05+.018*i(t,46)}}function Q(t){const e=[];for(let n=Math.floor((t-B)/A);n<=Math.floor(t/A);n++){const o=K(n);if(!o||o.born<0)continue;const a=t-o.born;if(a<0||a>=B)continue;let s=b,l=o.r,c=0,h=0;if(a<u)l=o.r*Math.sin(Math.PI/2*(a/u))**.8;else if(a<u+m)s=b+.008*((a-u)/m);else if(a<u+m+M){const r=(a-u-m)/M;s=b+.008+(T-b-.008)*U(r),c=.45*Math.sin(Math.PI*r)}else s=T,h=1-(1-(a-u-m-M)/k)**2;e.push({id:o.id,x:o.cx+o.dx*s,y:o.cy+o.dy*s,r:l,dx:o.dx,dy:o.dy,stretch:c,merge:h})}return e}const v=40,Z=.27,R=1,C=1.2,tt=.38;function $(t,e){return t===0?[-.6,e]:t===1?[e,-.6]:t===2?[8.6,e]:[e,8.6]}function y(t,e){const n=Math.floor(i(t,73)*4),o=(n+2+(i(t,77)<.3?i(t,78)<.5?1:3:0))%4,[a,s]=$(n,1.2+5.6*i(t,74)),[l,c]=$(o,1.2+5.6*i(t,75)),h=l-a,r=c-s,g=Math.hypot(h,r),f=(i(t,76)-.5)*2*Math.sin(Math.PI*e)+.3*Math.sin(Math.PI*2*e+6*i(t,79))*Math.sin(Math.PI*e);return[a+h*e-r/g*f,s+r*e+h/g*f,g]}function V(t){if(i(t,71)>.7)return null;const e=1.2+.4*i(t,80),n=y(t,0)[2]/e,o=t*v+i(t,72)*v*.4,a=1.2+.8*i(t,81),s=i(t,83)<.3;return o+(s?C:0)+n+a>1800?null:{id:t,born:o,cruise:n,linger:a,at:n*(.4+.2*i(t,82)),pair:s,ph:6.2832*i(t,84)}}function z(t,e){const n=t.linger+2*R,o=Math.min(1,Math.max(0,(e-(t.at-R))/n));return e-t.linger*o*o*o*(o*(o*6-15)+10)}function et(t,e,n){const o=e-n*C;if(o<0||o>t.cruise+t.linger)return null;const a=z(t,o)/t.cruise,[s,l]=y(t.id,a),[c,h]=y(t.id,Math.min(1,a+.01)),[r,g]=y(t.id,Math.max(0,a-.01)),f=Math.atan2(h-g,c-r),X=(z(t,o+.05)-z(t,o-.05))/.1,P=Math.min(1,Math.max(0,1-X)),d=t.ph+n*2.1,S=1+1.6*P,L=n?tt*(i(t.id,85)<.5?-1:1):0;return{id:t.id*2+n,x:s-Math.sin(f)*L+S*(.03*Math.sin(o*4.3+d)+.018*Math.sin(o*9.1+2*d)),y:l+Math.cos(f)*L+S*(.03*Math.cos(o*3.7+d)+.018*Math.sin(o*7.9+3*d)),heading:f+.16*Math.sin(o*2.9+d)+.7*P*Math.sin(o*1.3+d),height:.55+.06*Math.sin(o*2.2+d)+.025*Math.sin(o*5.3+2*d),size:Z*(n?.93:1),beat:o*47+d}}function ot(t){const e=[];for(let n=Math.floor(t/v)-1;n<=Math.floor(t/v);n++){const o=V(n);if(!o||o.born<0)continue;const a=t-o.born;for(let s=0;s<=(o.pair?1:0);s++){const l=et(o,a,s);l&&e.push(l)}}return e}function nt(t){for(let e=Math.floor(t/v)-1;e<=Math.floor(t/v);e++){const n=V(e);if(!n||n.born<0)continue;const o=t-n.born;if(o>=0&&o<1)return{id:e,age:o,x:y(e,.5)[0],pair:n.pair}}return null}const D=[.42,.58];function at(t){const e=x(0,3,t)*x(1800,1797,t);return{t,fade:e,light:O(t),beads:Q(t),bees:ot(t),buzz:nt(t)}}const st={t:0,fade:0,light:O(0),beads:[],bees:[],buzz:null},it=.5;function ht(t,e,n,o){const a=Math.hypot(t.light.x-e-.5,t.light.y-n-.5);o(t.light.x,t.light.y,.7*t.fade*(a/Math.hypot(a,it)),2.4,!1)}const rt={still:"/img/boards/honeycomb.webp",textures:{uBoard:"/img/boards/honeycomb.webp",uAux:"/img/boards/fx/honeycomb/map.webp"}},lt={key:{angle:135,sheen:.22,shade:.18},balance:[255,249,238],shadow:{x:.01,y:.014,blur:.016,alpha:.24,color:[74,38,6],contact:{y:.006,blur:.005,alpha:.42}},glow:[255,206,120],tint:[255,236,200],ambient:.04,rim:{color:[255,222,160],width:.036,base:.04}};function ct(t,e){const n={uT:t.t,uLive:e?1:0,uFade:t.fade,uLight:[t.light.x,t.light.y,2.6]},o=t.beads.slice(-2);for(let a=0;a<2;a++){const s=o[a];n[`uBeadA${a}`]=s?[s.x,s.y,s.r]:[0,0,0],n[`uBeadB${a}`]=s?[s.dx*(1+s.stretch),s.dy*(1+s.stretch),s.merge]:[1,0,0]}return n}const w=t=>Number.isInteger(t)?`${t}.`:`${t}`,Y=(()=>{const t=[-6.5,-6.5,7],e=Math.hypot(...t),n=[t[0]/e,t[1]/e,t[2]/e+1],o=Math.hypot(...n);return n.map(a=>a/o)})(),dt=Y[2]**12,ft=`precision highp float;
varying vec2 v;
uniform sampler2D uBoard, uAux;
uniform float uT, uLive, uFade;
uniform vec3 uLight;            // the warm light: x, y over the board, its height (squares)
uniform vec3 uBeadA0, uBeadA1;  // a bead of honey: x, y, radius (0: none)
uniform vec3 uBeadB0, uBeadB1;  // the way it slips (its length 1 + its stretch), how far it has run into the seam

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

const vec3 HW = vec3(${Y.map(t=>t.toFixed(5)).join(", ")});   // half way to the key light, up left
const vec3 HONEY = vec3(1., .8, .52);         // what a bead's honey lets through
const vec3 SHINE = vec3(1., .95, .84);        // the light's colour on honey
const vec3 AMBER = vec3(.11, .065, .01);      // the warm light through the amber
const vec3 WAX = vec3(.045, .035, .012);      // and through the wax

// a seam's flow (twin of flowLine in honeycombScene.js): signed speed, swell length, phase
vec3 flowLine(float i, float across){
  float o = across > .5 ? 0. : .5, n = i + 1.;
  float r0 = fract(n*.6180339887 + o), r1 = fract(n*.7548776662 + o + .1);
  float r2 = fract(n*.569840291 + o + .2), r3 = fract(n*.8191725134 + o + .3);
  return vec3((r0 < .5 ? -1. : 1.)*(${w(F[0])} + ${w(F[1])}*r1), ${w(_[0])} + ${w(_[1])}*r2, r3);
}
// the slope of the honey's swells on seam i at s along it, -1..1: they ride
// the flow, and come and go along the seam in groups
float swell(vec3 F, float i, float s, float t){
  float x = s - F.x*t;
  float amp = .2 + .8*vnoise(vec2(x*1.1 + i*3.7, i*5.3));
  return cos(x*6.2832/F.y + 6.2832*F.z)*amp;
}

// a bead of honey at p: its height's slope (x, y), its height 0..1 (z) and how much of it shows (w)
vec4 beadAt(vec2 p, vec3 A, vec3 B){
  if (A.z <= 0.) return vec4(0.);
  vec2 q = p - A.xy;
  float len = length(B.xy);
  vec2 d = B.xy/len, e = vec2(-d.y, d.x);
  float m = B.z;
  // it spreads along the seam and flattens as it runs into it
  float ra = A.z*(1. + 1.4*m), rd = A.z*len*(1. - .3*m);
  float u = dot(q, e)/ra, w = dot(q, d)/rd;
  float dd = u*u + w*w;
  if (dd >= 1.) return vec4(0.);
  float flat_ = 1. - .85*m;
  vec2 g = -.8*A.z*flat_*(u/ra*e + w/rd*d)/sqrt(max(1. - dd, .03));
  return vec4(g, sqrt(1. - dd)*flat_, (1. - smoothstep(.78, 1., dd))*(1. - m*m));
}
// its soft shadow, down right of it
float beadShadow(vec2 p, vec3 A, vec3 B){
  if (A.z <= 0.) return 0.;
  vec2 q = p - A.xy - vec2(.28, .38)*A.z;
  return .13*exp(-dot(q, q)/(A.z*A.z))*(1. - B.z);
}

void main(){
  vec2 p = v*8.;
  vec3 col = texture2D(uBoard, v).rgb;
  float k = uFade*uLive;
  if (k > 0.) {
    vec3 a = texture2D(uAux, v).rgb;
    vec2 ld = p - uLight.xy;
    float near = exp(-dot(ld, ld)/${w(2.3*2.3)});
    // seen straight down, a light above shines back where a surface faces half way to it
    vec3 H = normalize(normalize(vec3(-ld, uLight.z)) + vec3(0., 0., 1.));
    // the light through the amber and the wax, from the middle of each cell,
    // and its gleam on the honey in the amber cells right under it
    float h2 = H.z*H.z, h4 = h2*h2, h8 = h4*h4, h16 = h8*h8, h32 = h16*h16, h64 = h32*h32, h128 = h64*h64;
    col += (AMBER*a.g + WAX*a.b)*near*k + SHINE*a.g*a.g*h128*h128*.12*k;
    // the honey in the seams: its swells, sliding along with the flow
    if (a.r > .004) {
      vec2 f = fract(p);
      float dV = min(f.x, 1. - f.x), dH = min(f.y, 1. - f.y);
      float lh = floor(p.y + .5), lv = floor(p.x + .5);
      float kH = clamp((dV - dH)*12. + .5, 0., 1.);   // 1 in a seam across, 0 in one down
      vec2 g = mix(vec2(0., swell(flowLine(lv, 0.), lv, p.y, uT)), vec2(swell(flowLine(lh, 1.), lh, p.x, uT), 0.), kH) * .2;
      vec3 n = normalize(vec3(-g, 1.));
      float nh = max(dot(n, H), 0.);
      float n2 = nh*nh, n4 = n2*n2, n8 = n4*n4, n16 = n8*n8, n32 = n16*n16, n64 = n32*n32, n128 = n64*n64;
      float nw = max(dot(n, HW), 0.), w2 = nw*nw, w4 = w2*w2, w8 = w4*w4;
      // the window's soft sheen on the swells (none on a flat surface), and the warm light's glints
      float sheen = w8*w4 - ${dt.toFixed(5)};
      col += SHINE*(sheen*.12 + n128*.3)*a.r*k;
    }
  }
  // the beads: the board seen through each, drawn in toward its middle,
  // deeper amber where it is thick, the window's highlight up left on it and
  // the light it gathers on its far side
  vec4 b0 = beadAt(p, uBeadA0, uBeadB0), b1 = beadAt(p, uBeadA1, uBeadB1);
  col *= 1. - beadShadow(p, uBeadA0, uBeadB0) - beadShadow(p, uBeadA1, uBeadB1);
  vec4 b = b0.w > b1.w ? b0 : b1;
  vec3 A = b0.w > b1.w ? uBeadA0 : uBeadA1;
  if (b.w > 0.) {
    vec3 under = texture2D(uBoard, v - (p - A.xy)*.35*b.z/8.).rgb;
    vec3 n = normalize(vec3(-b.xy, 1.));
    float s = max(dot(n, HW), 0.), s2 = s*s, s4 = s2*s2, s8 = s4*s4, s16 = s8*s8, s32 = s16*s16;
    vec2 c = (p - A.xy)/A.z - vec2(.3, .4);
    vec3 drop = under*mix(vec3(1.), HONEY, b.z*.7)*(1. - .2*smoothstep(.45, 0., b.z));
    drop += SHINE*s32*.75 + vec3(.16, .11, .04)*exp(-dot(c, c)/.1)*b.z;
    col = mix(col, drop, b.w);
  }
  gl_FragColor = vec4(col, 1.);
}`,E=[244,188,40],N=[46,32,20],W=[238,243,250];function q(t,e,n,o,a){t.translate(n,o),t.rotate(e.heading);const s=e.size*a*(.92+.16*e.height);t.scale(s,s)}function ut(t,e,n){t.save(),t.translate(.08,.1*e),t.rotate(e*(Math.PI/2+n)),t.ellipse(.2,0,.21,.13,0,0,Math.PI*2),t.restore()}const I=.25,H=.95,p=(t,e)=>`rgba(${t[0]},${t[1]},${t[2]},${e.toFixed(3)})`,gt=(t,e)=>t.map(n=>Math.round(n+(255-n)*e)),pt=(t,e)=>t.map(n=>Math.round(n*(1-e)));function mt(t,e,n){t.save(),q(t,e,e.x*n,e.y*n,n);const o=Math.cos(e.heading),a=Math.sin(e.heading),s=-.6*o-.8*a,l=.6*a-.8*o;t.save(),t.beginPath(),t.ellipse(-.06,0,.4,.25,0,0,Math.PI*2);const c=t.createRadialGradient(-.06+s*.16,l*.1,.02,-.06,0,.42);c.addColorStop(0,p(gt(E,.5),1)),c.addColorStop(.5,p(E,1)),c.addColorStop(1,p(pt(E,.3),1)),t.fillStyle=c,t.fill(),t.clip(),t.fillStyle=p(N,.94);for(const r of[-.02,-.2])t.beginPath(),t.ellipse(r,0,.05,.3,0,0,Math.PI*2),t.fill();t.beginPath(),t.ellipse(-.47,0,.1,.26,0,0,Math.PI*2),t.fill(),t.restore(),t.beginPath(),t.arc(.37,0,.13,0,Math.PI*2),t.fillStyle=p(N,1),t.fill();const h=.04*Math.sin(e.beat);for(const r of[-1,1]){t.beginPath(),t.moveTo(.08,.1*r),t.arc(.08,.1*r,.4,r*(Math.PI/2+I),r*(Math.PI/2+H),r<0),t.closePath(),t.fillStyle=p(W,.16),t.fill();for(const[g,f]of[[I+h,.5],[H-h,.42]])t.beginPath(),ut(t,r,g),t.fillStyle=p(W,f),t.fill()}t.restore()}function vt(t,e,n){const a=(e.x+D[0]*e.height)*n-8192,s=(e.y+D[1]*e.height)*n;for(const[l,c]of[[.1,!1],[.22,!0]]){if(t.save(),t.shadowColor=`rgba(74,38,6,${l})`,t.shadowBlur=n*(.02+.05*e.height),t.shadowOffsetX=8192,q(t,e,a,s,n),t.beginPath(),c)t.ellipse(-.06,0,.4,.25,0,0,Math.PI*2),t.moveTo(.5,0),t.arc(.37,0,.13,0,Math.PI*2);else for(const h of[-1,1])t.moveTo(.08,.1*h),t.arc(.08,.1*h,.4,h*(Math.PI/2+I),h*(Math.PI/2+H),h<0),t.closePath();t.fillStyle="#000",t.fill(),t.restore()}}function wt(t,e,n){for(const o of e.bees)vt(t,o,n)}function yt(t,e,n){for(const o of e.bees)mt(t,o,n)}const G="/sounds/board-skins/honeycomb",bt={bed:`${G}/bed.mp3`,events:[0,1].map(t=>`${G}/buzz_${t}.mp3`),eventsOf:t=>t.buzz?[{id:t.buzz.id,age:t.buzz.age,x:t.buzz.x,gain:.6+.25*i(t.buzz.id,86)}]:[]},Mt={id:"honeycomb",assets:rt,shader:ft,uniforms:ct,scene:at,restScene:st,drawGround:wt,drawFilm:yt,light:lt,lightsFor:ht,ambient:bt,fps:30};
return{"SHADER":ft,"ambient":bt,"assets":rt,"default":Mt,"drawFilm":yt,"drawGround":wt,"light":lt,"uniforms":ct}};
M["jungle"]=()=>{const b=t=>t-Math.floor(t),m=(t,n)=>b(Math.sin(t*127.1+n*311.7)*43758.5453),P=t=>Math.min(1,Math.max(0,t)),c=(t,n,a)=>{const o=P((a-t)/(n-t));return o*o*(3-2*o)};function y(t,n){let a=b(t*.1031),o=b(n*.1031),e=a;const r=a*(o+33.33)+o*(e+33.33)+e*(a+33.33);return a+=r,o+=r,e+=r,b((a+o)*e)}const x=[{kind:"monstera",x:-1.4,y:-1,angle:.62,len:4.3,soft:.08,dark:.95,sway:.03,period:9.3,seed:3},{kind:"palm",x:9.7,y:.2,angle:Math.PI-.45,len:5.4,bend:.06,soft:.1,dark:.9,sway:.024,period:9.1,seed:7},{kind:"banana",x:-1,y:9.3,angle:-.78,len:4.6,soft:.09,dark:.92,sway:.028,period:10.6,seed:11},{kind:"monstera",x:9.3,y:9,angle:Math.PI+.7,len:3,soft:.07,dark:.95,sway:.035,period:8.4,seed:5}],k=1.5,j=4,E=17,D=5,N=t=>t*E+m(t,21)*E*.5;function O(t){for(let n=Math.floor(t/E)-1;n<=Math.floor(t/E);n++){const a=t-N(n);if(!(a<0||a>D))return{id:n,age:a,strength:Math.sin(Math.PI*a/D)**2*(.6+.4*m(n,22))}}return null}function H(t,n){return x.map((a,o)=>{const e=2*Math.PI/a.period,r=6.2832*m(o,23),s=.65*Math.sin(e*t+r)+.35*Math.sin(2.3*e*t+1.7*r+1);return a.sway*s*(1+.8*n)+(o%2?-1:1)*.02*n})}function Y(t,n,a,o){const e=Math.abs(n);let r=t>0&&t<.34?1-c(-a,a,e-.012):0;const s=(t-.3)/.7;if(s<-.1||s>1.08)return r;const l=.34*Math.sin(Math.PI*P((s+.1)/1.12))**.62;let f=1-c(-a,a,Math.max(e-l,(s-1.02)*.7));if(f*=c(-a,a,e-(.06-s)*.9),f<=0)return r;const u=e/Math.max(l,1e-4),h=(s-u*.3)*7.5,d=Math.floor(h),p=n>0?1:0,S=Math.abs(b(h+.5)-.5)*.0933,w=y(Math.round(h)+p*31,o)<.82?c(.42,.7,u)*(s>.06&&s<.94?1:0):0;if(f*=1-w*(1-c(-a,a,S-.004-.008*u)),s>.12&&s<.82&&y(d+p*17,o+1)<.7){const A=Math.abs(b(h)-.5)*.0933,L=e-.27*l,$=Math.hypot(A/.018,L/(.06*l+1e-4))-1;f*=c(-a,a,$*Math.min(.018,.06*l))}return Math.max(r,f)}const v=10;function q(t,n,a,o,e){const r=n-o*t*t,s=Math.abs(r);let l=t>0&&t<1.02?1-c(-a,a,s-.009*(1.5-t)):0;const f=r>0?29:0,u=Math.floor((t-s*(1+.9*s))*v+.5);for(let h=-1;h<=1;h++){const d=u+h,p=y(d+f,e),S=.85+.35*y(d+f,e+2),w=(.25+.1*p)*Math.sin(Math.PI*P((d/v-.06)/.96))**.5;if(w<.01||s>w+a)continue;const A=(t-s*(S+.9*s))*v,L=Math.min(1,s/w),$=S+1.8*s,B=Math.abs(A-d-(p-.5)*.25)/v/Math.sqrt(1+$*$);l=Math.max(l,(1-c(-a,a,B-.019*(1-L)**.6))*(1-c(w-a,w+a,s)))}return l*(1-.45*c(.55,1.15,t))}function C(t,n,a,o){const e=Math.abs(n);let r=t>0&&t<.24?1-c(-a,a,e-.018):0;const s=(t-.2)/.8;if(s<0||s>1.06)return r;const l=.19*Math.sin(Math.PI*P(s))**.35;let f=1-c(-a,a,Math.max(e-l,(s-1)*.8));const u=e/Math.max(l,1e-4),h=(s-u*.06)*14;if(y(Math.round(h)+(n>0?17:0),o)<.3){const d=Math.abs(b(h+.5)-.5)*.0571;f*=1-c(.1,.25,u)*(1-c(-a,a,d-.002-.008*u))}return Math.max(r,f)}function U(t,n,a,o){const e=a-t.x,r=o-t.y;if(e*e+r*r>t.len*t.len*1.6)return 0;const s=t.angle+n,l=Math.cos(s),f=Math.sin(s),u=(e*l+r*f)/t.len,h=(-e*f+r*l)/t.len,d=t.soft/t.len;return(t.kind==="monstera"?Y(u,h,d,t.seed):t.kind==="palm"?q(u,h,d,t.bend,t.seed):C(u,h,d,t.seed))*t.dark}function V(t,n,a){if(!(t.fade>0))return 0;let o=0;for(let e=0;e<x.length;e++)o=Math.max(o,U(x[e],t.sway[e],n,a));return o*t.fade}const I=120,g=12,F=30,z=.5;function W(t){return t<0||m(t,31)>.8?null:t*I+40+m(t,32)*60}function G(t){for(let n=Math.floor(t/I)-1;n<=Math.floor(t/I);n++){const a=W(n);if(a===null)continue;const o=t-a;if(!(o<-5||o>g+F))return{id:n,age:o,rain:o>0&&o<g?Math.sin(Math.PI*o/g)**2:0,cloud:c(-5,1,o)*(1-c(g-3,g+6,o)),wet:c(0,g*.6,o)*(1-c(g,g+F,o))}}return null}function Z(t,n){const a=Math.abs(t-Math.floor(t)-.5)-.28,o=Math.abs(n-Math.floor(n)-.5)-(.43-.15);return Math.hypot(Math.max(a,0),Math.max(o,0))+Math.min(Math.max(a,o),0)-.15<0}const J=48,R=.8;function K(t){const n=[];if(!t||t.age<=0)return n;for(let a=0;a<J;a++){const o=t.id*1e3+a,e=g*(m(o,41)+m(o,42)+m(o,47))/3,r=t.age-e;if(r<0)continue;const s=.2+7.6*m(o,43),l=.2+7.6*m(o,44),f=Z(s,l),u=f&&m(o,45)<.8?12+10*m(o,46):0,h=r<R?r/R:null,d=r<u?(.03+.018*m(o,48))*Math.sqrt(1-(r/u)**2):0,p=f?0:1-c(0,4,r);h===null&&d===0&&p<=0||n.push({id:o,x:s,y:l,age:r,ring:h,bead:d,spot:p})}return n}function Q(t){const n=O(t),a=n?n.strength:0,o=G(t),e={t,fade:c(k,k+j,t),stir:a,breeze:n,sway:H(t,a),shower:o,cloud:o?o.cloud:0,wet:o?o.wet:0,rain:o?o.rain:0,mist:c(k,k+j*1.5,t)*(1+.6*(o?o.wet:0)),drops:[]};return e.drops=K(o),e}const X={t:0,fade:0,stir:0,breeze:null,sway:x.map(()=>0),shower:null,cloud:0,wet:0,rain:0,mist:0,drops:[]},T=(t,n,a)=>1-Math.max(V(t,n,a),t.cloud*z);function tt(){}const at={still:"/img/boards/jungle.webp",textures:{uSun:"/img/boards/jungle.webp",uShade:"/img/boards/fx/jungle/shade.webp",uLow:"/img/boards/fx/jungle/low.webp"}},ot=.7,nt=[.95,1.02,.95],st={key:{angle:135,sheen:.2,shade:.2},balance:[253,254,244],shadow:{x:.012,y:.016,blur:.016,alpha:.26,color:[18,40,22],contact:{y:.006,blur:.005,alpha:.42}},glow:[238,252,226],tint:[250,255,238],ambient:.03,rim:{color:[242,255,232],width:.036,base:.04},sun:{shade:[172,189,181]}};function et(t,n){const a=t.sway;return{uT:t.t,uLive:n?1:0,uSwayA:[a[0],a[1],a[2]],uSwayB:[a[3],a[4]??0,a[5]??0],uLight:[t.fade,t.cloud,t.wet],uMist:t.mist}}const i=t=>{const n=Number.isInteger(t)?`${t}.`:`${+t.toFixed(6)}`;return n.includes(".")||n.includes("e")?n:`${n}.`},rt=t=>`vec3(${t.map(i).join(", ")})`,lt=["uSwayA.x","uSwayA.y","uSwayA.z","uSwayB.x","uSwayB.y","uSwayB.z"],it=(t,n)=>{const a=t.kind==="monstera"?`monstera(u, w, ${i(t.soft/t.len)}, ${i(t.seed)})`:t.kind==="palm"?`palm(u, w, ${i(t.soft/t.len)}, ${i(t.bend)}, ${i(t.seed)})`:`banana(u, w, ${i(t.soft/t.len)}, ${i(t.seed)})`;return`  d = p - vec2(${i(t.x)}, ${i(t.y)});
  if (dot(d, d) < ${i(t.len*t.len*1.6)}) {
    a = ${i(t.angle)} + ${lt[n]}; ca = cos(a); sa = sin(a);
    u = (d.x*ca + d.y*sa) / ${i(t.len)}; w = (-d.x*sa + d.y*ca) / ${i(t.len)};
    s = max(s, ${a} * ${i(t.dark)});
  }`},ct=`precision highp float;
varying vec2 v;
uniform sampler2D uSun, uShade, uLow;
uniform float uT, uLive, uMist;
uniform vec3 uSwayA, uSwayB;   // each leaf's swing from its rest (radians)
uniform vec3 uLight;           // the leaves' shade fading in, the cloud, the rain's wet

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

// ---- the leaves' shadows (twins of monstera, palm, banana in jungleScene.js)
float monstera(float u, float v, float k, float seed){
  float av = abs(v);
  float c = (u > 0. && u < .34) ? 1. - smoothstep(-k, k, av - .012) : 0.;
  float s = (u - .3) / .7;
  if (s < -.1 || s > 1.08) return c;
  float w = .34 * pow(max(sin(3.14159265 * clamp((s + .1) / 1.12, 0., 1.)), 0.), .62);
  float blade = 1. - smoothstep(-k, k, max(av - w, (s - 1.02) * .7));
  blade *= smoothstep(-k, k, av - (.06 - s) * .9);
  if (blade <= 0.) return c;
  float r = av / max(w, 1e-4);
  float g = (s - r * .3) * 7.5;
  float n = floor(g);
  float side = v > 0. ? 1. : 0.;
  float f = abs(fract(g + .5) - .5) * .0933;
  float slit = hash12(vec2(floor(g + .5) + side * 31., seed)) < .82 ? smoothstep(.42, .7, r) * ((s > .06 && s < .94) ? 1. : 0.) : 0.;
  blade *= 1. - slit * (1. - smoothstep(-k, k, f - .004 - .008 * r));
  if (s > .12 && s < .82 && hash12(vec2(n + side * 17., seed + 1.)) < .7) {
    float hx = abs(fract(g) - .5) * .0933;
    float hy = av - .27 * w;
    float d = length(vec2(hx / .018, hy / (.06 * w + 1e-4))) - 1.;
    blade *= smoothstep(-k, k, d * min(.018, .06 * w));
  }
  return max(c, blade);
}
float palm(float u, float v, float k, float bend, float seed){
  float vv = v - bend * u * u;
  float av = abs(vv);
  float c = (u > 0. && u < 1.02) ? 1. - smoothstep(-k, k, av - .009 * (1.5 - u)) : 0.;
  float side = vv > 0. ? 29. : 0.;
  float n0 = floor((u - av * (1. + .9 * av)) * ${i(v)} + .5);
  for (int i = -1; i <= 1; i++) {
    float n = n0 + float(i);
    float h = hash12(vec2(n + side, seed));
    float slant = .85 + .35 * hash12(vec2(n + side, seed + 2.));
    float span = (.25 + .1 * h) * pow(max(sin(3.14159265 * clamp((n / ${i(v)} - .06) / .96, 0., 1.)), 0.), .5);
    if (span < .01 || av > span + k) continue;
    float g = (u - av * (slant + .9 * av)) * ${i(v)};
    float along = min(1., av / span);
    float sl = slant + 1.8 * av;
    float f = abs(g - n - (h - .5) * .25) / ${i(v)} / sqrt(1. + sl * sl);
    c = max(c, (1. - smoothstep(-k, k, f - .019 * pow(max(1. - along, 0.), .6))) * (1. - smoothstep(span - k, span + k, av)));
  }
  return c * (1. - .45 * smoothstep(.55, 1.15, u));
}
float banana(float u, float v, float k, float seed){
  float av = abs(v);
  float c = (u > 0. && u < .24) ? 1. - smoothstep(-k, k, av - .018) : 0.;
  float s = (u - .2) / .8;
  if (s < 0. || s > 1.06) return c;
  float w = .19 * pow(max(sin(3.14159265 * clamp(s, 0., 1.)), 0.), .35);
  float blade = 1. - smoothstep(-k, k, max(av - w, (s - 1.) * .8));
  float r = av / max(w, 1e-4);
  float g = (s - r * .06) * 14.;
  if (hash12(vec2(floor(g + .5) + (v > 0. ? 17. : 0.), seed)) < .3) {
    float f = abs(fract(g + .5) - .5) * .0571;
    blade *= 1. - smoothstep(.1, .25, r) * (1. - smoothstep(-k, k, f - .002 - .008 * r));
  }
  return max(c, blade);
}

// how deep in the leaves' shade the board is (twin of canopy in jungleScene.js)
float canopy(vec2 p){
  float s = 0., a, ca, sa, u, w;
  vec2 d;
${x.map(it).join(`
`)}
  return s;
}

// the mist: two soft layers drifting across at their own speeds
float mist(vec2 p, float t){
  vec2 q = p * .45 + vec2(t * .045, t * .012);
  float n = vnoise(q) * .62 + vnoise(q * 2.3 + vec2(-t * .03, t * .02) + 7.3) * .38;
  return smoothstep(.42, .85, n);
}

void main(){
  vec2 p = v*8.;
  vec3 sun = texture2D(uSun, v).rgb;
  vec3 sh = texture2D(uShade, v).rgb * ${rt(nt)};
  float low = texture2D(uLow, v).r;
  float leaf = uLight.x > 0. ? canopy(p) * uLight.x : 0.;
  float shade = max(leaf, uLight.y * ${i(z)});
  vec3 col = mix(sun, sh, shade * ${i(ot)});
  // the rain darkens the soil in the seams, the plates barely
  col *= 1. - uLight.z * (.2 * low + .04 * (1. - low));
  if (uMist > 0.) {
    float m = mist(p, uT);
    float a = m * m * (low * .24 + .025) * uMist;
    col = mix(col, vec3(.86, .93, .89) * (.82 + .18 * (1. - shade)), a);
  }
  gl_FragColor = vec4(col, 1.);
}`,M=Math.PI*2;function ht(t,n,a){if(n.drops.length)for(const o of n.drops){const e=o.x*a,r=o.y*a;if(o.spot>.01&&(t.fillStyle=`rgba(22,14,8,${(.32*o.spot).toFixed(3)})`,t.beginPath(),t.arc(e,r,.032*a,0,M),t.fill()),o.bead>0){const s=o.bead*a,l=T(n,o.x,o.y);t.fillStyle="rgba(14,38,18,0.2)",t.beginPath(),t.arc(e+.2*s,r+.24*s,s,0,M),t.fill(),t.fillStyle="rgba(236,250,236,0.16)",t.beginPath(),t.arc(e,r,s*.94,0,M),t.fill(),t.fillStyle=`rgba(255,255,236,${(.08+.2*l).toFixed(3)})`,t.beginPath(),t.arc(e+.32*s,r+.34*s,s*.34,0,M),t.fill(),t.fillStyle=`rgba(255,255,250,${(.3+.6*l).toFixed(3)})`,t.beginPath(),t.arc(e-.34*s,r-.36*s,s*.28,0,M),t.fill()}if(o.ring!==null){const s=o.ring;t.strokeStyle=`rgba(236,248,238,${(.42*(1-s)**2).toFixed(3)})`,t.lineWidth=.011*a,t.beginPath(),t.arc(e,r,(.02+.15*s**.6)*a,0,M),t.stroke()}}}function ft(){}const _="/sounds/board-skins/jungle",ut={bed:`${_}/bed.mp3`,events:[0,1].map(t=>`${_}/shower_${t}.mp3`),eventsOf:t=>t.shower&&t.shower.age>=0?[{id:t.shower.id,age:t.shower.age,x:4,gain:.8}]:[]},dt={id:"jungle",assets:at,shader:ct,uniforms:et,scene:Q,restScene:X,drawGround:ht,drawFilm:ft,light:st,lightsFor:tt,sunAt:T,ambient:ut,fps:24};
return{"SHADER":ct,"ambient":ut,"assets":at,"default":dt,"drawFilm":ft,"drawGround":ht,"light":st,"uniforms":et}};
M["lagoon"]=()=>{const y=t=>t-Math.floor(t),h=(t,e)=>y(Math.sin(t*127.1+e*311.7)*43758.5453);function x(t){return h(t,60)>.75?null:{id:t,born:t*9+h(t,61)*9*.5,horizontal:h(t,62)<.5,line:1+Math.floor(7*h(t,63)),dir:h(t,64)<.5?1:-1,count:3+Math.floor(3*h(t,65)),speed:2.4+h(t,66)}}function M(t){const e=[];for(let s=Math.floor(t/9)-1;s<=Math.floor(t/9);s++){const o=x(s);if(!o)continue;const a=t-o.born,l=(9+o.count*.24)/o.speed+.6;if(a<0||a>l)continue;const i=o.speed*a+.28*Math.sin(a*5.5);for(let r=0;r<o.count;r++){const n=s*8+r,c=-.5+i-r*.24-.05*h(n,67);if(c<-.6||c>8.6)continue;const g=o.dir>0?c:8-c,p=.014*(h(n,68)-.5)+.006*Math.sin(a*3+r);e.push({id:n,x:o.horizontal?g:o.line+p,y:o.horizontal?o.line+p:g,angle:o.horizontal?o.dir>0?0:Math.PI:o.dir>0?Math.PI/2:-Math.PI/2,len:.19+.05*h(n,69),wiggle:a*(14+4*h(n,70))+r})}}return e}function P(t,e,s){return .5+.5*Math.sin(t*1.7+e*2.1+s*1.3)*Math.sin(t*1.1-e*1.7+s*2.3)}function O(t){return{t,fish:M(t)}}const E={t:0,fish:[]};function S(t,e,s,o){for(const[a,l]of[[e+.5,s],[e+1,s+.5],[e+.5,s+1],[e,s+.5]])o(a,l,.18+.3*P(t.t,a,l),.5,!1)}const w="/img/boards/fx/lagoon",m={still:"/img/boards/lagoon.webp",textures:{uWater:`${w}/water.webp`,uPlates:`${w}/plates.webp`}},C={key:{angle:135,sheen:.22,shade:.18},balance:[250,253,255],shadow:{x:.01,y:.014,blur:.016,alpha:.24,color:[10,44,52],contact:{y:.006,blur:.005,alpha:.42}},glow:[180,240,236],tint:[228,248,246],ambient:.05,rim:{color:[214,250,246],width:.036,base:.05}};function I(t,e){return{uT:t.t,uLive:e?1:0}}const v={scale:.36,speed:.35,gain:.32,color:[.85,1,.97]},d=t=>Number.isInteger(t)?`${t}.`:`${t}`,L=`precision highp float;
varying vec2 v;
uniform sampler2D uWater, uPlates;
uniform float uT, uLive;

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

// water caustics (after Dave Hoskins' tileable water caustic; twin of caustics.py:
// offset -20 for float32, the intensity constant .0625 to match it)
float caustic(vec2 p, float t){
  float tt = t*${d(v.speed)} + 23.;
  vec2 q = mod(p*${d(v.scale)}*6.28318530718, 6.28318530718) - 20.;
  vec2 i = q;
  float c = 1.;
  for (int n = 0; n < 5; n++) {
    float tn = tt * (1. - 3.5/float(n + 1));
    i = q + vec2(cos(tn - i.x) + sin(tn + i.y), sin(tn - i.y) + cos(tn + i.x));
    c += 1./length(vec2(q.x/(sin(i.x + tn)/.0625), q.y/(cos(i.y + tn)/.0625)));
  }
  c /= 5.;
  c = 1.17 - pow(c, 1.4);
  float a = abs(c); a = a*a; a = a*a;
  return a*a;
}

// the sun glinting on the ripples: a sparkle here and there, each on its own beat
vec3 glints(vec2 p, float t){
  vec2 g = p / .06, c = floor(g);
  if (hash12(c) > .22) return vec3(0.);
  vec2 f = fract(g) - .5 - (vec2(hash12(c + 3.1), hash12(c + 5.7)) - .5)*.6;
  float tw = sin(t*(1.6 + 2.4*hash12(c + 9.2)) + 6.2832*hash12(c + 1.3));
  tw = tw > 0. ? tw*tw*tw*tw*tw*tw : 0.;
  return vec3(1.) * exp(-dot(f, f)/.012) * tw * .7;
}

void main(){
  vec2 p = v*8.;
  float t = uT*uLive;
  // the bottom wavers a little through the moving surface
  vec2 wob = (vec2(vnoise(p*1.6 + t*.13), vnoise(p*1.6 - t*.11 + 4.)) - .5) * .003 * uLive;
  vec3 water = texture2D(uWater, v + wob).rgb;
  // caustics only where the sun reaches the sand, not in the slabs' shadows
  float lit = smoothstep(.25, .6, dot(water, vec3(.3, .55, .15)));
  water += vec3(${v.color.map(d).join(", ")}) * min(caustic(p, t), 1.2) * ${d(v.gain)} * lit;
  water += glints(p, t) * lit * uLive;
  vec4 P = texture2D(uPlates, v);
  gl_FragColor = vec4(mix(water, P.rgb, P.a), 1.);
}`;let u=null,f=null;function T(){return u?u.complete&&u.naturalWidth?u:null:(typeof Image>"u"||(u=new Image,u.decoding="async",u.src=m.textures.uPlates),null)}function $(t,e,s){const o=e*.24,a=[],l=10;for(let n=0;n<=l;n++){const c=n/l,g=(c-.55)*e,p=Math.sin(s-c*3)*e*.09*(1-c)**1.5,b=o*.5*Math.sin(Math.PI*Math.min(1,c*1.15))**.7;a.push([g,p,b])}t.beginPath();const[i,r]=a[0];t.moveTo(i-e*.12,r-o*.55),t.lineTo(i+e*.02,r),t.lineTo(i-e*.12,r+o*.55);for(const[n,c,g]of a)t.lineTo(n,c+g);for(let n=a.length-1;n>=0;n--)t.lineTo(a[n][0],a[n][1]-a[n][2]);t.closePath()}function H(t,e,s){if(!e.fish.length)return;const o=T();if(!o)return;const a=t.canvas.width,l=t.canvas.height;(!f||f.width!==a||f.height!==l)&&(f=document.createElement("canvas"),f.width=a,f.height=l);const i=f.getContext("2d");i.clearRect(0,0,a,l);for(const r of["shadow","fish"])for(const n of e.fish){i.save();const c=r==="shadow"?.05:0;i.translate((n.x+.5*c)*s,(n.y+.7*c)*s),i.rotate(n.angle),$(i,n.len*s,n.wiggle),i.fillStyle=r==="shadow"?"rgba(10,52,58,0.3)":"rgba(22,48,60,0.85)",i.fill(),i.restore()}i.globalCompositeOperation="destination-out",i.drawImage(o,0,0,a,l),i.globalCompositeOperation="source-over",t.drawImage(f,0,0)}function R(){}const z="/sounds/board-skins/lagoon",A={bed:`${z}/bed.mp3`,events:[],eventsOf:()=>[]},D={id:"lagoon",assets:m,shader:L,uniforms:I,scene:O,restScene:E,drawGround:H,drawFilm:R,light:C,lightsFor:S,ambient:A,fps:30};
return{"CAUSTIC":v,"SHADER":L,"ambient":A,"assets":m,"default":D,"drawFilm":R,"drawGround":H,"light":C,"uniforms":I}};
M["lava"]=()=>{const L=t=>t-Math.floor(t),G=[.6180339887,.7548776662,.569840291,.8191725134,.4142135624],m=(t,a,o)=>L((t+1)*G[a]+(o?0:.5)+a*.1);function A(t,a){return{speed:(m(t,0,a)<.5?-1:1)*(.32+.22*m(t,1,a)),spacing:2.6+1.4*m(t,2,a),phase:m(t,3,a),strength:.6+.4*m(t,4,a)}}const S=Array.from({length:9},(t,a)=>A(a,!0)),M=Array.from({length:9},(t,a)=>A(a,!1)),R=.085;function x(t,a,o){const e=L((a*Math.sign(t.speed)-o*Math.abs(t.speed))/t.spacing+t.phase);return Math.exp(-(((e-.5)/R)**2))*t.strength}function D(t,a,o){const e=S[a].phase,s=M[t].phase;return .5+.5*Math.sin(o*(1.3+.9*L(e*7.31+s*3.17))+6.2832*L(e*1.93+s*5.71))}const i=(t,a)=>L(Math.sin(t*127.1+a*311.7)*43758.5453),b=1.35,k=2.2,E=1.25,$=4.2;function I(t){const a=[];for(let o=Math.floor((t-k)/b)-1;o<=Math.floor(t/b);o++){const e=t-(o*b+i(o,11)*b*.7);e<0||e>k||a.push({id:o,age:e,x:1+Math.floor(i(o,12)*7),y:1+Math.floor(i(o,13)*7)})}return a}const T=t=>Math.exp(-t*5);function H(t,a){const o=t.v0/$*(1-Math.exp(-$*a));return[t.ox+Math.cos(t.angle)*o+Math.sin(a*9+t.wobble)*t.turbulence*a,t.oy+Math.sin(t.angle)*o+Math.cos(a*7+t.wobble)*t.turbulence*a-.12*a*a]}function j(t,a){const o=[];for(const e of t){const s=4+Math.floor(i(e.id,14)*5);for(let r=0;r<s;r++){const l=e.id*13+r,n=e.age-i(l,20)*.12,p=E*(.6+.7*i(l,22));if(n<0||n>p)continue;const c={ox:e.x,oy:e.y,angle:i(l,21)*2*Math.PI,v0:2.2+2.6*i(l,23),wobble:i(l,24)*6.28,turbulence:.05+.06*i(l,25)},[u,g]=H(c,n);o.push({id:l,k:n/p,x:u,y:g,width:.026+.014*i(l,26),trail:(h,v)=>Array.from({length:h+1},(f,d)=>H(c,Math.max(0,n-v*d/h)))})}}return o}const w=[[255,250,225],[255,205,110],[250,120,35],[175,45,15]];function z(t){const a=Math.min(2.999,Math.max(0,t)*3),o=Math.floor(a),e=a-o;return w[o].map((s,r)=>Math.round(s+(w[o+1][r]-s)*e))}function C(t){const a=I(t);return{t,pops:a,sparks:j(a)}}function V(t,a,o,e){const{t:s}=t,r=a+.5,l=o+.5;e(r,o,x(S[o],r,s)*.9,.5,!1),e(r,o+1,x(S[o+1],r,s)*.9,.5,!1),e(a,l,x(M[a],l,s)*.9,.5,!1),e(a+1,l,x(M[a+1],l,s)*.9,.5,!1);for(const[n,p]of[[a,o],[a+1,o],[a,o+1],[a+1,o+1]])n>=1&&n<=7&&p>=1&&p<=7&&e(n,p,D(n,p,s)*.28,.6,!1);for(const n of t.pops)e(n.x,n.y,3.2*T(n.age),.9,!0);for(const n of t.sparks)e(n.x,n.y,1.7*(1-n.k)**1.5,.32,!0)}const y="/img/boards/fx/lava",O={still:"/img/boards/lava.webp",textures:{uLava:`${y}/lava.webp`,uPlates:`${y}/plates.webp`,uLight:`${y}/light.webp`,uGlow:`${y}/glow.webp`}},F=2.4,N={key:{angle:135,sheen:.2,shade:.22},balance:[253,245,234],shadow:{x:.01,y:.014,blur:.014,alpha:.22,color:[22,9,4],contact:{y:.006,blur:.005,alpha:.42}},glow:[255,138,48],tint:[255,176,118],ambient:.1,rim:{color:[255,178,80],width:.045,base:.06}};function K(t,a){const o={uT:t.t,uLive:a?1:0,uLightGain:F},e=t.pops.slice(-4);for(let s=0;s<4;s++){const r=e[s];o[`uPop${s}`]=r?[r.x,r.y,r.age]:[0,0,9]}return o}const W=`precision highp float;
varying vec2 v;
uniform sampler2D uLava, uPlates, uLight, uGlow;
uniform float uT, uLive, uLightGain;
uniform vec3 uPop0, uPop1, uPop2, uPop3;

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

// a seam line (lavaScene.js seamLine): signed speed, spacing, phase, strength
vec4 seamLine(float i, float across){
  float o = across > .5 ? 0. : .5, n = i + 1.;
  float r0 = fract(n*.6180339887 + o), r1 = fract(n*.7548776662 + o + .1), r2 = fract(n*.569840291 + o + .2);
  float r3 = fract(n*.8191725134 + o + .3), r4 = fract(n*.4142135624 + o + .4);
  return vec4((r0 < .5 ? -1. : 1.) * (.32 + .22*r1), 2.6 + 1.4*r2, r3, .6 + .4*r4);
}
float pulse(vec4 L, float s, float t){
  float x = (fract((s*sign(L.x) - t*abs(L.x))/L.y + L.z) - .5)/.085;
  return exp(-x*x) * L.w;   // never pow() of a negative: undefined in GLSL
}
float breath(vec2 j, float t){
  float a = seamLine(j.y, 1.).z, d = seamLine(j.x, 0.).z;
  return .5 + .5*sin(t*(1.3 + .9*fract(a*7.31 + d*3.17)) + 6.2832*fract(a*1.93 + d*5.71));
}
// a pop: the flash at its pool, and a ring of heat out through the seams
float popHeat(vec3 P, vec2 p){
  if (P.z > 2.) return 0.;
  float d = length(p - P.xy), r = (d - P.z*1.5)/.1;
  return exp(-P.z*7.)*smoothstep(.24, 0., d)*1.4 + exp(-r*r)*exp(-P.z*3.2)*.8*smoothstep(1.1, .6, d);
}

void main(){
  vec2 p = v*8.;
  vec2 f = fract(p);
  float dV = min(f.x, 1.-f.x), dH = min(f.y, 1.-f.y);
  float lh = floor(p.y + .5), lv = floor(p.x + .5);
  float t = uT*uLive;
  vec4 LH = seamLine(lh, 1.), LV = seamLine(lv, 0.);
  float kH = clamp((dV - dH)*10. + .5, 0., 1.);       // 1 in (or nearest to) a seam across
  vec2 j = clamp(floor(p + .5), 1., 7.);
  float pool = smoothstep(.19, .07, length(p - j));
  float gH = pulse(LH, p.x, t), gV = pulse(LV, p.y, t);
  float g = mix(mix(gV, gH, kH), max(max(gH, gV), breath(j, t)*.75), pool);
  g += popHeat(uPop0, p) + popHeat(uPop1, p) + popHeat(uPop2, p) + popHeat(uPop3, p);
  g *= uLive;
  // the crust creeps along its seam: two offset samples crossfaded, the phase broken up per spot
  vec2 dir = mix(vec2(0., sign(LV.x)), vec2(sign(LH.x), 0.), kH) * (1. - pool);
  float per = 3.5, spd = .035;
  float n = vnoise(p*1.9);
  float a0 = fract(t/per + n), a1 = fract(t/per + n + .5);
  float w = abs(1. - 2.*a0);
  vec3 lava = mix(texture2D(uLava, (p - dir*spd*per*(a0-.5))/8.).rgb,
                  texture2D(uLava, (p - dir*spd*per*(a1-.5))/8.).rgb, w);
  float hot = smoothstep(.1, .5, max(lava.r, lava.g*1.4));
  lava *= mix(mix(1., .92 + .2*g, uLive), mix(1., .62 + 1.05*g, uLive), hot);
  lava += vec3(.10, .035, 0.) * g * (.35 + .65*hot);
  lava += vec3(0., .10, .03) * g * g * hot;
  // the plates: the lava's light on them swells as a pulse runs past
  vec4 P = texture2D(uPlates, v);
  vec3 L = texture2D(uLight, v).rgb / uLightGain;
  vec3 plate = P.rgb + L * mix(0., -.45 + 1.25*g, uLive);
  vec3 col = mix(lava, plate, P.a);
  col += .5 * texture2D(uGlow, v).rgb * mix(1., .45 + 1.4*g, uLive);
  gl_FragColor = vec4(col, 1.);
}`;function U(t,a,o){for(const e of a.sparks){const s=e.x*o,r=e.y*o,l=o*.28,n=(1-e.k)*.16,p=t.createRadialGradient(s,r,0,s,r,l);p.addColorStop(0,`rgba(255,130,40,${n})`),p.addColorStop(1,"rgba(255,90,20,0)"),t.fillStyle=p,t.beginPath(),t.arc(s,r,l,0,7),t.fill()}}const P=6,B=.055;function Y(t,a,o){t.lineCap="round";for(const e of a.sparks){const s=.75+.25*Math.sin(a.t*47+e.id*3.1),r=Math.min(1,e.k/.04)*(1-e.k**2.2)*s,[l,n,p]=z(e.k),c=e.width*o,u=e.trail(P,B);for(let f=1;f<=P;f++){const d=1-(f-1)/P;t.strokeStyle=`rgba(${l},${n},${p},${r*d*d})`,t.lineWidth=c*(.35+.65*d),t.beginPath(),t.moveTo(u[f-1][0]*o,u[f-1][1]*o),t.lineTo(u[f][0]*o,u[f][1]*o),t.stroke()}const g=e.x*o,h=e.y*o,v=t.createRadialGradient(g,h,0,g,h,c*2.2);v.addColorStop(0,`rgba(${l},${n},${p},${.45*r})`),v.addColorStop(1,`rgba(${l},${n},${p},0)`),t.fillStyle=v,t.beginPath(),t.arc(g,h,c*2.2,0,7),t.fill(),t.fillStyle=`rgba(255,252,235,${r*(1-e.k)})`,t.beginPath(),t.arc(g,h,c*.6,0,7),t.fill()}}const _="/sounds/board-skins/lava",J={bed:`${_}/bed.mp3`,events:[0,1,2,3].map(t=>`${_}/pop_${t}.mp3`),eventsOf:t=>t.pops.map(a=>({id:a.id,age:a.age,x:a.x,gain:.55+.45*i(a.id,30)}))},Q={t:0,pops:[],sparks:[]},X={id:"lava",assets:O,shader:W,uniforms:K,scene:C,restScene:Q,drawGround:U,drawFilm:Y,light:N,lightsFor:V,ambient:J,fps:30};
return{"LIGHT_GAIN":F,"SHADER":W,"ambient":J,"assets":O,"default":X,"drawFilm":Y,"drawGround":U,"light":N,"restScene":Q,"uniforms":K}};
M["liveBoard"]=()=>{const{ds:se,dt:K,jm:ce,jj:J}=PIX;const le=1.5,W=.6,ue=500,fe=e=>e;function Q(e,n){return fetch(fe(n)).then(o=>{if(!o.ok)throw new Error(`ambient ${o.status}`);return o.arrayBuffer()}).then(o=>new Promise((a,c)=>e.decodeAudioData(o,a,c)))}function de(e){const n=e.getChannelData(0);let o=0;for(;o<n.length&&n[o]===0;)o++;let a=n.length;for(;a>o&&n[a-1]===0;)a--;return a-o>e.sampleRate?[o/e.sampleRate,a/e.sampleRate]:[0,e.duration]}function pe({bed:e,events:n=[],bedGain:o=1,eventGain:a=1}){const c=se();if(!c||typeof fetch!="function")return null;const l=c.createGain();l.gain.value=0,l.connect(c.destination);let i=!1,d=!1,f=null,p=null;const v=[];e&&Q(c,e).then(t=>{f=t,d&&_()},()=>{}),n.forEach((t,T)=>Q(c,t).then(g=>v[T]=g,()=>{}));function _(){if(p||!f||i)return;const t=c.createBufferSource();t.buffer=f,t.loop=!0,[t.loopStart,t.loopEnd]=de(f);const T=c.createGain();T.gain.value=o,t.connect(T).connect(l),t.start(0,t.loopStart),p=t}function R(t){if(p){try{p.stop(t)}catch{}p=null}}let E=K(),h=performance.now();function m(t){if(i)return;const T=performance.now();T-h>ue&&(E=K(),h=T);const g=t&&!E&&c.state==="running";if(g===d)return;d=g;const b=c.currentTime;l.gain.cancelScheduledValues(b),l.gain.setValueAtTime(l.gain.value,b),d?(_(),l.gain.linearRampToValueAtTime(1,b+le)):(l.gain.linearRampToValueAtTime(0,b+W),R(b+W+.05))}function G(t,T=0,g=1){if(!d||i||!v.length)return;const b=v[Math.abs(t)%v.length];if(!b)return;const $=c.createBufferSource();$.buffer=b;const B=c.createGain();B.gain.value=a*g;let U=$.connect(B);if(c.createStereoPanner){const P=c.createStereoPanner();P.pan.value=Math.max(-1,Math.min(1,T)),U=U.connect(P)}U.connect(l),$.start()}return{update:m,event:G,dispose(){i||(m(!1),i=!0,setTimeout(()=>l.disconnect(),(W+.1)*1e3))}}}function he(e,n,o,a){const c=o+.5,l=a+.5,i={vx:0,vy:0,total:0,sx:0,sy:0,shadowing:0};return e(n,o,a,(d,f,p,v,_)=>{if(!(p>.001))return;const R=d-c,E=f-l,h=Math.hypot(R,E)||.001,m=p/(1+(h/v)**2);i.vx+=R/h*m,i.vy+=E/h*m,i.total+=m,_&&(i.sx+=R/h*m,i.sy+=E/h*m,i.shadowing+=m)}),i}const ge=Object.freeze({vx:0,vy:0,total:0,sx:0,sy:0,shadowing:0}),x=(e,n)=>Math.round(e/n)*n;function me(e,n,o=null){const a=Math.hypot(n.vx,n.vy),c=a>1e-4?n.vx/a:0,l=a>1e-4?n.vy/a:1,i=x(Math.min(1,a*.6),.01);let d=null;if(n.shadowing>.04){const f=Math.min(1,n.shadowing),p=Math.hypot(n.sx,n.sy)||1;d={x:x(-n.sx/p*.03*f,.001),y:x(-n.sy/p*.03*f,.001),alpha:x(.32*f,.01)}}return{ux:x(c,.01),uy:x(l,.01),facing:i,ambient:x(e.ambient*.6+n.total*.02,.01),rim:{width:x(e.rim.width*(.6+.4*Math.min(1,i*1.5)),.001),alpha:x(Math.min(.95,e.rim.base+i*.9),.01)},cast:d,sun:e.sun&&o?{top:x(o.top,.02),base:x(o.base,.02)}:null}}const y=(e,n)=>`rgba(${e[0]},${e[1]},${e[2]},${Math.max(0,Math.min(1,n)).toFixed(2)})`,A=e=>`${e.toFixed(3)}em`;function we(e){const{key:n,balance:o,shadow:a}=e;return{"--wp-lit-on":"1","--wp-lit-ao":y(a.color,.36),"--wp-lit-balance":`rgb(${o[0]},${o[1]},${o[2]})`,"--wp-lit-key":`linear-gradient(${n.angle}deg, rgba(255,250,240,${n.sheen}) 0%, rgba(255,250,240,0) 38%, rgba(40,18,10,0) 58%, rgba(40,18,10,${n.shade}) 100%)`}}function Ee(e,n){const o=`${(Math.atan2(n.ux,-n.uy)*180/Math.PI).toFixed(0)}deg`,a=e.glow,{shadow:c}=e,l=c.color,i=n.sun;let d=`drop-shadow(0 ${A(c.contact.y)} ${A(c.contact.blur)} ${y(l,c.contact.alpha)}) drop-shadow(${A(c.x)} ${A(c.y)} ${A(c.blur)} ${y(l,c.alpha*(i?.2+.8*i.base:1))})`;n.cast&&(d+=` drop-shadow(${A(n.cast.x)} ${A(n.cast.y)} 0.02em ${y(l,n.cast.alpha)})`);const f={"--wp-lit-shadow":d,"--wp-lit-face":`linear-gradient(${o}, ${y(a,0)} 45%, ${y(a,n.facing*.22)} 100%), linear-gradient(to top, ${y(a,n.ambient)} 0%, ${y(a,0)} 14%)`,"--wp-lit-tint":`linear-gradient(${o}, rgba(255,255,255,0) 40%, ${y(e.tint,n.facing*.55)} 100%)`,"--wp-lit-rx":A(-n.ux*n.rim.width),"--wp-lit-ry":A(-n.uy*n.rim.width),"--wp-lit-rim":y(e.rim.color,n.rim.alpha)};if(i){const p=e.sun.shade;f["--wp-lit-shade"]=`linear-gradient(${y(p,1-i.top)}, ${y(p,1-i.base)})`,f["--wp-lit-key-o"]=(.25+.75*((i.top+i.base)/2)).toFixed(2)}return f}function Z(e,n,o){for(const a in n)o[a]!==n[a]&&(o[a]=n[a],e.style.setProperty(a,n[a]))}function z(e,n){for(const o in n)e.style.removeProperty(o)}const ve=()=>{try{return!!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches}catch{return!1}},ye=1800,Te=`attribute vec2 a; varying vec2 v;
void main(){ v = vec2(a.x*.5 + .5, .5 - a.y*.5); gl_Position = vec4(a, 0., 1.); }`;function xe(e,n){const o=(c,l)=>{const i=e.createShader(c);if(e.shaderSource(i,l),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(i)||"shader");return i},a=e.createProgram();if(e.attachShader(a,o(e.VERTEX_SHADER,Te)),e.attachShader(a,o(e.FRAGMENT_SHADER,n)),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(a)||"link");return a}function be(e){const n=new Image;return n.decoding="async",n.src=e,(n.decode?n.decode():new Promise((o,a)=>(n.onload=o,n.onerror=a))).then(()=>n)}function _e(e,{reducedMotion:n=ve(),riders:o=new Map,frame:a=()=>null}={}){const c=r=>{const s=document.createElement("div");return s.className=r,s},l=r=>{const s=document.createElement("canvas");return s.className=r,s},i=c(`wp-live wp-live--${e.id} is-loading`),d=l("wp-live__surface"),f=l("wp-live__ground");i.append(d,f);const p=c(`wp-live-film wp-live-film--${e.id}`),v=l("wp-live-film__canvas");p.append(v);const _=f.getContext("2d"),R=v.getContext("2d");let E=!1,h=0,m=J(!0);const G={alpha:!1,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1},t=d.getContext("webgl2",G)||d.getContext("webgl",G),T=typeof WebGL2RenderingContext<"u"&&t instanceof WebGL2RenderingContext;let g=null,b={};if(t)try{g=xe(t,e.shader),t.useProgram(g);const r=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,r),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);const s=t.getAttribLocation(g,"a");t.enableVertexAttribArray(s),t.vertexAttribPointer(s,2,t.FLOAT,!1,0,0)}catch(r){console.warn("[liveBoard] shader:",r),g=null}const $=r=>b[r]??=t.getUniformLocation(g,r),B=Object.keys(e.assets.textures),U=(g?Promise.all(B.map(r=>be(e.assets.textures[r]))):Promise.reject(new Error("no WebGL"))).then(r=>E?!1:(r.forEach((s,u)=>{t.activeTexture(t.TEXTURE0+u),t.bindTexture(t.TEXTURE_2D,t.createTexture()),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,s);const w=T||(s.width&s.width-1)===0&&(s.height&s.height-1)===0;w&&t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,w?t.LINEAR_MIPMAP_LINEAR:t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.uniform1i($(B[u]),u)}),i.classList.remove("is-loading"),V(performance.now()),F(),!0)).catch(r=>(E||console.warn("[liveBoard] art:",r),!1)),P=a(),ee=we(e.light),j={};P&&Z(P,ee,j);const N=new WeakMap;const LZ={n:5,p:0,t:0,q:new WeakMap};function te(r){const lt=performance.now(),ld=lt-LZ.t,lm=1e3/e.fps;LZ.t=lt;LZ.n=ld>lm*1.6?Math.max(1,LZ.n*.5):Math.min(8,LZ.n+.02);const lc=o.size||1,lk=Math.round(LZ.n);let li=0;LZ.p=(LZ.p+lk)%lc;for(const[s,u]of o){const lp=(li+++lc-LZ.p)%lc<lk;if(!s.isConnected){o.delete(s);continue}if(!s.classList.contains("wp-lit")||!lp&&LZ.q.get(s)===u)continue;LZ.q.set(s,u);let w=N.get(s);w||N.set(s,w={});const I=m.col(u),L=m.row(u),M=r?he(e.lightsFor,r,I,L):ge,ie=r&&e.sunAt?{top:e.sunAt(r,I+.5,L+.2),base:e.sunAt(r,I+.5,L+.85)}:null;Z(s,Ee(e.light,me(e.light,M,ie)),w)}}const C=e.ambient&&!n?pe(e.ambient):null;let k=-1/0,H=0;function ne(r,s){if(C){C.update(!0),s<H&&(k=-1/0),H=s;for(const u of e.ambient.eventsOf(r))u.id<=k||u.age>.3||(k=u.id,C.event(u.id,u.x/8*1.2-.6,u.gain))}}const oe=performance.now();let S=0,Y=0,O=!0;const D=()=>!n;function V(r){if(E||!h||!g)return;const s=D()?(r-oe)/1e3%ye:0,u=D()?e.scene(s):e.restScene,w=e.uniforms(u,D());for(const L in w){const M=w[L];Array.isArray(M)?t.uniform3f($(L),M[0],M[1],M[2]):t.uniform1f($(L),M)}t.drawArrays(t.TRIANGLE_STRIP,0,4);const I=f.width/8;_.clearRect(0,0,f.width,f.height),R.clearRect(0,0,v.width,v.height),e.drawGround(_,u,I),e.drawFilm(R,u,I),te(u),D()&&ne(u,s)}function ae(r){S=0,!E&&(r-Y>=1e3/e.fps-4&&(Y=r,V(r)),F())}function F(){const r=typeof document<"u"&&document.hidden;(!O||r)&&C?.update(!1),!(S||E||!D()||!O||!h||!g||i.classList.contains("is-loading"))&&(r||(S=requestAnimationFrame(ae)))}function re(r,s){if(!(r>0)||r===h&&m.whiteBottom===s)return;h=r,m=J(s);const u=Math.min(2,globalThis.devicePixelRatio||1);for(const w of[d,f,v])w.width=Math.round(h*u),w.height=Math.round(h*u),w.style.width=`${h}px`,w.style.height=`${h}px`;t?.viewport(0,0,d.width,d.height),V(performance.now()),F()}let X=null;typeof IntersectionObserver=="function"&&(X=new IntersectionObserver(r=>{O=r.some(s=>s.isIntersecting),F()}),X.observe(i));const q=()=>F();return document.addEventListener("visibilitychange",q),n&&i.classList.add("is-still"),{el:i,film:p,layers:[i,p],ready:U,riders:o,layout:re,play(){},rest(){},dispose(){E=!0,S&&cancelAnimationFrame(S),S=0,X?.disconnect(),document.removeEventListener("visibilitychange",q),C?.dispose();for(const r of o.keys()){const s=N.get(r);s&&z(r,s)}P&&z(P,j),t?.getExtension("WEBGL_lose_context")?.loseContext(),i.remove(),p.remove()}}}
return{"createBoardFx":_e}};
M["moss_forest"]=()=>{const _=t=>t-Math.floor(t),c=(t,n)=>_(Math.sin(t*127.1+n*311.7)*43758.5453),m=(t,n,o)=>{const s=Math.min(1,Math.max(0,(o-t)/(n-t)));return s*s*(3-2*s)};function d(t,n){let o=_(t*.1031),s=_(n*.1031),e=o;const r=o*(s+33.33)+s*(e+33.33)+e*(o+33.33);return o+=r,s+=r,e+=r,_((o+s)*e)}function D(t,n){const o=Math.floor(t),s=Math.floor(n);let e=t-o,r=n-s;e=e*e*(3-2*e),r=r*r*(3-2*r);const a=d(o,s)+(d(o+1,s)-d(o,s))*e,i=d(o,s+1)+(d(o+1,s+1)-d(o,s+1))*e;return a+(i-a)*r}const l=[.6157,.788],L=[.55,.7],rt=4,w={scale:.42,lo:.5,hi:.68,depth:.62},b=[[.006,.004],[-.011,.007],[.018,-.013]],P=.6,C=38,G=6.5,q=[.8,.6],ct=t=>t*C+c(t,31)*C*.5;function it(t){for(let n=Math.floor(t/C)-1;n<=Math.floor(t/C);n++){if(c(n,33)<.2)continue;const o=t-ct(n);if(!(o<0||o>G))return{id:n,age:o,strength:Math.sin(Math.PI*o/G)**2*(.6+.4*c(n,32))}}return null}function ht(t,n){const o=1+.8*n;return[(.06*Math.sin(.31*t)+.035*Math.sin(.73*t+1.3))*o+q[0]*.1*n,(.05*Math.sin(.27*t+.6)+.03*Math.sin(.67*t+2.1))*o+q[1]*.1*n]}function lt(t,n,o,s){const e=t*l[0]+n*l[1],r=-t*l[1]+n*l[0],a=e/1.3/P,i=r/P,h=Math.floor(a),p=Math.floor(i);let E=0;for(let A=-1;A<=1;A++)for(let F=-1;F<=1;F++){const u=h+F,v=p+A;if(d(u+50,v+50)>.55)continue;const g=d(u+46.1,v+46.1),y=d(u+41,v+41)+s*Math.sin(o*(1.1+1.4*g)+6.2832*g),$=d(u+58.3,v+58.3)+s*Math.cos(o*(.9+1.3*g)+4*g),R=.17+.15*g,O=.75+.25*Math.sin(o*(.6+.9*g)+6.2832*d(u+3.3,v+3.3));E=Math.max(E,(1-m(R*.45,R,Math.hypot(a-u-y,i-v-$)))*O)}return E}function ft(t,n,o){const s=t.t,e=n-t.sway[0],r=o-t.sway[1],a=w.scale,i=.55*D(e*a+b[0][0]*s,r*a+b[0][1]*s)+.3*D(e*a*2.03+7+b[1][0]*s,r*a*2.03+7+b[1][1]*s)+.15*D(e*a*4.01+13+b[2][0]*s,r*a*4.01+13+b[2][1]*s),h=m(w.lo,w.hi,i);if(h<=.2)return h;const p=.03+.05*t.stir;return h*(1-.9*lt(e,r,s,p)*m(.2,.9,h))}const T=23,B=50,V=13,I={boost:.36,haze:.13,shaft:4.5},ut=t=>t*T+c(t,61)*T*.3;function dt(t,n=1){const o=[];for(let s=Math.floor((t-B)/T)-1;s<=Math.floor(t/T);s++){const e=t-ut(s);if(e<0||e>B)continue;const r=m(0,V,e)*(1-m(B-V,B,e)),a=6.2832*c(s,64),i=(.012+.01*c(s,65))*(e-B/2);o.push({id:s,x:2.4+4.6*c(s,62)+Math.cos(a)*i,y:3+4.2*c(s,63)+Math.sin(a)*i,r:.85+.55*c(s,66),a:r*(.7+.3*c(s,67))*n})}return o}function U(t,n,o){const s=n-t.x,e=o-t.y,r=(s*l[0]+e*l[1])/(t.r*1.3),a=(-s*l[1]+e*l[0])/t.r;return t.a*(1-m(.2,1,Math.hypot(r,a)))}function pt(t,n,o){const s=n-t.x,e=o-t.y,r=-(s*l[0]+e*l[1]),a=(-s*l[1]+e*l[0])/(t.r*.8);return t.a*Math.exp(-2*a*a)*m(-.6*t.r,.5*t.r,r)*Math.exp(-Math.max(0,r)/I.shaft)}function mt(t,n,o){let s=0;for(const e of t.beams)s+=U(e,n,o);return Math.min(1,s)}function gt(t,n,o){return t.fade>0?ft(t,n,o)*(1-mt(t,n,o))*t.fade:0}const Y=(t,n,o)=>1-gt(t,n,o),wt=96;function bt(t,n){if(!n.length)return[];const o=[];for(let s=0;s<wt;s++){const e=6.2832*c(s,91),r=.2+7.6*c(s,92)+.4*Math.sin(t*(.05+.05*c(s,93))+e)+.12*Math.sin(t*(.19+.1*c(s,94))+2*e),a=.2+7.6*c(s,95)+.4*Math.cos(t*(.04+.05*c(s,96))+e)+.12*Math.cos(t*(.17+.1*c(s,97))+3*e);let i=0;for(const p of n)i+=pt(p,r,a);if(i<.04)continue;const h=.5+.5*Math.sin(t*(.7+1.1*c(s,98))+6.2832*c(s,99));o.push({x:r,y:a,a:Math.min(1,i)*(.2+.8*h*h*h),r:.011+.009*c(s,100)})}return o}const x=[{kind:"needles",len:.36,weight:.4},{kind:"needle",len:.3,weight:.3},{kind:"oak",len:.27,weight:.17},{kind:"birch",len:.22,weight:.13}],k=27,z=7.5,H=16,W=3.5,vt=1.6;function yt(t){let n=0;for(let o=0;o<x.length;o++)if(n+=x[o].weight,t<n)return o;return x.length-1}function Mt(t){const n=[];for(let o=Math.floor(t/k)-1;o<=Math.floor(t/k);o++){if(c(o,71)<.25)continue;const s=t-(o*k+c(o,72)*k*.4);if(s<0||s>z+H+W)continue;const e=yt(c(o,70)),r=x[e].kind==="oak"||x[e].kind==="birch",a=c(o,73)<.5,i=1+Math.floor(c(o,74)*7),h=Math.floor(c(o,75)*8)+.5+(c(o,76)-.5)*.36,p=a?i:h,E=a?h:i,A=(a?Math.PI/2:0)+(c(o,77)-.5)*.3+(c(o,78)<.5?0:Math.PI),u=1-Math.min(1,s/z),v=vt*u**1.4,g=6.2832*c(o,79),y=Math.sin(s*(r?1.5:1.1)+g)*u**1.2,$=6.2832*c(o,80),R=p-.45*u**1.5+Math.cos($)*y*.22,O=E-.3*u**1.5+Math.sin($)*y*.22,st=c(o,81)<.5?-1:1,nt=A+(r?.5*y:st*2.4*u**1.6+.2*y),et=r?1-.38*Math.abs(y):1-.25*Math.abs(Math.sin(s*2.3+g))*u,at=m(0,.9,s)*(1-m(z+H,z+H+W,s));n.push({id:o,sprite:e,x:R,y:O,h:v,spin:nt,flip:et,alpha:at})}return n}function St(t){const n=m(0,rt,t),o=it(t),s=o?o.strength:0,e=dt(t,n),r={t,fade:n,stir:s,breeze:o,sway:ht(t,s),beams:e,motes:bt(t,e),drops:Mt(t)};for(const a of r.drops)a.sun=Y(r,a.x,a.y),a.shadowSun=Y(r,a.x+L[0]*a.h,a.y+L[1]*a.h);return r}const xt={t:0,fade:0,stir:0,breeze:null,sway:[0,0],beams:[],motes:[],drops:[]},Et=.6;function At(t,n,o,s){const e=n+.5,r=o+.5;for(const a of t.beams){const i=U(a,e,r);i>.02&&s(e-l[0]*1.2,r-l[1]*1.2,i*Et,1.2,!1)}}const Z="/img/boards/fx/moss_forest",Bt={still:"/img/boards/moss_forest.webp",textures:{uSun:"/img/boards/moss_forest.webp",uShade:`${Z}/shade.webp`}},Ft=`${Z}/litter.webp`,$t={key:{angle:135,sheen:.22,shade:.2},balance:[254,251,240],shadow:{x:.012,y:.017,blur:.016,alpha:.26,color:[28,36,16],contact:{y:.006,blur:.005,alpha:.42}},glow:[255,240,204],tint:[255,247,226],ambient:.03,rim:{color:[255,243,212],width:.036,base:.04},sun:{shade:[198,206,197]}};function Rt(t){const n=[0,1,2].map(s=>t.beams[s]),o=s=>s?[s.x,s.y,s.a]:[0,0,0];return{uT:t.t,uFade:t.fade,uSway:[t.sway[0],t.sway[1],t.stir],uB0:o(n[0]),uB1:o(n[1]),uB2:o(n[2]),uBR:n.map(s=>s?s.r:1)}}const f=t=>Number.isInteger(t)?`${t}.`:`${t}`,j=([t,n])=>`vec2(${f(t)}, ${f(n)})`,kt=`precision highp float;
varying vec2 v;
uniform sampler2D uSun, uShade;
uniform float uT, uFade;
uniform vec3 uSway;          // the canopy's sway x, y, and the breeze's stir
uniform vec3 uB0, uB1, uB2;  // the beams' pools: where (squares), how bright
uniform vec3 uBR;            // and how wide

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

const vec2 FALL = vec2(${f(l[0])}, ${f(l[1])});
const vec2 ACROSS = vec2(${f(-.788)}, ${f(l[0])});
// light under leaves is a little green; the beams' haze is the sun's gold
const vec3 LEAFY = vec3(.96, 1., .95);
const vec3 HAZE = vec3(1., .9, .68);

// the sun through the canopy's gaps (twin of flecks in moss_forestScene.js)
float flecks(vec2 q, float t, float flutter){
  vec2 g = vec2(dot(q, FALL) / 1.3, dot(q, ACROSS)) / ${f(P)}, c = floor(g);
  float s = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 k = c + vec2(float(i), float(j));
    if (hash12(k + 50.) > .55) continue;
    float h = hash12(k + 46.1);
    vec2 o = vec2(hash12(k + 41.) + flutter*sin(t*(1.1 + 1.4*h) + 6.2832*h), hash12(k + 58.3) + flutter*cos(t*(.9 + 1.3*h) + 4.*h));
    float r = .17 + .15*h;
    float glow = .75 + .25*sin(t*(.6 + .9*h) + 6.2832*hash12(k + 3.3));
    s = max(s, (1. - smoothstep(r*.45, r, length(g - k - o))) * glow);
  }
  return s;
}

// the canopy's shade, before the beams and the fade (twin of canopy in moss_forestScene.js)
float canopy(vec2 p){
  vec2 q = p - uSway.xy;
  float t = uT;
  float n = .55*vnoise(q*${f(w.scale)} + ${j(b[0])}*t)
          + .3*vnoise(q*${f(w.scale*2.03)} + 7. + ${j(b[1])}*t)
          + .15*vnoise(q*${f(w.scale*4.01)} + 13. + ${j(b[2])}*t);
  float m = smoothstep(${f(w.lo)}, ${f(w.hi)}, n);
  if (m <= .2) return m;
  return m * (1. - .9*flecks(q, t, .03 + .05*uSway.z)*smoothstep(.2, .9, m));
}

// a beam's pool of light (twin of pool in moss_forestScene.js)
float pool(vec3 b, float r, vec2 p){
  if (b.z <= 0.) return 0.;
  vec2 d = p - b.xy;
  return b.z * (1. - smoothstep(.2, 1., length(vec2(dot(d, FALL) / (r*1.3), dot(d, ACROSS) / r))));
}

// the haze of its shaft, up toward the sun (twin of shaft in moss_forestScene.js),
// with faint rays down its length that shift slowly
float shaft(vec3 b, float r, vec2 p){
  if (b.z <= 0.) return 0.;
  vec2 d = p - b.xy;
  float along = -dot(d, FALL);
  float across = dot(d, ACROSS) / (r*.8);
  if (abs(across) > 2.5) return 0.;   // past its edge it is under a millionth
  float band = exp(-2.*across*across) * smoothstep(-.6*r, .5*r, along) * exp(-max(0., along) / ${f(I.shaft)});
  return b.z * band * (.75 + .5*vnoise(vec2(across*2.6 + b.x*3., uT*.07 + b.y)));
}

void main(){
  vec3 sun = texture2D(uSun, v).rgb;
  if (uFade <= 0.) { gl_FragColor = vec4(sun, 1.); return; }
  vec2 p = v*8.;
  float g = min(1., pool(uB0, uBR.x, p) + pool(uB1, uBR.y, p) + pool(uB2, uBR.z, p));
  float hz = min(1.2, shaft(uB0, uBR.x, p) + shaft(uB1, uBR.y, p) + shaft(uB2, uBR.z, p));
  float c = canopy(p) * (1. - g) * uFade;
  // mixed as light, not as paint: the sun's share of the picture scaled down
  // in the shade, up in a pool
  vec3 shade = texture2D(uShade, v).rgb * LEAFY;
  vec3 h2 = shade*shade;
  vec3 col = sqrt(max(h2 + (sun*sun - h2)*(1. - c*${f(w.depth)} + g*${f(I.boost)}), 0.));
  col += HAZE * hz * ${f(I.haze)} * (1. - .5*col);
  gl_FragColor = vec4(col, 1.);
}`;let M=null;const N=[];function X(){return M?M.complete&&M.naturalWidth?M:null:(typeof Image>"u"||(M=new Image,M.decoding="async",M.src=Ft),null)}const J=(t,n)=>{const o=t.naturalWidth/x.length;return[n*o,0,o,t.naturalHeight]};function Q(t,n){if(N[n])return N[n];const[o,s,e,r]=J(t,n),a=document.createElement("canvas");a.width=Math.ceil(e),a.height=Math.ceil(r);const i=a.getContext("2d");return i.drawImage(t,o,s,e,r,0,0,a.width,a.height),i.globalCompositeOperation="source-in",i.fillStyle="rgb(24,30,14)",i.fillRect(0,0,a.width,a.height),N[n]=a}function tt(t,n,o,s,e){return t.translate(n,o),t.rotate(s.spin),t.scale(1,s.flip),.5*e*(1+.12*s.h)}function ot(t,n,o,s){const[e,r,a,i]=J(n,o.sprite);t.save(),t.globalAlpha=o.alpha;const h=tt(t,o.x*s,o.y*s,o,s);t.drawImage(n,e,r,a,i,-h/2,-h/2,h,h);const p=(1-o.sun)*.15;p>.005&&(t.globalAlpha=o.alpha*p,t.drawImage(Q(n,o.sprite),-h/2,-h/2,h,h)),t.restore()}function zt(t,n,o,s){const e=(.34-.18*Math.min(1,o.h/1.6))*(.35+.65*o.shadowSun)*o.alpha;if(e<.01)return;const r=8192;t.save(),t.shadowColor=`rgba(24,30,12,${e.toFixed(3)})`,t.shadowBlur=s*(.006+.05*o.h),t.shadowOffsetX=r;const a=tt(t,(o.x+L[0]*o.h+.006)*s-r,(o.y+L[1]*o.h+.008)*s,o,s);t.drawImage(Q(n,o.sprite),-a/2,-a/2,a,a),t.restore()}let S=null;function _t(){if(S||typeof document>"u")return S;S=document.createElement("canvas"),S.width=S.height=32;const t=S.getContext("2d"),n=t.createRadialGradient(16,16,0,16,16,16);return n.addColorStop(0,"rgba(255,248,226,1)"),n.addColorStop(.22,"rgba(255,240,206,0.55)"),n.addColorStop(1,"rgba(255,232,190,0)"),t.fillStyle=n,t.fillRect(0,0,32,32),S}function It(t,n,o){const s=n.fade>0?X():null;if(!(!s||!n.drops.length)){for(const e of n.drops)zt(t,s,e,o);for(const e of n.drops)e.h<=.02&&ot(t,s,e,o)}}function Lt(t,n,o){const s=n.drops.length?X():null;if(s)for(const r of n.drops)r.h>.02&&ot(t,s,r,o);if(!n.motes.length)return;const e=_t();if(e){for(const r of n.motes){const a=r.r*3*o;t.globalAlpha=Math.min(1,r.a),t.drawImage(e,r.x*o-a,r.y*o-a,2*a,2*a)}t.globalAlpha=1}}const K="/sounds/board-skins/moss_forest",Ct={bed:`${K}/bed.mp3`,events:[0,1].map(t=>`${K}/breeze_${t}.mp3`),eventsOf:t=>t.breeze?[{id:t.breeze.id,age:t.breeze.age,x:2.5,gain:.5+.3*c(t.breeze.id,32)}]:[]},Tt={id:"moss_forest",assets:Bt,shader:kt,uniforms:Rt,scene:St,restScene:xt,drawGround:It,drawFilm:Lt,light:$t,lightsFor:At,sunAt:Y,ambient:Ct,fps:24};
return{"SHADER":kt,"ambient":Ct,"assets":Bt,"default":Tt,"drawFilm":Lt,"drawGround":It,"light":$t,"uniforms":Rt}};
M["river_stones"]=()=>{const C=e=>e-Math.floor(e),l=(e,o)=>C(Math.sin(e*127.1+o*311.7)*43758.5453),L=(e,o,t)=>{const a=Math.min(1,Math.max(0,(t-e)/(o-e)));return a*a*(3-2*a)};const O=e=>L(0,4,e)*L(1800,1796,e);const E=.22000000000000003,f=.3,i=.07,m=[.11,.14],R=[[2,7],[3,6],[4,6],[5,6],[7,4]],x=(e,o)=>R.some(([t,a])=>t===e&&a===o);function k(e){for(let o=1;o<e.length;o++){const[t,a]=[e[o-1],e[o]],n=t[1]===a[1]?0:1,r=t[1-n];for(let s=Math.ceil(Math.min(t[n],a[n]));s<=Math.floor(Math.max(t[n],a[n]));s++)if(!(s<1||s>7)&&(n===0?x(s,r):x(r,s)))return!1}return!0}function P(e){if(e>0&&l(e,80)>.3)return null;const o=e*32+l(e,85)*32*.15;for(let t=0;t<6;t++){const a=e+1e3*t,n=l(a,81)<.5,r=1+Math.floor(7*l(a,82)),s=l(a,83)<.5?1+Math.floor(r*l(a,84)):0,c=n?s?[[-f,r],[s,r],[s,8+f]]:[[-f,r],[8+f,r]]:s?[[r,-f],[r,s],[8+f,s]]:[[r,-f],[r,8+f]];if(!(!k(c)||o+M(c)/E>1796))return{id:e,pts:c,born:o,len:m[0]+(m[1]-m[0])*l(e,86),tone:l(e,87),phase:6.2832*l(e,88)}}return null}const M=e=>{let o=0;for(let t=1;t<e.length;t++)o+=Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]);return e.length>2?o-i*(2-Math.PI/2):o};function W(e,o){const[t,a]=e,n=[Math.sign(a[0]-t[0]),Math.sign(a[1]-t[1])],r=Math.hypot(a[0]-t[0],a[1]-t[1]);if(e.length===2||o<=r-i)return{x:t[0]+n[0]*o,y:t[1]+n[1]*o,heading:Math.atan2(n[1],n[0])};const s=e[2],c=[Math.sign(s[0]-a[0]),Math.sign(s[1]-a[1])],p=i*Math.PI/2,g=o-(r-i);if(g<p){const S=a[0]-n[0]*i+c[0]*i,A=a[1]-n[1]*i+c[1]*i,h=g/i,F=-c[0]*Math.cos(h)+n[0]*Math.sin(h),_=-c[1]*Math.cos(h)+n[1]*Math.sin(h),T=c[0]*Math.sin(h)+n[0]*Math.cos(h),q=c[1]*Math.sin(h)+n[1]*Math.cos(h);return{x:S+F*i,y:A+_*i,heading:Math.atan2(q,T)}}const w=g-p+i;return{x:a[0]+c[0]*w,y:a[1]+c[1]*w,heading:Math.atan2(c[1],c[0])}}function $(e){const o=[];for(let t=Math.max(0,Math.floor(e/32)-1);t<=Math.floor(e/32);t++){const a=P(t);if(!a)continue;const n=e-a.born,r=n*E;if(n<0||r>M(a.pts))continue;const s=W(a.pts,r),c=.006*Math.sin(n*.53+a.phase),p=s.heading+Math.PI/2;o.push({id:a.id,x:s.x+Math.cos(p)*c,y:s.y+Math.sin(p)*c,angle:s.heading+.17*Math.sin(n*.37+a.phase*1.7),len:a.len,tone:a.tone})}return o}function b(e,o,t){return .5+.5*Math.sin(e*1.3-o*2.3-t*1.9)*Math.sin(e*.9+o*1.1-t*2.7)}function D(e){return{t:e,ease:O(e),leaves:$(e)}}const N={t:0,ease:0,leaves:[]};function B(e,o,t,a){d(e,o+.5,t,a),d(e,o+1,t+.5,a),d(e,o+.5,t+1,a),d(e,o,t+.5,a)}function d(e,o,t,a){const n=b(0,o,t);a(o,t,.12+.22*(n+(b(e.t,o,t)-n)*e.ease),.5,!1)}const z={still:"/img/boards/river_stones.webp",textures:{uBoard:"/img/boards/river_stones.webp",uStream:"/img/boards/fx/river_stones/stream.webp"}},H={key:{angle:135,sheen:.2,shade:.18},balance:[252,253,255],shadow:{x:.01,y:.014,blur:.016,alpha:.24,color:[24,34,40],contact:{y:.006,blur:.005,alpha:.42}},glow:[214,232,236],tint:[236,244,246],ambient:.04,rim:{color:[232,244,246],width:.034,base:.04}},y=[-9,-9,0];function I(e,o){const[t,a]=e.leaves;return{uT:e.t,uEase:o?e.ease:0,uLeaf0:t?[t.x,t.y,t.angle]:y,uLeaf1:a?[a.x,a.y,a.angle]:y,uLeafLen:[t?t.len:0,a?a.len:0,0],uLeafTone:[t?t.tone:0,a?a.tone:0,0]}}const v={scale:1.6,speed:.42,warp:.4,gain:.34,mean:.11,color:[1,.98,.9]},u=e=>Number.isInteger(e)?`${e}.`:`${e}`,V=`precision highp float;
varying vec2 v;
uniform sampler2D uBoard, uStream;
uniform float uT, uEase;
uniform vec3 uLeaf0, uLeaf1, uLeafLen, uLeafTone;

const float FLOW = ${u(.2)};

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

// the light the ripples focus on the bed (after Lagoon's: four passes,
// softer lines, bent so it does not repeat)
float caustic(vec2 p, float t){
  p += (vec2(vnoise(p*1.1), vnoise(p*1.1 + vec2(5.2, 1.3))) - .5) * ${u(v.warp)};
  float tt = t*${u(v.speed)} + 23.;
  vec2 q = mod(p*${u(v.scale)}*6.28318530718, 6.28318530718) - 20.;
  vec2 i = q;
  float c = 1.;
  for (int n = 0; n < 4; n++) {
    float tn = tt * (1. - 3.5/float(n + 1));
    i = q + vec2(cos(tn - i.x) + sin(tn + i.y), sin(tn - i.y) + cos(tn + i.x));
    c += 1./length(vec2(q.x/(sin(i.x + tn)/.05), q.y/(cos(i.y + tn)/.05)));
  }
  c /= 4.;
  c = 1.17 - pow(c, 1.4);
  float a = abs(c), a2 = a*a;
  return a2*a2*a;
}

// the water's surface along a seam: a: (downstream, across) in squares, the
// first already carried by the flow. Long soft ripples, the second set
// slower, so the pattern changes as it goes and does not just slide.
float ripples(vec2 a, float t){
  return .6*vnoise(vec2(a.x*2.4, a.y*20.)) + .4*vnoise(vec2((a.x + t*FLOW*.35)*4.7 + 7., a.y*26. + 3.));
}

// the sun glinting on a ripple: a soft spark here and there, each on its own
// slow beat; big enough not to flicker on a small screen
float glint(vec2 a, float t){
  vec2 g = a / .06, c = floor(g);
  if (hash12(c) > .1) return 0.;
  vec2 o = (fract(g) - .5 - (vec2(hash12(c + 3.1), hash12(c + 5.7)) - .5)*.5) * .06;
  float tw = sin(t*(.7 + .9*hash12(c + 9.2)) + 6.2832*hash12(c + 1.3));
  tw = tw > 0. ? tw*tw*tw : 0.;
  return exp(-dot(o, o)/.00012) * tw;
}

// a point on a leaf's own axes, in leaf lengths: (along, its tip +; across)
vec2 leafAt(vec2 p, vec3 L, float len){
  vec2 d = (p - L.xy) / len;
  float c = cos(L.z), s = sin(L.z);
  return vec2(d.x*c + d.y*s, -d.x*s + d.y*c);
}
// its half width at u (0 its foot .. 1 its tip): slim, pointed, widest low down
float leafHalf(float u){ return .16 * pow(sin(3.14159*clamp(u, 0., 1.)), .75) * (1.15 - .3*u); }
float leafCover(vec2 q, float len, float soft){
  return smoothstep(-soft, soft, (leafHalf(q.x + .5) - abs(q.y))*len);
}

// a leaf floating on the water: its colour (rgb) and cover (a), lit like the
// board from the top left. It is a little cupped, so one half faces the sun
// and the other turns away; a darker midrib, a short stalk; ochre to brown.
vec4 leaf(vec2 p, vec3 L, float len, float tone){
  if (len <= 0. || dot(p - L.xy, p - L.xy) > len*len*.45) return vec4(0.);
  vec2 q = leafAt(p, L, len);
  float u = q.x + .5;
  float a = leafCover(q, len, .005);
  a = max(a, smoothstep(.0035, .0012, abs(q.y)*len) * step(-.12, u) * step(u, .04));
  float hw = leafHalf(u);
  float side = clamp(q.y / max(hw, .02), -1., 1.);
  vec2 across = vec2(-sin(L.z), cos(L.z));
  float sun = dot(across * side, vec2(-.7071, -.7071));
  vec3 col = mix(vec3(.72, .58, .37), vec3(.55, .41, .27), tone);  // the seams' own leaves, dry and in the sun
  col *= .93 + .13*sun;
  col *= 1. - .2*smoothstep(.16, 0., abs(side)) * step(.04, u) * (1. - .7*u);
  col *= 1. - .1*smoothstep(.7, 1., abs(side));
  col += vec3(1., .97, .9) * .07 * smoothstep(.3, .9, sun * abs(side)) * u;
  return vec4(col, a);
}
// the shadow it throws on the bed: down to the right (the sun is up left),
// as far as the water is deep, soft
float leafShadow(vec2 p, vec3 L, float len){
  p -= vec2(.017, .019);
  if (len <= 0. || dot(p - L.xy, p - L.xy) > len*len*.45) return 0.;
  return leafCover(leafAt(p, L, len), len, .012);
}

void main(){
  vec4 B = texture2D(uBoard, v);
  vec3 S = texture2D(uStream, v).rgb;     // r the stream, g the light on its bed, b the wet rims
  float e = uEase;
  if (e < .001 || S.r + S.b < .004) { gl_FragColor = vec4(B.rgb, 1.); return; }
  vec2 p = v*8.;
  vec3 col = B.rgb;
  // which way it runs: right along a row of seams, down a column; the two
  // meet at the junctions, and a stone's wet edge goes with the seam beside it
  vec2 m = abs(fract(p + .5) - .5);
  float wv = smoothstep(-.03, .03, m.y - m.x);
  float run = uT*FLOW;
  vec2 ah = vec2(p.x - run, p.y), av = vec2(p.y - run, p.x);  // (downstream, across)
  float r = mix(wv < .999 ? ripples(ah, uT) : 0., wv > .001 ? ripples(av, uT) : 0., wv);

  if (S.r > .004) {
    // the bed wavers under the moving surface
    vec2 wob = vec2(r, mix(vnoise(ah*vec2(3., 14.) + 5.), vnoise(av*vec2(3., 14.) + 5.), wv)) - .5;
    vec3 bed = texture2D(uBoard, v + wob*.0011*S.r*e).rgb;

    // light on the gravel, focused by the ripples and carried downstream
    float ch = wv < .999 ? caustic(vec2(p.x - run, p.y), uT) : 0.;
    float cv = wv > .001 ? caustic(vec2(p.x, p.y - run), uT) : 0.;
    float lit = S.g;

    // the leaves' shadows on the bed, where the sun reaches it
    vec4 L0 = leaf(p, uLeaf0, uLeafLen.x, uLeafTone.x);
    vec4 L1 = leaf(p, uLeaf1, uLeafLen.y, uLeafTone.y);
    float shade = max(leafShadow(p, uLeaf0, uLeafLen.x), leafShadow(p, uLeaf1, uLeafLen.y));
    bed *= 1. - .3*shade*S.g;
    lit *= 1. - .85*shade;

    bed += vec3(${v.color.map(u).join(", ")}) * (min(mix(ch, cv, wv), 1.2) - ${u(v.mean)}) * ${u(v.gain)} * lit;
    // the sky and the window on the ripples, and the sun's glints
    bed += vec3(.9, .95, 1.) * smoothstep(.56, .86, r) * .08;
    bed += vec3(1., .98, .92) * mix(glint(ah, uT), glint(av, uT), wv) * .4 * smoothstep(.5, .9, lit);
    // the leaves on top
    bed = mix(bed, L0.rgb, L0.a);
    bed = mix(bed, L1.rgb, L1.a);
    col = mix(col, bed, S.r * e);
  }

  // the stones' wet edges: the ripples below throw their light up them, soft
  // bands running downstream with the water
  col += vec3(1., .98, .93) * smoothstep(.55, .85, r) * S.b * .22 * e;
  gl_FragColor = vec4(col, 1.);
}`;function j(){}function Y(){}const G="/sounds/board-skins/river_stones",U=Object.freeze([]),K={bed:`${G}/bed.mp3`,events:[],eventsOf:()=>U},J={id:"river_stones",assets:z,shader:V,uniforms:I,scene:D,restScene:N,drawGround:j,drawFilm:Y,light:H,lightsFor:B,ambient:K,fps:24};
return{"CAUSTIC":v,"SHADER":V,"ambient":K,"assets":z,"default":J,"drawFilm":Y,"drawGround":j,"light":H,"uniforms":I}};
M["thunderstorm"]=()=>{const k=t=>t-Math.floor(t),r=(t,o)=>k(Math.sin(t*127.1+o*311.7)*43758.5453),b=(t,o,e)=>{const s=Math.min(1,Math.max(0,(e-t)/(o-t)));return s*s*(3-2*s)};function v(t,o){let e=k(t*.1031),s=k(o*.1031),n=e;const a=e*(s+33.33)+s*(n+33.33)+n*(e+33.33);return e+=a,s+=a,n+=a,k((e+s)*n)}function A(t,o){const e=Math.floor(t),s=Math.floor(o);let n=t-e,a=o-s;n=n*n*(3-2*n),a=a*a*(3-2*a);const l=v(e,s)+(v(e+1,s)-v(e,s))*n,c=v(e,s+1)+(v(e+1,s+1)-v(e,s+1))*n;return l+(c-l)*a}const w=1800,I=.6,g=[Math.cos(I),Math.sin(I)],u={scale:.2,speed:.1,lo:.5,hi:.78,depth:.36,fade:6},P=t=>b(0,u.fade,t)*b(w,w-u.fade,t);function T(t,o,e){const s=u.scale,n=(t-g[0]*u.speed*e)*s,a=(o-g[1]*u.speed*e)*s;let l=.5*A(n,a)+.25*A(n*2.03+7,a*2.03+7)+.125*A(n*4.01+13,a*4.01+13);return l+=.25*A(t*.23+e*.011+31,o*.23-e*.007+31),b(u.lo,u.hi,l)}const d={every:1/100,fall:.15,run:.5,splash:.5};function C(t,o,e){const s=t/o,n=Math.floor(s),a=s-n,l=a*a*(3-2*a);return r(n,e)+(r(n+1,e)-r(n,e))*l}const E=t=>(.3+.7*C(t,18,91))*b(0,3,t)*b(w,w-1,t);function W(t){const o=[],e=[],s=Math.floor((t-d.splash)/d.every)-1,n=Math.floor((t+d.fall)/d.every);for(let a=s;a<=n;a++){const l=(a+r(a,1))*d.every;if(r(a,2)>=E(l))continue;const c=-.3+8.6*r(a,3),i=-.3+8.6*r(a,4),h=r(a,5),f=t-l;if(f<0&&f>=-.15){const y=-f/d.fall;o.push({id:a,x:c-g[0]*d.run*y,y:i-g[1]*d.run*y,len:.16+.18*h,alpha:(.2+.16*h)*Math.min(1,(1-y)/.35),size:h})}else f>=0&&f<=d.splash&&e.push({id:a,x:c,y:i,k:f/d.splash,size:h})}return{drops:o,splashes:e}}const D=[[2,5.433,2,6.276],[5.351,5,6.257,5],[4,.76,4,1.638],[7,5.221,7,5.983],[2,4.362,2,5.005],[1.099,7,1.949,7],[6,2.044,6,3.211],[2.555,4,3.644,4],[3.163,1,4.455,1],[4.176,1,5.506,1]],M=5.5;function O(t){for(let o=Math.floor(t/M)-1;o<=Math.floor(t/M);o++){if(o<1||r(o,71)<.3)continue;const e=o*M+r(o,73)*M*.6,s=.8+.6*r(o,74),n=t-e;if(n<0||n>s)continue;const a=Math.floor(r(o,72)*D.length);let[l,c,i,h]=D[a];r(o,75)<.5&&([l,c,i,h]=[i,h,l,c]);const f=n/s,y=Math.min(1,n/.05)*(1-f)**1.4,_=.45+.55*r(Math.floor(n*15),o*7+76),G=y*_*(.65+.35*r(o,77)),S=Math.min(1,f*1.25);return{id:o,bolt:a,age:n,x1:l,y1:c,x2:i,y2:h,strength:G,run:S,x:l+(i-l)*S,y:c+(h-c)*S}}return null}const m=30,F=1.6,B=[4+40*Math.cos(50*Math.PI/180),4-40*Math.sin(50*Math.PI/180)],H=t=>t*m+8+r(t,81)*(m-14),N=t=>t<0||r(t,80)<.15,R=t=>r(t,82)**.7,$=t=>t<0?0:t<.016?t/.016:Math.exp(-(t-.016)/.06);function V(t){for(let o=Math.floor(t/m)-1;o<=Math.floor(t/m);o++){if(N(o))continue;const e=t-H(o);if(e<0||e>F)continue;const s=R(o);let n=$(e);n+=(.45+.4*r(o,84))*$(e-.07-.07*r(o,83)),r(o,85)>.45&&(n+=(.25+.35*r(o,87))*$(e-.22-.12*r(o,86))),n+=.14*Math.exp(-e/.35)*Math.min(1,e/.02);const a=Math.min(1,n)*(1-.65*s)*b(F,F-.3,e);return{id:o,age:e,far:s,level:a}}return null}function U(t){for(let o=Math.floor((t-5)/m)-1;o<=Math.floor(t/m);o++){if(N(o))continue;const e=R(o),s=t-(H(o)+.9+3.6*e);if(s<0||s>.3)continue;const n=e<.35?0:e<.7?1:2;return{id:o*3+n,age:s,x:1.5+5*r(o,88),gain:1-.45*e}}return null}function Y(t){const{drops:o,splashes:e}=W(t);return{t,fade:P(t),rain:E(t),drops:o,splashes:e,crackle:O(t),flash:V(t),thunder:U(t)}}const j={t:0,fade:0,rain:0,drops:[],splashes:[],crackle:null,flash:null,thunder:null};function K(t,o,e){if(!(t.fade>0))return 1;const s=t.flash?t.flash.level:0;return 1-u.depth*T(o,e,t.t)*t.fade*(1-s)}function X(t,o,e,s){const n=t.crackle;n&&n.strength>.02&&s(n.x,n.y,1.4*n.strength,.55,!1);const a=t.flash;a&&a.level>.01&&s(B[0],B[1],2.4*a.level,40,!0)}const L="/img/boards/fx/thunderstorm",q={still:"/img/boards/thunderstorm.webp",textures:{uStill:"/img/boards/thunderstorm.webp",uShade:`${L}/shade.webp`,uFlashPic:`${L}/flash.webp`,uGlow:`${L}/glow.webp`}},J=2,Q=.85,Z={key:{angle:135,sheen:.18,shade:.22},balance:[242,246,255],shadow:{x:.01,y:.014,blur:.016,alpha:.22,color:[16,20,38],contact:{y:.006,blur:.005,alpha:.42}},glow:[178,204,255],tint:[226,236,255],ambient:.04,rim:{color:[222,234,255],width:.04,base:.05},sun:{shade:[154,158,164]}},p=t=>Number.isInteger(t)?`${t}.`:`${t}`;function tt(t,o){const e=t.crackle,s=t.flash?t.flash.level:0;return{uT:t.t,uLive:o?1:0,uFade:t.fade,uFlash:s*Q,uBolts:1+.9*s,uArcA:e?[e.x1,e.y1,e.strength]:[-9,-9,0],uArcB:e?[e.x2,e.y2,e.run]:[-9,-9,0]}}const ot=`precision highp float;
varying vec2 v;
uniform sampler2D uStill, uShade, uFlashPic, uGlow;
uniform float uT, uLive, uFade, uFlash, uBolts;
uniform vec3 uArcA;   // the crackling bolt: one end x, y, and its strength
uniform vec3 uArcB;   // its other end x, y, and where its hot spot runs (0..1)

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }

const vec2 WIND = vec2(${p(g[0])}, ${p(g[1])});

// how deep in a cloud's shade the board is (twin of cloudShade in thunderstormScene.js)
float clouds(vec2 p, float t){
  vec2 q = (p - WIND*${p(u.speed)}*t) * ${p(u.scale)};
  float n = .5*vnoise(q) + .25*vnoise(q*2.03 + 7.) + .125*vnoise(q*4.01 + 13.);
  n += .25*vnoise(p*.23 + vec2(t*.011, -t*.007) + 31.);
  return smoothstep(${p(u.lo)}, ${p(u.hi)}, n);
}

void main(){
  vec2 p = v*8.;
  float t = uT*uLive;
  vec3 col = texture2D(uStill, v).rgb;

  // the clouds' shade, lifted by a flash
  vec3 shade = texture2D(uShade, v).rgb;
  col = mix(col, shade, clouds(p, t) * ${p(u.depth)} * uFade * (1. - uFlash));
  // a flash: the board lit from high up on the right for an instant
  col = mix(col, texture2D(uFlashPic, v).rgb, uFlash);

  // the bolts: their light breathes slowly along each seam, swells with a
  // flash, and the crackling one flickers up, a hot spot running along it
  vec3 g = texture2D(uGlow, v).rgb / ${p(J)};
  vec2 fr = fract(p);
  float kH = clamp((min(fr.x, 1. - fr.x) - min(fr.y, 1. - fr.y))*10. + .5, 0., 1.);   // 1 in a seam across
  float bH = vnoise(vec2(p.x*1.3 + floor(p.y + .5)*5.31 + 42.5, t*.5));
  float bV = vnoise(vec2(p.y*1.3 + floor(p.x + .5)*5.31, t*.5));
  float breath = (mix(bV, bH, kH) - .5) * .5 * uFade;
  vec2 ab = uArcB.xy - uArcA.xy;
  float u = clamp(dot(p - uArcA.xy, ab) / max(dot(ab, ab), 1e-4), 0., 1.);
  float d = length(p - uArcA.xy - ab*u);
  float hot = exp(-(u - uArcB.z)*(u - uArcB.z) / .03);
  float arc = uArcA.z * smoothstep(.22, .06, d);
  col += g * ((1. + breath) * uBolts - 1. + arc * (1.2 + 1.8*hot));
  // the crackle's soft glow on the plates beside it
  col += vec3(.45, .62, 1.) * uArcA.z * exp(-d*d / .01) * (.35 + .65*hot) * .16;
  gl_FragColor = vec4(col, 1.);
}`;let x=null;function et(){if(x||typeof document>"u")return x;const t=o=>{const e=document.createElement("canvas");e.width=e.height=48;const s=e.getContext("2d"),n=s.createRadialGradient(24,24,0,24,24,24);for(const[a,l]of o)n.addColorStop(a,l);return s.fillStyle=n,s.fillRect(0,0,48,48),e};return x={speck:t([[0,"rgba(244,248,255,0.9)"],[.35,"rgba(236,242,255,0.45)"],[1,"rgba(236,242,255,0)"]]),ring:t([[.4,"rgba(230,238,255,0)"],[.6,"rgba(236,242,255,0.9)"],[.74,"rgba(230,238,255,0)"],[.75,"rgba(20,28,52,0)"],[.86,"rgba(20,28,52,0.3)"],[1,"rgba(20,28,52,0)"]])},x}function nt(t,o,e){if(!o.splashes.length)return;const s=et();if(!s)return;const n=1+1.5*(o.flash?o.flash.level:0);for(const a of o.splashes){const l=a.x*e,c=a.y*e,i=.75+.5*a.size;if(a.k<.25){const f=.022*i*e;t.globalAlpha=Math.min(1,(1-a.k/.25)*.5*n),t.drawImage(s.speck,l-f,c-f,2*f,2*f)}const h=(.018+.042*Math.sqrt(a.k))*i*e/.6;t.globalAlpha=Math.min(1,(1-a.k)**2*(.24+.16*a.size)*n),t.drawImage(s.ring,l-h,c-h,2*h,2*h)}t.globalAlpha=1}function st(t,o,e){if(!o.drops.length)return;const s=1+2*(o.flash?o.flash.level:0);t.lineCap="round",t.strokeStyle="rgb(226,234,255)";for(const n of o.drops){const a=n.x*e,l=n.y*e,c=g[0]*n.len*e,i=g[1]*n.len*e;t.lineWidth=e*(.006+.005*n.size),t.globalAlpha=Math.min(1,n.alpha*.4*s),t.beginPath(),t.moveTo(a-c,l-i),t.lineTo(a-c*.5,l-i*.5),t.stroke(),t.globalAlpha=Math.min(1,n.alpha*s),t.beginPath(),t.moveTo(a-c*.5,l-i*.5),t.lineTo(a,l),t.stroke()}t.globalAlpha=1}const z="/sounds/board-skins/thunderstorm",at={bed:`${z}/bed.mp3`,events:[0,1,2].map(t=>`${z}/thunder_${t}.mp3`),eventsOf:t=>{const o=t.thunder;return o?[{id:o.id,age:o.age,x:o.x,gain:o.gain*(.85+.15*r(o.id,89))}]:[]}},lt={id:"thunderstorm",assets:q,shader:ot,uniforms:tt,scene:Y,restScene:j,drawGround:nt,drawFilm:st,light:Z,lightsFor:X,sunAt:K,ambient:at,fps:30};
return{"FLASH_MIX":Q,"GLOW_GAIN":J,"SHADER":ot,"ambient":at,"assets":q,"default":lt,"drawFilm":st,"drawGround":nt,"light":Z,"uniforms":tt}};
M["winter"]=()=>{const I=t=>t-Math.floor(t),i=(t,n)=>I(Math.sin(t*127.1+n*311.7)*43758.5453);const r=[Math.cos(.55),Math.sin(.55)],M=-1.5,W=8*(r[0]+r[1])+1.5,u=9,h=2.6,G=t=>t<=0||t>=h?0:Math.sin(Math.PI*t/h)**2,S=t=>{const n=Math.min(Math.max(t,0),h);return n/2-h*Math.sin(2*Math.PI*n/h)/(4*Math.PI)},L=t=>t*u+i(t,41)*u*.5;function _(t){for(let n=Math.floor(t/u)-1;n<=Math.floor(t/u);n++){const s=t-L(n);if(s<0||s>h)continue;const o=.6+.4*i(n,42);return{id:n,age:s,strength:G(s)*o,band:M+(W-M)*(s/h),power:o}}return null}function A(t,n){let s=0;for(let o=Math.floor((t-h)/u)-1;o<=Math.floor(n/u);o++){const e=L(o),c=.6+.4*i(o,42);s+=(S(n-e)-S(t-e))*c}return s}const p=.04,d=[3.2,6],F=3.2;function T(t){const n=[],s=Math.floor((t-d[1])/p),o=Math.floor(t/p);for(let e=s;e<=o;e++){const c=e*p+i(e,1)*p,f=d[0]+(d[1]-d[0])*i(e,2),a=t-c;if(a<0||a>f)continue;const l=i(e,3)**1.6,v=.55+.9*l,b=-1.5+11*i(e,4),m=-1.5+10.5*i(e,5),N=m*r[0]-b*r[1],P=m*r[1]+b*r[0],x=v*(a+F*A(c,t)),y=Math.sin(a*(1.1+1.4*i(e,6))+6.28*i(e,7))*(.12+.18*l),g=N+r[0]*x-r[1]*y,w=P+r[1]*x+r[0]*y;if(g<-.3||w<-.3||g>8.3||w>8.3)continue;const E=Math.min(1,a/.5,(f-a)/.8);n.push({id:e,x:g,y:w,size:.016+.034*l,alpha:(.5+.45*l)*E,near:l})}return n}function $(t){if(!t)return[];const n=[];for(let s=0;s<44;s++){const o=t.id*31+s,e=-1+10*i(o,51),c=(i(o,52)-.5)*2.2,f=t.band+c,a=f*r[0]-e*r[1],l=f*r[1]+e*r[0];a<-.5||l<-.5||a>8.5||l>8.5||n.push({x:a,y:l,len:.35+.7*i(o,53),alpha:t.strength*(.35+.55*i(o,54))})}return n}function C(t){const n=_(t);return{t,gust:n,flakes:T(t),streaks:$(n)}}const R={t:0,gust:null,flakes:[],streaks:[]};function U(t,n,s,o){const e=t.gust;if(!e||e.strength<.02)return;const c=n+.5,f=s+.5,a=c*r[0]+f*r[1],l=Math.max(-1,Math.min(1,e.band-a)),v=Math.exp(-(((e.band-a)/.9)**2));o(c+r[0]*l,f+r[1]*l,1.2*e.strength*v,.7,!1)}const k="/img/boards/fx/winter",q={still:"/img/boards/winter.webp",textures:{uWater:`${k}/water.webp`,uPlates:`${k}/plates.webp`}},z={key:{angle:135,sheen:.2,shade:.2},balance:[244,248,255],shadow:{x:.01,y:.014,blur:.016,alpha:.2,color:[12,26,48],contact:{y:.006,blur:.005,alpha:.4}},glow:[214,234,255],tint:[222,236,255],ambient:.05,rim:{color:[232,243,255],width:.04,base:.05}};function B(t,n){const s=t.gust;return{uT:t.t,uLive:n?1:0,uGust:s?s.strength:0,uBand:s?s.band:-9}}const O=`precision highp float;
varying vec2 v;
uniform sampler2D uWater, uPlates;
uniform float uT, uLive, uGust, uBand;

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), f.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), f.x), f.y); }
float fbm(vec2 p){ return .5*vnoise(p) + .25*vnoise(p*2.03 + 7.) + .125*vnoise(p*4.01 + 13.); }

const vec2 WIND = vec2(.8525245, .5226872);

// a glint on the snow: one sparkling facet per small cell, some cells none
vec3 glints(vec2 p, float t, float on){
  vec2 g = p / .07;
  vec2 c = floor(g);
  float h = hash12(c);
  if (h > .34) return vec3(0.);
  vec2 f = fract(g) - .5 - (vec2(hash12(c + 3.1), hash12(c + 5.7)) - .5) * .6;
  vec2 q = f * .07;                                      // squares
  float tw = sin(t*(1.3 + 2.6*hash12(c + 9.2)) + 6.2832*hash12(c + 1.3));
  tw = tw > 0. ? tw*tw*tw*tw*tw*tw*tw*tw : 0.;           // sharp, short twinkles
  tw = tw * (.85 + 1.3*uGust) + .05;
  float r2 = dot(q, q);
  float core = exp(-r2 / .00004);
  float arms = exp(-abs(q.x) / .003) * exp(-q.y*q.y / .00025) + exp(-abs(q.y) / .003) * exp(-q.x*q.x / .00025);
  return vec3(.95, .98, 1.) * (core + .45*arms) * tw * on;
}

void main(){
  vec2 p = v*8.;
  float t = uT*uLive;
  vec2 cell = floor(p);
  vec2 f = fract(p) - .5;
  float snow = mod(cell.x + cell.y, 2.) < .5 ? 1. : 0.;   // the light squares
  vec4 P = texture2D(uPlates, v);

  // the water: a slow drift under a faint shimmer
  vec2 wob = (vec2(vnoise(p*1.7 + t*.11), vnoise(p*1.7 - t*.09 + 4.)) - .5) * .0025 * uLive;
  vec3 water = texture2D(uWater, v + wob).rgb;
  water *= mix(1., .86 + .28*vnoise(p*2.2 - WIND*t*.18), uLive);

  vec3 plate = P.rgb;
  // frost on the ice: a veil that creeps in from a slab's edges and back, each
  // slab on its own slow breath
  float edge = .465 - max(abs(f.x), abs(f.y));
  float creep = .5*fbm(p*2.6 + cell*1.7) + .55*(1. - smoothstep(0., .28, edge));
  float ph = fract((cell.x*8. + cell.y + 1.) * .6180339887);
  float level = 1.08 - .5*(.5 + .5*sin(t*(.09 + .06*fract(ph*7.31)) + 6.2832*ph));
  float veil = smoothstep(level - .12, level + .08, creep) * (1. - snow) * uLive;
  plate = mix(plate, vec3(.82, .9, .97), veil * .42);
  // glints on the snow
  plate += glints(p, t, snow * smoothstep(.04, .08, edge) * uLive);

  vec3 col = mix(water, plate, P.a);
  // a gust: a band of bright powder sweeping along the wind
  float s = dot(p, WIND), d = (s - uBand)/.95;
  float band = exp(-d*d) * uGust;
  float streak = .55 + .45*vnoise(vec2(dot(p, WIND)*1.2, dot(p, vec2(-WIND.y, WIND.x))*9.) - vec2(t*.8, 0.));
  col += vec3(.86, .93, 1.) * band * .26 * streak;
  gl_FragColor = vec4(col, 1.);
}`;function K(){}function V(t,n,s){for(const o of n.flakes){const e=o.x*s,c=o.y*s,f=o.size*s,a=t.createRadialGradient(e,c,0,e,c,f*(1.6+1.6*o.near));a.addColorStop(0,`rgba(250,253,255,${o.alpha})`),a.addColorStop(.45-.2*o.near,`rgba(240,248,255,${o.alpha*.7})`),a.addColorStop(1,"rgba(235,245,255,0)"),t.fillStyle=a,t.beginPath(),t.arc(e,c,f*(1.6+1.6*o.near),0,7),t.fill()}t.lineCap="round";for(const o of n.streaks){const e=o.x*s,c=o.y*s,f=r[0]*o.len*s,a=r[1]*o.len*s,l=t.createLinearGradient(e-f,c-a,e,c);l.addColorStop(0,"rgba(240,248,255,0)"),l.addColorStop(1,`rgba(244,250,255,${o.alpha*.55})`),t.strokeStyle=l,t.lineWidth=s*.032,t.beginPath(),t.moveTo(e-f,c-a),t.lineTo(e,c),t.stroke()}}const D="/sounds/board-skins/winter",Y={bed:`${D}/bed.mp3`,events:[0,1].map(t=>`${D}/gust_${t}.mp3`),eventsOf:t=>t.gust?[{id:t.gust.id,age:t.gust.age,x:4,gain:.6+.4*i(t.gust.id,43)}]:[]},H={id:"winter",assets:q,shader:O,uniforms:B,scene:C,restScene:R,drawGround:K,drawFilm:V,light:z,lightsFor:U,ambient:Y,fps:30};
return{"SHADER":O,"ambient":Y,"assets":q,"default":H,"drawFilm":V,"drawGround":K,"light":z,"uniforms":B}};
const C={},W=k=>C[k]||(C[k]=M[k]());W.has=k=>k in M;return W;
})(FXH);
