/* ===================== ANATOMY FIGURES =====================
   2D "labelled atlas" figures (own vector art): real 7.5-head proportions, shaded muscles with
   fibre striations, cream tendons/fascia, deep layer, zoom viewer with labels.
   3D view: Z-Anatomy muscle atlas (CC BY-SA 4.0, built on BodyParts3D, CC BY 4.0, DBCLS),
   web/anatomy/body.gltf.json, loaded on demand with three.js.                                     */
const SVGNS = "http://www.w3.org/2000/svg";

/* old 12-head drawing -> 7.5 heads (chin 1, nipples 2, navel 3, crotch 4, knee ~5.7, soles 7.5) */
const A_YMAP = [[0,0],[70,98],[100,122],[165,185],[240,262],[300,340],[476,490],[600,604],[632,635],[700,700]];
const A_KX = [[0,1],[160,1],[240,1.1],[320,1.12],[476,1.04],[700,1.04]];
const aLerp = (T,v) => { for (let i=1;i<T.length;i++){ const [a,b]=T[i-1],[c,d]=T[i]; if (v<=c) return b+(v-a)*(d-b)/(c-a); } return T[T.length-1][1]; };
const aPt = ([x,y]) => [150-(150-x)*aLerp(A_KX,y), aLerp(A_YMAP,y)];
const aNum = /(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g;
const aRemap = p => p.replace(aNum, (m,x,y) => aPt([+x,+y]).map(n=>n.toFixed(1)).join(","));
const aMirror = p => p.replace(aNum, (m,x,y) => (300-x).toFixed(1)+","+y);
const ASH = SH.map(([id,v,d,p]) => [id,v,d,aRemap(p)]);
const ASIL = [aRemap(SIL)]; ASIL.push(aMirror(ASIL[0]));
const ABONES = {f:aRemap(BONES.f), b:aRemap(BONES.b)};
const ATEND = [
 ["f","M147,168 L150,168 L150,298 L148,298 Z",1], ["f","M150,100 L145,104 L146,160 L150,167 Z",1],
 ["f","M116,462 C116,454 128,454 128,462 L127,474 L124,500 L119,500 L117,474 Z",1],
 ["f","M66,318 L83,323 L81,331 L64,327 Z",.95], ["f","M102,586 L119,588 L119,597 L102,595 Z",.95],
 ["b","M150,206 L137,222 L135,268 L150,286 Z",.5], ["b","M112,556 L121,558 L119,604 L113,604 Z",1],
 ["b","M150,94 L144,104 L150,114 Z",1], ["b","M88,232 C92,228 98,230 98,236 C96,242 90,242 88,238 Z",1],
 ["b","M64,326 L80,330 L78,336 L62,332 Z",.95]
].map(([v,p,o]) => { const q = aRemap(p); return [v,[q,aMirror(q)],o]; });
const AINT = (() => { const s = [195,220,245].map(y => aRemap(`M148,${y} L133,${y}`)).join(" "); return [s, aMirror(s)]; })();
/* fibre direction: to = converge on the insertion, dir = parallel (old coordinates) */
const AFIB = { pecC:{to:[92,122]}, pecS:{to:[92,128]}, deltA:{to:[86,168]}, deltL:{to:[84,170]}, deltP:{to:[86,168]},
 trapU:{to:[100,104]}, trapM:{dir:[1,0]}, trapL:{to:[118,128]}, lat:{to:[100,160]}, infra:{to:[100,122]}, terMin:{dir:[1,-.3]},
 terMaj:{dir:[1,-.5]}, supra:{dir:[1,0]}, rhom:{dir:[1,-.6]}, gMax:{dir:[-44,50]}, gMed:{to:[100,304]}, gMin:{to:[102,302]},
 piri:{dir:[1,0]}, serr:{dir:[-1,-.45]}, extObl:{dir:[1,1.1]}, intObl:{dir:[1,-1]}, transAb:{dir:[1,0]}, ql:{dir:[.3,1]},
 sol:{to:[116,606]}, gasL:{to:[116,604]}, gasM:{to:[117,604]}, triLat:{to:[96,238]}, triLong:{to:[96,238]}, pecMin:{to:[112,112]} };
const ABULK = {};
"gMax vl rf vm deltA deltL deltP pecS pecC lat gasL gasM trapU erector bf triLong triLat bic sol add".split(" ").forEach(k=>ABULK[k]=3);
"serr extObl intObl transAb tibA per sart grac scm flex ext brRad brach terMin terMaj supra multif ql piri rhom gMin ilio tfl triMed pecMin subscap".split(" ").forEach(k=>ABULK[k]=1);
const aBulk = id => ABULK[id]||2;
const AVW = 230; /* offset between front and back when both are drawn in one svg */

/* sample each outline once: centroid, box, fibre paths */
const AGEO = [];
function aGeo(i){
  if (AGEO[i]) return AGEO[i];
  let meas = document.getElementById("anatMeas");
  if (!meas){ meas = document.createElementNS(SVGNS,"svg"); meas.id = "anatMeas"; meas.setAttribute("style","position:absolute;width:0;height:0;overflow:hidden"); meas.setAttribute("aria-hidden","true"); document.body.appendChild(meas); }
  const [id,,,p] = ASH[i];
  const el = document.createElementNS(SVGNS,"path"); el.setAttribute("d",p); meas.appendChild(el);
  const L = el.getTotalLength() || 1, n = Math.max(16, Math.ceil(L/1.2)), pts = [];
  for (let k=0;k<n;k++){ const q = el.getPointAtLength(k*L/n); pts.push([q.x,q.y]); }
  el.remove();
  let cx=0, cy=0; pts.forEach(q=>{cx+=q[0];cy+=q[1];}); cx/=n; cy/=n;
  let xx=0, yy=0, xy=0; pts.forEach(([x,y])=>{xx+=(x-cx)**2;yy+=(y-cy)**2;xy+=(x-cx)*(y-cy);});
  const ang = .5*Math.atan2(2*xy, xx-yy); let u = [Math.cos(ang), Math.sin(ang)];
  const F = AFIB[id], f = v => v.toFixed(1), gap = aBulk(id)===1 ? 1.5 : 1.7; let d = "";
  if (F && F.to){
    const t = aPt(F.to), step = Math.max(1, Math.round(gap/(L/n)));
    for (let k=0;k<n;k+=step){ const q = pts[k], mx=(q[0]+t[0])/2, my=(q[1]+t[1])/2;
      d += `M${f(q[0])},${f(q[1])}Q${f(mx+(mx-cx)*.12)},${f(my+(my-cy)*.12)} ${f(t[0])},${f(t[1])}`; }
  } else {
    if (F && F.dir){ const m = Math.hypot(...F.dir); u = [F.dir[0]/m, F.dir[1]/m]; }
    const nn = [-u[1], u[0]]; let a=1e9,b=-1e9,c=1e9,e=-1e9;
    pts.forEach(([x,y])=>{ const pu=(x-cx)*u[0]+(y-cy)*u[1], pn=(x-cx)*nn[0]+(y-cy)*nn[1]; a=Math.min(a,pu);b=Math.max(b,pu);c=Math.min(c,pn);e=Math.max(e,pn); });
    const mid = (c+e)/2;
    for (let s=c+gap/2; s<e; s+=gap){
      const bow = (s-mid)*.45, x0=cx+nn[0]*s+u[0]*(a-2), y0=cy+nn[1]*s+u[1]*(a-2), x1=cx+nn[0]*s+u[0]*(b+2), y1=cy+nn[1]*s+u[1]*(b+2);
      d += `M${f(x0)},${f(y0)}Q${f((x0+x1)/2+nn[0]*bow)},${f((y0+y1)/2+nn[1]*bow)} ${f(x1)},${f(y1)}`; }
  }
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; pts.forEach(([x,y])=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);});
  return AGEO[i] = {p:[p, aMirror(p)], fib:[d, aMirror(d)], box:[x0,y0,x1,y1], c:[cx,cy]};
}

