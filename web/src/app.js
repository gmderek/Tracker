{
/* ======================= helpers ======================= */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2,"0");
const ymd = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y,m-1,d); };
const addDays = (s,n) => { const d = parse(s); d.setDate(d.getDate()+n); return ymd(d); };
const daysBetween = (a,b) => Math.round((parse(b)-parse(a))/864e5);
const todayStr = () => ymd(new Date());
const mondayOf = s => { const d = parse(s); const w = (d.getDay()+6)%7; d.setDate(d.getDate()-w); return ymd(d); };
const DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const nice = s => { const d = parse(s); return DOW[d.getDay()]+" "+MON[d.getMonth()].slice(0,3)+" "+d.getDate(); };
const uid = () => Math.random().toString(36).slice(2,9);
const clone = o => JSON.parse(JSON.stringify(o));
const round = (w,step) => step>0 ? Math.round(w/step)*step : w;

/* ======================= config ======================= */
const DEFAULT_CFG = {
  version:1, startDate:"2026-11-30", weekMode:"auto", manualWeek:1,
  dayMap:{0:0,1:1,2:2,3:3,4:4,5:5,6:6},
  repAdd:3, holdAdd:5, loadSteps:1, deloadSets:1, cycleCarry:true,
  units:"lb", inc:{plates:2.5,smith:5,cable:5,body:0},
  painHold:true, painThreshold:4, painDrop:10,
  minReps:160, maxReps:320, warnOver:true,
  autoScale:true, scaleEveryWeek:false, amTarget:120, pmTarget:120, scaleMin:5, scaleMax:25,
  countSides:true, holdSec:2, trepsEst:12,
  topUp:true, swapBack:true, swapHip:true, dailyHip:true, askStart:true, floorNote:true,
  plan:null, custom:{}, view3d:{}
};
const S = { cfg: clone(DEFAULT_CFG), logs:{}, view:"today", date: todayStr(), ready:false, store:null, month:null,
  range:30, chartEx:"smith_squat", covOpen:{}, atlasSel:null, layers:{deep:true,bone:true,joint:true}, backup:{state:"off"} };
let LIB = {};
function rebuildLib(){ LIB = Object.assign({}, BASE_LIB); for (const k in S.cfg.custom||{}) LIB[k] = Object.assign({custom:true,j:{hip:0,knee:0,back:0,shoulder:0}}, S.cfg.custom[k]); }
function plan(){ if (!S.cfg.plan) S.cfg.plan = defaultPlan(); return S.cfg.plan; }
function mergeCfg(c){ const out = Object.assign(clone(DEFAULT_CFG), c||{}); out.inc = Object.assign({}, DEFAULT_CFG.inc, (c||{}).inc); out.dayMap = Object.assign({}, DEFAULT_CFG.dayMap, (c||{}).dayMap); out.custom = (c||{}).custom || {}; return out; }

/* ======================= program logic ======================= */
function weekInfo(date){
  if (S.cfg.weekMode === "manual") return {week:+S.cfg.manualWeek||1, cycle:1};
  const d = Math.max(0, daysBetween(S.cfg.startDate, date));
  return {week: Math.floor((d%28)/7)+1, cycle: Math.floor(d/28)+1};
}
const WEEK_LABEL = w => ["","Base, about RPE 7","Add reps","Add weight","Deload: fewer sets"][w];
const DOW_LONG = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function schedDay(date){ return +S.cfg.dayMap[parse(date).getDay()]; }
function planDayFor(date){ const l = S.logs[date]; if (l && l.planDay != null) return +l.planDay; return +S.cfg.dayMap[parse(date).getDay()]; }
function resolveEx(ex, noSwap){
  const E = LIB[ex]; if (!E || noSwap) return {ex, orig:null};
  if (S.cfg.swapBack && E.backSwap && LIB[E.backSwap]) return {ex:E.backSwap, orig:ex, why:"back"};
  if (S.cfg.swapHip && E.hipSwap && LIB[E.hipSwap]) return {ex:E.hipSwap, orig:ex, why:"hip"};
  return {ex, orig:null};
}
function swapItem(it){ const r = resolveEx(it.ex, it.noSwap); const i2 = Object.assign({}, it, {ex:r.ex}); if (r.orig){ const E = LIB[r.ex]; if (E.mode !== it.mode) Object.assign(i2,{mode:E.mode,sets:E.sets,lo:E.lo,hi:E.hi}); } return i2; }
function presc(it, week){
  const mode = it.mode || (LIB[it.ex]||{}).mode || "reps";
  let sets = +it.sets, target = +it.lo;
  if (mode !== "time" && week === 4) sets = Math.max(1, sets - S.cfg.deloadSets);
  if (mode === "reps" && week === 2) target = +it.lo + S.cfg.repAdd;
  if (mode === "hold" && week === 2) target = +it.lo + S.cfg.holdAdd;
  const unit = mode==="hold"||mode==="treps" ? " s" : mode==="time" ? " min" : "";
  const range = (mode==="reps" && week!==2 && it.hi>it.lo) ? `–${it.hi}` : "";
  const txt = mode==="time" ? `${target}${unit}` : `${sets} × ${target}${range}${unit}`;
  return {sets, target, mode, txt};
}
const mult = ex => (LIB[ex] && LIB[ex].side && S.cfg.countSides) ? 2 : 1;
function plannedReps(it, p){
  if (p.mode==="reps") return p.sets*p.target*mult(it.ex);
  if (p.mode==="hold") return p.sets*Math.floor(p.target/S.cfg.holdSec)*mult(it.ex);
  if (p.mode==="treps") return p.sets*S.cfg.trepsEst*mult(it.ex);
  return 0;
}
function doneReps(e){
  if (!e || e.skip) return 0;
  const E = LIB[e.ex]; const mode = e.mode || (E&&E.mode) || "reps"; let n = 0;
  for (const s of e.sets||[]){ if (!s.done) continue;
    if (mode==="hold") n += Math.floor((+s.s||0)/S.cfg.holdSec); else if (mode!=="time") n += +s.r||0; }
  return n * mult(e.ex);
}
const isDone = e => e && !e.skip && (e.sets||[]).some(s=>s.done);
/* list of the day's items, merging plan + extras, with log entries */
function dayItems(date){
  const pd = planDayFor(date); const {week} = weekInfo(date); const log = S.logs[date] || {entries:{}};
  const out = [];
  if (pd>=1 && pd<=plan().length){
    const day = plan()[pd-1];
    if (S.cfg.dailyHip && !day.items.some(i=>i.ex==="hip_flow"&&i.ses==="am"))
      out.push({key:"hipdaily", it:{uid:"hipdaily",ex:"hip_flow",ses:"am",sets:1,lo:5,hi:10,mode:"time"}, daily:true});
    for (const it of day.items) out.push({key:"p_"+it.uid, it});
  } else if (S.cfg.dailyHip) out.push({key:"hipdaily", it:{uid:"hipdaily",ex:"hip_flow",ses:"am",sets:1,lo:5,hi:10,mode:"time"}, daily:true});
  for (const k in (log.entries||{})){ const e = log.entries[k]; if (e.extra) out.push({key:k, it:{uid:k,ex:e.ex,ses:e.ses,sets:e.ps,lo:e.plo,hi:e.phi,mode:e.mode}, extra:true}); }
  const rows = out.map(o=>{
    const e = (log.entries||{})[o.key];
    const ses = (e && e.ses) || o.it.ses;
    const r = o.extra ? {ex:o.it.ex,orig:null} : resolveEx(o.it.ex, o.it.noSwap || (e&&e.noSwap));
    const it = Object.assign({}, o.it, {ex:r.ex, ses});
    if (r.orig){ const E = LIB[r.ex]; if (E.mode !== (o.it.mode||LIB[r.orig].mode)) Object.assign(it, {mode:E.mode, sets:E.sets, lo:E.lo, hi:E.hi}); }
    return Object.assign(o, {it, e, ses, orig:r.orig, why:r.why});
  });
  const every = S.cfg.autoScale && S.cfg.scaleEveryWeek && pd>=1;
  if (every) for (const o of rows) if (o.it.mode==="reps"||o.it.mode==="hold"){ const p0 = presc(o.it, week); o.it.sets = p0.sets; o.it.lo = p0.target; o.it.hi = Math.max(p0.target, o.it.hi); }
  if (S.cfg.autoScale && pd>=1) for (const ses of ["am","pm"]) scaleSession(rows.filter(x=>x.ses===ses && !(x.e&&x.e.skip)), ses==="am"?S.cfg.amTarget:S.cfg.pmTarget);
  return rows.map(o=>{ const p = presc(o.it, every && (o.it.mode==="reps"||o.it.mode==="hold") ? 1 : week); return Object.assign(o, {p, planned: plannedReps(o.it,p), done: doneReps(o.e)}); });
}
/* Scale week-1 reps (and hold seconds) so a session's planned total equals its target.
   Week rules apply afterwards: week 2 adds reps on top, week 4 drops a set. */
function scaleSession(rows, target){
  const c = S.cfg; const items = []; let fixed = 0;
  for (const x of rows){ const it = x.it; const m = mult(it.ex);
    if (it.mode==="reps") items.push({x, unit:it.sets*m, val:+it.lo, lo:c.scaleMin, hi:c.scaleMax, step:1});
    else if (it.mode==="hold") items.push({x, unit:it.sets*m, val:Math.floor(+it.lo/c.holdSec), lo:Math.ceil(10/c.holdSec), hi:Math.floor(90/c.holdSec), step:1});
    else fixed += plannedReps(it, presc(it,1)); }
  if (!items.length || !(target>0)) return;
  const T = target - fixed; const base = items.reduce((a,i)=>a+i.unit*i.val,0); if (base<=0 || T<=0) return;
  const f = T/base; const clamp = (v,i)=>Math.max(i.lo, Math.min(i.hi, v));
  for (const i of items) i.nv = clamp(Math.round(i.val*f), i);
  let diff = T - items.reduce((a,i)=>a+i.unit*i.nv,0);
  for (let guard=0; guard<300 && diff!==0; guard++){
    const dir = Math.sign(diff);
    const ok = items.filter(i=>i.unit<=Math.abs(diff) && clamp(i.nv+dir,i)!==i.nv).sort((a,b)=>b.unit-a.unit);
    if (!ok.length) break; ok[0].nv += dir; diff -= dir*ok[0].unit; }
  /* close a small remainder by moving one item up and another down */
  if (diff!==0) outer: for (const a of items) for (const b of items){ if (a===b) continue;
    if (a.unit-b.unit===diff && clamp(a.nv+1,a)!==a.nv && clamp(b.nv-1,b)!==b.nv){ a.nv++; b.nv--; diff=0; break outer; }
    if (b.unit-a.unit===diff && clamp(a.nv-1,a)!==a.nv && clamp(b.nv+1,b)!==b.nv){ a.nv--; b.nv++; diff=0; break outer; } }
  for (const i of items){ const it = i.x.it; const nv = it.mode==="hold" ? i.nv*c.holdSec : i.nv;
    if (nv !== +it.lo){ i.x.scaledFrom = `${it.sets} × ${it.lo}${it.hi>it.lo?"–"+it.hi:""}${it.mode==="hold"?" s":""}`; it.lo = nv; it.hi = nv; } }
}
function dayTotals(date){
  const items = dayItems(date); const t = {am:0,pm:0,planAm:0,planPm:0};
  for (const x of items){ if (x.e && x.e.skip) continue; t[x.ses]+=x.done; t[x.ses==="am"?"planAm":"planPm"]+=x.planned; }
  t.total = t.am+t.pm; t.plan = t.planAm+t.planPm; return t;
}
/* log-only totals, cheap, for charts/calendar */
function logTotals(date){
  const l = S.logs[date]; const t = {am:0,pm:0};
  if (!l) return null;
  for (const k in l.entries||{}){ const e = l.entries[k]; const r = doneReps(e); t[e.ses==="pm"?"pm":"am"] += r; }
  t.total = t.am+t.pm; return t;
}
function suggestWeight(ex, date, week){
  const E = LIB[ex]; if (!E || E.eq==="body") return null;
  const step = S.cfg.inc[E.eq] ?? 5;
  const dates = Object.keys(S.logs).filter(d=>d<date).sort().reverse();
  for (const d of dates){
    for (const k in S.logs[d].entries||{}){
      const e = S.logs[d].entries[k]; if (e.ex!==ex || e.skip) continue;
      const ws = (e.sets||[]).filter(s=>s.done && +s.w>0); if (!ws.length) continue;
      const last = Math.max(...ws.map(s=>+s.w));
      const lw = (S.logs[d].week)||weekInfo(d).week;
      const hit = (e.sets||[]).filter(s=>s.done).every(s=> (+s.r||0) >= (+e.tr||0));
      if (S.cfg.painHold && +e.pain >= S.cfg.painThreshold)
        return {w: round(last*(1-S.cfg.painDrop/100), step), why:`eased ${S.cfg.painDrop}%: pain ${e.pain}/10 last time`, last};
      if (week>=3 && lw<3) return {w: last + step*S.cfg.loadSteps, why:`week ${week}: +${step*S.cfg.loadSteps} ${S.cfg.units}`, last};
      if (week<3 && lw>=3){
        if (S.cfg.cycleCarry && hit) return {w:last, why:"new cycle from your heavier load", last};
        return {w: Math.max(step, last-step), why:"new cycle: back one step", last};
      }
      return {w:last, why:`same as ${nice(d)}`, last};
    }
  }
  return {w:null, why:"no history yet", last:null};
}
/* muscle levels for a list of exercise ids */
function levelsFor(exs){ const h = {}; for (const ex of exs){ const E = LIB[ex]; if (!E || E.mob) continue; for (const m in E.m) h[m] = Math.max(h[m]||0, E.m[m]); } return h; }
/* weekly coverage: per day {lv:{muscle:level}, planned:bool} */
function weekCoverage(date){
  const mon = mondayOf(date), td = todayStr(); const days = [];
  for (let i=0;i<7;i++){
    const d = addDays(mon,i); const items = dayItems(d).filter(x=>!(x.e&&x.e.skip));
    const done = items.filter(x=>isDone(x.e)).map(x=>x.it.ex);
    const lvDone = levelsFor(done);
    if (d>=td){ const lv = levelsFor(items.map(x=>x.it.ex)); days.push({d, lv, lvDone, planned:true}); }
    else days.push({d, lv:lvDone, lvDone, planned:false});
  }
  return days;
}
function groupCounts(days){
  const res = {};
  for (const g of GROUPS){ const ms = Object.keys(MU).filter(m=>MU[m][1]===g);
    res[g] = {ms, prim: days.filter(dd=>ms.some(m=>dd.lv[m]===3)).length};
  }
  return res;
}
function similarity(a,b){ let mn=0,mx=0; const ks = new Set([...Object.keys(a),...Object.keys(b)]); for (const k of ks){ mn+=Math.min(a[k]||0,b[k]||0); mx+=Math.max(a[k]||0,b[k]||0);} return mx?mn/mx:0; }

