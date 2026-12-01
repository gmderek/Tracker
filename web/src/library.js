/* ===================== MUSCLES =====================
   id: [name, group, origin -> insertion, general action]  */
const MU = {
  scm:["Sternocleidomastoid","Neck","Sternum + clavicle → mastoid process","Neck flexion and rotation"],
  trapU:["Trapezius, upper","Traps","Occiput, nuchal ligament → lateral clavicle","Shoulder elevation (shrug), scapular upward rotation"],
  trapM:["Trapezius, middle","Traps","C7–T3 spinous processes → acromion, scapular spine","Scapular retraction"],
  trapL:["Trapezius, lower","Traps","T4–T12 spinous processes → root of scapular spine","Scapular depression and upward rotation"],
  deltA:["Deltoid, anterior","Shoulders","Lateral third of clavicle → deltoid tuberosity","Shoulder flexion, internal rotation"],
  deltL:["Deltoid, lateral","Shoulders","Acromion → deltoid tuberosity","Shoulder abduction"],
  deltP:["Deltoid, posterior","Shoulders","Scapular spine → deltoid tuberosity","Shoulder extension, horizontal abduction, external rotation"],
  supra:["Supraspinatus","Rotator cuff","Supraspinous fossa → greater tubercle","Initiates abduction, centres humeral head"],
  infra:["Infraspinatus","Rotator cuff","Infraspinous fossa → greater tubercle","External rotation"],
  terMin:["Teres minor","Rotator cuff","Lateral scapular border → greater tubercle","External rotation"],
  subscap:["Subscapularis","Rotator cuff","Subscapular fossa → lesser tubercle","Internal rotation"],
  terMaj:["Teres major","Back","Inferior angle of scapula → intertubercular groove (medial lip)","Shoulder extension, adduction, internal rotation"],
  rhom:["Rhomboids major + minor","Back","C7–T5 spinous processes → medial scapular border","Scapular retraction and downward rotation"],
  lat:["Latissimus dorsi","Back","T7–L5, thoracolumbar fascia, iliac crest → intertubercular groove","Shoulder extension, adduction, internal rotation"],
  pecC:["Pectoralis major, clavicular head","Chest","Medial clavicle → intertubercular groove (lateral lip)","Shoulder flexion, horizontal adduction"],
  pecS:["Pectoralis major, sternal head","Chest","Sternum, costal cartilages 1–6 → intertubercular groove (lateral lip)","Horizontal adduction, shoulder extension from flexed"],
  pecMin:["Pectoralis minor","Chest","Ribs 3–5 → coracoid process","Scapular protraction and depression"],
  serr:["Serratus anterior","Chest","Ribs 1–8 → medial scapular border (anterior)","Scapular protraction, upward rotation"],
  bic:["Biceps brachii","Arms","Supraglenoid tubercle + coracoid → radial tuberosity","Elbow flexion, forearm supination"],
  brach:["Brachialis","Arms","Distal anterior humerus → ulnar tuberosity","Elbow flexion"],
  brRad:["Brachioradialis","Arms","Lateral supracondylar ridge → radial styloid","Elbow flexion, mid-grip"],
  flex:["Wrist and finger flexors","Forearms","Medial epicondyle → carpals, phalanges","Grip, wrist flexion"],
  ext:["Wrist and finger extensors","Forearms","Lateral epicondyle → metacarpals, phalanges","Wrist extension"],
  triLong:["Triceps, long head","Arms","Infraglenoid tubercle → olecranon","Elbow extension, shoulder extension"],
  triLat:["Triceps, lateral head","Arms","Posterior humerus above radial groove → olecranon","Elbow extension"],
  triMed:["Triceps, medial head","Arms","Posterior humerus below radial groove → olecranon","Elbow extension"],
  rectAb:["Rectus abdominis","Core","Pubic crest → xiphoid, costal cartilages 5–7","Trunk flexion, anti-extension bracing"],
  extObl:["External oblique","Core","Ribs 5–12 → linea alba, iliac crest","Trunk rotation (opposite side), side bend"],
  intObl:["Internal oblique","Core","Thoracolumbar fascia, iliac crest → ribs 10–12, linea alba","Trunk rotation (same side), side bend"],
  transAb:["Transversus abdominis","Core","Costal cartilages 7–12, iliac crest → linea alba","Compresses abdomen, deep bracing"],
  erector:["Erector spinae","Lower back","Sacrum, iliac crest, spinous processes → ribs, vertebrae, skull","Spinal extension, holds spine neutral"],
  ql:["Quadratus lumborum","Lower back","Iliac crest → rib 12, L1–L4 transverse processes","Side bend, pelvic stability"],
  multif:["Multifidus","Lower back","Sacrum, transverse processes → spinous processes 2–4 levels up","Segmental spinal stability"],
  gMax:["Gluteus maximus","Glutes","Ilium, sacrum, coccyx → IT band, gluteal tuberosity","Hip extension, external rotation"],
  gMed:["Gluteus medius","Glutes","Outer ilium → greater trochanter","Hip abduction, keeps pelvis level"],
  gMin:["Gluteus minimus","Glutes","Outer ilium, below medius → greater trochanter (anterior)","Hip abduction, internal rotation"],
  piri:["Piriformis + deep rotators","Glutes","Anterior sacrum → greater trochanter","Hip external rotation"],
  ilio:["Iliopsoas","Hip flexors","T12–L5 vertebrae, iliac fossa → lesser trochanter","Hip flexion"],
  tfl:["Tensor fasciae latae","Hip flexors","ASIS → IT band","Hip flexion, abduction, knee tracking"],
  sart:["Sartorius","Hip flexors","ASIS → medial proximal tibia","Hip flexion, abduction, external rotation"],
  rf:["Rectus femoris","Quads","AIIS → tibial tuberosity via patellar tendon","Knee extension, hip flexion"],
  vl:["Vastus lateralis","Quads","Greater trochanter, linea aspera → tibial tuberosity","Knee extension"],
  vm:["Vastus medialis","Quads","Linea aspera (medial) → tibial tuberosity","Knee extension, patellar tracking"],
  vi:["Vastus intermedius","Quads","Anterior femoral shaft → tibial tuberosity","Knee extension"],
  add:["Adductor longus + pectineus","Adductors","Pubis → linea aspera","Hip adduction"],
  grac:["Gracilis","Adductors","Pubis → medial proximal tibia","Hip adduction, knee flexion"],
  addMag:["Adductor magnus","Adductors","Ischiopubic ramus, ischial tuberosity → linea aspera, adductor tubercle","Hip adduction and extension"],
  bf:["Biceps femoris","Hamstrings","Ischial tuberosity + linea aspera → fibular head","Knee flexion, hip extension"],
  st:["Semitendinosus","Hamstrings","Ischial tuberosity → medial proximal tibia","Knee flexion, hip extension"],
  sm:["Semimembranosus","Hamstrings","Ischial tuberosity → medial tibial condyle","Knee flexion, hip extension"],
  gasL:["Gastrocnemius, lateral head","Calves","Lateral femoral condyle → calcaneus","Ankle plantarflexion (knee straight)"],
  gasM:["Gastrocnemius, medial head","Calves","Medial femoral condyle → calcaneus","Ankle plantarflexion (knee straight)"],
  sol:["Soleus","Calves","Posterior tibia + fibula → calcaneus","Ankle plantarflexion (knee bent)"],
  tibA:["Tibialis anterior","Shins","Lateral tibia → medial cuneiform, 1st metatarsal","Ankle dorsiflexion"],
  per:["Peroneals","Shins","Lateral fibula → 1st and 5th metatarsals","Ankle eversion, stability"]
};
const GROUPS = ["Chest","Shoulders","Rotator cuff","Back","Traps","Arms","Forearms","Core","Lower back","Glutes","Hip flexors","Quads","Adductors","Hamstrings","Calves","Shins","Neck"];
/* groups that count toward the twice-a-week goal */
const MAJOR = ["Chest","Shoulders","Back","Traps","Arms","Core","Lower back","Glutes","Quads","Hamstrings","Calves"];