/* shared gradients, clip paths and filters (one hidden svg) */
function anatDefs(){
  if (document.getElementById("anatDefs")) return;
  let s = "";
  ASH.forEach((sh,i) => { const g = aGeo(i); s += `<clipPath id="ac${i}"><path d="${g.p[0]}"/></clipPath><clipPath id="ac${i}m"><path d="${g.p[1]}"/></clipPath>`; });
  const LV = {3:["#d9533f","#7a1712"], 2:["#e0826f","#9c3a30"], 1:["#ecb8aa","#c27e70"]};
  for (const b of [1,2,3]){ const r = b===3?.62:b===2?.72:.85;
    for (const l of [1,2,3]) s += `<radialGradient id="ag${l}${b}" cx=".5" cy=".42" r="${r}" fx=".45" fy=".3"><stop offset="0" stop-color="${LV[l][0]}"/><stop offset="1" stop-color="${LV[l][1]}"/></radialGradient>`;
    s += `<radialGradient id="ag0${b}" cx=".5" cy=".42" r="${r}" fx=".45" fy=".3"><stop offset="0" style="stop-color:var(--f0a)"/><stop offset="1" style="stop-color:var(--f0b)"/></radialGradient>`;
    s += `<radialGradient id="apl${b}" cx=".5" cy=".4" r=".6" fx=".46" fy=".26"><stop offset="0" stop-color="#fff" stop-opacity="${.16+b*.08}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${.1+b*.08}"/></radialGradient>`; }
  s += `<radialGradient id="agap" cx=".7" cy=".35" r=".9"><stop offset="0" style="stop-color:var(--f0b)"/><stop offset="1" style="stop-color:var(--edge)"/></radialGradient>`;
  s += `<radialGradient id="ahead" cx=".5" cy=".4" r=".6" fx=".42" fy=".3"><stop offset="0" style="stop-color:var(--skA)"/><stop offset="1" style="stop-color:var(--skB)"/></radialGradient>`;
  s += `<linearGradient id="aneck" x1="0" x2="1"><stop offset="0" style="stop-color:var(--skB)"/><stop offset=".5" style="stop-color:var(--skA)"/><stop offset="1" style="stop-color:var(--skB)"/></linearGradient>`;
  s += `<linearGradient id="atend" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf4e6"/><stop offset="1" stop-color="#d2c1a3"/></linearGradient>`;
  const svg = document.createElementNS(SVGNS,"svg"); svg.id = "anatDefs"; svg.setAttribute("aria-hidden","true");
  svg.setAttribute("style","position:absolute;width:0;height:0;overflow:hidden"); svg.innerHTML = `<defs>${s}</defs>`;
  document.body.appendChild(svg);
}

