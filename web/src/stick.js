/* ===================== EXERCISE DESCRIPTIONS + STICK-FIGURE FORM CLIPS ===================== */
const EX_DESC = {
 smith_squat:"Squat with the Smith bar on your upper back. It builds the quads and glutes for getting up from chairs and stairs. The bar runs on rails, so your back stays upright and balance isn't an issue. Sit back only as deep as your hips allow.",
 smith_bench:"Lying press on the Smith machine for the chest, front shoulders and triceps. The rails guide the bar and the hooks let you rack it at any point, so no spotter is needed.",
 smith_ohp:"Seated shoulder press with your back on the bench pad. It works the deltoids and triceps while the pad keeps your lower back out of it. Keep your ribs down and press just in front of your face.",
 bulgarian:"Single-leg squat with the back foot on a bench. It hits the front leg's quads and glutes hard with only light weight. Hold a support, take a short stride and drop straight down.",
 cable_fly:"Arms sweep together in a wide hug, working the chest without loading the shoulders or back. Keep a soft bend in the elbows and stop when your hands meet in front of your chest.",
 plank:"Hold a straight line from shoulders to heels on your forearms. It trains the deep core to keep the spine still, which is exactly what protects a strain-prone back. Squeeze your glutes, keep your ribs down, and use a chair to get up.",
 lat_pulldown:"Pull the bar from overhead down to your upper chest. It builds the lats and mid-back for posture and pulling strength. Lead with your elbows and don't swing back.",
 rdl:"Hip hinge with plates: push your hips back with soft knees, then stand by squeezing your glutes. It builds the hamstrings and glutes. Stop before your back starts to round. Back-friendly days swap this out.",
 cable_row:"Seated pull to your belly. It builds the mid-back (rhomboids, middle traps) and lats that hold your shoulders back and help you sit tall. The seat carries your weight, so keep your chest up and still and let your shoulder blades do the pulling. No rocking.",
 step_ups:"Step up onto a low box and stand tall, then step down with control. It builds the quads and glutes one leg at a time, the same strength used for stairs and curbs. Hold a rail and drive through your heel.",
 face_pull:"Pull a rope toward your forehead with your elbows high. It strengthens the rear shoulders and rotator cuff that counter hunched posture and keep the shoulder joint healthy.",
 dead_bug:"Lying on your back, slowly reach one arm back and the opposite leg out while your lower back stays pressed to the floor. It's core control without any spinal bending, so it's safe for a sore back.",
 wall_sit:"Back flat on the wall, knees bent, hold. It builds quad endurance without moving the joints. Pick a knee angle that's comfortable for your hips, never below 90°.",
 hip_bridge:"Lying on your back with knees bent, lift your hips by squeezing your glutes. It wakes up and strengthens the glutes that support your hips and lower back. Keep your ribs down and don't arch at the top.",
 ext_rot:"Elbow pinned to your side, rotate your forearm out against the cable. It strengthens the small rotator-cuff muscles (infraspinatus, teres minor) that keep the shoulder centred.",
 side_plank:"Hold your hips up on one forearm, side-on. It works the obliques and glute medius that keep the pelvis level when you walk. The knees-bent version is fine.",
 hip_flow:"Ten minutes of slow knee circles, hip rocks and 90/90 switches to loosen stiff hips. Stay in a pain-free range. Hold the chair for balance, and use it to get up if you do the floor part.",
 smith_incline:"Press on a low-incline bench in the Smith machine. It shifts the work to the upper chest and front shoulders. Stop just short of touching your chest to keep the shoulders happy.",
 lateral_raise:"One arm at a time, raise the cable handle out to the side up to shoulder height. It isolates the side deltoid for shoulder width and strength. Lead with the elbow.",
 tri_pushdown:"Elbows pinned at your sides, push the cable down to full lockout. It isolates the triceps. Lower slowly.",
 goblet_squat:"Squat holding a plate at your chest, sitting back toward a box. The front load keeps you upright, so it's the hip-friendly stand-in for Smith squats. Sit to the box if you need to.",
 smith_calf:"Rise up onto your toes under the Smith bar, pause, then lower to a full stretch. It strengthens the calves for walking and balance. Hold the frame.",
 woodchop:"Pull a cable diagonally across your body from high to low, turning hips and shoulders together. It trains the obliques to control rotation while the spine stays long.",
 one_arm_row:"With one hand on a bench and a flat back, row a plate to your hip. It builds the lats and mid-back one side at a time. The bench supports your back. Back-friendly days use the standing cable version.",
 rack_pull:"Partial deadlift from about knee height in the Smith machine: push your hips forward to stand. It builds the glutes, hamstrings and back extensors. Back-friendly days swap it for kickbacks.",
 reverse_fly:"Open your arms wide against crossed cables, squeezing your shoulder blades together. It targets the rear deltoids and mid-back for upright posture.",
 biceps_curl:"Curl a plate up with your elbows still. It builds the biceps and brachialis. No swinging from the back.",
 cable_shrug:"Lift your shoulders straight up toward your ears against the cable, then pause. It builds the upper traps. Don't roll your shoulders.",
 knee_raise:"Lying on your back, draw your knees toward your chest while your lower back stays down. It works the lower abs and hip flexors without hanging from a bar.",
 thruster:"A squat to a box that flows into an overhead press with a light plate. It's a whole-body conditioning move for the circuit day. Keep it smooth, not fast.",
 plate_swing:"Hinge, then snap your hips forward to swing a plate up to chest height. It's glute and hamstring power for conditioning. Back-friendly days swap it for kickbacks.",
 step_ups_c:"Steady-paced step-ups for the conditioning circuit, with bodyweight or a light plate. It builds leg endurance and gets your heart rate up.",
 cable_row_c:"Seated cable rows at a moderate weight for the conditioning circuit. Smooth tempo, chest tall, no rocking.",
 cable_leg_curl:"Standing with an ankle strap, curl your heel toward your glute. It isolates the hamstrings with no bending forward, which makes it the back-friendly hamstring option.",
 cable_row_1arm:"Standing in a split stance, row one handle to your hip. It works the lats and mid-back, plus the core that resists twisting. It's the back-friendly version of the bench row.",
 cable_kickback:"Ankle strap on, kick one leg straight back. It works the glute max hard without bending forward, which is why it replaces swings and rack pulls on back-friendly days. Small range, squeeze at the top, and don't arch your lower back.",
 pallof:"Standing side-on to the cable, press the handle straight out and hold it against the pull. It trains the core to resist rotation, one of the best back-protecting core drills.",
 seated_calf:"Seated with a plate on your knees, rise up onto your toes. With the knee bent it targets the soleus, the calf muscle you lean on most when walking.",
 wall_pushup:"Push-up with your hands on a wall or the Smith bar. It's an easy, joint-friendly chest and triceps top-up. Keep your body straight.",
 sit_to_stand:"Stand up from a chair and sit back down with control. It's leg strength you use every day. Use your hands if you need to.",
 cable_abduction:"Ankle strap on, lift one leg out to the side. It strengthens the glute medius, which keeps the pelvis level and takes stress off the hips.",
 cable_adduction:"Ankle strap on, sweep one leg in across the midline in a small, controlled range. It strengthens the inner-thigh adductors that help stabilize the hip.",
 cable_curl:"Biceps curl with the cable for constant tension. Keep your elbows pinned.",
 hammer_curl:"Thumbs-up rope curl. It works the brachialis and brachioradialis along with the biceps, which builds grip and elbow strength.",
 oh_tri_ext:"Facing away from the cable with your elbows forward, extend your arms overhead. It stretches and strengthens the long head of the triceps.",
 standing_march:"Holding a rail, lift each knee to hip height in turn. It's gentle hip-flexor and balance work.",
 bird_dog:"On hands and knees, reach one arm forward and the opposite leg back, keeping your hips level. It's a classic back-safe core and glute drill. Reach long, not high.",
 pull_through:"Facing away from a low cable, hinge a little and squeeze your glutes to stand. It loads the glutes with only a small hinge, so it's back-friendly.",
 straight_arm_pd:"With your arms almost straight, sweep the cable from overhead down to your thighs. It isolates the lats without involving the biceps.",
 y_raise:"Light cables raised up and out into a Y. It works the lower traps and rear shoulders for posture and shoulder health.",
 cable_press:"Standing in a split stance, press the cables forward. It's a chest and shoulder press where your core holds you steady, with no bench to lie on or get up from.",
 split_squat_s:"Split squat inside the Smith machine, holding the bar for balance. It works the front leg's quads and glutes in a short, supported range.",
 toe_raise:"Leaning back on a wall, lift your toes. It strengthens the shins (tibialis anterior) for ankle control and fewer trips.",
 farmer_hold:"Stand tall holding plates at your sides. It builds grip, upper traps and core. Holding just one side (a suitcase hold) also trains the obliques.",
 wrist_curl:"Forearm on your thigh, curl a small plate up with your wrist. It builds the forearm flexors and grip.",
 rev_wrist_curl:"Palms down, lift a light plate with your wrist. It strengthens the forearm extensors, which helps prevent tennis-elbow aches.",
 neck_iso:"Press your hand gently against your head in each direction and hold without moving. It strengthens the neck safely.",
 cable_hip_flex:"Ankle strap on, drive one knee up to hip height. It strengthens the hip flexors (iliopsoas) for walking and stairs.",
 wall_slide:"Forearms on the wall, slide them up, then push away at the top. It trains the serratus anterior, which keeps the shoulder blades moving well.",
 step_down:"Standing on a low step, slowly lower one heel to tap the floor. It builds the quad control that protects the knees going downstairs."
};