/* ======================= storage ======================= */
const pending = {}; let cfgTimer = null;
function saveLog(date){
  const l = S.logs[date]; if (!l) return;
  l.week = weekInfo(date).week; l.updated = Date.now();
  clearTimeout(pending[date]);
  pending[date] = setTimeout(async ()=>{ try { await S.store.putLog(date, S.logs[date]); setSync("Saved"); } catch(e){ setSync("Not saved: "+(e.code||e.message), true); } delete pending[date]; scheduleBackup(); }, 600);
  setSync("Saving…");
}
function saveCfg(){
  clearTimeout(cfgTimer); setSync("Saving…");
  cfgTimer = setTimeout(async ()=>{ cfgTimer=null; try { await S.store.putCfg(S.cfg); setSync("Saved"); } catch(e){ setSync("Not saved: "+(e.code||e.message), true); } scheduleBackup(); }, 600);
}
function setSync(t, bad){ const el = $("#sync"); if (el) el.innerHTML = `<span class="dot" style="background:${bad?"var(--bad)":"var(--ok)"}"></span>${esc(S.store?S.store.label:"")} · ${esc(t)}`; }
function onRemote(){ rebuildLib(); const a = document.activeElement; if (a && a.closest && a.closest("main") && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) { S.deferRender = true; return; } render(); }

async function claudeStore(db){
  const st = {label:"Cloud"};
  st.putLog = (d,o)=>db.collection("logs").doc(d).set(o);
  st.putCfg = o=>db.doc("config/main").set(o);
  let gotLogs=false, gotCfg=false;
  const timer = setTimeout(()=>{ if(!S.ready){ S.ready=true; render(); setSync("Can't reach the database yet", true);} }, 10000);
  const ready = ()=>{ if (gotLogs && gotCfg && !S.ready){ clearTimeout(timer); S.ready=true; render(); setSync("Live"); } };
  db.collection("logs").onSnapshot(snap=>{
    for (const ch of snap.docChanges()){ const id = ch.doc.id; if (pending[id]) continue;
      if (ch.type==="removed") delete S.logs[id]; else S.logs[id] = clone(ch.doc.data()); }
    gotLogs = true; if (S.ready) onRemote(); ready();
  }, e=>{ setSync("Sync stopped: "+e.code, true); });
  db.doc("config/main").onSnapshot(snap=>{
    if (!cfgTimer){ S.cfg = mergeCfg(snap.exists ? clone(snap.data()) : null); rebuildLib(); }
    gotCfg = true; if (S.ready) onRemote(); ready();
  }, e=>{ setSync("Sync stopped: "+e.code, true); });
  return st;
}
async function restStore(){
  const st = {label:"This PC"};
  const j = async (u,o)=>{ const r = await fetch(u,o); if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); };
  st.putLog = (d,o)=>j("api/logs/"+encodeURIComponent(d),{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)});
  st.putCfg = o=>j("api/config",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)});
  const load = async ()=>{ const s = await j("api/state"); S.cfg = mergeCfg(s.config); S.logs = s.logs||{}; st.ver = s.version; rebuildLib(); };
  st.health = async ()=>{ try { S.health = await j("api/health"); S.upd = await j("api/update/status"); } catch(e){} };
  await load(); await st.health(); S.ready = true;
  setInterval(async ()=>{ try { const v = await j("api/version"); if (v.version!==st.ver && !Object.keys(pending).length && !cfgTimer){ await load(); onRemote(); } } catch(e){} }, 20000);
  return st;
}
function localStore(){
  const st = {label:"This browser only"}; let data = {};
  try { data = JSON.parse(localStorage.getItem("workout-data")||"{}"); } catch(e){}
  S.cfg = mergeCfg(data.config); S.logs = data.logs||{}; rebuildLib(); S.ready = true;
  const save = ()=>{ try { localStorage.setItem("workout-data", JSON.stringify({config:S.cfg,logs:S.logs})); } catch(e){} return Promise.resolve(); };
  st.putLog = save; st.putCfg = save; return st;
}

/* ======================= backup (desktop + downloads) ======================= */
let desktop=null, downloads=null, backupTimer=null;
const BACKUP_DIR = "~/Documents/WorkoutApp", BACKUP_FILE = BACKUP_DIR + "/backup.json";
const exportData = ()=>JSON.stringify({app:"workout",version:1,exported:new Date().toISOString(),config:S.cfg,logs:S.logs});
function scheduleBackup(){ if (!desktop || !desktop.fs || S.backup.state==="denied") return; clearTimeout(backupTimer); backupTimer = setTimeout(writeBackup, 3000); }
async function writeBackup(){
  try { await desktop.fs.mkdir(BACKUP_DIR,{recursive:true}); await desktop.fs.writeFile(BACKUP_FILE, exportData(), "utf8");
    S.backup = {state:"ok", at:new Date()}; }
  catch(e){ S.backup = {state: String(e.message||"").startsWith("EPERM") ? "denied" : "error", msg:String(e.message||e)}; }
  if (S.view==="settings") render();
}

const chips = (m, max) => Object.keys(m).sort((a,b)=>m[b]-m[a]).slice(0,max||99).map(k=>`<span class="chip l${m[k]}">${esc(MU[k][0])}</span>`).join("");
const jointTags = E => ["hip","knee","back","shoulder"].filter(k=>E.j[k]>=1).map(k=>`<span class="tag j">${k==="back"?"low back":k} ${E.j[k]>=2?"high":"med"}</span>`).join("");

/* ======================= views ======================= */
function navHtml(){
  const tabs = [["today","Today"],["habits","Habits"],["plan","Plan"],["muscles","Muscles"],["progress","Progress"],["calendar","Calendar"],["settings","Settings"]];
  const th = document.documentElement.dataset.theme;
  return `<div class="brand"><svg viewBox="0 0 24 24"><rect x="1" y="9" width="4" height="6" rx="1" fill="var(--p)"/><rect x="19" y="9" width="4" height="6" rx="1" fill="var(--p)"/><rect x="5" y="6" width="3" height="12" rx="1" fill="#fff"/><rect x="16" y="6" width="3" height="12" rx="1" fill="#fff"/><rect x="8" y="11" width="8" height="2" fill="#fff"/></svg>Tracker</div>
  <div class="tabs">${tabs.map(([k,l])=>`<button class="tab${S.view===k?" on":""}" data-act="view" data-v="${k}">${l}</button>`).join("")}</div>
  <span class="spacer"></span><span class="sync" id="sync"></span>
  <div class="seg">${[["light","Light"],["medium","Med dark"],["dark","Dark"]].map(([k,l])=>`<button data-act="theme" data-t="${k}" class="${th===k?"on":""}">${l}</button>`).join("")}</div>`;
}
const ICONS = {today:"M4 6h16M4 12h16M4 18h10",habits:"M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M8 12.5l3 3 5-6",plan:"M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",muscles:"M12 3a3 3 0 1 1 0 6a3 3 0 1 1 0-6M7 11h10l-2 10h-6z",progress:"M4 20V10M10 20V4M16 20v-7M22 20H2",calendar:"M4 6h16v14H4zM4 10h16M9 3v5M15 3v5",settings:"M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8M12 2v3M12 19v3M2 12h3M19 12h3"};
function bottomHtml(){ return Object.keys(ICONS).map(k=>`<button class="${S.view===k?"on":""}" data-act="view" data-v="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="${ICONS[k]}"/></svg>${k[0].toUpperCase()+k.slice(1)}</button>`).join(""); }