function aHalf(view, hit, o, side){
  let sup = "", deep = "";
  ASH.forEach(([id,v,d],i) => {
    if (v!==view) return;
    const l = hit[id]||0, b = aBulk(id), g = aGeo(i), p = g.p[side], nm = esc(MU[id][0]);
    if (d){ if (o.deep) deep += `<path class="d" data-m="${id}" d="${p}"${l?` style="fill:${l===3?"var(--p)":l===2?"var(--s)":"var(--st)"};fill-opacity:.45;stroke:var(--p)"`:""}><title>${nm} (deep)</title></path>`; return; }
    if (o.mini){ sup += `<path d="${p}" fill="url(#ag${l}${b})" stroke="var(--edge)" stroke-width=".6" stroke-opacity="${l?.7:.35}"/>`; return; }
    sup += `<g class="mu" data-m="${id}"><title>${nm}</title><path d="${p}" fill="url(#ag${l}${b})"/><path d="${p}" fill="url(#apl${b})"/>`+
      `<path class="fib" d="${g.fib[side]}" clip-path="url(#ac${i}${side?"m":""})" stroke="${l?"var(--fibD)":"var(--fibF)"}" stroke-width="${b===3?.5:.42}"/>`+
      `<path class="edge" d="${p}" stroke-width="${l===3?.7:.45}" stroke-opacity="${l?.75:.35}"/></g>`;
  });
  const tend = ATEND.filter(t=>t[0]===view).map(t=>`<path d="${t[1][side]}" fill="url(#atend)" opacity="${t[2]}" stroke="#b9a684" stroke-width=".3"/>`).join("")
    + (view==="f" ? `<path d="${AINT[side]}" stroke="#efe4cf" stroke-width="1.6" fill="none"/>` : "");
  return `<path d="${ASIL[side]}" fill="url(#agap)" stroke="var(--edge)" stroke-opacity=".5" stroke-width=".6"/>${sup}${tend}${deep}`;
}
function aHead(view){
  const neck = `<path d="M134,82 L166,82 L170,126 L130,126 Z" fill="url(#aneck)"/>`;
  const top = `<ellipse cx="119" cy="60" rx="5" ry="10" fill="url(#ahead)"/><ellipse cx="181" cy="60" rx="5" ry="10" fill="url(#ahead)"/>`+
    `<ellipse cx="150" cy="56" rx="30" ry="40.5" fill="url(#ahead)" stroke="var(--edge)" stroke-opacity=".4" stroke-width=".6"/>`+
    (view==="f" ? `<path d="M138,52 q4,-3 8,0 M154,52 q4,-3 8,0 M146,72 q4,2 8,0" stroke="var(--edge)" stroke-opacity=".35" stroke-width=".8" fill="none"/>` : "");
  return {neck, top};
}
const A_JOINT = {hip:[118,300], knee:[116,476], shoulder:[92,108], back:[150,262]};
function aBody(view, hit, o){
  const h = aHead(view);
  let out = h.neck + aHalf(view,hit,o,0) + aHalf(view,hit,o,1) + h.top;
  if (o.bone){ out += `<path class="bone" d="${ABONES[view]}"/><path class="bone" d="${aMirror(ABONES[view])}"/>`;
    if (view==="b") for (let y=74;y<=290;y+=10){ const [, ny] = aPt([150,y]), [, ny2] = aPt([150,y+7]); out += `<rect x="146" y="${ny.toFixed(1)}" width="8" height="${(ny2-ny).toFixed(1)}" rx="2" fill="none" stroke="var(--bone)" stroke-width="1"/>`; } }
  if (o.joints){ const c = l => l>=2?"var(--bad)":l===1?"var(--amb)":"var(--ok)", J = o.joints;
    const dot = (k,l) => { const [x,y] = aPt(A_JOINT[k]); return `<circle cx="${x}" cy="${y}" r="8" fill="${c(l)}" stroke="var(--card)" stroke-width="2.5"/><circle cx="${300-x}" cy="${y}" r="8" fill="${c(l)}" stroke="var(--card)" stroke-width="2.5"/>`; };
    out += dot("hip",J.hip)+dot("knee",J.knee)+dot("shoulder",J.shoulder);
    if (view==="b"){ const [x,y] = aPt(A_JOINT.back); out += `<circle cx="${x}" cy="${y}" r="8" fill="${c(J.back)}" stroke="var(--card)" stroke-width="2.5"/>`; } }
  return out;
}
/* one view, one svg (used in pairs inside .figs) */
function fig(view, hit, o){
  o = o||{}; anatDefs();
  const lab = o.mini ? "" : `<text x="150" y="652" text-anchor="middle" font-size="13" fill="var(--mute)">${view==="f"?"Front":"Back"}</text>`;
  return `<svg viewBox="35 8 230 ${o.mini?636:652}" role="img" aria-label="${view==="f"?"Front":"Back"} muscle view">${aBody(view,hit,o)}${lab}</svg>`;
}
/* both views in one svg (zoom viewer, lens) */
function figPair(hit, o){
  o = o||{}; anatDefs(); const views = o.views||["f","b"];
  const body = views.map((v,k) => `<g transform="translate(${k*AVW},0)">${aBody(v,hit,o)}</g>`).join("");
  return `<svg viewBox="35 8 ${230+(views.length-1)*AVW} 636" role="img" aria-label="Muscle figure">${body}<g class="labels"></g></svg>`;
}
const use3D = ex => !!(S.cfg.view3d && S.cfg.view3d[ex]);
/* small figure beside an exercise: 2D atlas or a 3D snapshot; tap opens the zoom viewer */
function miniFig(ex, o){
  const E = LIB[ex]; const h = E ? E.m : {}; anatDefs();
  if (o && o.allow3d && use3D(ex)){
    const src = A3SNAP[snapKey(ex)];
    if (!src) queueSnap(ex);
    return `<span class="mini m3" data-act="zoom" data-ex="${esc(ex)}" data-snap="${esc(ex)}" role="button" aria-label="Open 3D view">${src?`<img src="${src}" alt="">`:`<span class="sub">3D…</span>`}</span>`;
  }
  const one = v => fig(v,h,{mini:1}).replace(/^<svg[^>]*>|<\/svg>$/g,"");
  return `<svg class="mini" viewBox="0 0 120 130" data-act="zoom" data-ex="${esc(ex)}" data-lens="1" role="button" aria-label="Zoom muscle view"><g transform="scale(.2) translate(-35,-8)">${one("f")}</g><g transform="translate(58,0) scale(.2) translate(-35,-8)">${one("b")}</g></svg>`;
}