/* ===================== SHAPES (left half, mirrored) ===================== */
const SH = [
 ["scm","f",0,"M146,70 L140,70 L128,100 L136,102 Z"],
 ["trapU","f",0,"M138,82 L132,98 L100,104 L114,94 Z"],
 ["deltL","f",0,"M99,100 C84,100 73,112 72,132 C72,150 76,162 82,170 C81,152 81,134 85,120 C88,110 93,104 99,100 Z"],
 ["deltA","f",0,"M100,101 C89,106 84,116 83,130 C83,145 86,156 89,164 C94,148 100,130 110,112 Z"],
 ["pecC","f",0,"M148,104 L120,102 C110,104 104,110 102,116 L112,126 C126,122 138,122 148,124 Z"],
 ["pecS","f",0,"M148,124 C138,122 126,122 112,126 L102,118 C99,132 100,146 106,155 C118,167 136,169 148,165 Z"],
 ["pecMin","f",1,"M128,112 L112,118 L118,150 L128,146 Z"],
 ["subscap","f",1,"M110,124 L100,130 L104,150 L112,146 Z"],
 ["serr","f",0,"M106,160 L117,165 L108,171 L119,177 L110,183 L121,189 L112,197 L104,193 C102,181 102,170 106,160 Z"],
 ["rectAb","f",0,"M148,170 L133,170 C131,200 131,240 135,290 L148,296 Z"],
 ["extObl","f",0,"M131,172 C119,176 109,196 109,222 C109,246 115,264 127,280 L134,287 C131,250 131,206 131,172 Z"],
 ["intObl","f",1,"M128,210 C118,222 116,246 124,270 L132,276 C130,252 130,230 128,210 Z"],
 ["transAb","f",1,"M140,250 L126,252 L130,282 L146,290 Z"],
 ["tfl","f",0,"M103,280 C97,292 95,308 97,322 L107,318 C107,304 107,292 109,282 Z"],
 ["ilio","f",1,"M140,250 C130,262 122,280 124,300 L136,312 C138,290 142,270 140,250 Z"],
 ["sart","f",0,"M108,284 C118,322 130,382 139,452 L133,456 C122,392 108,332 100,294 Z"],
 ["add","f",0,"M146,300 L131,300 C128,330 129,360 133,388 C139,360 145,330 146,300 Z"],
 ["grac","f",0,"M148,312 C146,362 144,420 141,460 L136,458 C139,410 143,362 145,312 Z"],
 ["rf","f",0,"M114,302 C107,342 109,402 117,450 L127,450 C129,402 127,342 120,302 Z"],
 ["vl","f",0,"M101,302 C92,342 92,412 105,464 L115,459 C107,410 105,352 111,306 Z"],
 ["vi","f",1,"M112,340 C110,380 112,420 118,446 L124,446 C124,410 122,374 120,340 Z"],
 ["vm","f",0,"M127,408 C135,424 139,446 135,468 L120,463 C122,442 123,424 127,408 Z"],
 ["per","f",0,"M103,500 C99,530 101,565 107,590 L109,590 C105,560 105,530 107,500 Z"],
 ["tibA","f",0,"M109,500 C105,530 105,560 111,592 L117,592 C117,560 117,530 117,500 Z"],
 ["gasM","f",0,"M126,496 C134,520 134,550 127,575 L121,560 C123,540 123,516 121,500 Z"],
 ["sol","f",0,"M125,562 C129,576 127,590 121,598 L117,590 Z"],
 ["bic","f",0,"M93,160 C85,180 83,205 87,230 C93,236 99,232 101,224 C103,200 101,178 97,162 Z"],
 ["brach","f",0,"M84,190 C80,206 80,222 84,236 L88,234 C84,220 84,204 86,190 Z"],
 ["brRad","f",0,"M84,238 C76,260 70,290 66,320 L72,322 C78,296 84,268 90,244 Z"],
 ["flex","f",0,"M92,240 C88,270 80,300 74,326 L82,328 C90,302 98,272 101,246 Z"],
 ["trapU","b",0,"M150,70 L138,74 C128,86 112,95 98,101 L122,109 L150,110 Z"],
 ["supra","b",1,"M132,104 L104,106 L110,116 L132,114 Z"],
 ["rhom","b",1,"M146,100 L126,114 L126,152 L146,150 Z"],
 ["deltL","b",0,"M96,100 C82,102 72,114 72,134 C74,150 78,162 82,170 C80,150 80,132 84,120 Z"],
 ["deltP","b",0,"M98,102 C86,106 79,118 79,134 C82,146 85,154 89,160 C94,140 100,124 112,112 Z"],
 ["infra","b",0,"M121,116 L106,118 C101,130 103,142 109,150 L125,146 C123,136 121,126 121,116 Z"],
 ["terMin","b",0,"M105,150 L121,150 L113,158 L101,156 Z"],
 ["terMaj","b",0,"M101,159 L117,161 C113,169 105,173 97,171 Z"],
 ["lat","b",0,"M119,150 C109,160 101,172 99,186 C101,210 109,240 125,262 L150,262 L150,212 C138,196 127,176 119,150 Z"],
 ["trapM","b",0,"M150,110 L122,109 L118,130 L150,140 Z"],
 ["trapL","b",0,"M150,140 L118,130 C124,160 136,190 150,210 Z"],
 ["erector","b",0,"M148,212 L136,212 C132,236 132,256 136,276 L148,278 Z"],
 ["multif","b",1,"M148,240 L141,240 L141,280 L148,282 Z"],
 ["ql","b",1,"M134,236 L124,240 L126,270 L136,272 Z"],
 ["extObl","b",0,"M111,232 C107,248 109,262 117,272 L125,262 C117,252 113,242 111,232 Z"],
 ["gMed","b",0,"M146,272 L120,268 C106,274 98,286 98,300 C110,292 128,290 146,290 Z"],
 ["gMin","b",1,"M128,276 C114,280 106,288 104,296 C116,292 128,290 138,290 Z"],
 ["gMax","b",0,"M148,288 C128,288 106,296 100,316 C98,336 108,352 126,356 C138,356 146,350 148,346 Z"],
 ["piri","b",1,"M144,312 L104,318 L106,324 L144,322 Z"],
 ["tfl","b",0,"M98,302 C92,342 94,402 100,460 L104,460 C100,402 98,342 102,306 Z"],
 ["addMag","b",0,"M148,346 L133,358 C139,380 145,396 148,404 Z"],
 ["bf","b",0,"M105,360 C101,390 103,430 109,470 L119,470 C117,430 115,394 119,360 Z"],
 ["st","b",0,"M121,360 C119,394 121,430 123,468 L130,468 C132,430 132,396 132,360 Z"],
 ["sm","b",0,"M133,362 C141,396 141,430 135,470 L131,468 C133,430 135,394 133,362 Z"],
 ["gasL","b",0,"M105,488 C99,510 101,540 111,560 L120,560 C120,530 118,506 115,488 Z"],
 ["gasM","b",0,"M117,488 C123,506 129,530 127,562 L121,566 C121,530 119,506 117,488 Z"],
 ["sol","b",0,"M104,556 C102,575 106,592 112,600 L118,600 C124,590 128,575 127,556 C121,566 110,566 104,556 Z"],
 ["triLat","b",0,"M84,162 C78,180 78,200 82,216 L94,214 C92,196 92,178 92,164 Z"],
 ["triLong","b",0,"M98,160 C94,180 94,204 98,226 L104,226 C104,204 104,182 102,164 Z"],
 ["triMed","b",0,"M86,216 C86,226 90,234 96,238 L101,228 Z"],
 ["ext","b",0,"M76,244 C70,270 66,300 64,326 L74,328 C80,300 86,272 90,246 Z"],
 ["flex","b",0,"M92,246 C90,276 84,304 78,328 L84,330 C92,306 98,276 101,250 Z"]
];
const SIL = "M150,92 L136,92 C126,96 112,98 100,100 C104,130 107,160 107,190 C107,215 109,240 109,250 C105,262 101,276 99,292 L150,300 Z M100,100 C80,100 70,114 70,134 C70,170 74,200 76,236 C70,264 62,300 60,330 C58,340 56,350 56,360 C56,372 64,378 70,372 C72,360 72,346 76,334 C84,306 94,276 102,246 C106,210 106,170 104,120 Z M99,292 C90,330 90,400 100,470 C98,490 98,500 100,510 C96,540 100,575 108,604 C106,614 102,622 100,630 L132,632 C128,618 124,608 122,600 C130,570 136,530 132,498 C136,480 138,468 141,458 C147,410 150,350 150,300 Z";
const BONES = {
  f:"M148,100 L104,104 M108,170 C120,178 136,182 148,184 M106,150 C120,160 136,164 148,166 M104,130 C120,140 136,144 148,146 M104,280 C116,268 136,274 148,300 M118,300 L114,462 M114,484 L114,598 M86,104 L80,232 M78,244 L64,330",
  b:"M104,106 L132,104 L112,150 Z M104,280 C116,268 136,274 148,300 M118,300 L114,462 M114,484 L114,598 M86,104 L80,232 M78,244 L64,330"
};