/* pinned progress bar: total reps, morning + evening, the min marker and the target band */
function pbarHtml(t){
  const c = S.cfg, max = Math.max(c.maxReps, t.total, 1), pc = v => (Math.max(0,v)/max*100).toFixed(2)+"%", over = t.total>c.maxReps;
  const st = over ? `<span class="gap">Over your ${c.maxReps} ceiling. Consider stopping for today.</span>` :
    t.total>=c.minReps ? `<span class="okc">In your ${c.minReps}–${c.maxReps} target</span>` : `<span>${c.minReps-t.total} to reach ${c.minReps}</span>`;
  return `<div class="pb-n"><b class="num">${t.total}</b><span class="sub">reps today</span></div>
   <div class="pb-bar"><div class="pb-track" role="img" aria-label="${t.total} reps: morning ${t.am}, evening ${t.pm}; target ${c.minReps} to ${c.maxReps}">
     <i class="pb-band" style="left:${pc(c.minReps)};width:${pc(c.maxReps-c.minReps)}"></i><i class="pb-am" style="width:${pc(t.am)}"></i>
     <i class="pb-pm" style="left:${pc(t.am)};width:${pc(t.pm)}${over?";background:var(--amb)":""}"></i><i class="pb-min" style="left:${pc(c.minReps)}"></i></div>
    <div class="pb-scale"><span>0</span><span class="m" style="left:${pc(c.minReps)}">${c.minReps} min</span><span>${max===c.maxReps?c.maxReps+" ceiling":max}</span></div></div>
   <div class="pb-leg sub"><span><i class="lv" style="background:var(--ink)"></i>Morning <b>${t.am}</b> of ${t.planAm}</span><span><i class="lv" style="background:var(--p)"></i>Evening <b>${t.pm}</b> of ${t.planPm}</span>${st}</div>`;
}
function vToday(){
  const date = S.date, {week,cycle} = weekInfo(date), pd = planDayFor(date), log = S.logs[date]||{};
  const items = dayItems(date), t = dayTotals(date);
  const active = items.filter(x=>!(x.e&&x.e.skip));
  const done = active.filter(x=>isDone(x.e)).map(x=>x.it.ex);
  const lv = levelsFor(done.length?done:active.map(x=>x.it.ex));
  const dayOpts = `<option value="0"${pd===0?" selected":""}>Rest day</option>`+plan().map((d,i)=>`<option value="${i+1}"${pd===i+1?" selected":""}>Day ${i+1} · ${esc(d.title)}</option>`).join("");
  let html = `<div class="datebar"><button class="btn sm" data-act="date" data-n="-1" aria-label="Previous day">◀</button><h1>${date===todayStr()?"Today":esc(nice(date))}</h1><button class="btn sm" data-act="date" data-n="1" aria-label="Next day">▶</button>
   <input type="date" value="${date}" data-act="pickdate" aria-label="Pick date"> <span class="pill acc">Week ${week} of 4 · ${WEEK_LABEL(week)}</span>${cycle>1?`<span class="pill">Cycle ${cycle}</span>`:""}
   <select data-act="planday" aria-label="Plan day">${dayOpts}</select>${log.planDay!=null && +log.planDay !== schedDay(date) ? `<button class="btn ghost sm" data-act="planreset" title="This date was switched by hand">Back to ${DOW_LONG[parse(date).getDay()]}'s plan (${schedDay(date)?"Day "+schedDay(date):"rest"})</button>`:""}
   <label class="sub row" style="gap:4px">Body wt <input type="number" step="0.1" inputmode="decimal" style="width:90px" value="${esc(log.bw??"")}" data-act="bw"> ${esc(S.cfg.units)}</label></div>
  <div class="today"><div class="card pbar" id="pbar">${pbarHtml(t)}</div>
  <button class="mdtab" data-act="mdopen" aria-label="Open ${done.length?"Muscles worked":"Muscles planned"}"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="var(--p)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${ICONS.muscles}"/></svg><span>MUSCLES</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  <div class="mdscrim" data-act="mdclose" aria-hidden="true"></div>
  <aside class="mdrawer" aria-label="${done.length?"Muscles worked":"Muscles planned"}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${done.length?"Muscles worked":"Muscles planned"}</h2><button class="btn sm" data-act="mdclose" aria-label="Close">✕</button></div>
    <div class="figs fig">${fig("f",lv,{})}${fig("b",lv,{})}</div>
    <div class="legend"><span><i class="lv" style="background:var(--p)"></i>primary</span><span><i class="lv" style="background:var(--s)"></i>secondary</span><span><i class="lv" style="background:var(--st)"></i>stabilizer</span></div>
    <button class="btn ghost sm" data-act="view" data-v="muscles" style="margin-top:8px">Weekly coverage →</button></aside>`;
  if (pd===0) html += `<div class="card" style="margin-bottom:10px"><h2>Rest day</h2><div class="sub">Walk, stretch, recover. You can still log anything below or pick a plan day above.</div></div>`;
  for (const ses of ["am","pm"]){
    const list = items.filter(x=>x.ses===ses);
    html += `<div class="sess-h"><h2>${ses==="am"?"Morning":"Evening"}</h2><span class="sub" id="st-${ses}">${t[ses]} of ${t[ses==="am"?"planAm":"planPm"]} reps${S.cfg.autoScale&&pd?` · target ${ses==="am"?S.cfg.amTarget:S.cfg.pmTarget}`:""}</span></div>`;
    html += list.map(exCard).join("") || `<div class="sub" style="margin-bottom:8px">Nothing planned.</div>`;
    if (ses==="pm") html += topUpHtml(date, t, items);
    html += `<button class="btn" data-act="addEx" data-ses="${ses}">+ Add exercise to ${ses==="am"?"morning":"evening"}</button>`;
  }
  return html + `</div>`;
}
function exCard(x){
  const E = LIB[x.it.ex] || {n:x.it.ex,m:{},eq:"body",j:{hip:0,knee:0,back:0,shoulder:0}};
  const e = x.e || {}; const skip = e.skip; const mode = x.p.mode; const date = S.date;
  const sug = (mode==="reps"||mode==="treps") ? suggestWeight(x.it.ex, date, weekInfo(date).week) : null;
  const sets = e.sets && e.sets.length ? e.sets : Array.from({length:x.p.sets},()=>({}));
  const wlabel = E.eq==="body" ? "Added wt" : "Weight";
  const needStart = sug && sug.w==null && S.cfg.askStart && E.eq!=="body" && !(e.sets||[]).some(s=>+s.w>0);
  let body = "";
  if (mode==="time"){
    const on = isDone(e);
    body = `<div class="ex-f"><button class="chk${on?" on":""}" data-act="tick" data-k="${x.key}" data-i="0" aria-label="Done">✓</button><span>${on?"Done":"Mark done"} · ${x.p.target} min</span></div>`;
  } else {
    const c1 = mode==="hold" ? "Seconds" : mode==="treps" ? "Reps in "+x.p.target+" s" : "Reps";
    body = `<div class="sets"><span class="hd">Set</span><span class="hd">${c1}</span><span class="hd">${mode==="hold"?"":wlabel+" ("+esc(S.cfg.units)+")"}</span><span></span>`+
      sets.map((s,i)=>`<span class="sub">${i+1}</span>
        <input type="number" inputmode="numeric" min="0" placeholder="${mode==="hold"?x.p.target:mode==="treps"?S.cfg.trepsEst:x.p.target}" value="${esc(mode==="hold"?(s.s??""):(s.r??""))}" data-act="setv" data-k="${x.key}" data-i="${i}" data-f="${mode==="hold"?"s":"r"}" aria-label="Set ${i+1} ${c1}">
        ${mode==="hold"?"<span></span>":`<input type="number" inputmode="decimal" min="0" step="0.5" placeholder="${sug&&sug.w!=null?sug.w:""}" value="${esc(s.w??"")}" data-act="setv" data-k="${x.key}" data-i="${i}" data-f="w" aria-label="Set ${i+1} weight">`}
        <button class="chk${s.done?" on":""}" data-act="tick" data-k="${x.key}" data-i="${i}" aria-label="Set ${i+1} done">✓</button>`).join("")+`</div>
      <div class="ex-f"><button class="btn sm" data-act="fill" data-k="${x.key}">Fill as prescribed</button><button class="btn ghost sm" data-act="addset" data-k="${x.key}">+ set</button>
       <label>Pain <select data-act="pain" data-k="${x.key}">${[...Array(11).keys()].map(n=>`<option${(+e.pain||0)===n?" selected":""}>${n}</option>`).join("")}</select></label></div>`;
  }
  const swap = x.orig ? `<div class="swapnote">Replaces ${esc(LIB[x.orig].n)} (${x.why==="back"?"back-friendly":"hip"} swap) · <button class="btn ghost sm" data-act="noswap" data-k="${x.key}">Use original today</button></div>` : "";
  const floor = E.floor && S.cfg.floorNote ? ` · <span class="swapnote">floor: chair nearby to get up</span>` : "";
  const sw = sug ? (sug.w!=null ? `<div class="why">Suggested <b>${sug.w} ${esc(S.cfg.units)}</b> · ${esc(sug.why)}</div>` : needStart ? `<div class="warn">First time: enter a starting weight. Pick something you could lift for ${x.p.target+3} reps.</div>` : "") : "";
  return `<div class="ex${isDone(e)?" done":""}${skip?" skip":""}" id="ex-${x.key}"><div class="ex-h"><div class="minibox">${miniFig(x.it.ex,{allow3d:1})}<span class="seg v3"><button class="${use3D(x.it.ex)?"":"on"}" data-act="v3d" data-ex="${esc(x.it.ex)}" data-v="0" aria-label="2D atlas">2D</button><button class="${use3D(x.it.ex)?"on":""}" data-act="v3d" data-ex="${esc(x.it.ex)}" data-v="1" aria-label="3D model">3D</button></span></div>
   <div><button class="ex-name" data-act="detail" data-ex="${esc(x.it.ex)}">${esc(E.n)}</button>${x.extra?` <span class="tag">added today</span>`:""}
    <div class="presc">${esc(x.p.txt)}${E.side?" each side":""} · ${esc(EQ[E.eq]||E.eq)}${floor}${x.scaledFrom?` · <span class="tag" title="Auto-scaled to hit your session target">scaled from ${esc(x.scaledFrom)}</span>`:""}</div>${exDesc(x.it.ex)?`<p class="desc">${esc(exDesc(x.it.ex))}</p>`:""}${swap}${sw}<div>${chips(E.m,5)}</div></div>
   <div class="rcol">${STICK[x.it.ex]?`<div class="stickbox">${stickFig(x.it.ex)}<span class="stick-cap">tap to play</span></div>`:""}<div class="mcol"><select data-act="exmenu" data-k="${x.key}" aria-label="Exercise options" style="width:44px;min-height:32px;padding:0"><option value="">⋯</option>
     <option value="detail">Anatomy and details</option><option value="related">Add related exercise</option><option value="move">Move to ${x.ses==="am"?"evening":"morning"}</option>
     <option value="${skip?"unskip":"skip"}">${skip?"Un-skip today":"Skip today"}</option>${x.extra?`<option value="delx">Remove from today</option>`:x.daily?"":`<option value="rmplan">Remove from plan</option>`}</select></div></div></div>
   ${skip?`<div class="sub" style="margin-top:6px">Skipped today.</div>`:body}</div>`;
}
function topUpHtml(date, t, items){
  if (!S.cfg.topUp || planDayFor(date)===0 || t.plan>=S.cfg.minReps) return "";
  const have = new Set(items.map(x=>x.it.ex)); const cov = weekCoverage(date); const gc = groupCounts(cov);
  const score = E => Object.keys(E.m).filter(m=>E.m[m]===3).reduce((a,m)=>Math.min(a, gc[MU[m][1]].prim), 9);
  const cands = Object.values(LIB).filter(E=>E.filler && !have.has(E.id)).sort((a,b)=>score(a)-score(b));
  let need = S.cfg.minReps - t.plan; const pick = [];
  for (const E of cands){ if (need<=0 || pick.length>=3) break; const r = E.sets*E.lo*mult(E.id); pick.push([E,r]); need -= r; }
  if (!pick.length) return "";
  return `<div class="topup"><b>Top-up:</b> today plans ${t.plan} reps, under your ${S.cfg.minReps}. These easy extras aim at your least-trained muscles this week:
   ${pick.map(([E,r])=>`<div class="row" style="justify-content:space-between;margin-top:6px"><span><b>${esc(E.n)}</b> ${E.sets}×${E.lo}${E.side?" each side":""} <span class="sub">(+${r})</span> ${chips(Object.fromEntries(Object.entries(E.m).filter(([k,v])=>v===3)))}</span><button class="btn sm" data-act="addfill" data-ex="${E.id}">Add</button></div>`).join("")}</div>`;
}

/* ---------- plan ---------- */
function vPlan(){
  const P = plan(); const wk = weekInfo(S.date).week;
  let h = `<div class="row" style="justify-content:space-between;margin-bottom:12px"><div><h1>Plan</h1><div class="sub">Your printed 6-day plan. Edits apply to every week. Add, remove, or move exercises between morning and evening; numbers are week 1 values.</div></div>
   <div class="row"><button class="btn" data-act="view" data-v="muscles">Check muscle coverage</button><button class="btn danger" data-act="resetplan">Reset to printed plan</button></div></div><div class="g-plan">`;
  P.forEach((day,di)=>{
    const dow = Object.keys(S.cfg.dayMap).filter(k=>+S.cfg.dayMap[k]===di+1).map(k=>DOW[k]).join(", ");
    let reps = 0; day.items.forEach(it=>{ const i2 = swapItem(it); reps += plannedReps(i2, presc(i2,wk)); });
    h += `<div class="card"><div class="row" style="justify-content:space-between"><h3>Day ${di+1} · ${esc(day.title)}</h3><span class="sub">${esc(dow)}</span></div>
     <div class="sub">≈${reps} reps in week ${wk}${reps<S.cfg.minReps?` <span class="gap">· under ${S.cfg.minReps}</span>`:""}</div>`;
    for (const ses of ["am","pm"]){
      h += `<div class="sub" style="margin-top:8px;font-weight:700">${ses==="am"?"Morning":"Evening"}</div>`;
      day.items.forEach((it,ii)=>{ if (it.ses!==ses) return; const r = resolveEx(it.ex,it.noSwap); const E = LIB[r.ex]||{n:it.ex,m:{}};
        const sw2 = r.orig && swapItem(it).mode!==it.mode;
        h += `<div class="pi"><div class="nmrow"><button class="ex-name nm" data-act="detail" data-ex="${esc(r.ex)}">${esc(E.n)}</button>${r.orig?` <span class="tag">for ${esc(LIB[r.orig].n)}</span>`:""}</div>
          <div class="row" style="gap:4px">${sw2?`<span class="sub">${esc(presc(swapItem(it),1).txt)}</span>`:`<input type="number" min="1" value="${it.sets}" data-act="pedit" data-d="${di}" data-i="${ii}" data-f="sets" aria-label="Sets"> × <input type="number" min="1" value="${it.lo}" data-act="pedit" data-d="${di}" data-i="${ii}" data-f="lo" aria-label="Low"> – <input type="number" min="1" value="${it.hi}" data-act="pedit" data-d="${di}" data-i="${ii}" data-f="hi" aria-label="High"> <span class="sub">${it.mode==="hold"||it.mode==="treps"?"s":it.mode==="time"?"min":"reps"}</span>`}
           <span class="spacer"></span><button class="btn ghost sm" data-act="pmove" data-d="${di}" data-i="${ii}" title="Move to ${ses==="am"?"evening":"morning"}">${ses==="am"?"→PM":"→AM"}</button><button class="btn ghost sm" data-act="prel" data-d="${di}" data-i="${ii}" title="Add a related exercise">+rel</button><button class="btn ghost sm danger" data-act="prm" data-d="${di}" data-i="${ii}" aria-label="Remove">✕</button></div></div>`; });
      h += `<button class="btn sm" style="margin-top:6px" data-act="padd" data-d="${di}" data-ses="${ses}">+ Add to ${ses==="am"?"morning":"evening"}</button>`;
    }
    h += `</div>`;
  });
  return h + `</div>`;
}

/* ---------- muscles ---------- */
function vMuscles(){
  const cov = weekCoverage(S.date), gc = groupCounts(cov), mon = mondayOf(S.date), td = todayStr();
  const sel = S.atlasSel;
  const week = {}; for (const dd of cov) for (const m in dd.lv) week[m] = Math.max(week[m]||0, dd.lv[m]);
  const hit = sel ? {[sel]:3} : week;
  let info = `<div class="sub">Tap a muscle on the figures for its anatomy and the exercises that train it. Figures show this week (logged + planned).</div>`;
  if (sel){ const M = MU[sel]; const ex = Object.values(LIB).filter(E=>E.m[sel]).sort((a,b)=>b.m[sel]-a.m[sel]);
    const days = cov.filter(dd=>dd.lv[sel]===3).length;
    info = `<h2>${esc(M[0])}</h2><div class="sub">${esc(M[1])} · primary on ${days} day${days===1?"":"s"} this week</div>
     <table style="margin:8px 0"><tr><th>Origin → insertion</th><td>${esc(M[2])}</td></tr><tr><th>Action</th><td>${esc(M[3])}</td></tr></table>
     <b>Exercises that train it</b><div class="lib-list" style="max-height:340px;margin-top:6px">${ex.map(E=>`<div class="li">${miniFig(E.id)}<div><button class="ex-name" data-act="detail" data-ex="${E.id}">${esc(E.n)}</button><div class="sub">${E.m[sel]===3?"primary":E.m[sel]===2?"secondary":"stabilizer"} · ${esc(EQ[E.eq]||"")}</div></div><button class="btn sm" data-act="addEx" data-ses="pm" data-pre="${E.id}">Add</button></div>`).join("")}</div>
     <button class="btn ghost" data-act="atlas" data-m="">Clear selection</button>`; }
  let t = `<tr><th>Muscle group</th>${[0,1,2,3,4,5,6].map(i=>`<th>${DOW[(i+1)%7].slice(0,2)}<br><span class="small">${parse(addDays(mon,i)).getDate()}</span></th>`).join("")}<th>Primary days</th></tr>`;
  for (const g of GROUPS){ const {ms,prim} = gc[g]; const maj = MAJOR.includes(g); const open = S.covOpen[g];
    const cell = (dd, list) => { const l = Math.max(0,...list.map(m=>dd.lv[m]||0)); const ld = Math.max(0,...list.map(m=>dd.lvDone[m]||0)); const cls = l ? (ld>=l ? "c"+l : "pl"+Math.max(2,l)) : ""; return `<td class="${cls}${dd.d===td?" today":""}"></td>`; };
    t += `<tr class="grp" data-act="covtog" data-g="${esc(g)}"><td>${open?"▾":"▸"} ${esc(g)}</td>${cov.map(dd=>cell(dd,ms)).join("")}<td class="${maj?(prim>=2?"okc":"gap"):""}">${prim}${maj?"/2 "+(prim>=2?"✓":"⚠"):""}</td></tr>`;
    if (open) for (const m of ms){ const n = cov.filter(dd=>dd.lv[m]===3).length; t += `<tr><td style="padding-left:18px"><button class="ex-name" style="font-weight:400;font-size:13px" data-act="atlas" data-m="${m}">${esc(MU[m][0])}</button></td>${cov.map(dd=>cell(dd,[m])).join("")}<td class="${n===0?"gap":""}">${n}${n===0?" ⚑":""}</td></tr>`; }
  }
  const gaps = MAJOR.filter(g=>gc[g].prim<2);
  return `<div class="row" style="justify-content:space-between;margin-bottom:10px"><div><h1>Muscles</h1><div class="sub">Week of ${esc(nice(mon))}. Goal: every major group as a primary mover on 2+ days.</div></div>
   <div class="row"><button class="btn sm" data-act="date" data-n="-7">◀ week</button><button class="btn sm" data-act="date" data-n="7">week ▶</button></div></div>
   ${gaps.length?`<div class="warn">Under 2 primary days so far: <b>${gaps.map(esc).join(", ")}</b>. Open a group to see which muscles, then tap one to find an exercise.</div>`:`<div class="sub okc" style="margin-bottom:8px">All major groups reach 2 primary days this week.</div>`}
   <div class="g-today" style="grid-template-columns:minmax(0,420px) minmax(0,1fr)"><div class="card"><div class="figs fig click" id="atlasFig">${fig("f",hit,{deep:true})}${fig("b",hit,{deep:true})}</div>
    <div class="legend"><span><i class="lv" style="background:var(--p)"></i>primary</span><span><i class="lv" style="background:var(--s)"></i>secondary</span><span>- - - deep</span></div><div style="margin-top:10px">${info}</div></div>
   <div class="card scroll"><table class="cov">${t}</table><div class="sub" style="margin-top:6px">Solid = logged, striped = still planned. Click a group to expand its muscles.</div></div></div>`;
}

/* ---------- progress ---------- */
function vProgress(){
  const td = todayStr(); const N = S.range; const days = [...Array(N)].map((_,i)=>addDays(td, i-N+1));
  const tots = days.map(d=>logTotals(d)||{am:0,pm:0,total:0});
  const last7 = tots.slice(-7).map(t=>t.total); const logged = tots.filter(t=>t.total>0);
  const avg7 = Math.round(last7.reduce((a,b)=>a+b,0)/7);
  const inT = tots.filter(t=>t.total>=S.cfg.minReps && t.total<=S.cfg.maxReps).length;
  const bws = Object.keys(S.logs).sort().filter(d=>+S.logs[d].bw>0).map(d=>[d,+S.logs[d].bw]);
  const bwCh = bws.length>1 ? (bws[bws.length-1][1]-bws[0][1]).toFixed(1) : null;
  const used = new Set(); for (const d in S.logs) for (const k in S.logs[d].entries||{}){ const e=S.logs[d].entries[k]; if ((e.sets||[]).some(s=>s.done&&+s.w>0)) used.add(e.ex); }
  const exOpts = [...new Set([S.chartEx,...used])].filter(x=>LIB[x]).map(x=>`<option value="${x}"${x===S.chartEx?" selected":""}>${esc(LIB[x].n)}</option>`).join("");
  const exPts = Object.keys(S.logs).sort().map(d=>{ let w=0; for (const k in S.logs[d].entries||{}){ const e=S.logs[d].entries[k]; if (e.ex===S.chartEx) for (const s of e.sets||[]) if (s.done) w=Math.max(w,+s.w||0);} return [d,w]; }).filter(p=>p[1]>0);
  const exGain = exPts.length>1 ? exPts[exPts.length-1][1]-exPts[0][1] : null;
  return `<div class="row" style="justify-content:space-between;margin-bottom:12px"><h1>Progress</h1><div class="seg">${[30,90,365].map(n=>`<button data-act="range" data-n="${n}" class="${N===n?"on":""}">${n===365?"1 year":n+" days"}</button>`).join("")}</div></div>
  <div class="tiles"><div class="card tile"><div class="num">${avg7}</div><div class="sub">avg reps / day, last 7 days</div></div>
   <div class="card tile"><div class="num">${inT} / ${logged.length}</div><div class="sub">logged days in ${S.cfg.minReps}–${S.cfg.maxReps}</div></div>
   <div class="card tile"><div class="num">${exGain==null?"–":(exGain>=0?"+":"")+exGain+" "+esc(S.cfg.units)}</div><div class="sub">${esc((LIB[S.chartEx]||{}).n||"")} since first log</div></div>
   <div class="card tile"><div class="num">${bwCh==null?"–":(bwCh>0?"+":"")+bwCh+" "+esc(S.cfg.units)}</div><div class="sub">body weight change</div></div></div>
  <div class="card" style="margin-top:14px"><h2>Daily reps</h2><div class="sub">Morning dark, evening red. Shaded band is your ${S.cfg.minReps}–${S.cfg.maxReps} target.</div><div class="chart" id="chReps"></div></div>
  <div class="g2" style="margin-top:14px"><div class="card"><div class="row" style="justify-content:space-between"><h2>Top weight per session</h2><select data-act="chartex">${exOpts}</select></div><div class="chart" id="chEx" style="height:220px"></div></div>
   <div class="card"><h2>Weekly volume</h2><div class="sub">Reps × weight, all exercises (week 4 is the deload)</div><div class="chart" id="chVol" style="height:220px"></div></div>
   <div class="card"><h2>Body weight</h2><div class="chart" id="chBw" style="height:220px"></div></div>
   <div class="card"><h2>Primary days by muscle group, this week</h2><div id="grpBars"></div></div></div>`;
}
const charts = [];
function resetCharts(){ charts.forEach(o=>o.disconnect()); charts.length = 0; }
/* draw fn(el) now and whenever el is resized */
function attachChart(el, fn){ if (!el) return; const ro = new ResizeObserver(()=>{ if (el.clientWidth>60 && el.clientHeight>60) fn(el); }); ro.observe(el); charts.push(ro); }
/* line chart of [ymd, value] points. o: target (dashed goal line), min/max (fixed range), fmt (value label), dots */
function lineChart(el, pts, color, unit, o){
  o = o || {}; const fmt = o.fmt || (v => Math.round(v*10)/10);
  const W=el.clientWidth,H=el.clientHeight,ml=40,mb=22,mt=14,mr=46;
  if (pts.length<1){ el.innerHTML = `<svg><text x="${W/2}" y="${H/2}" text-anchor="middle">No entries yet</text></svg>`; return; }
  const xs = pts.map(p=>parse(p[0]).getTime()), vs = pts.map(p=>p[1]);
  let x0=Math.min(...xs), x1=Math.max(...xs); if (x1===x0){ x0-=864e5*3; x1+=864e5*3; }
  let v0, v1;
  if (o.min!=null && o.max!=null){ v0 = o.min; v1 = o.max; }
  else { v0=Math.min(...vs, o.target ?? Infinity); v1=Math.max(...vs, o.target ?? -Infinity); const padv=Math.max(2,(v1-v0)*.15); v0=Math.max(0,v0-padv); v1+=padv; }
  const X = t => ml+(W-ml-mr)*(t-x0)/(x1-x0), Y = v => mt+(H-mt-mb)*(1-(v-v0)/(v1-v0));
  let s=""; for (let i=0;i<=3;i++){ const v=v0+(v1-v0)*i/3; s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${ml-4}" y="${Y(v)+4}" text-anchor="end">${esc(fmt(Math.round(v)))}</text>`; }
  if (o.target!=null) s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(o.target)}" y2="${Y(o.target)}" stroke="var(--ok)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${W-mr}" y="${Y(o.target)-5}" text-anchor="end" style="fill:var(--ok)">target ${esc(fmt(o.target))}</text>`;
  s += `<polyline points="${pts.map(p=>X(parse(p[0]).getTime())+","+Y(p[1])).join(" ")}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (o.dots !== false && pts.length <= 120) pts.forEach(p=>{ s += `<circle cx="${X(parse(p[0]).getTime())}" cy="${Y(p[1])}" r="3.5" fill="${color}"><title>${p[0]}: ${esc(fmt(p[1]))} ${esc(unit)}</title></circle>`; });
  const lp = pts[pts.length-1]; s += `<text x="${X(parse(lp[0]).getTime())+6}" y="${Y(lp[1])+4}" style="fill:var(--ink);font-weight:700">${esc(fmt(lp[1]))}</text>`;
  s += `<text x="${ml}" y="${H-5}">${pts[0][0]}</text><text x="${W-mr}" y="${H-5}" text-anchor="end">${lp[0]}</text>`;
  el.innerHTML = `<svg>${s}</svg>`;
}
function drawCharts(){
  resetCharts(); const attach = attachChart, line = lineChart;
  const td = todayStr(); const N = S.range;
  attach($("#chReps"), el=>{
    const W=el.clientWidth,H=el.clientHeight,ml=34,mb=22,mt=8; const days=[...Array(N)].map((_,i)=>addDays(td,i-N+1));
    const tots = days.map(d=>logTotals(d)||{am:0,pm:0,total:0}); const max = Math.max(S.cfg.maxReps*1.15, ...tots.map(t=>t.total));
    const y = v => mt+(H-mt-mb)*(1-v/max), bw=(W-ml)/N;
    let s = `<rect x="${ml}" y="${y(S.cfg.maxReps)}" width="${W-ml}" height="${y(S.cfg.minReps)-y(S.cfg.maxReps)}" fill="var(--okbg)"/>`;
    for (const v of [0,S.cfg.minReps,S.cfg.maxReps]) s += `<line x1="${ml}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${ml-4}" y="${y(v)+4}" text-anchor="end">${v}</text>`;
    tots.forEach((t,i)=>{ const x=ml+i*bw+bw*.15, w=Math.max(1,bw*.7); s += `<rect x="${x}" y="${y(t.am)}" width="${w}" height="${y(0)-y(t.am)}" fill="var(--ink)"/><rect x="${x}" y="${y(t.am+t.pm)}" width="${w}" height="${y(t.am)-y(t.am+t.pm)}" fill="var(--p)"><title>${days[i]}: ${t.total}</title></rect>`; });
    const step = Math.ceil(N/(W<520?4:7)); days.forEach((d,i)=>{ if ((N-1-i)%step===0) s += `<text x="${ml+i*bw+bw/2}" y="${H-5}" text-anchor="middle">${parse(d).getDate()} ${MON[parse(d).getMonth()].slice(0,3)}</text>`; });
    if (!Object.keys(S.logs).length) s += `<text x="${(W+ml)/2}" y="${H/2}" text-anchor="middle">Log a session and it shows up here</text>`;
    el.innerHTML = `<svg>${s}</svg>`;
  });
  attach($("#chEx"), el=>{ const pts = Object.keys(S.logs).sort().map(d=>{ let w=0; for (const k in S.logs[d].entries||{}){ const e=S.logs[d].entries[k]; if (e.ex===S.chartEx) for (const s of e.sets||[]) if (s.done) w=Math.max(w,+s.w||0);} return [d,w]; }).filter(p=>p[1]>0); line(el, pts, "var(--p)", S.cfg.units); });
  attach($("#chBw"), el=>line(el, Object.keys(S.logs).sort().filter(d=>+S.logs[d].bw>0).map(d=>[d,+S.logs[d].bw]), "var(--acc)", S.cfg.units));
  attach($("#chVol"), el=>{
    const W=el.clientWidth,H=el.clientHeight,mb=22,mt=16; const weeks=[]; const m0 = mondayOf(td);
    for (let i=7;i>=0;i--){ const m = addDays(m0,-7*i); let v=0; for (let j=0;j<7;j++){ const l=S.logs[addDays(m,j)]; if (!l) continue; for (const k in l.entries||{}) for (const s of l.entries[k].sets||[]) if (s.done) v+=(+s.r||0)*(+s.w||0); } weeks.push([m,v,weekInfo(m).week]); }
    const max = Math.max(1,...weeks.map(w=>w[1])); const bw = W/weeks.length;
    let s=""; weeks.forEach(([m,v,wk],i)=>{ const h=(H-mb-mt)*v/max; s += `<rect x="${i*bw+bw*.15}" y="${H-mb-h}" width="${bw*.7}" height="${h}" fill="${wk===4?"var(--s)":"var(--acc)"}"><title>${m}: ${Math.round(v)}</title></rect><text x="${i*bw+bw/2}" y="${H-5}" text-anchor="middle">${parse(m).getDate()} ${MON[parse(m).getMonth()].slice(0,3)}</text>`; if (v) s += `<text x="${i*bw+bw/2}" y="${H-mb-h-4}" text-anchor="middle">${v>=1000?Math.round(v/1000)+"k":Math.round(v)}</text>`; });
    el.innerHTML = `<svg>${s}</svg>`;
  });
  const gb = $("#grpBars"); if (gb){ const gc = groupCounts(weekCoverage(S.date));
    gb.innerHTML = MAJOR.map(g=>{ const n=gc[g].prim; return `<div style="display:grid;grid-template-columns:110px minmax(0,1fr) 34px;gap:8px;align-items:center;margin:4px 0;font-size:13px"><span>${esc(g)}</span><div style="background:var(--box);border-radius:4px;height:14px"><div style="width:${Math.min(100,n/4*100)}%;height:14px;border-radius:4px;background:${n>=2?"var(--p)":"var(--amb)"}"></div></div><b>${n}</b></div>`; }).join(""); }
}

/* ---------- calendar ---------- */
function vCalendar(){
  const m = S.month || S.date.slice(0,7); const [y,mo] = m.split("-").map(Number);
  const first = new Date(y,mo-1,1); const start = ymd(new Date(y,mo-1,1-((first.getDay()+6)%7))); const td = todayStr();
  let cells = "";
  for (let i=0;i<42;i++){ const d = addDays(start,i); const t = logTotals(d); const pd = planDayFor(d); const inM = d.slice(0,7)===m;
    if (i>=35 && !inM) break;
    const col = !t||!t.total ? "transparent" : t.total>S.cfg.maxReps ? "var(--amb)" : t.total>=S.cfg.minReps ? "var(--p)" : "var(--s)";
    const h = t ? Math.min(100, t.total/S.cfg.maxReps*100) : 0;
    const l = S.logs[d]; const amD = l && Object.values(l.entries||{}).some(e=>e.ses!=="pm"&&isDone(e)), pmD = l && Object.values(l.entries||{}).some(e=>e.ses==="pm"&&isDone(e));
    cells += `<button class="${inM?"":"out"}${d===td?" td":""}" data-act="openday" data-d="${d}"><span class="f" style="height:${h}%;background:${col}"></span><span class="d">${parse(d).getDate()}</span><span class="pd">${pd?"Day "+pd:"Rest"}</span>${t&&t.total?`<span class="r"><b>${t.total}</b> reps</span><span class="r">${amD?"● AM ":""}${pmD?"● PM":""}</span>`:""}</button>`; }
  return `<div class="row" style="justify-content:space-between;margin-bottom:12px"><h1>${MON[mo-1]} ${y}</h1><div class="row"><button class="btn sm" data-act="month" data-n="-1">◀</button><button class="btn sm" data-act="month" data-n="0">This month</button><button class="btn sm" data-act="month" data-n="1">▶</button></div></div>
   <div class="card"><div class="cal">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<div class="dh">${d}</div>`).join("")}${cells}</div>
   <div class="legend" style="margin-top:10px;justify-content:flex-start"><span><i class="lv" style="background:var(--p)"></i>in target</span><span><i class="lv" style="background:var(--s)"></i>under ${S.cfg.minReps}</span><span><i class="lv" style="background:var(--amb)"></i>over ${S.cfg.maxReps}</span><span>Fill height = reps vs ${S.cfg.maxReps}. Tap a day to open it.</span></div></div>`;
}