/* Side-view rig, box 120 x 130, floor y 122, facing +x.
   Angles in degrees: limb angles are world angles from straight down (90 = forward, 180 = up, negative = backward);
   t = trunk lean from upright (+ forward); k/K knee bend (shin = thigh - knee); f/F foot angle (90 = flat forward).
   Lower-case = near limbs, upper-case = far limbs (default to near). a/A arm length scale (foreshortening).
   x,y = hip (y omitted = stand on the floor; ground:"N" uses only the near foot, "all" any joint).
   Front-view rig (view:"front"): aR/aL arm angle outward from down, eR/eL elbow bend, lR/lL leg angle outward, y hip.   */
const ST_L = {tr:32, ua:16, fa:15, th:24, sh:23, ft:8};
const stF = v => v.toFixed(1);
function stSide(fr, ground){
  const r = Math.PI/180, L = ST_L, P = {};
  const at = (o, ang, len) => [o[0]+Math.sin(ang*r)*len, o[1]+Math.cos(ang*r)*len];
  let hp = [fr.x ?? 55, fr.y ?? 74];
  const build = hp => {
    const t = fr.t||0, sh = [hp[0]+Math.sin(t*r)*L.tr, hp[1]-Math.cos(t*r)*L.tr-(fr.sy||0)];
    const nk = fr.n ?? t; const hd = [sh[0]+Math.sin(nk*r)*13, sh[1]-Math.cos(nk*r)*13];
    const leg = (h,k,f) => { const kn = at(hp,h,L.th), an = at(kn,h-k,L.sh), tn = at(an, f ?? 90, L.ft); return [kn,an,tn]; };
    const arm = (s,e,a,fa) => { const el = at(sh,s,L.ua*(a??1)), wr = at(el,s+(e||0),L.fa*(fa??a??1)); return [el,wr]; };
    const [kN,aN,tN] = leg(fr.h||0, fr.k||0, fr.f), [kF,aF,tF] = leg(fr.H ?? fr.h ?? 0, fr.K ?? fr.k ?? 0, fr.F ?? fr.f);
    const [eN,wN] = arm(fr.s||0, fr.e, fr.a, fr.fa), [eF,wF] = arm(fr.S ?? fr.s ?? 0, fr.E ?? fr.e, fr.A ?? fr.a, fr.FA ?? fr.fa);
    return {hp, sh, hd, kN,aN,tN, kF,aF,tF, eN,wN, eF,wF};
  };
  let p = build(hp);
  if (fr.y == null){
    const keys = ground==="all" ? Object.keys(p).filter(k=>k!=="hd") : ground==="N" ? ["aN","tN"] : ground==="toe" ? ["tN","tF"] : ground==="ankle" ? ["aN","aF"] : ["aN","tN","aF","tF"];
    const low = Math.max(...keys.map(k=>p[k][1]));
    p = build([hp[0], hp[1] + 121 - low]);
  }
  return p;
}
function stFront(fr){
  const r = Math.PI/180, L = ST_L, cx = fr.x ?? 60, tl = fr.tl||0;
  const legLen = L.th+L.sh, lR = fr.lR||0, lL = fr.lL||0;
  const hy = fr.y ?? 121 - legLen*Math.cos(Math.min(Math.abs(lR),Math.abs(lL))*r);
  const hc = [cx, hy], nk = [cx+Math.sin(tl*r)*L.tr, hy-Math.cos(tl*r)*L.tr-(fr.sy||0)];
  const at = (o, ang, len) => [o[0]+Math.sin(ang*r)*len, o[1]+Math.cos(ang*r)*len];
  const shR = [nk[0]+10, nk[1]+2], shL = [nk[0]-10, nk[1]+2], hR = [cx+7, hy], hL = [cx-7, hy];
  const eN = at(shR, fr.aR||0, L.ua), wN = at(eN, (fr.aR||0)+(fr.eR||0), L.fa), eF = at(shL, -(fr.aL||0), L.ua), wF = at(eF, -((fr.aL||0)+(fr.eL||0)), L.fa);
  const kN = at(hR, lR, L.th), aN = at(kN, lR, L.sh), kF = at(hL, -lL, L.th), aF = at(kF, -lL, L.sh);
  return {front:1, hp:hc, sh:nk, hd:[nk[0], nk[1]-13], shR, shL, hR, hL, eN,wN,eF,wF,kN,aN,kF,aF, tN:[aN[0]+3,aN[1]+1], tF:[aF[0]-3,aF[1]+1]};
}
/* equipment helpers (drawn behind the figure); p = current joints */
const EQ_ = {
  stackR:py => `<rect x="104" y="14" width="10" height="108" rx="2" class="st-eq"/><circle cx="104" cy="${py}" r="3" class="st-eq"/>`,
  stackL:py => `<rect x="6" y="14" width="10" height="108" rx="2" class="st-eq"/><circle cx="16" cy="${py}" r="3" class="st-eq"/>`,
  bench:(x0,x1,y) => `<rect x="${x0}" y="${y}" width="${x1-x0}" height="5" rx="2" class="st-eq"/><path d="M${x0+5},${y+5} L${x0+5},122 M${x1-5},${y+5} L${x1-5},122" class="st-eql"/>`,
  box:(x0,x1,y) => `<rect x="${x0}" y="${y}" width="${x1-x0}" height="${122-y}" rx="2" class="st-eq"/>`,
  chair:(x,dir) => dir<0 ? `<path d="M${x},54 L${x},122 M${x},98 L${x-20},98 M${x-18},98 L${x-18},122" class="st-eql"/>` : `<path d="M${x},54 L${x},122 M${x},98 L${x+20},98 M${x+18},98 L${x+18},122" class="st-eql"/>`,
  wall:x => `<path d="M${x},10 L${x},122" class="st-wall"/>`,
  disc:(p,j,r) => `<circle cx="${stF(p[j][0])}" cy="${stF(p[j][1])}" r="${r||6}" class="st-plate"/>`,
  bar:(p,j) => `<circle cx="${stF(p[j][0])}" cy="${stF(p[j][1])}" r="7" class="st-plate"/><circle cx="${stF(p[j][0])}" cy="${stF(p[j][1])}" r="1.6" class="st-head"/>`,
  rail:x => `<path d="M${x},20 L${x},122" class="st-eql"/>`,
  mat:(x0,x1) => `<path d="M${x0},121 L${x1},121" class="st-mat"/>`
};
const cableTo = (x,y,j) => p => `<path d="M${x},${y} L${stF(p[j][0])},${stF(p[j][1])}" class="st-cable"/>`;

