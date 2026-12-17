# Model ze stawami. Stawy obracamy kątami w tej samej kolejności co w wersji przeglądarkowej.
class_name Szkielet extends Node3D

var staw := {} # nazwa -> Node3D
var rot := {} # nazwa -> Vector3 (bieżące kąty)
var siatki: Array[MeshInstance3D] = []
var zary: Array = [] # [siatka, kolor]

func _init(model: String, warstwa := 1) -> void:
	add_child((load("res://modele/%s.glb" % model) as PackedScene).instantiate())
	for n: Node in find_children("*", "Node3D", true, false):
		var k := String(n.name)
		if n is MeshInstance3D:
			n.layers = warstwa
			if k.begins_with("zar_"):
				n.material_override = Narz.material("zar"); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				var c := Color(k.substr(4, 6)); n.set_instance_shader_parameter("kolor", c); zary.append([n, c])
				if k.length() > 11: staw[k.substr(11)] = n
			else:
				n.material_override = Narz.material("postac"); siatki.append(n)
		else:
			staw[k] = n
			n.rotation_order = EULER_ORDER_YXZ if k in ["eL", "eR"] else EULER_ORDER_XYZ
			rot[k] = n.rotation

func ustaw(k: String, v: Vector3) -> void:
	rot[k] = v; staw[k].rotation = v
func idz(k: String, x: float, y: float, z: float, ile: float) -> void:
	ustaw(k, (rot[k] as Vector3).lerp(Vector3(x, y, z), ile))
func barwa(mrok: float, blysk: Color) -> void:
	for s in siatki: s.set_instance_shader_parameter("mrok", mrok); s.set_instance_shader_parameter("blysk", Vector3(blysk.r, blysk.g, blysk.b))
