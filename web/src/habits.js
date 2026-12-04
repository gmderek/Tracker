/* ===================== HABITS =====================
   Definitions live in S.cfg.habits; each day's values in S.logs[date].habits = {habitId: value},
   so the Claude database, the Flask desktop copy and backups carry them with no extra plumbing.
   Values: Yes/No 1 = done, 0 = no, "s" = skipped. Measurable: a number, or "s".
   Strength score matches the Habits (Loop) app: score = prev*m + done*(1-m), m = 0.5^(sqrt(freq)/13);
   non-daily habits count hits over a window of 2 periods.                                          */
const HPAL = {purple:["#7b1fa2","#ce93d8"], red:["#c62828","#ef9a9a"], green:["#2e7d32","#81c784"], blue:["#1565c0","#64b5f6"],
  amber:["#9a5b00","#ffcc80"], teal:["#00796b","#80cbc4"], pink:["#ad1457","#f48fb1"], grey:["#546e7a","#b0bec5"]};
const HLINK = {"":"Typed by hand", am:"Workout · morning reps", pm:"Workout · evening reps", total:"Workout · total reps", bw:"Workout · body weight"};
const HCOLW = 52;
let HC = {};
function hReset(){ HC = {}; }
const habits = () => (S.cfg.habits||[]).filter(h=>!h.archived);
const habitById = id => (S.cfg.habits||[]).find(h=>h.id===id);
const hcol = h => (HPAL[h.color]||HPAL.blue)[theme()==="light"?0:1];
const hNum = v => { const n = Math.round(v*10)/10; return n>=10000 ? Math.round(n/1000)+"k" : String(n); };
function hFreqTxt(h){ const n = +h.fn||1, d = +h.fd||1;
  return d===1&&n===1 ? "Every day" : d===7 ? `${n}× a week` : d===30 ? `${n}× a month` : n===1 ? `Every ${d} days` : `${n} in ${d} days`; }
function hSub(h){ return h.type==="num" ? `${h.tt==="max"?"≤":"≥"}${h.target}${h.unit?" "+h.unit:""}${h.link?" · auto":""}` : hFreqTxt(h); }

/* linked value from the Workout log: null when that day has no workout reps */
function linkedVal(h, d){
  const l = S.logs[d]; if (!h.link || !l) return null;
  if (h.link==="bw") return +l.bw>0 ? +l.bw : null;
  const t = logTotals(d); if (!t) return null;
  const v = h.link==="am" ? t.am : h.link==="pm" ? t.pm : t.total;
  return v>0 ? v : null;
}
function hStored(h, d){ const l = S.logs[d]; return l && l.habits ? l.habits[h.id] : undefined; }
function hVal(h, d){ if (h.type==="num"){ const lv = linkedVal(h,d); if (lv!=null) return {v:lv, linked:true}; } return {v:hStored(h,d)}; }
function hSet(hid, d, v){ const l = logFor(d); l.habits = l.habits || {}; if (v===undefined || v===null || v==="") delete l.habits[hid]; else l.habits[hid] = v; saveLog(d); }
const hDone = (h, v) => h.type==="num" ? (typeof v==="number" && (h.tt==="max" ? v<=+h.target : v>=+h.target)) : v===1;