const STICK = {
  cable_row: {
    work:["armN","armF"],
    eq:p => EQ_.stackR(60)+`<rect x="28" y="90" width="36" height="6" rx="2" class="st-eq"/><path d="M36,96 L36,122 M56,96 L56,122" class="st-eql"/><rect x="96" y="80" width="5" height="22" rx="1.5" class="st-eq"/>`+cableTo(104,60,"wN")(p),
    frames:[
      {hd:[54,43], sh:[52,55], hp:[48,88], eN:[70,59], wN:[88,61], eF:[68,58], wF:[86,60], kN:[74,78], aN:[93,95], tN:[97,87], kF:[72,77], aF:[91,94], tF:[95,86]},
      {hd:[53,43], sh:[51,55], hp:[48,88], eN:[34,64], wN:[57,70], eF:[36,63], wF:[59,69], kN:[74,78], aN:[93,95], tN:[97,87], kF:[72,77], aF:[91,94], tF:[95,86]}
    ], hold:[.25,.35]
  },
  hip_flow: {
    work:["legN"],
    eq:() => `<path d="M90,54 L90,122 M90,90 L110,90 M108,90 L108,122 M92,90 L92,122" class="st-eql"/>`,
    frames:[
      {hd:[50,22], sh:[50,36], hp:[50,72], eN:[66,50], wN:[86,56], eF:[48,54], wF:[47,70], kN:[51,97], aN:[51,118], tN:[58,121], kF:[50,97], aF:[49,118], tF:[56,121]},
      {hd:[50,22], sh:[50,36], hp:[50,72], eN:[66,50], wN:[86,56], eF:[48,54], wF:[47,70], kN:[73,70], aN:[75,95], tN:[82,96], kF:[50,97], aF:[49,118], tF:[56,121]},
      {hd:[50,22], sh:[50,36], hp:[50,72], eN:[66,50], wN:[86,56], eF:[48,54], wF:[47,70], kN:[59,73], aN:[58,93], tN:[64,95], kF:[50,97], aF:[49,118], tF:[56,121]}
    ], hold:[.2,.25,.25], loop:true
  },
  cable_kickback: {
    work:["legN"],
    eq:p => EQ_.stackL(116)+cableTo(14,116,"aN")(p),
    frames:[
      {hd:[37,29], sh:[42,41], hp:[52,74], eN:[28,54], wN:[15,57], eF:[29,53], wF:[15,56], kN:[53,97], aN:[54,118], tN:[47,121], kF:[51,97], aF:[51,118], tF:[44,121]},
      {hd:[36,30], sh:[41,42], hp:[52,74], eN:[28,55], wN:[15,57], eF:[29,54], wF:[15,56], kN:[63,95], aN:[75,113], tN:[72,119], kF:[51,97], aF:[51,118], tF:[44,121]}
    ], hold:[.25,.4]
  },
  smith_squat: { work:["legN","legF"], eq:p => EQ_.rail(30)+EQ_.rail(84)+EQ_.bar(p,"wN"),
    frames:[{x:56,t:6,h:0,k:0,s:-40,e:150},{x:50,t:32,h:84,k:100,s:-40,e:150}] },
  smith_bench: { work:["armN","armF"], eq:p => EQ_.bench(16,78,98)+EQ_.bar(p,"wN"),
    frames:[{x:70,y:93,t:-90,h:75,k:75,s:-8,e:188},{x:70,y:93,t:-90,h:75,k:75,s:178,e:0}] },
  smith_ohp: { work:["armN","armF"], eq:p => `<path d="M38,48 L38,100" class="st-eql"/>`+EQ_.bench(34,64,100)+EQ_.bar(p,"wN"),
    frames:[{x:46,y:99,t:0,h:90,k:90,s:22,e:150},{x:46,y:99,t:0,h:90,k:90,s:172,e:0}] },
  bulgarian: { work:["legN"], ground:"N", eq:p => EQ_.bench(stF2(p.tF[0]-12),stF2(p.tF[0]+10),stF2(p.tF[1]+1))+`<path d="M${stF(p.wN[0]+2)},40 L${stF(p.wN[0]+2)},122" class="st-eql"/>`,
    frames:[{x:56,t:5,h:20,k:15,H:-30,K:95,F:150,s:40,e:20},{x:56,t:12,h:72,k:85,H:-8,K:105,F:150,s:40,e:20}] },
  cable_fly: { work:["armN","armF"], eq:p => EQ_.stackL(38)+cableTo(16,38,"wN")(p),
    frames:[{x:58,t:8,h:15,H:-15,s:92,e:10,a:.35},{x:58,t:8,h:15,H:-15,s:92,e:10,a:1}] },
  plank: { work:["trunk"], ground:"all", eq:() => EQ_.mat(8,112),
    frames:[{x:58,t:80,h:-80,k:0,s:0,e:90},{x:58,t:77,h:-83,k:0,s:3,e:87}], hold:[.4,.4] },
  lat_pulldown: { work:["armN","armF"], eq:p => `<path d="M100,10 L100,122 M64,8 L104,8" class="st-eql"/>`+EQ_.bench(30,62,100)+`<rect x="70" y="84" width="10" height="5" rx="2" class="st-eq"/>`+cableTo(64,8,"wN")(p),
    frames:[{x:46,y:99,t:-6,h:90,k:90,s:172,e:0},{x:46,y:99,t:-10,h:90,k:90,s:12,e:150}] },
  rdl: { work:["legN","legF"], eq:p => EQ_.disc(p,"wN",6),
    frames:[{x:56,t:0,h:0,k:4,s:2,e:0},{x:50,t:62,h:12,k:18,s:-2,e:0}] },
  step_ups: { work:["legN"], eq:() => EQ_.box(64,96,106),
    frames:[{x:55,y:74,t:8,h:66,k:72,H:0,K:0,s:10,e:10},{x:73,y:58,t:2,h:3,k:0,H:2,K:0,s:8,e:10}] },
  face_pull: { work:["armN","armF"], eq:p => EQ_.stackR(30)+cableTo(104,30,"wN")(p),
    frames:[{x:52,t:0,h:10,H:-10,s:96,e:0},{x:52,t:-3,h:10,H:-10,s:-95,e:222}] },
  dead_bug: { work:["trunk","legN","armF"], eq:() => EQ_.mat(8,112),
    frames:[{x:68,y:114,t:-90,h:180,k:90,H:180,K:90,s:180,e:0},{x:68,y:114,t:-90,h:100,k:8,H:180,K:90,s:180,e:0,S:-100}], hold:[.3,.35] },
  wall_sit: { work:["legN","legF"], eq:() => EQ_.wall(24),
    frames:[{x:30,t:0,h:88,k:88,s:20,e:30},{x:30,t:0,h:88,k:88,s:22,e:34}], hold:[.45,.45] },
  hip_bridge: { work:["legN","legF"], eq:() => EQ_.mat(8,112),
    frames:[{x:64,y:112,t:-90,h:132,k:114,s:90,e:0},{x:66,y:98,t:-115,h:121,k:114,s:105,e:0}], hold:[.25,.4] },
  ext_rot: { work:["armN"], eq:p => EQ_.stackR(72)+cableTo(104,72,"wN")(p),
    frames:[{x:52,t:0,h:6,H:-6,s:4,e:86,fa:1},{x:52,t:0,h:6,H:-6,s:4,e:86,fa:.2}] },
  side_plank: { work:["trunk"], ground:"all", eq:() => EQ_.mat(8,112),
    frames:[{x:60,t:78,h:-78,k:0,f:12,s:0,e:90,S:180,E:0},{x:60,t:75,h:-81,k:0,f:9,s:4,e:86,S:170,E:0}], hold:[.35,.4] },
  smith_incline: { work:["armN","armF"], eq:p => `<path d="M30,62 L56,104" class="st-eql"/>`+EQ_.bench(40,70,100)+EQ_.bar(p,"wN"),
    frames:[{x:58,y:99,t:-55,h:90,k:90,s:-5,e:180},{x:58,y:99,t:-55,h:90,k:90,s:150,e:0}] },
  lateral_raise: { view:"front", work:["armN"], eq:p => EQ_.stackL(116)+cableTo(16,116,"wN")(p),
    frames:[{aR:8,eR:4,aL:20,eL:10},{aR:86,eR:6,aL:20,eL:10}] },
  tri_pushdown: { work:["armN","armF"], eq:p => EQ_.stackR(18)+cableTo(104,18,"wN")(p),
    frames:[{x:54,t:10,h:6,H:-6,s:6,e:112},{x:54,t:10,h:6,H:-6,s:6,e:0}] },
  goblet_squat: { work:["legN","legF"], eq:p => EQ_.box(18,40,98)+EQ_.disc(p,"wN",6),
    frames:[{x:56,t:4,h:0,k:0,s:12,e:150},{x:48,t:28,h:84,k:98,s:20,e:140}] },
  smith_calf: { work:["legN","legF"], ground:"toe", eq:p => EQ_.rail(30)+EQ_.rail(84)+EQ_.bar(p,"wN"),
    frames:[{x:56,t:2,s:-40,e:150,f:90},{x:56,t:2,s:-40,e:150,f:135}] },
  woodchop: { view:"front", work:["armN","armF","trunk"], eq:p => `<rect x="104" y="14" width="10" height="108" rx="2" class="st-eq"/><circle cx="104" cy="16" r="3" class="st-eq"/>`+cableTo(104,16,"wN")(p),
    frames:[{aR:140,eR:0,aL:-150,eL:0,tl:6,lR:12,lL:12},{aR:-30,eR:0,aL:40,eL:0,tl:-6,lR:12,lL:12}] },
  one_arm_row: { work:["armN"], eq:p => EQ_.bench(stF2(p.wF[0]-14),stF2(p.wF[0]+16),stF2(p.wF[1]+1))+EQ_.disc(p,"wN",6),
    frames:[{x:46,t:72,h:6,k:8,H:-14,K:4,s:0,e:0,S:4,E:0},{x:46,t:72,h:6,k:8,H:-14,K:4,s:-55,e:65,S:4,E:0}] },
  rack_pull: { work:["legN","legF","trunk"], eq:p => EQ_.rail(28)+EQ_.rail(86)+EQ_.bar(p,"wN"),
    frames:[{x:50,t:42,h:12,k:20,s:-2,e:0},{x:56,t:0,h:0,k:2,s:2,e:0}] },
  reverse_fly: { work:["armN","armF"], eq:p => EQ_.stackR(38)+cableTo(104,38,"wN")(p),
    frames:[{x:50,t:6,h:10,H:-10,s:90,e:8,a:1},{x:50,t:6,h:10,H:-10,s:90,e:8,a:.3}] },
  biceps_curl: { work:["armN","armF"], eq:p => EQ_.disc(p,"wN",6),
    frames:[{x:55,t:0,s:2,e:6},{x:55,t:0,s:6,e:140}] },
  cable_shrug: { work:["armN","armF"], eq:p => EQ_.stackR(116)+cableTo(104,116,"wN")(p),
    frames:[{x:52,t:2,s:6,e:0,sy:0},{x:52,t:2,s:6,e:0,sy:5}], hold:[.25,.35] },
  knee_raise: { work:["trunk","legN","legF"], eq:() => EQ_.mat(8,112),
    frames:[{x:62,y:114,t:-90,h:96,k:40,s:90,e:0},{x:62,y:114,t:-90,h:172,k:105,s:90,e:0}] },
  thruster: { work:["legN","legF","armN","armF"], eq:p => EQ_.box(18,40,98)+EQ_.disc(p,"wN",6),
    frames:[{x:48,t:26,h:84,k:98,s:14,e:148},{x:56,t:0,h:0,k:0,s:172,e:0}] },
  plate_swing: { work:["legN","legF","trunk"], eq:p => EQ_.disc(p,"wN",6),
    frames:[{x:50,t:55,h:10,k:24,s:-25,e:0},{x:56,t:-2,h:0,k:2,s:90,e:0}] },
  cable_leg_curl: { work:["legN"], eq:p => EQ_.stackR(116)+cableTo(104,116,"aN")(p),
    frames:[{x:56,t:6,h:0,k:0,H:0,s:72,e:0},{x:56,t:8,h:-6,k:100,H:0,s:72,e:0}] },
  cable_row_1arm: { work:["armN"], eq:p => EQ_.stackR(70)+cableTo(104,70,"wN")(p),
    frames:[{x:52,t:10,h:20,k:10,H:-18,s:82,e:0,S:-10,E:60},{x:50,t:8,h:20,k:10,H:-18,s:-40,e:110,S:-10,E:60}] },
  pallof: { work:["trunk","armN","armF"], eq:p => EQ_.stackL(56)+cableTo(16,56,"wN")(p),
    frames:[{x:56,t:0,h:10,H:-10,s:20,e:128},{x:56,t:0,h:10,H:-10,s:90,e:0}], hold:[.25,.45] },
  seated_calf: { work:["legN","legF"], eq:p => EQ_.chair(30,1)+EQ_.disc(p,"kN",6),
    frames:[{x:42,y:97,t:0,h:90,k:90,s:30,e:60,f:90},{x:42,y:93,t:0,h:90,k:90,s:30,e:60,f:125}] },
  wall_pushup: { work:["armN","armF"], eq:() => EQ_.wall(100),
    frames:[{x:56,t:32,h:-12,k:0,s:62,e:0},{x:62,t:40,h:-18,k:0,s:20,e:80}] },
  sit_to_stand: { work:["legN","legF"], eq:() => EQ_.chair(26,1),
    frames:[{x:40,y:97,t:22,h:88,k:90,s:30,e:110},{x:46,t:0,h:0,k:0,s:30,e:110}] },
  cable_abduction: { view:"front", work:["legN"], eq:p => EQ_.stackL(116)+cableTo(16,116,"aN")(p),
    frames:[{lR:2,lL:2,aR:10,aL:40,eL:10},{lR:30,lL:2,aR:10,aL:40,eL:10}] },
  cable_adduction: { view:"front", work:["legN"], eq:p => EQ_.stackR(116)+cableTo(104,116,"aN")(p),
    frames:[{lR:24,lL:2,aR:10,aL:30,eL:10},{lR:-6,lL:2,aR:10,aL:30,eL:10}] },
  cable_curl: { work:["armN","armF"], eq:p => EQ_.stackR(116)+cableTo(104,116,"wN")(p),
    frames:[{x:52,t:0,s:4,e:6},{x:52,t:0,s:8,e:140}] },
  hammer_curl: { work:["armN","armF"], eq:p => EQ_.stackR(116)+cableTo(104,116,"wN")(p),
    frames:[{x:52,t:0,s:4,e:6},{x:52,t:0,s:8,e:135}] },
  oh_tri_ext: { work:["armN","armF"], eq:p => EQ_.stackL(20)+cableTo(16,20,"wN")(p),
    frames:[{x:56,t:16,h:18,k:8,H:-16,s:150,e:62},{x:56,t:16,h:18,k:8,H:-16,s:150,e:0}] },
  standing_march: { work:["legN","legF"], eq:p => `<path d="M${stF(p.wN[0]+2)},44 L${stF(p.wN[0]+2)},122" class="st-eql"/>`, loop:true,
    frames:[{x:52,s:60,e:20},{x:52,s:60,e:20,h:85,k:90,H:0,K:0},{x:52,s:60,e:20},{x:52,s:60,e:20,H:85,K:90}] },
  bird_dog: { work:["trunk","legN","armF"], eq:() => EQ_.mat(8,112),
    frames:[{x:48,y:97,t:77,h:0,k:90,s:0,e:0},{x:48,y:97,t:77,h:-92,k:0,H:0,K:90,s:0,e:0,S:92,E:0}], hold:[.3,.4] },
  pull_through: { work:["legN","legF","trunk"], eq:p => EQ_.stackL(116)+cableTo(16,116,"wN")(p),
    frames:[{x:62,t:48,h:12,k:20,s:-20,e:0},{x:66,t:0,h:0,k:2,s:-6,e:0}] },
  straight_arm_pd: { work:["armN","armF"], eq:p => EQ_.stackR(14)+cableTo(104,14,"wN")(p),
    frames:[{x:52,t:14,h:8,H:-8,s:150,e:6},{x:52,t:14,h:8,H:-8,s:-4,e:4}] },
  y_raise: { view:"front", work:["armN","armF"], eq:p => EQ_.stackL(116)+EQ_.stackR(116)+cableTo(16,116,"wN")(p)+cableTo(104,116,"wF")(p),
    frames:[{aR:14,aL:14,eR:4,eL:4},{aR:148,aL:148,eR:0,eL:0}] },
  cable_press: { work:["armN","armF"], eq:p => EQ_.stackL(46)+cableTo(16,46,"wN")(p),
    frames:[{x:58,t:10,h:18,k:10,H:-18,s:-40,e:130},{x:58,t:12,h:18,k:10,H:-18,s:86,e:0}] },
  split_squat_s: { work:["legN"], ground:"all", eq:p => EQ_.rail(24)+EQ_.rail(92)+EQ_.bar(p,"wN"),
    frames:[{x:56,t:3,h:25,k:18,H:-24,K:12,s:-40,e:150},{x:56,t:5,h:72,k:78,H:-6,K:92,s:-40,e:150}] },
  toe_raise: { work:["legN","legF"], ground:"ankle", eq:() => EQ_.wall(22),
    frames:[{x:34,t:-10,h:12,k:0,f:90,s:-6,e:0},{x:34,t:-10,h:12,k:0,f:55,s:-6,e:0}] },
  farmer_hold: { work:["armN","armF","trunk"], eq:p => EQ_.disc(p,"wN",6)+EQ_.disc(p,"wF",6),
    frames:[{x:55,t:0,s:2,e:0},{x:55,t:0,s:2,e:0,sy:1.5}], hold:[.45,.45] },
  wrist_curl: { work:["armN"], eq:p => EQ_.chair(26,1)+EQ_.disc(p,"hn",5),
    frames:[{hd:[52,46], sh:[48,58], hp:[38,96], eN:[56,82], wN:[74,88], eF:[54,81], wF:[72,87], hn:[80,96], kN:[62,96], aN:[62,119], tN:[69,121], kF:[60,95], aF:[60,119], tF:[67,121]},
            {hd:[52,46], sh:[48,58], hp:[38,96], eN:[56,82], wN:[74,88], eF:[54,81], wF:[72,87], hn:[81,82], kN:[62,96], aN:[62,119], tN:[69,121], kF:[60,95], aF:[60,119], tF:[67,121]}] },
  rev_wrist_curl: { work:["armN"], eq:p => EQ_.chair(26,1)+EQ_.disc(p,"hn",4),
    frames:[{hd:[52,46], sh:[48,58], hp:[38,96], eN:[56,82], wN:[74,88], eF:[54,81], wF:[72,87], hn:[80,96], kN:[62,96], aN:[62,119], tN:[69,121], kF:[60,95], aF:[60,119], tF:[67,121]},
            {hd:[52,46], sh:[48,58], hp:[38,96], eN:[56,82], wN:[74,88], eF:[54,81], wF:[72,87], hn:[81,80], kN:[62,96], aN:[62,119], tN:[69,121], kF:[60,95], aF:[60,119], tF:[67,121]}] },
  neck_iso: { work:["armN"], eq:() => "",
    frames:[{x:55,t:0,n:0,s:120,e:100,S:2,E:0},{x:55,t:0,n:8,s:118,e:104,S:2,E:0}], hold:[.4,.4] },
  cable_hip_flex: { work:["legN"], eq:p => EQ_.stackL(116)+cableTo(16,116,"aN")(p),
    frames:[{x:56,t:0,h:-6,k:0,s:14,e:70},{x:56,t:-2,h:82,k:84,s:14,e:70}] },
  wall_slide: { work:["armN","armF"], eq:() => EQ_.wall(69),
    frames:[{x:55,t:0,s:40,e:140},{x:55,t:2,s:150,e:30}] },
  step_down: { work:["legN"], eq:() => EQ_.box(28,68,112),
    frames:[{x:60,y:64,t:4,h:0,k:0,H:10,K:30,s:20,e:20},{x:61,y:78,t:20,h:45,k:90,H:25,K:0,s:45,e:20}], hold:[.25,.3] }
};
STICK.cable_row_c = STICK.cable_row;
STICK.step_ups_c = STICK.step_ups;
function stF2(v){ return Math.round(v*10)/10; }