/* ---------- settings ---------- */
function vSettings(){
  const c = S.cfg;
  const num = (k,label,step,suffix) => `<div class="sr"><span>${label}</span><span><input type="number" step="${step||1}" value="${esc(k.split(".").reduce((o,p)=>o[p],c))}" data-act="cfg" data-k="${k}" data-t="n"> ${suffix||""}</span></div>`;
  const tog = (k,label,sub) => `<div class="sr"><span>${label}${sub?`<div class="sub">${sub}</div>`:""}</span><input type="checkbox" class="sw" ${c[k]?"checked":""} data-act="cfg" data-k="${k}" data-t="b" aria-label="${esc(label)}"></div>`;
  const dm = [1,2,3,4,5,6,0].map(d=>`<div class="sr"><span>${DOW[d]}</span><select data-act="cfg" data-k="dayMap.${d}" data-t="n"><option value="0"${+c.dayMap[d]===0?" selected":""}>Rest</option>${plan().map((p,i)=>`<option value="${i+1}"${+c.dayMap[d]===i+1?" selected":""}>Day ${i+1}</option>`).join("")}</select></div>`).join("");
  const bk = S.store && S.store.label==="Cloud";
  const bstate = !desktop ? "" : !desktop.fs ? `<div class="sub">Install this page as a desktop app (button above) on each PC; the installed app writes the backup file the Flask app reads.</div>` :
    S.backup.state==="ok" ? `<div class="sub okc">Backup file written ${esc(S.backup.at.toLocaleTimeString())} to ${esc(BACKUP_FILE)}</div>` :
    S.backup.state==="denied" ? `<div class="bad">File access was refused, so no backup file. Use "Download backup" instead, or allow it under this app's permissions.</div>` :
    S.backup.state==="error" ? `<div class="bad">Backup failed: ${esc(S.backup.msg)}</div>` : `<div class="sub">The backup file is written a few seconds after each change.</div>`;
  return `<h1 style="margin-bottom:12px">Settings</h1><div class="set-g">
  <div class="card"><h2>Program weeks</h2>
   <div class="sr"><span>Cycle start (Monday of week 1)</span><input type="date" value="${esc(c.startDate)}" data-act="cfg" data-k="startDate" data-t="s"></div>
   <div class="sr"><span>Week</span><span class="row" style="gap:4px"><select data-act="cfg" data-k="weekMode" data-t="s"><option value="auto"${c.weekMode==="auto"?" selected":""}>Advance automatically</option><option value="manual"${c.weekMode==="manual"?" selected":""}>Set by hand</option></select>${c.weekMode==="manual"?`<select data-act="cfg" data-k="manualWeek" data-t="n">${[1,2,3,4].map(w=>`<option${+c.manualWeek===w?" selected":""}>${w}</option>`).join("")}</select>`:""}</span></div>
   ${num("repAdd","Week 2: reps added per set")}${num("holdAdd","Week 2: seconds added to holds",1,"s")}${num("loadSteps","Week 3: weight steps added")}${num("deloadSets","Week 4 deload: sets removed")}
   ${tog("cycleCarry","Next cycle starts from week 3–4 weight","Only when all reps were hit; otherwise back one step")}</div>
  <div class="card"><h2>Weights and safety</h2>
   <div class="sr"><span>Units</span><select data-act="cfg" data-k="units" data-t="s"><option${c.units==="lb"?" selected":""}>lb</option><option${c.units==="kg"?" selected":""}>kg</option></select></div>
   ${num("inc.plates","Plates step",0.5,esc(c.units))}${num("inc.smith","Smith machine step",0.5,esc(c.units))}${num("inc.cable","Cable stack step",0.5,esc(c.units))}
   ${tog("askStart","Ask for a starting weight on first use")}
   ${tog("painHold","Ease weight after pain")}${num("painThreshold","…when last pain score is at least")}${num("painDrop","…reduce by",1,"%")}
   ${tog("warnOver","Warn past the daily ceiling")}</div>
  <div class="card"><h2>Reps and swaps</h2>
   ${num("minReps","Daily target, minimum")}${num("maxReps","Daily target, ceiling")}
   ${tog("autoScale","Auto-scale exercises to session targets","Adjusts reps per set (and hold seconds) so each session's plan adds up to its target. Week 2 adds reps on top; week 4 drops a set.")}
   ${tog("scaleEveryWeek","Hold the targets every week","On: totals stay exactly on target in weeks 2–4 too, and progress comes from weight. Off: week 2 goes over, week 4 deload goes under.")}
   ${num("amTarget","Morning target (reps)")}${num("pmTarget","Evening target (reps)")}
   <div class="sr"><span class="sub">Morning + evening = <b>${(+c.amTarget)+(+c.pmTarget)}</b>${(+c.amTarget)+(+c.pmTarget)<c.minReps||(+c.amTarget)+(+c.pmTarget)>c.maxReps?` <span class="gap">outside your ${c.minReps}–${c.maxReps} day</span>`:` <span class="okc">inside your ${c.minReps}–${c.maxReps} day</span>`}</span><span></span></div>
   ${num("scaleMin","Scaled reps per set, at least")}${num("scaleMax","Scaled reps per set, at most")}
   ${tog("countSides","Count both sides","3 × 12 each leg = 72 reps")}${num("holdSec","Holds: seconds per rep",1,"s")}${num("trepsEst","Timed circuit: reps planned per block")}
   ${tog("topUp","Suggest top-ups when a day plans under target")}
   ${tog("swapBack","Back-friendly swaps","No bending over: Romanian deadlift, one-arm plate row, rack pull, plate swing")}
   ${tog("swapHip","Hip swaps","Smith squat → goblet squat, Bulgarian → step-ups, knee raise → Pallof press")}
   ${tog("dailyHip","Daily hip mobility in the morning")}${tog("floorNote","Chair reminder on floor exercises")}</div>
  <div class="card"><h2>Weekdays</h2>${dm}</div>
  <div class="card"><h2>Your data</h2>
   <div class="sub">Stored in: <b>${esc(S.store?S.store.label:"")}</b>${bk?" (this page's own database, shared by your devices)":""}</div>
   ${desktop && desktop.install && !desktop.fs ? `<div style="margin:8px 0"><button class="btn pri" data-act="install">Install as desktop app</button></div>`:""}
   ${bstate}
   <div class="row" style="margin-top:10px"><button class="btn" data-act="download">Download backup</button>
    <label class="btn" style="display:inline-flex;align-items:center">Restore from backup…<input type="file" accept=".json,application/json" data-act="restore" hidden></label>
    ${desktop&&desktop.fs?`<button class="btn" data-act="backupnow">Write backup file now</button>`:""}</div>
   <div class="sub" style="margin-top:8px">The Flask desktop app on each PC loads <code>Documents\\WorkoutApp\\backup.json</code> on start, or you can import a downloaded backup there.</div>
   ${S.store && S.store.label==="This PC" && S.health ? `<div class="box" style="margin-top:10px"><b>Flask desktop app</b>
     <div class="sub">Data folder: ${esc(S.health.home)}<br>Last backup import: ${esc(S.health.imported_at||"never")} (${esc(S.health.import_status||"")})</div>
     <div class="sr"><span>App version <b>${esc((S.upd&&S.upd.current)||"")}</b><div class="sub" id="updMsg">${S.updMsg||""}</div></span><button class="btn sm" data-act="updcheck">Check for updates</button></div>
     ${S.upd && !S.upd.token ? `<div class="sr"><span>GitHub token for updates<div class="sub">One-time setup. Create a fine-grained token with read-only Contents access to the Tracker repo, then paste it here. It's stored only on this PC.</div></span><span class="row" style="gap:4px"><input type="text" id="updTok" placeholder="github_pat_…" style="width:170px"><button class="btn sm" data-act="updtok">Save</button></span></div>` : ""}
     <div class="sr"><span>Make this PC the main copy<div class="sub">Stops loading backup.json from the Claude page. Use only if you stop using the Claude page.</div></span><input type="checkbox" class="sw" data-act="pcmode" ${S.health.mode==="primary"?"checked":""} aria-label="Make this PC the main copy"></div></div>` : ""}
   <div id="restoreMsg"></div></div>
  <div class="card"><h2>About the anatomy figures</h2>
   <div class="sub">2D atlas: drawn for this app. Tap the small figure beside an exercise to zoom; switch an exercise to 3D with its 2D/3D buttons.<br>
   3D model: Z-Anatomy, the libre 3D atlas of anatomy (CC BY-SA 4.0), based on BodyParts3D © The Database Center for Life Science (CC BY 4.0). The model file is shared under CC BY-SA 4.0.</div></div>
  </div>`;
}

