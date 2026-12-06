# Run with Blender: blender -b model.blend --python tools/export-plant.py -- output.glb
import bpy,sys
out=sys.argv[sys.argv.index('--')+1]
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=False)