/* resolve a frame to joints (explicit frames carry joints already) */
function stJoints(S, fr){ if (fr.hd) return fr; return S.view==="front" ? stFront(fr) : stSide(fr, S.ground); }
function stickPose(S, t){
  if (!S._j) S._j = S.frames.map(fr => stJoints(S, fr));
  const F = S._j, n = F.length, legs = S.loop ? n : 2*(n-1), u = (t*legs) % legs, i = Math.floor(u), f = u - i;
  const order = S.loop ? [...F.keys(), 0] : [...F.keys(), ...[...F.keys()].reverse().slice(1)];
  const a = F[order[i]], b = F[order[i+1]], hold = (S.hold||[])[order[i]] ?? .2;
  let k = Math.max(0, (f - hold) / (1 - hold)); k = k<.5 ? 2*k*k : 1-Math.pow(-2*k+2,2)/2;
  const p = {front:a.front}; for (const key in a) if (Array.isArray(a[key])) p[key] = [a[key][0]+(b[key][0]-a[key][0])*k, a[key][1]+(b[key][1]-a[key][1])*k];
  return p;
}
function stickSvgInner(ex, t){
  const S = STICK[ex]; if (!S) return "";
  const p = stickPose(S, t), W = new Set(S.work||[]);
  const seg = (a, b, grp, far) => `<path d="M${stF(p[a][0])},${stF(p[a][1])} L${stF(p[b][0])},${stF(p[b][1])}" class="${far?"st-far":"st"}${W.has(grp)?" st-w":""}"/>`;
  let s = `<path d="M2,122 L118,122" class="st-floor"/>` + (S.eq ? S.eq(p) : "");
  if (p.front){
    s += seg("sh","hp","trunk") + `<path d="M${stF(p.shL[0])},${stF(p.shL[1])} L${stF(p.shR[0])},${stF(p.shR[1])} M${stF(p.hL[0])},${stF(p.hL[1])} L${stF(p.hR[0])},${stF(p.hR[1])}" class="st"/>`;
    s += seg("hR","kN","legN")+seg("kN","aN","legN")+seg("aN","tN","legN")+seg("hL","kF","legF")+seg("kF","aF","legF")+seg("aF","tF","legF");
    s += seg("shR","eN","armN")+seg("eN","wN","armN")+seg("shL","eF","armF")+seg("eF","wF","armF");
  } else {
    s += seg("sh","eF","armF",1)+seg("eF","wF","armF",1)+seg("hp","kF","legF",1)+seg("kF","aF","legF",1)+seg("aF","tF","legF",1);
    s += seg("sh","hp","trunk")+seg("hp","kN","legN")+seg("kN","aN","legN")+seg("aN","tN","legN")+seg("sh","eN","armN")+seg("eN","wN","armN");
    if (p.hn) s += seg("wN","hn","armN");
  }
  s += seg("sh","hd","neck") + `<circle cx="${stF(p.hd[0])}" cy="${stF(p.hd[1])}" r="7" class="st-head"/>`;
  return s;
}
function stickFig(ex){
  if (!STICK[ex]) return `<span class="stick none" aria-hidden="true"></span>`;
  return `<svg class="stick" viewBox="0 0 120 130" data-stick="${esc(ex)}" role="img" aria-label="Form clip: ${esc((LIB[ex]||{}).n||ex)}. Tap to play.">${stickSvgInner(ex, STICK_STILL)}</svg>`;
}
const exDesc = ex => EX_DESC[ex] || ((LIB[ex]||{}).custom ? (LIB[ex].cue||"") : "");
/* Clips sit still (no CPU) until tapped; a tap plays that clip for 10 s, a second tap stops it.
   The frame loop only runs while some clip is playing, at ~30 fps. */