/* ---------- magnifier lens on hover (computer) ---------- */
let LENS = null, lensEx = null;
document.addEventListener("pointermove", e => {
  const m = e.pointerType==="mouse" && e.target.closest && e.target.closest("svg.mini[data-lens]");
  if (!LENS){ LENS = document.createElement("div"); LENS.className = "lens"; document.body.appendChild(LENS); }
  if (!m){ LENS.style.display = "none"; lensEx = null; return; }
  const ex = m.dataset.ex;
  if (lensEx!==ex){ lensEx = ex; LENS.innerHTML = figPair((LIB[ex]||{m:{}}).m); }
  const r = m.getBoundingClientRect(), fx = (e.clientX-r.left)/r.width, fy = (e.clientY-r.top)/r.height;
  /* mini layout: front at x 0..46, back at 58..104 of 120; height 0..127 of 130 */
  const ux = fx*120, uy = fy*130, k = ux>52 ? 1 : 0;
  const x = 35 + ((ux - k*58)/.2) + k*AVW, y = 8 + uy/.2, W = 70;
  LENS.firstChild.setAttribute("viewBox", `${x-W/2} ${y-W/2} ${W} ${W}`);
  LENS.style.display = "block";
  LENS.style.left = Math.min(innerWidth-196, e.clientX+18)+"px"; LENS.style.top = Math.max(8, e.clientY-200)+"px";
});

