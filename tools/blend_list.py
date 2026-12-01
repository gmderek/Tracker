# Run inside Blender: list mesh objects of the Z-Anatomy atlas (CC BY-SA 4.0)
import bpy, os
out = os.environ.get("OUT", "tools/bp3d/blend_objects.tsv")
with open(out, "w") as f:
    for o in bpy.data.objects:
        n = len(o.data.vertices) if o.type == "MESH" else 0
        cols = ",".join(c.name for c in o.users_collection)
        f.write(f"{o.name}\t{o.type}\t{n}\t{cols}\t{o.parent.name if o.parent else ''}\n")