/* ===================== EXERCISES =====================
 id|name|equipment|mode|sets,lo,hi|muscles|joints h k b s|flags|cue|swap
 mode: reps, hold (seconds), time (minutes), treps (reps in a timed block)
 flags: S each side, F floor, B bends forward, M mobility, T top-up filler      */
const EX_SRC = `
smith_squat|Smith Squat|smith|reps|4,8,10|rf3 vl3 vm3 vi3 gMax3 addMag2 gMed1 erector1 rectAb1 sol1|2210||Feet slightly forward, sit back to a comfortable depth, knees track over toes.|hip:goblet_squat
smith_bench|Bench Press (Smith)|smith|reps|4,8,10|pecS3 pecC2 deltA2 triLat2 triMed2 triLong1 serr1 subscap1|0001||Elbows about 45° from sides, touch lightly mid-chest, feet flat.|
smith_ohp|Overhead Press (Smith)|smith|reps|3,10,10|deltA3 deltL2 triLat2 triMed2 triLong1 trapU2 serr2 supra1 rectAb1|0012||Seated with back support, bar in front of face, ribs down.|
bulgarian|Plate Bulgarian Split Squat|plates|reps|3,12,12|vl3 vm3 vi3 rf2 gMax3 gMed2 addMag2 add1 sol1|2200|S|Hold a support, short stride, drop straight down.|hip:step_ups
cable_fly|Cable Chest Fly|cable|reps|3,12,15|pecS3 pecC2 deltA2 serr1 bic1|0001||Soft elbows, hug a barrel, stop at chest line.|
plank|Plank Hold|body|hold|3,30,45|rectAb3 transAb3 extObl2 intObl2 serr1 deltA1 rf1|0010|F|Forearms down, squeeze glutes, ribs down. Chair nearby to get up.|
lat_pulldown|Cable Lat Pulldown|cable|reps|4,10,10|lat3 terMaj2 trapL2 rhom2 bic2 brach2 brRad1 deltP1 flex1|0001||Pull to upper chest, lead with elbows, no lean-back swing.|
rdl|Plate Romanian Deadlift|plates|reps|4,10,10|bf3 st3 sm3 gMax3 addMag2 erector2 flex2 trapU1 multif1 ql1 lat1|1020|B|Soft knees, hips back, stop before your back rounds.|back:cable_leg_curl
cable_row|Cable Row|cable|reps|4,10,10|trapM3 rhom3 lat2 deltP2 terMaj2 bic2 brach2 erector1 flex1|0010||Sit tall, squeeze shoulder blades, don't rock.|
step_ups|Plate Step-Ups|plates|reps|3,12,12|gMax3 vl3 vm3 rf3 vi3 gMed2 addMag2 bf2 st2 gasM2 gasL2 sol2 gMin1 tfl1 tibA1 per1 extObl1 erector1|1100|S|Low box (6–8 in), hold a rail, drive through the heel.|
face_pull|Cable Face Pull|cable|reps|3,15,15|deltP3 infra3 terMin3 trapM2 rhom2 trapL1 deltL1|0001||Rope to forehead, elbows high, thumbs back.|
dead_bug|Dead Bug|body|reps|3,12,12|transAb3 rectAb3 intObl2 extObl2 ilio1|0010|SF|Low back pressed down, move slowly, exhale on reach.|
wall_sit|Isometric Wall Sit|body|hold|3,30,60|vl3 vm3 vi3 rf2 gMax1 add1|0200||Knees at a comfortable angle, not below 90°.|
hip_bridge|Hip Bridges|body|reps|3,15,15|gMax3 bf2 st2 sm2 gMed2 erector1 multif1|1000|F|Squeeze glutes at top, ribs down, no back arch.|
ext_rot|Band/Cable External Rotation|cable|reps|3,12,12|infra3 terMin3 deltP1 supra1|0001|S|Elbow pinned to side (towel roll), rotate out slowly.|
side_plank|Side Plank|body|hold|3,30,30|intObl3 extObl3 ql2 gMed2 gMin2 transAb2 deltL1 serr1|0010|SF|Knees bent version is fine, hips forward.|
hip_flow|Hip Mobility Flow|body|time|1,10,10|ilio1 gMed1 piri1 gMax1 tfl1|0000|M|Gentle, pain-free range: circles, rocks, 90/90 if comfortable.|
smith_incline|Smith Incline Press|smith|reps|4,8,10|pecC3 deltA3 pecS2 triLat2 triMed2 triLong2 serr1 pecMin1 supra1 infra1 rectAb1|0001||Low incline, elbows about 45°, stop short of touching.|
lateral_raise|Cable Lateral Raise|cable|reps|3,12,12|deltL3 supra2 trapU2 deltA1 serr1|0001|S|Lead with elbow, stop at shoulder height.|
tri_pushdown|Cable Tricep Pushdown|cable|reps|3,12,12|triLat3 triMed3 triLong2 flex1|0000||Elbows pinned, full lockout, slow return.|
goblet_squat|Plate Goblet Squat|plates|reps|4,12,12|rf3 vl3 vm3 vi3 gMax3 add2 addMag2 erector2 rectAb1 trapU1|1110||Plate at chest, box behind you to sit to if needed.|
smith_calf|Smith Calf Raises|smith|reps|3,15,20|gasM3 gasL3 sol2 per1|0000||Full stretch, pause at top, hold the frame.|
woodchop|Cable Woodchop|cable|reps|3,12,12|extObl3 intObl3 rectAb2 transAb2 deltA1 gMed1 serr1|0010|S|Rotate through hips and shoulders together, keep the spine long.|
one_arm_row|One-Arm Plate Row|plates|reps|4,10,10|lat3 rhom3 trapM2 terMaj2 deltP2 bic2 brach2 erector2 flex1|0020|SB|Hand on bench, flat back, row to hip.|back:cable_row_1arm
rack_pull|Smith Rack Pull|smith|reps|4,8,8|gMax3 erector3 bf2 st2 sm2 trapU2 flex2 addMag2 trapM1|1020|B|Bar at or above knee, push hips forward.|back:cable_kickback
reverse_fly|Cable Reverse Fly|cable|reps|3,12,15|deltP3 trapM2 rhom2 infra2 terMin2|0001||Arms crossed cables, open wide, squeeze shoulder blades.|
biceps_curl|Plate Biceps Curl|plates|reps|3,12,12|bic3 brach2 brRad2 flex1|0000||Elbows still, no swing.|
cable_shrug|Cable Shrug|cable|reps|3,12,15|trapU3 trapM2 flex1|0000||Straight up, pause, no rolling.|
knee_raise|Hanging or Lying Knee Raise|body|reps|3,10,12|rectAb3 ilio3 extObl2 rf2 transAb1|1010|F|Lying version: low back stays down.|hip:pallof
thruster|Plate Thruster|plates|treps|3,30,30|vl3 vm3 rf2 gMax3 deltA3 triLat2 triMed2 trapU1 rectAb1|1101||Light plate, squat to a box, drive up and press.|
plate_swing|Plate Swing|plates|treps|3,30,30|gMax3 bf2 st2 sm2 erector2 deltA1 flex1|1020|B|Hinge, snap hips, plate to chest height.|back:cable_kickback
step_ups_c|Step-Ups (circuit)|plates|treps|3,30,30|gMax3 vl3 vm3 rf2 gMed2 gasM1 gasL1|1100||Bodyweight or light plate, steady pace.|
cable_row_c|Cable Row (circuit)|cable|treps|3,30,30|trapM3 rhom3 lat2 deltP2 bic2|0010||Moderate weight, smooth tempo.|
cable_leg_curl|Standing Cable Leg Curl|cable|reps|4,10,10|bf3 st3 sm3 gasM2 gasL2 gMed1|0100|S|Ankle strap, hold the frame, curl heel to glute.|
cable_row_1arm|Standing One-Arm Cable Row|cable|reps|4,10,10|lat3 rhom2 trapM2 deltP2 terMaj2 bic2 brach1 extObl1 intObl1|0000|S|Split stance, tall spine, row to hip.|
cable_kickback|Standing Cable Kickback|cable|reps|3,12,12|gMax3 bf2 gMed2 st1 erector1|1000|S|Ankle strap, small range, squeeze glute, no back arch.|
pallof|Cable Pallof Press|cable|reps|3,10,12|transAb3 intObl3 extObl3 rectAb2 gMed1|0000|ST|Press straight out, resist rotation, breathe.|
seated_calf|Seated Calf Raise (plate on knees)|plates|reps|3,15,15|sol3 gasM1 gasL1|0000|T|Plate on a towel over knees, full range.|
wall_pushup|Wall or Incline Push-Up|body|reps|2,15,15|pecS3 pecC2 deltA2 triLat2 triMed2 serr2 rectAb1|0001|T|Hands on wall or Smith bar, body straight.|
sit_to_stand|Sit-to-Stand (chair or box)|body|reps|2,15,15|vl3 vm3 rf2 gMax3 addMag1|1100|T|Arms crossed or use hands, stand tall, sit with control.|
cable_abduction|Standing Cable Hip Abduction|cable|reps|2,15,15|gMed3 gMin3 tfl2|1000|ST|Ankle strap, hold frame, lift leg out to the side.|
cable_adduction|Standing Cable Hip Adduction|cable|reps|2,15,15|add3 grac2 addMag2|1000|ST|Small controlled range.|
cable_curl|Cable Biceps Curl|cable|reps|3,12,12|bic3 brach2 brRad1|0000|T|Elbows pinned.|
hammer_curl|Rope Hammer Curl|cable|reps|3,12,12|brach3 brRad3 bic2 flex1|0000|T|Thumbs up, elbows still.|
oh_tri_ext|Overhead Cable Triceps Extension|cable|reps|3,12,12|triLong3 triLat2 triMed2|0001||Face away, elbows forward, extend overhead.|
standing_march|Standing Marches|body|reps|2,20,20|ilio3 rf2 rectAb2 transAb1|1000|ST|Hold a rail, lift knee to hip height.|
bird_dog|Bird Dog|body|reps|2,10,10|multif3 erector2 gMax2 transAb2 deltP1|0000|SF|Reach long, not high; keep hips level.|
pull_through|Cable Pull-Through|cable|reps|3,12,12|gMax3 bf2 st2 sm2 erector1|1010|B|Small hinge only, squeeze glutes to stand.|
straight_arm_pd|Straight-Arm Pulldown|cable|reps|3,12,12|lat3 terMaj3 triLong2 deltP1 rectAb1|0001|T|Arms almost straight, pull to thighs.|
y_raise|Cable Y-Raise|cable|reps|3,12,12|trapL3 deltL2 supra2 serr2|0001|T|Light, thumbs up, arms in a Y.|
cable_press|Standing Cable Chest Press|cable|reps|3,12,12|pecS3 pecC2 deltA2 triLat2 triMed2 serr1|0001|T|Split stance, press forward and slightly together.|
split_squat_s|Supported Smith Split Squat|smith|reps|3,10,10|vl3 vm3 gMax3 rf2 addMag2 gMed2|1100|S|Short range, bar steadies you.|
toe_raise|Wall Toe Raises|body|reps|2,20,20|tibA3 per1|0000|T|Lean back on wall, lift toes.|
farmer_hold|Plate Farmer Hold|plates|hold|3,30,30|flex3 trapU2 extObl2 ql2 gMed2 transAb2|0000|T|Stand tall, plates at sides (or one side for a suitcase hold).|
wrist_curl|Plate Wrist Curl|plates|reps|2,15,15|flex3|0000|T|Forearm on thigh, small plate.|
rev_wrist_curl|Reverse Wrist Curl|plates|reps|2,15,15|ext3 brRad1|0000|T|Palms down, light.|
neck_iso|Neck Isometric Holds|body|hold|2,20,20|scm3 trapU2|0000||Hand against head, gentle pressure each direction.|
cable_hip_flex|Standing Cable Hip Flexion|cable|reps|2,12,12|ilio3 rf2 tfl2 sart1|1000|S|Ankle strap, knee up to hip height.|
wall_slide|Serratus Wall Slide|body|reps|2,12,12|serr3 trapL2 deltA1|0001|T|Forearms on wall, slide up, push away at top.|
step_down|Eccentric Step-Down|body|reps|2,10,10|vm3 vl2 rf2 gMed2|0100|S|Low step, lower slowly, tap heel.|
`;
const EQ = {smith:"Smith machine",plates:"Plates",cable:"Functional trainer",body:"Bodyweight"};
function parseLib(){
  const L = {};
  for (const line of EX_SRC.trim().split("\n")){
    const [id,n,eq,mode,d,mus,j,fl,cue,swap] = line.split("|");
    const m = {};
    mus.split(" ").forEach(t=>{const k=t.slice(0,-1);m[k]=+t.slice(-1);});
    const [sets,lo,hi] = d.split(",").map(Number);
    const sw = {};
    (swap||"").split(",").filter(Boolean).forEach(s=>{const [k,v]=s.split(":");sw[k]=v;});
    L[id] = {id,n,eq,mode,sets,lo,hi,m,j:{hip:+j[0],knee:+j[1],back:+j[2],shoulder:+j[3]},
      side:fl.includes("S"),floor:fl.includes("F"),bend:fl.includes("B"),mob:fl.includes("M"),filler:fl.includes("T"),
      cue,hipSwap:sw.hip,backSwap:sw.back};
  }
  return L;
}
const BASE_LIB = parseLib();