function hDates(){ return HC._dates || (HC._dates = Object.keys(S.logs).sort()); }
/* daily strength score (0..1) from the first entry to today */
function hScores(h){
  const key = "s_"+h.id; if (HC[key]) return HC[key];
  const out = {}; let first = null;
  for (const d of hDates()){ const v = hVal(h,d).v; if (v!==undefined && v!==null){ first = d; break; } }
  if (!first) return HC[key] = out;
  const num = +h.fn||1, den = +h.fd||1, k = den>1 ? 2 : 1, win = den*k, need = (h.type==="num" ? (+h.target||1) : num)*k;
  const m = Math.pow(.5, Math.sqrt(num/den)/13), td = todayStr(), buf = []; let prev = 0, sum = 0;
  for (let d = first; d <= td; d = addDays(d,1)){
    const v = hVal(h,d).v, skip = v==="s";
    const x = skip ? 0 : h.type==="num" ? Math.max(0, +v||0) : (v===1 ? 1 : 0);
    buf.push(x); sum += x; if (buf.length > win) sum -= buf.shift();
    if (!skip){ const pc = h.type==="num" && h.tt==="max" ? (sum<=need ? 1 : need/sum) : Math.min(1, sum/need); prev = prev*m + pc*(1-m); }
    out[d] = prev;
  }
  return HC[key] = out;
}
const hScoreNow = h => { const s = hScores(h); return s[todayStr()] ?? 0; };
/* a non-daily Yes/No day with no entry still counts when some period around it reached its goal */
function hAuto(h, d){
  const n = +h.fn||1, w = +h.fd||1; if (h.type!=="yn" || w<=1) return false;
  for (let s = addDays(d,-(w-1)); s <= d; s = addDays(s,1)){ let c = 0; for (let i=0;i<w;i++) if (hStored(h, addDays(s,i))===1) c++; if (c>=n) return true; }
  return false;
}
function hRing(h, size){
  const s = hScoreNow(h), C = 2*Math.PI*7;
  return `<svg width="${size||18}" height="${size||18}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="var(--box)" stroke-width="3"/><circle cx="10" cy="10" r="7" fill="none" stroke="${hcol(h)}" stroke-width="3" stroke-dasharray="${(s*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 10 10)"/></svg>`;
}