/* ---------- modals ---------- */
function openModal(html){ const old = $("#ov"); if (old) old.remove(); const o = document.createElement("div"); o.className="overlay"; o.id="ov"; o.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(o); o.addEventListener("click",ev=>{ if (ev.target===o) closeModal(); }); }
function closeModal(){ const o = $("#ov"); if (o) o.remove(); S.modal = null; }
function detailHtml(ex){
  const E = LIB[ex]; if (!E) return "";
  const L = S.layers; const o = {deep:L.deep, bone:L.bone, joints:L.joint?E.j:null};
  const lab = {3:"Primary",2:"Secondary",1:"Stabilizer"};
  let rows = ""; for (const lv of [3,2,1]){ const ks = Object.keys(E.m).filter(k=>E.m[k]===lv); if (!ks.length) continue;
    rows += `<tr><td colspan="3" style="font-weight:700;padding-top:10px"><i class="lv" style="background:${lv===3?"var(--p)":lv===2?"var(--s)":"var(--st)"}"></i>${lab[lv]}</td></tr>`;
    rows += ks.map(k=>`<tr data-m="${k}"><td><b>${esc(MU[k][0])}</b><div class="sub">${esc(MU[k][1])}${SH.some(s=>s[0]===k&&s[2])?" · deep":""}</div></td><td class="sub">${esc(MU[k][2])}</td><td>${esc(MU[k][3])}</td></tr>`).join(""); }
  const jt = ["hip","knee","back","shoulder"].map(k=>`<span><i class="lv" style="border-radius:50%;background:${E.j[k]>=2?"var(--bad)":E.j[k]?"var(--amb)":"var(--ok)"}"></i>${k==="back"?"Lower back":k[0].toUpperCase()+k.slice(1)}: ${["low","medium","high"][E.j[k]]}</span>`).join(" &nbsp; ");
  const hist = Object.keys(S.logs).sort().map(d=>{ let w=0,r=0; for (const k in S.logs[d].entries||{}){ const e=S.logs[d].entries[k]; if (e.ex===ex) for (const s of e.sets||[]) if (s.done){ w=Math.max(w,+s.w||0); r+=+s.r||0; } } return [d,w,r]; }).filter(p=>p[2]>0).slice(-6).reverse();
  const swaps = Object.values(LIB).filter(x=>x.id!==ex).map(x=>[x,similarity(E.m,x.m)]).sort((a,b)=>b[1]-a[1]).slice(0,6);
  return `<button class="btn x" data-act="close" aria-label="Close">✕</button>
   <h2 style="padding-right:40px">${esc(E.n)}</h2><div class="sub">${esc(EQ[E.eq]||E.eq)} · ${E.mode==="hold"?"hold":E.mode==="time"?"timed":"reps"}${E.side?" · each side":""}${E.floor?" · floor":""}${E.bend?" · bends forward":""}${E.custom?" · your exercise":""}</div>
   <div class="row" style="margin:8px 0"><span class="sub">Layers</span>${["deep","bone","joint"].map(k=>`<label class="sub row" style="gap:4px"><input type="checkbox" data-act="layer" data-l="${k}"${L[k]?" checked":""}>${k==="deep"?"deep muscles":k==="bone"?"skeleton":"joint stress"}</label>`).join("")}</div>
   <div class="g-detail"><div><div class="figs fig" id="dFig">${fig("f",E.m,o)}${fig("b",E.m,o)}</div>
    <div class="legend"><span><i class="lv" style="background:var(--p)"></i>primary</span><span><i class="lv" style="background:var(--s)"></i>secondary</span><span><i class="lv" style="background:var(--st)"></i>stabilizer</span><span>- - - deep</span></div>
    <div class="row" style="margin-top:8px"><button class="btn sm" data-act="zoom" data-ex="${esc(ex)}">Zoom with labels</button><button class="btn sm" data-act="zoom3d" data-ex="${esc(ex)}">View in 3D</button></div></div>
   <div><div class="scroll"><table><thead><tr><th>Muscle</th><th>Origin → insertion</th><th>Action</th></tr></thead><tbody id="dRows">${rows}</tbody></table></div>
    <div class="box" style="margin-top:10px;font-size:13px"><b>Joint stress</b><div class="row" style="margin-top:4px">${jt}</div>${E.cue?`<div style="margin-top:6px"><b>Cues.</b> ${esc(E.cue)}</div>`:""}</div>
    ${hist.length?`<div style="margin-top:10px"><b>Recent sessions</b><table>${hist.map(h=>`<tr><td>${esc(nice(h[0]))}</td><td>${h[2]} reps</td><td>${h[1]?h[1]+" "+esc(S.cfg.units):""}</td></tr>`).join("")}</table></div>`:""}
    <div style="margin-top:10px"><b>Similar exercises</b><div class="sub">Same muscles first. Tap to view.</div>${swaps.map(([x,sc])=>`<button class="btn sm" style="margin:4px 4px 0 0" data-act="detail" data-ex="${x.id}">${esc(x.n)} <span class="sub">${Math.round(sc*100)}%</span></button>`).join("")}</div>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="addEx" data-ses="pm" data-rel="${ex}">Add a related exercise</button>${E.custom?`<button class="btn danger" data-act="delcustom" data-ex="${ex}">Delete this custom exercise</button>`:""}</div></div></div>`;
}
/* add-exercise picker. ctx: {kind:"today"|"plan", ses, day?, rel?, pre?} */
function addHtml(){
  const c = S.modal; const ref = c.rel ? LIB[c.rel] : null;
  const ctxEx = c.kind==="plan" ? plan()[c.day].items.map(i=>resolveEx(i.ex,i.noSwap).ex) : dayItems(S.date).map(x=>x.it.ex);
  const have = levelsFor(ctxEx); const cov = weekCoverage(S.date); const gc = groupCounts(cov);
  const q = (c.q||"").toLowerCase();
  let list = Object.values(LIB).filter(E=>!q || E.n.toLowerCase().includes(q) || Object.keys(E.m).some(m=>MU[m][0].toLowerCase().includes(q)||MU[m][1].toLowerCase().includes(q)));
  const newM = E => Object.keys(E.m).filter(m=>E.m[m]>=2 && !have[m]);
  if (c.tab==="similar" && ref) list = list.filter(E=>E.id!==ref.id).map(E=>[E,similarity(ref.m,E.m)]).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
  else if (c.tab==="gaps") list = list.map(E=>[E, Object.keys(E.m).filter(m=>E.m[m]===3 && MAJOR.includes(MU[m][1]) && gc[MU[m][1]].prim<2).length*3 + newM(E).length]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
  else list.sort((a,b)=>a.n.localeCompare(b.n));
  const sel = c.pick ? LIB[c.pick] : null;
  const tabs = [["similar",ref?`Similar to ${ref.n}`:null],["gaps","Fills gaps"],["all","All exercises"],["custom","Create your own"]].filter(t=>t[1]);
  let body;
  if (c.tab==="custom"){
    const cm = c.cm || {};
    body = `<div class="g-detail"><div><div class="figs fig">${fig("f",cm,{deep:true})}${fig("b",cm,{deep:true})}</div></div><div>
      <div class="row"><input type="text" id="cName" placeholder="Exercise name" value="${esc(c.cn||"")}" data-act="cname" style="flex:1">
       <select data-act="ceq" aria-label="Equipment">${Object.keys(EQ).map(k=>`<option value="${k}"${(c.ceq||"cable")===k?" selected":""}>${EQ[k]}</option>`).join("")}</select>
       <select data-act="cmode" aria-label="Type"><option value="reps"${(c.cmode||"reps")==="reps"?" selected":""}>Reps</option><option value="hold"${c.cmode==="hold"?" selected":""}>Hold (s)</option></select>
       <label class="sub row" style="gap:4px"><input type="checkbox" data-act="cside"${c.cside?" checked":""}>each side</label></div>
      <div class="sub" style="margin:8px 0 4px">Set each muscle's role. The figure updates as you go.</div>
      <div class="mpick">${GROUPS.map(g=>`<div style="grid-column:1/-1;font-weight:700;margin-top:6px">${esc(g)}</div>`+Object.keys(MU).filter(m=>MU[m][1]===g).map(m=>`<label><span>${esc(MU[m][0])}</span><select data-act="cmus" data-m="${m}"><option value="0">–</option><option value="3"${cm[m]===3?" selected":""}>Primary</option><option value="2"${cm[m]===2?" selected":""}>Secondary</option><option value="1"${cm[m]===1?" selected":""}>Stabilizer</option></select></label>`).join("")).join("")}</div>
      <div class="row" style="margin-top:10px"><button class="btn pri" data-act="csave">Save exercise and choose sets</button><span class="sub" id="cErr"></span></div></div></div>`;
  } else if (sel){
    const nm = newM(sel); const sim = ref ? Math.round(similarity(ref.m, sel.m)*100) : null;
    body = `<div class="g-detail"><div><div class="figs fig">${fig("f",sel.m,{deep:true})}${fig("b",sel.m,{deep:true})}</div></div><div>
     <h3>${esc(sel.n)}</h3><div class="sub">${esc(EQ[sel.eq]||"")}${sel.side?" · each side":""}${sim!=null?` · ${sim}% same muscles as ${esc(ref.n)}`:""}</div><div style="margin:6px 0">${chips(sel.m)}</div>
     ${nm.length?`<div class="sub">Adds muscles not yet in this ${c.kind==="plan"?"day":"session"}: <b>${nm.map(m=>esc(MU[m][0])).join(", ")}</b></div>`:`<div class="sub">Works the same muscles already in this ${c.kind==="plan"?"day":"session"}.</div>`}
     <div class="row" style="margin-top:10px"><label>Sets <input type="number" min="1" id="aSets" value="${sel.sets}" style="width:70px"></label><label>${sel.mode==="hold"?"Seconds":sel.mode==="time"?"Minutes":"Reps"} <input type="number" min="1" id="aLo" value="${sel.lo}" style="width:70px"></label>
      <select id="aSes"><option value="am"${c.ses==="am"?" selected":""}>Morning</option><option value="pm"${c.ses!=="am"?" selected":""}>Evening</option></select></div>
     ${c.kind==="today"?`<div class="row" style="margin-top:8px"><label class="row" style="gap:4px"><input type="radio" name="scope" value="today" checked> Just ${S.date===todayStr()?"today":esc(nice(S.date))}</label>${planDayFor(S.date)?`<label class="row" style="gap:4px"><input type="radio" name="scope" value="plan"> Every Day ${planDayFor(S.date)} (adds to plan)</label>`:""}</div>`:""}
     <div class="row" style="margin-top:12px"><button class="btn pri" data-act="doadd">Add exercise</button><button class="btn" data-act="unpick">Back to list</button></div></div></div>`;
  } else {
    body = `<input type="text" placeholder="Search exercises or muscles (e.g. glute medius, triceps)" value="${esc(c.q||"")}" data-act="search" style="width:100%;margin-bottom:8px" id="aq">
     <div class="lib-list">${list.map(E=>{ const nm = newM(E); const sim = ref?Math.round(similarity(ref.m,E.m)*100):null;
       return `<div class="li">${miniFig(E.id)}<div><b>${esc(E.n)}</b> ${sim!=null&&c.tab==="similar"?`<span class="tag">${sim}% same</span>`:""}${nm.length?`<span class="tag new">+${nm.length} new: ${esc(nm.slice(0,3).map(m=>MU[m][0]).join(", "))}${nm.length>3?"…":""}</span>`:""}${jointTags(E)}
        <div>${chips(Object.fromEntries(Object.entries(E.m).filter(([k,v])=>v>=2)),4)}</div></div><button class="btn sm" data-act="pick" data-ex="${E.id}">Choose</button></div>`; }).join("")||`<div class="sub">No matches.</div>`}</div>`;
  }
  return `<button class="btn x" data-act="close" aria-label="Close">✕</button><h2 style="padding-right:40px">Add exercise · ${c.kind==="plan"?`Day ${c.day+1} ${c.ses==="am"?"morning":"evening"}`:`${esc(nice(S.date))}`}</h2>
   <div class="seg" style="margin-bottom:10px;flex-wrap:wrap">${tabs.map(([k,l])=>`<button data-act="atab" data-t="${k}" class="${c.tab===k?"on":""}">${esc(l)}</button>`).join("")}</div>${body}`;
}
function rerenderAdd(focusQ){ const m = $("#ov .modal"); if (m) m.innerHTML = addHtml(); if (focusQ){ const q=$("#aq"); if(q){ q.focus(); q.setSelectionRange(q.value.length,q.value.length);} } }
function openAdd(ctx){ S.modal = Object.assign({type:"add", tab: ctx.rel?"similar":"all", q:""}, ctx); if (ctx.pre){ S.modal.pick = ctx.pre; } openModal(addHtml()); }
function openDetail(ex){ S.modal = {type:"detail", ex}; openModal(detailHtml(ex)); }

/* ======================= render ======================= */
function render(){
  S.deferRender = false; hReset();
  document.documentElement.dataset.theme = theme(); syncTitleBar();
  $("#nav").innerHTML = navHtml(); $("#bottom").innerHTML = bottomHtml(); setNavH();
  document.body.classList.toggle("md-open", S.view==="today" && !!S.mdOpen);
  if (!S.ready){ $("#main").innerHTML = `<div class="loading">Loading…</div>`; return; }
  const v = {today:vToday, habits:vHabits, plan:vPlan, muscles:vMuscles, progress:vProgress, calendar:vCalendar, settings:vSettings}[S.view] || vToday;
  $("#main").innerHTML = v();
  setSync(S.lastSync||"Ready");
  if (S.view==="progress") drawCharts();
  if (S.view==="habits") drawHabitCharts();
}
function updateLive(){
  const t = dayTotals(S.date); const r = $("#pbar"); if (r) r.innerHTML = pbarHtml(t);
  for (const ses of ["am","pm"]){ const el = $("#st-"+ses); if (el) el.textContent = `${t[ses]} of ${t[ses==="am"?"planAm":"planPm"]} reps`; }
}
/* desktop app: colour the Windows title bar to match the theme */
var titleBarSent = "";
function syncTitleBar(){
  const cm = document.getElementById("csmeta"); if (cm) cm.content = theme()==="light" ? "only light" : "dark"; // stops Brave/Chrome force-dark from repainting Light
  const t = theme(), api = window.pywebview && window.pywebview.api;
  if (!api || !api.set_theme || titleBarSent === t) return;
  titleBarSent = t; try { api.set_theme(t); } catch(e){}
}
window.addEventListener("pywebviewready", () => { titleBarSent = ""; syncTitleBar(); });
function theme(){ try { return localStorage.getItem("wt-theme") || "medium"; } catch(e){ return "medium"; } }
function toast(msg, undo){ const old = $(".toast"); if (old) old.remove(); const t = document.createElement("div"); t.className="toast"; t.innerHTML = `<span>${esc(msg)}</span>${undo?`<button>Undo</button>`:""}`; document.body.appendChild(t); if (undo) t.querySelector("button").onclick = ()=>{ undo(); t.remove(); }; setTimeout(()=>t.remove(), 6000); }

/* ======================= log mutations ======================= */
function logFor(date){ if (!S.logs[date]) S.logs[date] = {date, planDay:null, entries:{}}; const l = S.logs[date]; l.entries = l.entries || {}; return l; }
function entryFor(key){
  const l = logFor(S.date); if (l.entries[key]) return l.entries[key];
  const x = dayItems(S.date).find(i=>i.key===key);
  const e = {ex:x.it.ex, ses:x.ses, sets:Array.from({length:x.p.sets},()=>({})), pain:0, tr:x.p.target, mode:x.p.mode};
  l.entries[key] = e; return e;
}

/* ======================= events ======================= */
document.addEventListener("click", async ev=>{
  const b = ev.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
  const tag = b.tagName;
  if ((tag==="INPUT" && b.type!=="checkbox") || tag==="SELECT" || tag==="TEXTAREA") return;
  if (b.type==="checkbox" && a!=="layer") return;
  switch(a){
    case "view": S.view = b.dataset.v; S.mdOpen = false; closeModal(); render(); window.scrollTo(0,0); break;
    case "mdopen": case "mdclose": mDrawer(a==="mdopen"); break;
    case "planreset": { const l = logFor(S.date); l.planDay = null; saveLog(S.date); render(); break; }
    case "theme": try { localStorage.setItem("wt-theme", b.dataset.t); } catch(e){} render(); break;
    case "date": S.date = addDays(S.date, +b.dataset.n); render(); break;
    case "openday": S.date = b.dataset.d; S.view = "today"; render(); window.scrollTo(0,0); break;
    case "month": { if (+b.dataset.n===0){ S.month = todayStr().slice(0,7); } else { const [y,m] = (S.month||S.date.slice(0,7)).split("-").map(Number); const d = new Date(y, m-1+(+b.dataset.n), 1); S.month = ymd(d).slice(0,7); } render(); break; }
    case "range": S.range = +b.dataset.n; render(); break;
    case "tick": { const e = entryFor(b.dataset.k); const i = +b.dataset.i; e.sets[i] = e.sets[i]||{};
      const s = e.sets[i]; s.done = !s.done;
      if (s.done){ const x = dayItems(S.date).find(z=>z.key===b.dataset.k); if (x){ if (x.p.mode==="hold" && s.s==null) s.s = x.p.target; else if (x.p.mode==="reps" && s.r==null) s.r = x.p.target; else if (x.p.mode==="treps" && s.r==null) s.r = S.cfg.trepsEst;
        if ((x.p.mode==="reps"||x.p.mode==="treps") && s.w==null){ const sg = suggestWeight(x.it.ex,S.date,weekInfo(S.date).week); if (sg && sg.w!=null) s.w = sg.w; } } }
      saveLog(S.date); render(); break; }
    case "fill": { const x = dayItems(S.date).find(z=>z.key===b.dataset.k); const e = entryFor(b.dataset.k); const sg = suggestWeight(x.it.ex,S.date,weekInfo(S.date).week);
      e.sets = e.sets.map(s=>Object.assign({}, s, x.p.mode==="hold"?{s:s.s??x.p.target}:{r:s.r??(x.p.mode==="treps"?S.cfg.trepsEst:x.p.target), w:s.w??(sg&&sg.w!=null?sg.w:undefined)}, {done:true}));
      saveLog(S.date); render(); break; }
    case "addset": { const e = entryFor(b.dataset.k); e.sets.push({}); saveLog(S.date); render(); break; }
    case "noswap": { const e = entryFor(b.dataset.k); const x = dayItems(S.date).find(z=>z.key===b.dataset.k); e.noSwap = true; e.ex = x.orig; saveLog(S.date); render(); break; }
    case "addfill": { const E = LIB[b.dataset.ex]; addExtra(E.id, "pm", E.sets, E.lo); render(); toast(`Added ${E.n} to the evening`); break; }
    case "addEx": openAdd({kind:"today", ses:b.dataset.ses, rel:b.dataset.rel, pre:b.dataset.pre}); if (b.dataset.rel) { S.modal.tab="similar"; rerenderAdd(); } break;
    case "detail": openDetail(b.dataset.ex); break;
    case "zoom": openZoom(b.dataset.ex); break;
    case "zoom3d": openZoom(b.dataset.ex, "3d"); break;
    case "v3d": { S.cfg.view3d = S.cfg.view3d || {}; if (b.dataset.v==="1") S.cfg.view3d[b.dataset.ex] = true; else delete S.cfg.view3d[b.dataset.ex]; saveCfg(); render(); break; }
    case "close": closeModal(); break;
    case "atab": S.modal.tab = b.dataset.t; S.modal.pick = null; rerenderAdd(); break;
    case "pick": S.modal.pick = b.dataset.ex; rerenderAdd(); break;
    case "unpick": S.modal.pick = null; rerenderAdd(); break;
    case "doadd": doAdd(); break;
    case "csave": saveCustom(); break;
    case "delcustom": { const id = b.dataset.ex; const n = LIB[id].n; delete S.cfg.custom[id]; rebuildLib(); saveCfg(); closeModal(); render(); toast(`Deleted ${n}`); break; }
    case "padd": openAdd({kind:"plan", day:+b.dataset.d, ses:b.dataset.ses}); break;
    case "prel": { const it = plan()[+b.dataset.d].items[+b.dataset.i]; openAdd({kind:"plan", day:+b.dataset.d, ses:it.ses, rel:resolveEx(it.ex,it.noSwap).ex}); break; }
    case "pmove": { const it = plan()[+b.dataset.d].items[+b.dataset.i]; it.ses = it.ses==="am"?"pm":"am"; saveCfg(); render(); break; }
    case "prm": { const d = +b.dataset.d, i = +b.dataset.i; const [it] = plan()[d].items.splice(i,1); saveCfg(); render(); toast(`Removed ${(LIB[it.ex]||{}).n||it.ex} from Day ${d+1}`, ()=>{ plan()[d].items.splice(i,0,it); saveCfg(); render(); }); break; }
    case "resetplan": { const old = clone(plan()); S.cfg.plan = defaultPlan(); saveCfg(); render(); toast("Plan reset to the printed version", ()=>{ S.cfg.plan = old; saveCfg(); render(); }); break; }
    case "covtog": S.covOpen[b.dataset.g] = !S.covOpen[b.dataset.g]; render(); break;
    case "atlas": S.atlasSel = b.dataset.m || null; render(); break;
    case "layer": S.layers[b.dataset.l] = b.checked; const m = $("#ov .modal"); if (m && S.modal) m.innerHTML = detailHtml(S.modal.ex); break;
    case "install": try { const r = await desktop.install.request(); toast(r==="installed"?"Installing. Open it from your apps when it's ready.":"Install "+r); } catch(e){ toast("Install isn't available here"); } break;
    case "backupnow": await writeBackup(); break;
    case "updtok": { const v = ($("#updTok")||{}).value||""; await fetch("api/update/token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:v})}); await S.store.health(); S.updMsg = "Token saved. Click Check for updates."; render(); break; }
    case "updcheck": { S.updMsg = "Checking…"; render();
      try { const r = await (await fetch("api/update/check")).json();
        if (!r.ok) S.updMsg = r.error==="no_token" ? "Add a GitHub token first (below)." : esc(r.error);
        else if (!r.available) S.updMsg = `You're on the newest version (${esc(r.latest)}).`;
        else S.updMsg = `<b>${esc(r.latest)}</b> is available. <button class="btn sm pri" data-act="updapply">Update and restart</button>${r.notes?`<div class="small">${esc(r.notes.slice(0,300))}</div>`:""}`;
      } catch(e){ S.updMsg = "Couldn't check: "+esc(e.message); } render(); break; }
    case "updapply": { S.updMsg = "Downloading the update… the app will close and reopen by itself."; render();
      try { const r = await (await fetch("api/update/apply",{method:"POST"})).json(); if (!r.ok) { S.updMsg = "Update failed: "+esc(r.error); render(); } } catch(e){ /* app is restarting */ } break; }
    case "download": {
      const name = `workout-backup-${todayStr()}.json`;
      if (S.store && S.store.label==="This PC"){ const a2 = document.createElement("a"); a2.href = "api/export"; a2.download = name; document.body.appendChild(a2); a2.click(); a2.remove(); break; }
      if (downloads){ try { await downloads.save({filename:name, data:exportData()}); toast("Backup saved"); } catch(e){ toast(e.code==="declined"?"Download cancelled":"Download unavailable here"); } }
      else { const a2 = document.createElement("a"); a2.href = URL.createObjectURL(new Blob([exportData()],{type:"application/json"})); a2.download = name; document.body.appendChild(a2); a2.click(); a2.remove(); }
      break; }
  }
});
/* atlas: click on muscle paths */
document.addEventListener("click", ev=>{ const p = ev.target.closest("#atlasFig [data-m]"); if (p){ S.atlasSel = p.dataset.m; render(); } });
/* detail table hover highlights */
const hl = (root, id) => { document.querySelectorAll(root+" .hl").forEach(p=>p.classList.remove("hl")); if (id) document.querySelectorAll(`${root} [data-m="${id}"]`).forEach(p=>p.classList.add("hl")); };
document.addEventListener("mouseover", ev=>{ const r = ev.target.closest("#dRows tr[data-m]"); if (r) hl("#dFig", r.dataset.m); });
document.addEventListener("click", ev=>{ const r = ev.target.closest("#dRows tr[data-m]"); if (r) hl("#dFig", r.dataset.m); });

document.addEventListener("input", ev=>{
  const b = ev.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
  if (a==="setv"){ const e = entryFor(b.dataset.k); const i = +b.dataset.i; e.sets[i] = e.sets[i]||{}; const v = b.value===""?null:+b.value; e.sets[i][b.dataset.f] = v;
    if (v!=null && b.dataset.f!=="w") e.sets[i].done = true;
    const chk = b.parentElement.querySelectorAll(`[data-act=tick][data-k="${b.dataset.k}"]`)[i]; if (chk) chk.classList.toggle("on", !!e.sets[i].done);
    saveLog(S.date); updateLive(); }
  else if (a==="bw"){ logFor(S.date).bw = b.value===""?null:+b.value; saveLog(S.date); }
  else if (a==="notes"){ logFor(S.date).notes = b.value; saveLog(S.date); }
  else if (a==="search"){ S.modal.q = b.value; rerenderAdd(true); }
  else if (a==="cname"){ S.modal.cn = b.value; }
  else if (a==="pedit"){ const it = plan()[+b.dataset.d].items[+b.dataset.i]; if (b.value!=="" && +b.value>0){ it[b.dataset.f] = +b.value; if (b.dataset.f==="lo" && it.hi<it.lo) it.hi = it.lo; saveCfg(); } }
});
document.addEventListener("change", ev=>{
  const b = ev.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
  if (a==="pickdate" && b.value){ S.date = b.value; render(); }
  else if (a==="planday"){ const l = logFor(S.date); l.planDay = +b.value === schedDay(S.date) ? null : +b.value; saveLog(S.date); render(); }
  else if (a==="pain"){ const e = entryFor(b.dataset.k); e.pain = +b.value; saveLog(S.date); }
  else if (a==="exmenu"){ const k = b.dataset.k, v = b.value; b.value = ""; exMenu(k, v); }
  else if (a==="chartex"){ S.chartEx = b.value; render(); }
  else if (a==="cfg"){ const path = b.dataset.k.split("."); let o = S.cfg; for (let i=0;i<path.length-1;i++) o = o[path[i]];
    const v = b.dataset.t==="b" ? b.checked : b.dataset.t==="n" ? (b.value===""?0:+b.value) : b.value; o[path[path.length-1]] = v; saveCfg();
    if (["weekMode","units","amTarget","pmTarget","autoScale","scaleEveryWeek"].includes(path[0])) render(); }
  else if (a==="pedit"){ render(); }
  else if (a==="ceq"){ S.modal.ceq = b.value; }
  else if (a==="cmode"){ S.modal.cmode = b.value; }
  else if (a==="cside"){ S.modal.cside = b.checked; }
  else if (a==="cmus"){ S.modal.cm = S.modal.cm||{}; const v = +b.value; if (v) S.modal.cm[b.dataset.m] = v; else delete S.modal.cm[b.dataset.m];
    const sc = $(".mpick").scrollTop; rerenderAdd(); $(".mpick").scrollTop = sc; }
  else if (a==="restore"){ restore(b.files[0]); }
  else if (a==="pcmode"){ fetch("api/mode",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:b.checked?"primary":"backup"})}).then(()=>S.store.health()).then(()=>render()); }
});
document.addEventListener("focusout", ()=>{ setTimeout(()=>{ if (S.deferRender && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) render(); }, 50); });
document.addEventListener("keydown", ev=>{ if (ev.key==="Escape"){ closeModal(); mDrawer(false); } });
/* Muscles drawer on Today: tab on the left edge, swipe in from the edge on a phone, swipe back to close */
function mDrawer(open){ S.mdOpen = !!open; document.body.classList.toggle("md-open", S.view==="today" && S.mdOpen); }
let mdTouch = null;
document.addEventListener("touchstart", e => { if (S.view!=="today" || e.touches.length!==1) return; const x = e.touches[0].clientX;
  mdTouch = (!S.mdOpen && x < 24) || (S.mdOpen && e.target.closest && e.target.closest(".mdrawer")) ? {x, y:e.touches[0].clientY} : null; }, {passive:true});