/* ===================== PRINTED PLAN =====================
   day: [title, [ [ex, ses, sets?, lo?, hi?] ...]]  (sets/lo/hi default to the exercise) */
const PLAN_SRC = [
  ["Push + Lower (Smith / Plates)",[["smith_squat","am"],["smith_bench","am"],["smith_ohp","am"],["bulgarian","pm"],["cable_fly","pm"],["plank","pm"],["seated_calf","pm"]]],
  ["Pull + Lower (Cables / Plates)",[["lat_pulldown","am"],["rdl","am"],["cable_row","am"],["step_ups","pm"],["face_pull","pm"],["dead_bug","pm"]]],
  ["Mobility + Isometrics",[["wall_sit","am"],["hip_bridge","am"],["ext_rot","pm"],["side_plank","pm"],["hip_flow","pm"]]],
  ["Push (Smith + Cables)",[["smith_incline","am"],["lateral_raise","am"],["tri_pushdown","am"],["goblet_squat","pm"],["smith_calf","pm"],["woodchop","pm"]]],
  ["Pull (Plates + Cables)",[["one_arm_row","am"],["rack_pull","am"],["reverse_fly","am"],["biceps_curl","pm"],["cable_shrug","pm"],["knee_raise","pm"]]],
  ["Conditioning + Mobility",[["thruster","am"],["cable_row_c","am"],["plate_swing","am"],["step_ups_c","am"],["hip_flow","pm",1,15,15]]]
];
function defaultPlan(){
  let u = 0;
  return PLAN_SRC.map(([title,items],di)=>({title,items:items.map(([ex,ses,sets,lo,hi])=>{
    const E = BASE_LIB[ex];
    return {uid:"d"+(di+1)+"_"+(u++),ex,ses,sets:sets??E.sets,lo:lo??E.lo,hi:hi??E.hi,mode:E.mode};
  })}));
}