/* ---------- grid: habits down, days across, newest on the left ---------- */
const H_TICK = c => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>`;
const H_CROSS = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--mute)" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" style="opacity:.7"><path d="M7 7l10 10M17 7L7 17"/></svg>`;
const H_SKIP = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--mute)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7l5 5-5 5M13 7l5 5-5 5"/></svg>`;
function hCell(h, d){
  const {v, linked} = hVal(h, d), c = hcol(h), lbl = `${h.n}, ${nice(d)}`;
  let inner, cls = "hc", say;
  if (v==="s"){ inner = H_SKIP; say = "skipped"; }
  else if (h.type==="yn"){
    if (v===1){ inner = H_TICK(c); say = "done"; }
    else if (hAuto(h,d)){ inner = H_TICK(c); cls += " auto"; say = "covered by this period"; }
    else { inner = H_CROSS; say = "not done"; }
  } else if (typeof v==="number"){
    inner = esc(hNum(v)); say = v+(h.unit?" "+h.unit:"");
    if (hDone(h,v)) cls += " met"; else if (!v) cls += " z";
    if (linked) cls += " lk";
  } else { inner = "0"; cls += " z"; say = "nothing logged"; }
  return `<td><button class="${cls}" data-act="hcell" data-h="${h.id}" data-d="${d}" ${cls.includes("met")?`style="color:${c}"`:""} aria-label="${esc(lbl)}: ${esc(say)}${linked?" (from Workout)":""}">${inner}</button></td>`;
}
function hGridHtml(){
  const H = habits(), td = todayStr(), N = S.habDays || 60;
  const days = [...Array(N)].map((_,i)=>addDays(td,-i));
  const head = days.map(d=>{ const x = parse(d); const mon = x.getDate()===1 || d===days[N-1] ? `<i>${MON[x.getMonth()].slice(0,3)}</i>` : "";
    return `<th class="${d===td?"td":""}" scope="col">${mon}${DOW[x.getDay()].toUpperCase()}<b>${x.getDate()}</b></th>`; }).join("");
  const rows = H.map(h=>`<tr><th class="hn" scope="row"><button class="hname" data-act="hdetail" data-h="${h.id}">${hRing(h)}<span><b style="color:${hcol(h)}">${esc(h.n)}</b><small>${esc(hSub(h))}</small></span></button></th>${days.map(d=>hCell(h,d)).join("")}</tr>`).join("");
  return `<table class="hg"><thead><tr><th class="hn"></th>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}
function vHabits(){
  const H = habits(), arch = (S.cfg.habits||[]).filter(h=>h.archived), R = S.habRange ?? 90;
  const top = `<div class="row" style="justify-content:space-between;margin-bottom:10px"><div><h1>Habits</h1><div class="sub">Newest day on the left. Swipe or drag sideways to go back day by day.</div></div>
   <div class="row"><label class="btn" style="display:inline-flex;align-items:center">Import from Habits app…<input type="file" accept=".zip,.csv,application/zip,text/csv" multiple data-act="loopimp" hidden></label><button class="btn pri" data-act="hnew">+ New habit</button></div></div><div id="hImpMsg"></div>`;
  if (!H.length) return top + `<div class="card"><h2>No habits yet</h2><div class="sub">Add one with “+ New habit”, or import your history from the Habits app (its CSV export, as the .zip or the Habits.csv and Checkmarks.csv files).</div></div>` + hArchHtml(arch);
  return top + `<div class="card" style="padding:8px 0 4px">
    <div class="row" style="padding:0 10px 8px"><button class="btn sm" data-act="hscroll" data-n="1" aria-label="One day back">◀</button><button class="btn sm" data-act="hscroll" data-n="-1" aria-label="One day forward">▶</button><button class="btn sm pri" data-act="hscroll" data-n="0">Today</button>
     <span class="sub">Tap a cell to log, tap again to clear. Long-press (right-click on a computer) to skip.</span></div>
    <div class="hwrap" id="hgrid">${hGridHtml()}</div></div>
   <div class="row" style="justify-content:space-between;margin:16px 0 8px"><h2 style="margin:0">Graphs</h2><div class="seg">${[[30,"30 days"],[90,"90 days"],[365,"1 year"],[0,"All"]].map(([n,l])=>`<button data-act="hrange" data-n="${n}" class="${R===n?"on":""}">${l}</button>`).join("")}</div></div>
   <div class="g2">${H.map(h=>`<div class="card"><div class="row" style="justify-content:space-between"><button class="ex-name" data-act="hdetail" data-h="${h.id}" style="color:${hcol(h)}">${esc(h.n)}</button><span class="sub">strength <b>${Math.round(hScoreNow(h)*100)}%</b></span></div>
     <div class="sub">${h.type==="num"?`${esc(h.unit||"Value")} per day${h.link?" · from Workout where logged":""}`:"Habit strength"}${(S.habRange??90)===0||(S.habRange??90)>120?" · weekly":""}</div><div class="chart" id="hch-${h.id}" style="height:200px"></div></div>`).join("")}</div>` + hArchHtml(arch);
}
function hArchHtml(arch){ return arch.length ? `<div class="sub" style="margin-top:14px">Archived: ${arch.map(h=>`${esc(h.n)} <button class="btn ghost sm" data-act="hunarch" data-h="${h.id}">Restore</button>`).join(" ")}</div>` : ""; }

/* chart points: daily for spans up to 120 days, then weekly (average of logged values / end-of-week score) */
function hPoints(h, kind, range){
  const sc = hScores(h), first = Object.keys(sc)[0]; if (!first) return [];
  const td = todayStr(); let start = range ? addDays(td, -(range-1)) : first; if (start < first) start = first;
  const weekly = daysBetween(start, td) > 120, pts = [];
  const val = d => { if (kind==="score") return sc[d]!=null ? Math.round(sc[d]*1000)/10 : null; const v = hVal(h,d).v; return typeof v==="number" ? v : null; };
  if (!weekly){ for (let d = start; d <= td; d = addDays(d,1)){ const v = val(d); if (v!=null) pts.push([d,v]); } return pts; }
  for (let w = mondayOf(start); w <= td; w = addDays(w,7)){
    const vs = []; for (let i=0;i<7;i++){ const d = addDays(w,i); if (d<start || d>td) continue; const v = val(d); if (v!=null) vs.push(v); }
    if (vs.length) pts.push([w, kind==="score" ? vs[vs.length-1] : Math.round(vs.reduce((a,b)=>a+b,0)/vs.length*10)/10]);
  }
  return pts;
}
function hChart(el, h, kind){
  if (!el) return;
  attachChart(el, e => kind==="score" ? lineChart(e, hPoints(h,"score",S.habRange??90), hcol(h), "%", {min:0, max:100, fmt:v=>v+"%"})
    : lineChart(e, hPoints(h,"val",S.habRange??90), hcol(h), h.unit||"", {target:+h.target||null}));
}
function drawHabitCharts(){
  resetCharts();
  for (const h of habits()) hChart($("#hch-"+h.id), h, h.type==="num" ? "val" : "score");
  const g = $("#hgrid"); if (g && S.habScroll) g.scrollLeft = S.habScroll;
}

/* ---------- detail ---------- */
function hStats(h){
  const td = todayStr(), mon = mondayOf(td), sc = hScoreNow(h); let week = 0, best = null, total = 0, streak = 0, counting = true;
  for (let d = td; d >= mon; d = addDays(d,-1)){ const v = hVal(h,d).v; if (h.type==="num" && typeof v==="number") week += v; if (h.type==="yn" && v===1) week++; }
  for (const d of hDates()){ const v = hVal(h,d).v; if (h.type==="num" && typeof v==="number" && (!best || v>best[1])) best = [d,v]; if (h.type==="yn" && v===1) total++; }
  for (let d = td, i = 0; i < 3660 && counting; d = addDays(d,-1), i++){ const v = hVal(h,d).v;
    const ok = v==="s" || hDone(h,v) || hAuto(h,d); if (ok) streak++; else if (!(d===td && v===undefined)) counting = false; }
  return {sc, week, best, total, streak};
}
function hDetailHtml(h){
  const st = hStats(h), R = S.habRange ?? 90, tile = (n,l) => `<div class="card tile"><div class="num">${n}</div><div class="sub">${l}</div></div>`;
  const pills = [h.type==="num"?"Measurable":"Yes / No", h.type==="num"?`${h.tt==="max"?"At most":"At least"} ${h.target}${h.unit?" "+esc(h.unit):""}`:"", hFreqTxt(h), h.type==="num"&&h.link?"Auto: "+HLINK[h.link]:""].filter(Boolean);
  return `<button class="btn x" data-act="close" aria-label="Close">✕</button>
   <h2 style="padding-right:40px;color:${hcol(h)}">${esc(h.n)}</h2>${h.q?`<div class="sub">${esc(h.q)}</div>`:""}
   <div class="row" style="margin:8px 0">${pills.map(p=>`<span class="pill">${p}</span>`).join("")}</div>
   <div class="tiles">${tile(Math.round(st.sc*100)+"%","habit strength")}${h.type==="num"?tile(hNum(st.week),"this week"+(h.unit?" ("+esc(h.unit)+")":""))+tile(st.best?hNum(st.best[1]):"–", st.best?"best · "+esc(nice(st.best[0])):"best day"):tile(st.week,"done this week")+tile(st.total,"done in total")}${tile(st.streak,"days in a row on track")}</div>
   <div class="row" style="justify-content:flex-end;margin-top:12px"><div class="seg">${[[30,"30 days"],[90,"90 days"],[365,"1 year"],[0,"All"]].map(([n,l])=>`<button data-act="hrange" data-n="${n}" class="${R===n?"on":""}">${l}</button>`).join("")}</div></div>
   ${h.type==="num"?`<h3 style="margin-top:8px">${esc(h.unit||"Value")} per day</h3><div class="chart" id="hdv" style="height:220px"></div>`:""}
   <h3 style="margin-top:10px">Habit strength</h3><div class="chart" id="hds" style="height:200px"></div>
   ${h.notes?`<div class="box" style="margin-top:10px;font-size:13.5px">${esc(h.notes)}</div>`:""}
   <div class="row" style="margin-top:12px"><button class="btn pri" data-act="hedit" data-h="${h.id}">Edit</button><button class="btn danger" data-act="harch" data-h="${h.id}">Archive</button></div>`;
}
function openHabit(id){ const h = habitById(id); if (!h) return; S.modal = {type:"hdetail", id}; openModal(hDetailHtml(h)); drawHabitModal(); }
function drawHabitModal(){ const h = S.modal && habitById(S.modal.id); if (!h) return; hChart($("#hdv"), h, "val"); hChart($("#hds"), h, "score"); }

/* ---------- create / edit ---------- */
function hFormFreq(h){ const n = +h.fn||1, d = +h.fd||1; return d===1&&n===1 ? ["day",1] : d===7 ? ["week",n] : d===30 ? ["month",n] : n===1 ? ["every",d] : ["week",n]; }
function openHabitForm(id){
  const h = id ? habitById(id) : null; const [freq, fnum] = h ? hFormFreq(h) : ["day",1];
  S.modal = {type:"hform", id, f: h ? Object.assign({}, h, {freq, fnum}) : {type:"yn", n:"", q:"", unit:"", target:"", tt:"min", color:"blue", link:"", notes:"", freq, fnum}};
  openModal(hFormHtml());
}
function hFormHtml(){
  const f = S.modal.f, num = f.type==="num", inp = (k, ph, t) => `<input type="${t||"text"}" ${t==="number"?'inputmode="decimal" min="0" step="any"':""} value="${esc(f[k]??"")}" placeholder="${esc(ph)}" data-act="hf" data-k="${k}" style="width:100%">`;
  return `<button class="btn x" data-act="close" aria-label="Close">✕</button><h2 style="padding-right:40px">${S.modal.id?"Edit habit":"Create habit"}</h2>
   <div class="hform">
    <div class="htype"><button data-act="htype" data-t="yn" class="${num?"":"on"}"><b>Yes / No</b><span class="sub">Tick or cross each day</span></button><button data-act="htype" data-t="num" class="${num?"on":""}"><b>Measurable</b><span class="sub">A number against a target</span></button></div>
    <label class="hl">Name${inp("n", num?"e.g. Run":"e.g. Exercise")}</label>
    <div class="hl">Colour<div class="row" style="gap:8px">${Object.keys(HPAL).map(k=>`<button class="hsw${f.color===k?" on":""}" data-act="hcolor" data-c="${k}" style="background:${HPAL[k][theme()==="light"?0:1]}" aria-label="${k}"></button>`).join("")}</div></div>
    <label class="hl">Question${inp("q", num?"e.g. How many miles did you run today?":"e.g. Did you exercise today?")}</label>
    ${num?`<div class="g2c"><label class="hl">Unit${inp("unit","e.g. miles")}</label><label class="hl">Target${inp("target","e.g. 15","number")}</label></div>
    <div class="hl">Target type<div class="seg"><button data-act="htt" data-t="min" class="${f.tt!=="max"?"on":""}">At least</button><button data-act="htt" data-t="max" class="${f.tt==="max"?"on":""}">At most</button></div></div>`:""}
    <div class="hl">Frequency<div class="row" style="gap:6px"><select data-act="hf" data-k="freq">${[["day","Every day"],["week","Times per week"],["month","Times per month"],["every","Every N days"]].map(([k,l])=>`<option value="${k}"${f.freq===k?" selected":""}>${l}</option>`).join("")}</select>${f.freq==="day"?"":`<input type="number" min="1" max="${f.freq==="every"?365:f.freq==="week"?7:31}" value="${esc(f.fnum)}" data-act="hf" data-k="fnum" style="width:80px" aria-label="${f.freq==="every"?"Days":"Times"}">`}</div></div>
    ${num?`<label class="hl">Fill in automatically from<select data-act="hf" data-k="link">${Object.keys(HLINK).map(k=>`<option value="${k}"${(f.link||"")===k?" selected":""}>${HLINK[k]}</option>`).join("")}</select><span class="sub">Days with Workout reps use the Workout total; other days keep what you type.</span></label>`:""}
    <label class="hl">Notes<textarea rows="2" data-act="hf" data-k="notes" placeholder="(Optional)" style="width:100%">${esc(f.notes||"")}</textarea></label>
    <div class="row"><button class="btn pri" data-act="hsave">Save</button><button class="btn" data-act="close">Cancel</button><span class="sub" id="hErr"></span></div>
   </div>`;
}
function rerenderHForm(){ const m = $("#ov .modal"); if (m && S.modal && S.modal.type==="hform") m.innerHTML = hFormHtml(); }
function saveHabit(){
  const f = S.modal.f, err = t => { $("#hErr").textContent = t; };
  const n = String(f.n||"").trim(); if (!n) return err("Give it a name.");
  if (f.type==="num" && !(+f.target>0)) return err("Set a target above 0.");
  const k = Math.max(1, Math.round(+f.fnum||1));
  const [fn, fd] = f.freq==="day" ? [1,1] : f.freq==="week" ? [Math.min(k,7),7] : f.freq==="month" ? [Math.min(k,31),30] : [1,k];
  const h = {id: S.modal.id || "h_"+uid(), n:n.slice(0,60), type:f.type, q:String(f.q||"").slice(0,200), color:f.color||"blue", fn, fd, notes:String(f.notes||"").slice(0,1000)};
  if (f.type==="num") Object.assign(h, {unit:String(f.unit||"").slice(0,20), target:+f.target, tt:f.tt==="max"?"max":"min", link:f.link||""});
  S.cfg.habits = S.cfg.habits || [];
  const i = S.cfg.habits.findIndex(x=>x.id===h.id);
  if (i>=0) S.cfg.habits[i] = Object.assign({}, S.cfg.habits[i], h); else S.cfg.habits.push(h);
  saveCfg(); closeModal(); render(); toast(i>=0 ? `Saved ${h.n}` : `Added ${h.n}`);
}

/* ---------- cell taps, long-press skip, sideways drag ---------- */
function hTap(b){
  const h = habitById(b.dataset.h), d = b.dataset.d; if (!h) return;
  const {v, linked} = hVal(h, d);
  if (h.type==="yn"){ hSet(h.id, d, v===1 ? undefined : 1); hRefresh(); return; }
  if (linked){ toast(`${h.n} on ${nice(d)} comes from your Workout log. Change it on the Today page.`); return; }
  const td = b.parentElement; td.innerHTML = `<input class="hin" type="number" inputmode="decimal" min="0" step="any" value="${typeof v==="number"?v:""}" data-act="hin" data-h="${h.id}" data-d="${d}" aria-label="${esc(h.n)}, ${esc(nice(d))}">`;
  const i = td.querySelector("input"); i.focus(); i.select();
}
function hSkip(b){ const h = habitById(b.dataset.h), d = b.dataset.d; if (!h || hVal(h,d).linked) return; hSet(h.id, d, hStored(h,d)==="s" ? undefined : "s"); hRefresh(); toast(hStored(h,d)==="s" ? `Skipped ${nice(d)}: the streak carries on` : "Skip cleared"); }
function hRefresh(){ const g = $("#hgrid"); S.habScroll = g ? g.scrollLeft : 0; render(); }
let hPress = null, hLastSkip = 0, hDrag = null;
document.addEventListener("pointerdown", e => {
  const b = e.target.closest && e.target.closest("button.hc");
  if (b){ clearTimeout(hPress && hPress.t); hPress = {b, x:e.clientX, y:e.clientY, t:setTimeout(()=>{ hLastSkip = Date.now(); hSkip(b); }, 550)}; }
  const g = e.pointerType==="mouse" && e.button===0 && e.target.closest && e.target.closest("#hgrid");
  if (g) hDrag = {g, x:e.clientX, s:g.scrollLeft, moved:0};
});
document.addEventListener("pointermove", e => {
  if (hPress && Math.hypot(e.clientX-hPress.x, e.clientY-hPress.y) > 8){ clearTimeout(hPress.t); hPress = null; }
  if (hDrag && hDrag.g){ const dx = e.clientX-hDrag.x; hDrag.moved = Math.max(hDrag.moved, Math.abs(dx)); if (hDrag.moved > 5){ hDrag.g.classList.add("drag"); hDrag.g.scrollLeft = hDrag.s - dx; } }
});
document.addEventListener("pointerup", () => { if (hPress){ clearTimeout(hPress.t); hPress = null; } if (hDrag && hDrag.g){ const m = hDrag.moved; hDrag.g.classList.remove("drag"); hDrag = m > 5 ? {done:Date.now()} : null; } });
document.addEventListener("pointercancel", () => { if (hPress){ clearTimeout(hPress.t); hPress = null; } });
document.addEventListener("contextmenu", e => { const b = e.target.closest && e.target.closest("button.hc"); if (!b) return; e.preventDefault(); if (Date.now()-hLastSkip > 800){ hLastSkip = Date.now(); hSkip(b); } });
/* load older days as the grid nears its end */
document.addEventListener("scroll", e => {
  const g = e.target; if (!g || g.id!=="hgrid") return; S.habScroll = g.scrollLeft;
  if (g.scrollLeft + g.clientWidth > g.scrollWidth - 3*HCOLW && (S.habDays||60) < 4000){ const sl = g.scrollLeft; S.habDays = (S.habDays||60) + 60; g.innerHTML = hGridHtml(); g.scrollLeft = sl; }
}, true);
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a==="hcell"){ if (Date.now()-hLastSkip < 800 || (hDrag && hDrag.done && Date.now()-hDrag.done < 300)) return; hTap(b); }
  else if (a==="hscroll"){ const g = $("#hgrid"); if (!g) return; const n = +b.dataset.n; if (!n) g.scrollTo({left:0, behavior:"smooth"}); else g.scrollBy({left:n*HCOLW, behavior:"smooth"}); }
  else if (a==="hdetail") openHabit(b.dataset.h);
  else if (a==="hnew") openHabitForm(null);
  else if (a==="hedit") openHabitForm(b.dataset.h);
  else if (a==="hrange"){ S.habRange = +b.dataset.n; if (S.modal && S.modal.type==="hdetail"){ const m = $("#ov .modal"); m.innerHTML = hDetailHtml(habitById(S.modal.id)); drawHabitModal(); } else hRefresh(); }
  else if (a==="htype"){ S.modal.f.type = b.dataset.t; rerenderHForm(); }
  else if (a==="hcolor"){ S.modal.f.color = b.dataset.c; rerenderHForm(); }
  else if (a==="htt"){ S.modal.f.tt = b.dataset.t; rerenderHForm(); }
  else if (a==="hsave") saveHabit();
  else if (a==="harch"){ const h = habitById(b.dataset.h); h.archived = true; saveCfg(); closeModal(); render(); toast(`Archived ${h.n}`, ()=>{ h.archived = false; saveCfg(); render(); }); }
  else if (a==="hunarch"){ const h = habitById(b.dataset.h); h.archived = false; saveCfg(); render(); }
});
document.addEventListener("input", e => { const b = e.target.closest && e.target.closest("[data-act=hf]"); if (b && S.modal && S.modal.f) S.modal.f[b.dataset.k] = b.value; });
document.addEventListener("change", e => {
  const b = e.target.closest && e.target.closest("[data-act]"); if (!b) return;
  if (b.dataset.act==="hf" && b.dataset.k==="freq"){ S.modal.f.freq = b.value; rerenderHForm(); }
  else if (b.dataset.act==="loopimp") loopImport(b.files);
});
document.addEventListener("keydown", e => { const i = e.target.closest && e.target.closest("input.hin"); if (!i) return; if (e.key==="Enter") i.blur(); if (e.key==="Escape"){ i.dataset.cancel = "1"; i.blur(); } });
document.addEventListener("focusout", e => {
  const i = e.target.closest && e.target.closest("input.hin"); if (!i) return;
  if (!i.dataset.cancel){ const h = habitById(i.dataset.h), raw = i.value.trim(); if (h){ const v = raw==="" ? undefined : Math.max(0, +raw); if (raw==="" || isFinite(v)) hSet(h.id, i.dataset.d, v); } }
  setTimeout(hRefresh, 0);
});

/* ---------- import from the Habits (Loop Habit Tracker) CSV export ---------- */
function csvRows(t){
  const rows = []; let row = [], f = "", q = false;
  for (let i=0;i<t.length;i++){ const c = t[i];
    if (q){ if (c==='"'){ if (t[i+1]==='"'){ f+='"'; i++; } else q = false; } else f += c; }
    else if (c==='"') q = true; else if (c===","){ row.push(f); f = ""; } else if (c==="\n" || c==="\r"){ if (c==="\r" && t[i+1]==="\n") i++; row.push(f); rows.push(row); row = []; f = ""; } else f += c; }
  if (f || row.length){ row.push(f); rows.push(row); }
  return rows.filter(r=>r.some(x=>x!==""));
}
/* the root Habits.csv and Checkmarks.csv out of the export's .zip (stored or deflate) */
async function unzipLoop(buf){
  const dv = new DataView(buf), out = {}; let e = buf.byteLength-22;
  while (e>=0 && dv.getUint32(e,true)!==0x06054b50) e--;
  if (e<0) throw new Error("that file isn't a .zip");
  let p = dv.getUint32(e+16,true); const n = dv.getUint16(e+10,true);
  for (let i=0;i<n;i++){
    const method = dv.getUint16(p+10,true), size = dv.getUint32(p+20,true), nl = dv.getUint16(p+28,true), xl = dv.getUint16(p+30,true), cl = dv.getUint16(p+32,true), lh = dv.getUint32(p+42,true);
    const name = new TextDecoder().decode(new Uint8Array(buf, p+46, nl)); p += 46+nl+xl+cl;
    if (name!=="Habits.csv" && name!=="Checkmarks.csv") continue;
    const data = new Uint8Array(buf, lh+30+dv.getUint16(lh+26,true)+dv.getUint16(lh+28,true), size);
    const bytes = method===0 ? data : method===8 ? new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : null;
    if (bytes) out[name] = new TextDecoder().decode(bytes);
  }
  return out;
}
function hNearColor(hex){
  const rgb = s => [1,3,5].map(i=>parseInt(String(s).slice(i,i+2),16)||0), a = rgb(hex); let best = "blue", bd = 1e9;
  for (const k in HPAL){ const b = rgb(HPAL[k][0]), d = a.reduce((t,v,i)=>t+(v-b[i])**2,0); if (d<bd){ bd = d; best = k; } }
  return best;
}
/* habits + per-day values from the two CSV texts; existing habits are matched by name */
function loopParse(files){
  const hr = csvRows(files["Habits.csv"]||""), cr = csvRows(files["Checkmarks.csv"]||"");
  if (hr.length<2 || cr.length<2) throw new Error("need Habits.csv and Checkmarks.csv from the Habits app's CSV export");
  const col = (hdr, n) => hdr.indexOf(n), H0 = hr[0];
  const list = clone(S.cfg.habits||[]), made = [], byCol = [];
  for (const r of hr.slice(1)){
    const g = n => r[col(H0,n)] ?? "", name = g("Name").trim(); if (!name) continue;
    let h = list.find(x=>x.n.toLowerCase()===name.toLowerCase());
    if (!h){ const num = g("Type")==="NUMERICAL";
      h = {id:"h_"+uid(), n:name.slice(0,60), type:num?"num":"yn", q:g("Question"), notes:g("Description"), color:hNearColor(g("Color")), fn:+g("FrequencyNumerator")||1, fd:+g("FrequencyDenominator")||1, archived:g("Archived?")==="true"};
      if (num) Object.assign(h, {unit:g("Unit"), target:+g("Target Value")||1, tt:g("Target Type")==="AT_MOST"?"max":"min", link:/morning reps/i.test(name)?"am":/evening reps/i.test(name)?"pm":""});
      list.push(h); made.push(h.n); }
    byCol.push([name, h]);
  }
  const C0 = cr[0], days = {};
  for (const r of cr.slice(1)){
    const d = r[0]; if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    for (const [name, h] of byCol){ const i = col(C0, name); if (i<0) continue; const x = r[i];
      const v = x==="YES_MANUAL" ? 1 : x==="NO" ? 0 : x==="SKIP" ? "s" : /^-?\d+$/.test(x) ? (h.type==="num" ? +x/1000 : (+x>0?1:0)) : undefined;
      if (v===undefined) continue; (days[d] = days[d] || {})[h.id] = v; }
  }
  return {list, made, days};
}
async function loopImport(fileList){
  const msg = $("#hImpMsg"); if (!msg || !fileList || !fileList.length) return;
  try {
    let files = {};
    for (const f of fileList){ if (/\.zip$/i.test(f.name)) Object.assign(files, await unzipLoop(await f.arrayBuffer())); else files[f.name.replace(/^.*[\\/]/,"")] = await f.text(); }
    const r = loopParse(files), ds = Object.keys(r.days).sort();
    if (!ds.length) throw new Error("no logged days in that export");
    msg.innerHTML = `<div class="warn">Found ${r.list.length} habit${r.list.length===1?"":"s"}${r.made.length?` (new: ${esc(r.made.join(", "))})`:""} and ${ds.length} logged days, ${esc(ds[0])} to ${esc(ds[ds.length-1])}. Importing replaces those habits' values on those days. <button class="btn sm pri" id="hImpGo">Import</button> <button class="btn sm" id="hImpNo">Cancel</button></div>`;
    $("#hImpNo").onclick = () => { msg.innerHTML = ""; };
    $("#hImpGo").onclick = async () => {
      S.cfg.habits = r.list; saveCfg(); let n = 0;
      for (const d of ds){ const l = logFor(d); l.habits = Object.assign(l.habits||{}, r.days[d]); l.updated = Date.now();
        try { await S.store.putLog(d, l); } catch(e){ msg.innerHTML = `<div class="bad">Stopped at ${esc(d)}: ${esc(e.code||e.message)}. Run the import again to finish.</div>`; return; }
        if (++n % 20 === 0) msg.innerHTML = `<div class="warn">Importing… ${n} of ${ds.length} days</div>`; }
      render(); toast(`Imported ${ds.length} days from the Habits app`);
    };
  } catch(e){ msg.innerHTML = `<div class="bad">Couldn't import: ${esc(e.message)}</div>`; }
}
