"""Export a compact muscle atlas from Z-Anatomy (CC BY-SA 4.0, based on BodyParts3D CC BY 4.0).

Run: blender -b Startup.blend --python tools/blend_export.py
Writes web/anatomy/body.glb (Draco) + web/anatomy/body.json (node -> name / app muscle id).
Node names: m__<appId>__<side>  (muscles the app tracks)
            o__<n> other muscles, t__<n> tendons/fascia, b__<n> bones
"""
import bpy, json, os, re

MAP = {
 "scm":["Sternocleidomastoid muscle"],
 # Z-Anatomy's "Ascending part" mesh is the upper (neck) trapezius and "Descending part" the lower one (checked in the 3D view)
 "trapU":["Ascending part of trapezius muscle"], "trapM":["Transverse part of trapezius muscle"],
 "trapL":["Descending part of trapezius muscle"], "deltA":["Clavicular part of deltoid muscle"], "deltL":["Acromial part of deltoid muscle"],
 "deltP":["Scapular spinal part of deltoid muscle"], "supra":["Supraspinatus muscle"], "infra":["Infraspinatus muscle"], "terMin":["Teres minor muscle"],
 "subscap":["Subscapularis muscle"], "terMaj":["Teres major muscle"], "rhom":["Rhomboid major muscle","Rhomboid minor muscle"],
 "lat":["Latissimus dorsi muscle"], "pecC":["Clavicular head of pectoralis major muscle"],
 "pecS":["Sternocostal head of pectoralis major muscle","(Abdominal part of pectoralis major muscle)"], "pecMin":["Pectoralis minor muscle"],
 "serr":["Serratus anterior muscle"], "bic":["Long head of biceps brachii","Short head of biceps brachii"], "brach":["Brachialis muscle"],
 "brRad":["Brachioradialis muscle"],
 "flex":["Flexor carpi radialis","Humeral head of flexor carpi ulnaris","Ulnar head of flexor carpi ulnaris","Palmaris longus muscle",
         "Humero-ulnar head of flexor digitorum superficialis","Radial head of flexor digitorum superficialis","Flexor digitorum profundus"],
 "ext":["Extensor carpi radialis brevis","Extensor carpi radialis longus","Extensor digitorum","Humeral head of extensor carpi ulnaris",
        "Ulnar head of extensor carpi ulnaris","Extensor digiti minimi"],
 "triLong":["Long head of triceps brachii"], "triLat":["Lateral head of triceps brachii"], "triMed":["Medial head of triceps brachii"],
 "rectAb":["Rectus abdominis muscle"], "extObl":["External abdominal oblique muscle"], "intObl":["Internal abdominal oblique muscle"],
 "transAb":["Transversus abdominis muscle"],
 "erector":["Iliocostalis lumborum muscle","Iliocostalis thoracis muscle","Longissimus thoracis muscle","Spinalis thoracis muscle"],
 "ql":["Quadratus lumborum muscle"], "multif":["Multifidus lumborum muscle","Multifidus thoracis muscle"],
 "gMax":["Gluteus maximus muscle"], "gMed":["Gluteus medius muscle"], "gMin":["Gluteus minimus muscle"],
 "piri":["Piriformis muscle","Superior gemellus muscle","Inferior gemellus muscle","Obturator internus","Quadratus femoris muscle"],
 "ilio":["Psoas major","Iliacus muscle"], "tfl":["Tensor fasciae latae"], "sart":["Sartorius muscle"], "rf":["Rectus femoris muscle"],
 "vl":["Vastus lateralis muscle"], "vm":["Vastus medialis muscle"], "vi":["Vastus intermedius muscle"],
 "add":["Adductor longus","Pectineus muscle","Adductor brevis"], "grac":["Gracilis muscle"], "addMag":["Adductor magnus","(Adductor minimus)"],
 "bf":["Long head of biceps femoris","Short head of biceps femoris"], "st":["Semitendinosus muscle"], "sm":["Semimembranosus muscle"],
 "gasL":["Lateral head of gastrocnemius"], "gasM":["Medial head of gastrocnemius"], "sol":["Soleus muscle"],
 "tibA":["Tibialis anterior muscle"], "per":["Fibularis longus muscle","Fibularis brevis muscle","Fibularis tertius muscle"],
}
TEND = ["Linea alba","Calcaneal tendon","Iliotibial tract","Palmar aponeurosis","Posterior layer of thoracolumbar fascia",
        "Tendon of extensor digitorum longus","Extensor retinaculum of wrist","Superior extensor retinaculum of ankle",
        "Inferior extensor retinaculum of ankle","Epicranial aponeurosis","Flexor retinaculum of wrist"]