/* ---------- zoom viewer ---------- */
let ZV = null;
function openZoom(ex, mode){
  closeZoom(); if (LENS) LENS.style.display = "none";
  const E = LIB[ex]; if (!E) return;
  const ov = document.createElement("div"); ov.className = "overlay zov"; ov.id = "zov";
  ov.innerHTML = `<div class="modal zmodal" role="dialog" aria-modal="true" aria-label="Zoom">
   <div class="zh"><h2>${esc(E.n)}</h2>
    <span class="seg"><button data-z="2d">2D atlas</button><button data-z="3d">3D</button></span>
    <span class="zt"></span>
    <button class="btn sm" data-z="focus">Focus worked</button><button class="btn sm" data-z="in" aria-label="Zoom in">+</button><button class="btn sm" data-z="out" aria-label="Zoom out">−</button><button class="btn sm" data-z="reset">Reset</button>
    <button class="btn sm" data-z="detail">Details</button><button class="btn sm" data-z="close" aria-label="Close">✕</button></div>
   <div class="zstage" id="zst"></div><div class="zinfo" id="zinfo"></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener("click", e => { if (e.target===ov) closeZoom(); });
  ZV = {ex, st:ov.querySelector("#zst"), views:["f","b"], labels:true, deep:true, mode: mode || (use3D(ex)?"3d":"2d")};
  zoomMode(ZV.mode);
}
function closeZoom(){ const o = document.getElementById("zov"); if (o) o.remove(); if (ZV && ZV.t3) ZV.t3.dispose(); ZV = null; }
function zoomMode(mode){
  if (ZV.t3){ ZV.t3.dispose(); ZV.t3 = null; }
  ZV.mode = mode;
  document.querySelectorAll("#zov .zh .seg button").forEach(b=>b.classList.toggle("on", b.dataset.z===mode));
  const tools = document.querySelector("#zov .zt");
  const info = document.getElementById("zinfo");
  if (mode==="3d"){
    ZV.st.onwheel = ZV.st.onpointerdown = ZV.st.onpointermove = ZV.st.onpointerup = ZV.st.onpointercancel = null; ZV.svg = null;
    tools.innerHTML = `<button class="btn sm" data-z="front">Front</button><button class="btn sm" data-z="back">Back</button><button class="btn sm" data-z="side">Side</button>`;
    info.innerHTML = `Drag to turn, scroll or pinch to zoom, right-drag or two fingers to move. Tap a muscle to name it. <span class="sub">Model: Z-Anatomy (CC BY-SA 4.0) / BodyParts3D (CC BY 4.0).</span>`;
    ZV.st.innerHTML = `<div class="sub" style="padding:20px">Loading 3D model…</div>`;
    const myZV = ZV;
    make3D(ZV.st, {hit:LIB[ZV.ex].m, controls:true, onPick:showMuscleInfo}).then(t => { if (ZV!==myZV || ZV.mode!=="3d"){ t.dispose(); return; } ZV.t3 = t; })
      .catch(err => { ZV.st.innerHTML = `<div class="sub" style="padding:20px">The 3D model could not load (${esc(err.message||err)}). Check the internet connection, or use the 2D atlas.</div>`; });
    return;
  }
  tools.innerHTML = `<span class="seg"><button data-z="vf">Front</button><button data-z="vb">Back</button><button data-z="vboth" class="on">Both</button></span>
    <button class="btn sm on" data-z="labels">Labels</button><button class="btn sm on" data-z="deep">Deep layer</button>`;
  info.textContent = "Scroll or pinch to zoom, drag to move. Tap a muscle to see its origin, insertion and action.";
  drawZ(true); bindPanZoom(ZV.st);
}
function drawZ(reset){
  ZV.st.innerHTML = figPair(LIB[ZV.ex].m, {views:ZV.views, deep:ZV.deep}) + `<span class="zpct" id="zpct"></span>`;
  ZV.svg = ZV.st.querySelector("svg"); ZV.svg.setAttribute("preserveAspectRatio","xMidYMid meet");
  ZV.full = {x:35, y:8, w:230+(ZV.views.length-1)*AVW, h:636};
  if (reset || !ZV.vb) ZV.vb = zFit(ZV.full);
  zApply();
}
function zFit(b){ const r = ZV.st.getBoundingClientRect(), ar = (r.height||400)/(r.width||400);
  let w = b.w, h = b.w*ar; if (h < b.h){ h = b.h; w = h/ar; } return {x:b.x+(b.w-w)/2, y:b.y+(b.h-h)/2, w, h}; }
function zApply(){
  const v = ZV.vb; ZV.svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
  const zoom = zFit(ZV.full).w/v.w, p = document.getElementById("zpct"); if (p) p.textContent = Math.round(zoom*100)+"%";
  zLabels(zoom);
}
function zLabels(zoom){
  const g = ZV.svg.querySelector("g.labels"); if (!g) return;
  if (!ZV.labels || zoom < 1.5){ g.innerHTML = ""; return; }
  const r = ZV.st.getBoundingClientRect(), u = ZV.vb.w/r.width, fs = 12*u, hit = LIB[ZV.ex].m, V = ZV.vb; let s = "";
  ZV.views.forEach((v,k) => {
    const items = [];
    ASH.forEach(([id,vv,d],i) => { if (vv!==v || !hit[id] || hit[id]<2 || (d && !ZV.deep)) return; const c = aGeo(i).c; items.push({id, x:c[0]+k*AVW, y:c[1]}); });
    items.sort((p,q)=>p.y-q.y); const last = {L:-1e9, R:-1e9};
    items.forEach(it => {
      const name = MU[it.id][0], w = .56*fs*name.length; let side = "L", tx = it.x-18*u;
      if (tx-w < V.x+6*u){ side = "R"; tx = it.x+18*u; }
      const ty = Math.max(it.y, last[side]+fs*1.3); last[side] = ty;
      s += `<path class="lead" d="M${it.x},${it.y} L${side==="L"?tx+2*u:tx-2*u},${ty}" style="stroke-width:${.9*u}"/><circle cx="${it.x}" cy="${it.y}" r="${1.8*u}" fill="var(--ink)"/><text class="lbl" x="${tx}" y="${ty+fs*.35}" text-anchor="${side==="L"?"end":"start"}" font-size="${fs}" style="stroke-width:${3*u}">${esc(name)}</text>`;
    });
  });
  g.innerHTML = s;
}
function zAt(cx, cy, f){
  const r = ZV.st.getBoundingClientRect(), v = ZV.vb, px = (cx-r.left)/r.width, py = (cy-r.top)/r.height, base = zFit(ZV.full);
  const w = Math.max(base.w/10, Math.min(base.w, v.w*f)), h = w*v.h/v.w, nx = v.x+px*v.w, ny = v.y+py*v.h;
  ZV.vb = {x:nx-px*w, y:ny-py*h, w, h}; zApply();
}
function zAnim(t){
  const from = {...ZV.vb}, t0 = performance.now(), me = ZV;
  const step = now => { if (ZV!==me || !ZV.svg) return; const k = Math.min(1,(now-t0)/320), e = 1-Math.pow(1-k,3);
    ZV.vb = {x:from.x+(t.x-from.x)*e, y:from.y+(t.y-from.y)*e, w:from.w+(t.w-from.w)*e, h:from.h+(t.h-from.h)*e}; zApply(); if (k<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function zFocus(){
  const hit = LIB[ZV.ex].m; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  const top = Math.max(0, ...Object.values(hit));
  ZV.views.forEach((v,k) => ASH.forEach(([id,vv,d],i) => {
    if (vv!==v || !top || hit[id]!==top || d) return; const b = aGeo(i).box;
    x0 = Math.min(x0, b[0]+k*AVW, 300-b[2]+k*AVW); x1 = Math.max(x1, b[2]+k*AVW, 300-b[0]+k*AVW); y0 = Math.min(y0,b[1]); y1 = Math.max(y1,b[3]); }));
  return x0>x1 ? zFit(ZV.full) : zFit({x:x0-14, y:y0-14, w:x1-x0+28, h:y1-y0+28});
}
function bindPanZoom(st){
  const P = new Map(); let moved = 0, downT = null;
  st.onwheel = e => { e.preventDefault(); zAt(e.clientX, e.clientY, e.deltaY>0?1.15:1/1.15); };
  st.onpointerdown = e => { st.setPointerCapture(e.pointerId); P.set(e.pointerId,[e.clientX,e.clientY]); moved = 0; downT = e.target; };
  st.onpointermove = e => {
    if (!P.has(e.pointerId) || !ZV || !ZV.svg) return;
    const prev = P.get(e.pointerId), cur = [e.clientX,e.clientY];
    if (P.size===1){ const r = st.getBoundingClientRect(), dx = cur[0]-prev[0], dy = cur[1]-prev[1]; moved += Math.abs(dx)+Math.abs(dy);
      ZV.vb.x -= dx*ZV.vb.w/r.width; ZV.vb.y -= dy*ZV.vb.h/r.height; zApply(); }
    else if (P.size===2){ const other = [...P.entries()].find(([id])=>id!==e.pointerId)[1];
      const d0 = Math.hypot(prev[0]-other[0], prev[1]-other[1]), d1 = Math.hypot(cur[0]-other[0], cur[1]-other[1]);
      moved += 10; if (d1>0) zAt((cur[0]+other[0])/2, (cur[1]+other[1])/2, d0/d1); }
    P.set(e.pointerId, cur);
  };
  const up = e => { P.delete(e.pointerId); if (moved<6 && downT){ const m = downT.closest && downT.closest("[data-m]"); if (m) showMuscleInfo(m.dataset.m); } downT = null; };
  st.onpointerup = up; st.onpointercancel = up;
}
function showMuscleInfo(id, rawName){
  const el = document.getElementById("zinfo"); if (!el || !ZV) return;
  if (!id){ el.innerHTML = rawName ? `<b>${esc(rawName)}</b> <span class="sub">· not tracked in this app</span>` : ""; return; }
  const M = MU[id], l = LIB[ZV.ex].m[id]||0;
  el.innerHTML = `<b>${esc(M[0])}</b> · ${esc(M[1])} · <b style="color:var(--p)">${["Not worked in this exercise","Stabilizer","Secondary","Primary"][l]}</b><div class="sub">Origin → insertion: ${esc(M[2])}. Action: ${esc(M[3])}.</div>`;
}
function zoomCmd(c){
  if (!ZV) return;
  if (c==="close") return closeZoom();
  if (c==="detail"){ const ex = ZV.ex; closeZoom(); openDetail(ex); return; }
  if (c==="2d"||c==="3d"){ if (c!==ZV.mode) zoomMode(c); return; }
  if (ZV.mode==="3d"){ if (ZV.t3) ZV.t3.cmd(c); return; }
  const r = ZV.st.getBoundingClientRect(), cx = r.left+r.width/2, cy = r.top+r.height/2;
  if (c==="in") return zAt(cx,cy,1/1.4);
  if (c==="out") return zAt(cx,cy,1.4);
  if (c==="reset") return zAnim(zFit(ZV.full));
  if (c==="focus") return zAnim(zFocus());
  if (c==="labels"){ ZV.labels = !ZV.labels; document.querySelector('#zov [data-z=labels]').classList.toggle("on",ZV.labels); if (ZV.labels && zFit(ZV.full).w/ZV.vb.w<1.5) zAnim(zFocus()); else zApply(); return; }
  if (c==="deep"){ ZV.deep = !ZV.deep; document.querySelector('#zov [data-z=deep]').classList.toggle("on",ZV.deep); drawZ(false); return; }
  if (c[0]==="v"){ ZV.views = c==="vf"?["f"]:c==="vb"?["b"]:["f","b"]; document.querySelectorAll('#zov .zt .seg button').forEach(b=>b.classList.toggle("on",b.dataset.z===c)); drawZ(true); }
}
document.addEventListener("click", e => { const b = e.target.closest("#zov [data-z]"); if (b) zoomCmd(b.dataset.z); });
document.addEventListener("keydown", e => { if (e.key==="Escape" && ZV) closeZoom(); });
addEventListener("resize", () => { if (ZV && ZV.svg){ ZV.vb = zFit(ZV.full); zApply(); } });

/* ---------- 3D (three.js + Z-Anatomy model, loaded on first use) ---------- */
const A3URL = "anatomy/body.gltf.json";
let A3LIB = null;
function load3D(){
  if (!A3LIB) A3LIB = (async () => {
    const THREE = await import("three");
    const [{GLTFLoader}, {OrbitControls}, {MeshoptDecoder}] = await Promise.all([
      import("three/addons/loaders/GLTFLoader.js"), import("three/addons/controls/OrbitControls.js"), import("three/addons/libs/meshopt_decoder.module.js")]);
    const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(A3URL);
    return {THREE, OrbitControls, scene:gltf.scene};
  })().catch(e => { A3LIB = null; throw e; });
  return A3LIB;
}
function a3Colors(){
  const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
  return {3:"#c62d22", 2:"#de7a68", 1:"#ecb4a6", 0:v("--m3d0")||"#b8a09b", t:"#e8dcc6", b:"#ebe3d2"};
}
function a3Paint(THREE, root, hit){
  const C = a3Colors(), mats = {};
  const mat = c => mats[c] || (mats[c] = new THREE.MeshStandardMaterial({color:c, roughness:.62, metalness:0, side:THREE.DoubleSide}));
  root.traverse(o => { if (!o.isMesh) return; const p = o.name.split("__");
    let c = C[0], l = 0;
    if (p[0]==="m"){ l = hit[p[1]]||0; c = C[l]; } else if (p[0]==="t") c = C.t; else if (p[0]==="b") c = C.b;
    o.material = mat(c); o.userData.app = p[0]==="m" ? p[1] : null; o.userData.lv = l; });
}
async function make3D(el, opt){
  const {THREE, OrbitControls, scene:model} = await load3D();
  const R = new THREE.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:!!opt.snapshot});
  R.setPixelRatio(Math.min(devicePixelRatio||1, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .02, 30);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x554848, 1.4));
  const k1 = new THREE.DirectionalLight(0xffffff, 2.0); k1.position.set(1.2,2.5,3); scene.add(k1);
  const k2 = new THREE.DirectionalLight(0xffffff, 1.3); k2.position.set(-1.5,2,-3); scene.add(k2);
  const body = model.clone(true); a3Paint(THREE, body, opt.hit); scene.add(body);
  const tgt = new THREE.Vector3(0,.88,0), HOME = new THREE.Vector3(0,.95,3.6);
  cam.position.copy(HOME); cam.lookAt(tgt);
  let ctl = null, alive = true, anim = null, dirty = true;
  if (!opt.snapshot){ el.innerHTML = ""; el.appendChild(R.domElement); }
  if (opt.controls){ ctl = new OrbitControls(cam, R.domElement); ctl.target.copy(tgt); ctl.enableDamping = true; ctl.minDistance = .25; ctl.maxDistance = 6; ctl.update(); }
  const size = () => { const w = el.clientWidth||300, h = el.clientHeight||400; R.setSize(w,h,false); cam.aspect = w/h; cam.updateProjectionMatrix(); dirty = true; };
  let ro = null;
  if (!opt.snapshot){ ro = new ResizeObserver(size); ro.observe(el); size(); }
  if (opt.onPick){
    const ray = new THREE.Raycaster(); let down = null;
    R.domElement.addEventListener("pointerdown", e => { down = [e.clientX,e.clientY]; });
    R.domElement.addEventListener("pointerup", e => {
      if (!down || Math.hypot(e.clientX-down[0], e.clientY-down[1])>5) return;
      const r = R.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1, -(e.clientY-r.top)/r.height*2+1), cam);
      const h = ray.intersectObject(body, true)[0]; if (!h) return;
      opt.onPick(h.object.userData.app, (h.object.userData.name||"").replace(/\.[lr]$/,""));
    });
  }
  const loop = () => { if (!alive) return;
    if (anim){ const k = Math.min(1,(performance.now()-anim.t0)/450), e = 1-Math.pow(1-k,3);
      cam.position.lerpVectors(anim.p0, anim.p1, e); ctl.target.lerpVectors(anim.q0, anim.q1, e); if (k>=1) anim = null; }
    const moved = ctl ? ctl.update() : false;   /* draw only when something changed: no idle GPU/CPU */
    if (moved || anim || dirty){ R.render(scene, cam); dirty = false; } requestAnimationFrame(loop); };
  if (!opt.snapshot) loop();
  const fly = (p, q) => { anim = {t0:performance.now(), p0:cam.position.clone(), p1:p, q0:ctl.target.clone(), q1:q}; };
  return {
    repaint(hit){ opt.hit = hit; a3Paint(THREE, body, hit); dirty = true; },
    dispose(){ alive = false; if (ro) ro.disconnect(); R.dispose(); if (!opt.snapshot) el.innerHTML = ""; },
    snap(w, h){ R.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix(); const out = [];
      for (const z of [1,-1]){ cam.position.set(0,.88,3.9*z); cam.lookAt(0,.86,0); R.render(scene, cam); out.push(R.domElement.toDataURL("image/png")); }
      return out; },
    cmd(c){ if (!ctl) return; const t = ctl.target.clone(), d = cam.position.distanceTo(t);
      if (c==="front") fly(new THREE.Vector3(t.x,t.y,t.z+d), t);
      if (c==="back") fly(new THREE.Vector3(t.x,t.y,t.z-d), t);
      if (c==="side") fly(new THREE.Vector3(t.x+d,t.y,t.z), t);
      if (c==="in"||c==="out") fly(t.clone().add(cam.position.clone().sub(t).multiplyScalar(c==="in"?.7:1.4)), t);
      if (c==="reset") fly(HOME.clone(), new THREE.Vector3(0,.88,0));
      if (c==="focus"){ const box = new THREE.Box3(); const top = Math.max(0, ...Object.values(opt.hit));
        body.traverse(o => { if (o.isMesh && top && o.userData.lv===top) box.expandByObject(o); });
        if (box.isEmpty()) return; const ctr = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()).length();
        const dir = cam.position.clone().sub(t).normalize();
        const back = ctr.z < -0.015, front = ctr.z > 0.015;   /* turn to the side the worked muscles are on */
        if ((back && dir.z > 0) || (front && dir.z < 0)) dir.z = -dir.z;
        fly(ctr.clone().add(dir.multiplyScalar(Math.max(.6, sz*2.2))), ctr); } }
  };
}
/* 3D snapshots for the small figure: front + back side by side, cached per exercise and theme.
   One shared offscreen renderer, repainted per exercise. */
const A3SNAP = {}; let snapQ = [], snapBusy = false, SNAPR = null;
const snapKey = ex => ex+"|"+(document.documentElement.dataset.theme||"light");
function queueSnap(ex){ if (!snapQ.includes(ex)) snapQ.push(ex); if (!snapBusy) runSnaps(); }
async function runSnaps(){
  snapBusy = true;
  try {
    if (!SNAPR) SNAPR = await make3D(document.createElement("div"), {hit:{}, snapshot:true});
    while (snapQ.length){
      const ex = snapQ.shift(), key = snapKey(ex); if (A3SNAP[key] || !LIB[ex]) continue;
      SNAPR.repaint(LIB[ex].m);
      const [f, b] = SNAPR.snap(150, 300);
      const c = document.createElement("canvas"); c.width = 240; c.height = 260; const g = c.getContext("2d");
      const [fi, bi] = await Promise.all([f,b].map(src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = src; })));
      g.drawImage(fi, -15, -22, 150, 300); g.drawImage(bi, 105, -22, 150, 300);
      A3SNAP[key] = c.toDataURL("image/png");
      document.querySelectorAll(`[data-snap="${CSS.escape(ex)}"]`).forEach(el => { el.innerHTML = `<img src="${A3SNAP[key]}" alt="">`; });
    }
  } catch(e){
    console.warn("3D snapshot failed", e);
    document.querySelectorAll("[data-snap]").forEach(el => { if (!el.querySelector("img")) el.innerHTML = `<span class="sub">3D unavailable</span>`; });
  }
  snapBusy = false;
}