document.addEventListener("touchmove", e => { if (!mdTouch) return; const dx = e.touches[0].clientX-mdTouch.x, dy = e.touches[0].clientY-mdTouch.y;
  if (Math.abs(dy) > Math.abs(dx)) { mdTouch = null; return; }
  if (!S.mdOpen && dx > 50){ mDrawer(true); mdTouch = null; } else if (S.mdOpen && dx < -60){ mDrawer(false); mdTouch = null; } }, {passive:true});
/* the pinned bar sits just under the menu bar, whose height changes as it wraps */
function setNavH(){ const n = $("#nav"); if (n) document.documentElement.style.setProperty("--navh", n.offsetHeight+"px"); }
if (window.ResizeObserver) new ResizeObserver(setNavH).observe(document.getElementById("nav")); else addEventListener("resize", setNavH);

function exMenu(k, v){
  const x = dayItems(S.date).find(z=>z.key===k); if (!x) return;
  if (v==="detail") openDetail(x.it.ex);
  else if (v==="related") openAdd({kind:"today", ses:x.ses, rel:x.it.ex});
  else if (v==="move"){ const e = entryFor(k); e.ses = x.ses==="am"?"pm":"am"; saveLog(S.date); render(); }
  else if (v==="skip"||v==="unskip"){ const e = entryFor(k); e.skip = v==="skip"; saveLog(S.date); render(); }
  else if (v==="delx"){ const l = logFor(S.date); const old = l.entries[k]; delete l.entries[k]; saveLog(S.date); render(); toast("Removed from today", ()=>{ l.entries[k] = old; saveLog(S.date); render(); }); }
  else if (v==="rmplan"){ const d = planDayFor(S.date)-1; const items = plan()[d].items; const i = items.findIndex(it=>"p_"+it.uid===k); if (i<0) return; const [it] = items.splice(i,1); saveCfg(); render();
    toast(`Removed ${(LIB[it.ex]||{}).n} from Day ${d+1}`, ()=>{ items.splice(i,0,it); saveCfg(); render(); }); }
}
function addExtra(ex, ses, sets, lo){
  const E = LIB[ex]; const l = logFor(S.date); const k = "x_"+uid();
  l.entries[k] = {ex, ses, extra:true, ps:sets, plo:lo, phi:lo, mode:E.mode, sets:Array.from({length:E.mode==="time"?1:sets},()=>({})), pain:0, tr:lo};
  saveLog(S.date); return k;
}
function doAdd(){
  const c = S.modal, E = LIB[c.pick]; const sets = Math.max(1, +$("#aSets").value||E.sets), lo = Math.max(1, +$("#aLo").value||E.lo), ses = $("#aSes").value;
  const scope = c.kind==="plan" ? "plan" : ((document.querySelector("input[name=scope]:checked")||{}).value || "today");
  if (scope==="plan"){ const d = c.kind==="plan" ? c.day : planDayFor(S.date)-1;
    plan()[d].items.push({uid:"u"+uid(), ex:E.id, ses, sets, lo, hi:Math.max(lo,E.hi), mode:E.mode, added:true}); saveCfg(); toast(`Added ${E.n} to Day ${d+1}`); }
  else { addExtra(E.id, ses, sets, lo); toast(`Added ${E.n}`); }
  closeModal(); render();
}
function saveCustom(){
  const c = S.modal; const name = (c.cn||"").trim(); const cm = c.cm||{};
  if (!name){ $("#cErr").textContent = "Give it a name."; return; }
  if (!Object.values(cm).some(v=>v===3)){ $("#cErr").textContent = "Mark at least one primary muscle."; return; }
  const id = "c_"+uid();
  S.cfg.custom[id] = {id, n:name.slice(0,80), eq:c.ceq||"cable", mode:c.cmode||"reps", sets:3, lo:c.cmode==="hold"?30:12, hi:c.cmode==="hold"?30:12, m:cm, side:!!c.cside, j:{hip:0,knee:0,back:0,shoulder:0}, cue:""};
  rebuildLib(); saveCfg(); c.tab = "all"; c.pick = id; rerenderAdd();
}
async function restore(file){
  const msg = $("#restoreMsg"); if (!file) return;
  try {
    const d = JSON.parse(await file.text()); if (d.app!=="workout" || !d.logs) throw new Error("not a workout backup");
    const n = Object.keys(d.logs).length;
    msg.innerHTML = `<div class="warn">This backup has ${n} logged day${n===1?"":"s"} from ${esc(String(d.exported||"").slice(0,10))}. Restoring replaces those days and your settings. <button class="btn sm pri" id="rgo">Restore</button> <button class="btn sm" id="rno">Cancel</button></div>`;
    $("#rno").onclick = ()=>{ msg.innerHTML = ""; };
    $("#rgo").onclick = async ()=>{ S.cfg = mergeCfg(d.config); rebuildLib(); await S.store.putCfg(S.cfg); for (const k of Object.keys(d.logs)){ S.logs[k] = d.logs[k]; await S.store.putLog(k, d.logs[k]); } render(); toast(`Restored ${n} days`); };
  } catch(e){ msg.innerHTML = `<div class="bad">Couldn't read that file: ${esc(e.message)}</div>`; }
}

/* ======================= boot ======================= */
async function boot(){
  rebuildLib(); render();
  let db = null;
  if (window.claude && window.claude.use){
    [db, desktop, downloads] = await Promise.all([claude.use("db"), claude.use("desktop").catch(()=>null), claude.use("downloads").catch(()=>null)]);
  }
  if (db) S.store = await claudeStore(db);
  else {
    let rest = false;
    if (/^https?:/.test(location.protocol)) { try { const r = await fetch("api/health"); rest = r.ok; } catch(e){} }
    S.store = rest ? await restStore() : localStore();
    if (!rest) $("#banner").innerHTML = `<div class="banner">Not connected to a database: entries stay in this browser only.</div>`;
    render();
  }
  if (desktop && desktop.fs) scheduleBackup();
}
boot();
}