const STICK_STILL = .5, STICK_PLAY_MS = 10000, STICK_PLAYING = new Map();
let stickRaf = 0, stickLast = 0;
function stickDraw(ex, t){ document.querySelectorAll(`svg.stick[data-stick="${ex}"]`).forEach(el => { el.innerHTML = stickSvgInner(ex, t); el.classList.toggle("playing", t !== STICK_STILL); }); }
function stickTick(now){
  stickRaf = 0;
  if (now - stickLast >= 33){ stickLast = now;
    for (const [ex, end] of STICK_PLAYING){
      if (now >= end){ STICK_PLAYING.delete(ex); stickDraw(ex, STICK_STILL); }
      else stickDraw(ex, (STICK_STILL + (now - end + STICK_PLAY_MS) / 3200) % 1 || .0001);
    } }
  if (STICK_PLAYING.size) stickRaf = requestAnimationFrame(stickTick);
}
document.addEventListener("click", e => { const s = e.target.closest && e.target.closest("svg.stick[data-stick]"); if (!s) return;
  const ex = s.dataset.stick;
  if (STICK_PLAYING.has(ex)){ STICK_PLAYING.delete(ex); stickDraw(ex, STICK_STILL); }
  else { STICK_PLAYING.set(ex, performance.now() + STICK_PLAY_MS); if (!stickRaf) stickRaf = requestAnimationFrame(stickTick); } });