SKIP_OTHER = re.compile(r"fascia|bursa|sheath|septum|retinac|ligament|aryten|cricothy|thyro|pharyn|laryn|palat|tongue|glossus|"
                        r"oblique muscle\.|rectus muscle\.|levator palpebrae|tarsus|tympani|stapedius|sphincter|coccygeus|pubo|ilioco|levator ani|"
                        r"tendinous|trochlea|common tendinous|intercostal|subcostal|transversus thoracis|diaphragm|pterygoid|uvula", re.I)
SKIP_BONE = re.compile(r"ethmoid|sphenoid|sinus|cricoid|thyroid cart|hyoid|arytenoid|ossicle|malleus|incus|stapes|vomer|concha|lacrimal|palatine|"
                       r"skeletal system\.g|cartilage", re.I)
budget = {"m":1800, "o":450, "t":350, "b":260, "bh":900}

def base_side(name):
    m = re.match(r"^(.*)\.(l|r)$", name)
    return (m.group(1), m.group(2)) if m else (name, "")

rev = {}
for k, names in MAP.items():
    for n in names: rev[n] = k

keep, meta = [], {"source": "Z-Anatomy (CC BY-SA 4.0) / BodyParts3D (CC BY 4.0, DBCLS)", "nodes": {}}
counts = {"m":0,"o":0,"t":0,"b":0}
missing = set(rev)
for o in list(bpy.data.objects):
    if o.type != "MESH" or not o.data or len(o.data.polygons) < 40: continue
    cols = ",".join(c.name for c in o.users_collection)
    base, side = base_side(o.name)
    kind = None
    if base in rev and "Muscular insertions" not in cols:
        kind = "m"; missing.discard(base)
    elif base in TEND: kind = "t"
    elif "4: Muscular system" in cols and not SKIP_OTHER.search(o.name) and len(o.data.polygons) > 150: kind = "o"
    elif cols.startswith("1: Skeletal system") and not re.search(r"\.[ijst]$", o.name) and not SKIP_BONE.search(o.name) and len(o.data.polygons) > 100:
        kind = "b"
    if kind: keep.append((o, kind, base, side, cols))

keep_set = {k[0] for k in keep}
for o in list(bpy.data.objects):
    if o not in keep_set: bpy.data.objects.remove(o, do_unlink=True)

for i, (o, kind, base, side, cols) in enumerate(keep):
    mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    o.hide_viewport = False; o.hide_render = False; o.hide_set(False)
    for m in list(o.modifiers):
        if m.type not in ("MIRROR",): o.modifiers.remove(m)
    o.data = o.data.copy(); o.data.materials.clear()
    if o.data.shape_keys: o.shape_key_clear()
    b = budget["bh"] if (kind == "b" and "Head" in cols) else budget[kind]
    nf = len(o.data.polygons)
    if nf > b:
        d = o.modifiers.new("dec", "DECIMATE"); d.ratio = max(0.02, b / nf)
    if kind == "m":
        o.name = f"m__{rev[base]}__{side or 'c'}__{i}"
    else:
        o.name = f"{kind}__{i}"
    meta["nodes"][o.name] = base
    counts[kind] += 1
for c in list(bpy.data.collections):
    for o in list(c.objects): pass
os.makedirs("web/anatomy", exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath("web/anatomy/body.glb"), export_format="GLB", export_apply=True,
    export_materials="NONE", export_texcoords=False, export_normals=True, export_animations=False, export_skins=False,
    export_morph=False, export_yup=True, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
    export_draco_position_quantization=12, export_draco_normal_quantization=8)
meta["counts"] = counts; meta["missing"] = sorted(missing)
json.dump(meta, open("web/anatomy/body.json", "w"), indent=0)
print("EXPORT", counts, "missing", sorted(missing), os.path.getsize("web/anatomy/body.glb"))
