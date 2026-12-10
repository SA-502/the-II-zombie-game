
import bpy, math
from mathutils import Vector
def preview(path, eye, target, w=800, h=900, lens=50, sun=(0.9,0.5,0.4)):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x = w; sc.render.resolution_y = h
    sc.render.filepath = path
    sc.render.image_settings.file_format = 'PNG'
    cam = bpy.data.objects.get('PV_Cam')
    if cam is None:
        cam = bpy.data.objects.new('PV_Cam', bpy.data.cameras.new('PV_Cam'))
        bpy.context.scene.collection.objects.link(cam)
    cam.data.lens = lens
    cam.location = eye
    d = Vector(target) - Vector(eye)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam
    lt = bpy.data.objects.get('PV_Sun')
    if lt is None:
        lt = bpy.data.objects.new('PV_Sun', bpy.data.lights.new('PV_Sun', 'SUN'))
        bpy.context.scene.collection.objects.link(lt)
    lt.data.energy = 3.5
    lt.rotation_euler = sun
    wd = bpy.data.worlds.get('PV_World') or bpy.data.worlds.new('PV_World')
    wd.use_nodes = True
    wd.node_tree.nodes['Background'].inputs[0].default_value = (0.25, 0.28, 0.33, 1)
    wd.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    sc.world = wd
    bpy.ops.render.render(write_still=True)
