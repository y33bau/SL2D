# Iskry, dym, smugi ciosów, poświaty i znaki zapowiedzi.
class_name Efekty extends Node3D

const OGIEN := Color(1, 0.55, 0.18)
const ZOLTY := Color(1, 0.78, 0.35)
const ZIMNY := Color(0.45, 0.75, 1)
const MROK := Color(0.015, 0.012, 0.03)
const POPIOL := Color(0.3, 0.28, 0.3)
const KREW := Color(1, 0.3, 0.2)

static var _kw: QuadMesh

class Pula:
	var mm := MultiMesh.new()
	var ile: int
	var nast := 0
	var buf := PackedFloat32Array()
	var zywe: Array = []
	func _init(rodzic: Node3D, n: int, mat: ShaderMaterial, kolejnosc: int) -> void:
		ile = n; zywe.resize(n); buf.resize(n * 16)
		mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.mesh = Efekty.kwadrat(); mm.instance_count = n
		mm.custom_aabb = AABB(Vector3(-200, -50, -200), Vector3(400, 100, 400))
		var m := MultiMeshInstance3D.new(); m.multimesh = mm; m.material_override = mat; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.sorting_offset = kolejnosc
		rodzic.add_child(m)
	func dodaj(p: Vector3, v: Vector3, zycie: float, rozmiar: float, c: Color, al: float, rosnie: float, ciezar: float) -> void:
		zywe[nast] = [p, v, 0.0, zycie, rozmiar, c, al, rosnie, ciezar]; nast = (nast + 1) % ile
	func krok(dt: float) -> void:
		for i in ile:
			var d = zywe[i]; var o := i * 16
			if d == null: continue
			d[2] += dt
			if d[2] >= d[3]:
				zywe[i] = null
				for j in 16: buf[o + j] = 0.0
				continue
			d[1].y -= d[8] * dt; d[0] += d[1] * dt
			var k: float = d[2] / d[3]; var s: float = d[4] * (1 + d[7] * k); var p: Vector3 = d[0]; var c: Color = d[5]
			buf[o] = s; buf[o + 3] = p.x; buf[o + 5] = s; buf[o + 7] = p.y; buf[o + 10] = s; buf[o + 11] = p.z
			buf[o + 12] = c.r; buf[o + 13] = c.g; buf[o + 14] = c.b; buf[o + 15] = d[6] * minf(1, k * 8) * (1 - k)
		mm.buffer = buf

var _iskry: Pula
var _dymy: Pula
var _smugi: Array = []
var _znaki: Array = []
var _blyski: Array = []

static func kwadrat() -> QuadMesh:
	if _kw == null: _kw = QuadMesh.new()
	return _kw

func _init() -> void:
	_dymy = Pula.new(self, 400, Narz.material("dym"), 1)
	_iskry = Pula.new(self, 700, Narz.material("iskry"), 2)

func iskra(p: Vector3, v: Vector3, zycie: float, rozmiar: float, c: Color, al := 1.0, rosnie := 0.0, ciezar := 0.0) -> void:
	_iskry.dodaj(p, v, zycie, rozmiar, c.srgb_to_linear(), al, rosnie, ciezar)
func dym(p: Vector3, v: Vector3, zycie: float, rozmiar: float, c: Color, al := 1.0, rosnie := 0.0, ciezar := 0.0) -> void:
	_dymy.dodaj(p, v, zycie, rozmiar, c.srgb_to_linear(), al, rosnie, ciezar)

func wybuch(p: Vector3, n: int, c: Color, v := 4.0, rozmiar := 0.2) -> void:
	for i in n:
		var a := randf() * TAU; var k := v * randf_range(0.3, 1.3)
		iskra(p, Vector3(cos(a) * k, 1 + randf() * v, sin(a) * k), randf_range(0.35, 0.75), rozmiar * randf_range(0.6, 1.6), c, 1, 0, 9)

func poswiata(c: Color, s: float, moc := 0.5) -> MeshInstance3D:
	var m := Narz.przezroczysty(Narz.material("poswiata"), kwadrat())
	m.scale = Vector3.ONE * s; m.set_instance_shader_parameter("kolor", c); m.set_instance_shader_parameter("moc", moc)
	add_child(m); return m

# krótki rozbłysk światła, np. stal o stal
func blysk(p: Vector3, c: Color, s: float, zycie := 0.22) -> void:
	var m := poswiata(c, s, 1.0); m.position = p; _blyski.append({"m": m, "t": 0.0, "zycie": zycie, "s": s})

# miękka plama cienia pod stopami
func cien(r: float) -> Decal:
	var g := Gradient.new(); g.offsets = [0.0, 0.45, 1.0]; g.colors = [Color(0, 0, 0, 0.85), Color(0, 0, 0, 0.5), Color(0, 0, 0, 0)]
	var t := GradientTexture2D.new(); t.gradient = g; t.fill = GradientTexture2D.FILL_RADIAL; t.fill_from = Vector2(0.5, 0.5); t.fill_to = Vector2(1, 0.5); t.width = 64; t.height = 64
	var d := Decal.new(); d.texture_albedo = t; d.size = Vector3(r * 2, 0.5, r * 2); d.upper_fade = 0.01; d.cull_mask = 1; add_child(d); return d

func smuga(p: Vector3, kat: float, strona: int, r: float, c: Color) -> void:
	# sierp: cienki na końcach, najjaśniejszy przy ostrzu, gaśnie ku początkowi zamachu
	var t := SurfaceTool.new(); t.begin(Mesh.PRIMITIVE_TRIANGLES); var n := 40; var p3 := []; var k3 := []
	for i in n + 1:
		var s := i / float(n); var u := (s - 0.5) * 2.3; var j := pow(s if strona > 0 else 1.0 - s, 1.5); var gr := 0.3 * pow(sin(PI * clampf(s, 0.001, 0.999)), 0.6)
		for w: Array in [[1.0 - gr, 0.0], [1.0 - gr * 0.35, 0.35], [1.0 - gr * 0.06, 1.0], [1.0, 0.0]]: p3.append(Vector3(sin(u), 0, cos(u)) * r * w[0]); k3.append(Color(j * w[1], 0, 0))
	for i in n: for q in 3:
		var o := i * 4 + q
		for v: int in [o, o + 1, o + 4, o + 1, o + 5, o + 4]: t.set_color(k3[v]); t.add_vertex(p3[v])
	var m := Narz.przezroczysty(Narz.material("smuga"), t.commit()); m.position = p; m.rotation.y = kat; m.set_instance_shader_parameter("kolor", c)
	add_child(m); _smugi.append({"m": m, "t": 0.0, "strona": strona, "kat": kat})

# znak na ziemi; zwraca węzeł, którym ruszamy przez ustaw_znak()
# żółty: cios da się sparować albo zablokować; czerwony: trzeba uciekać
func znak(r: float, luk: float, zolty := false) -> MeshInstance3D:
	var p := PlaneMesh.new(); p.size = Vector2(2, 2)
	var m := Narz.przezroczysty(Narz.material("znak"), p); m.scale = Vector3(r, 1, r); m.set_instance_shader_parameter("luk", luk); m.set_instance_shader_parameter("zolty", 1.0 if zolty else 0.0); m.sorting_offset = -1
	add_child(m); _znaki.append(m); return m
func ustaw_znak(m: MeshInstance3D, p: Vector3, kat: float, f: float) -> void:
	m.position = p + Vector3(0, 0.17, 0); m.rotation.y = kat; m.set_instance_shader_parameter("postep", f)
func usun_znak(m: MeshInstance3D) -> void:
	_znaki.erase(m); m.queue_free()

func krok(dt: float) -> void:
	for s in _smugi.duplicate():
		s.t += dt; s.m.rotation.y = s.kat + (s.t / 0.17 - 0.5) * s.strona * 0.9; s.m.set_instance_shader_parameter("moc", 1.3 * maxf(0, 1 - s.t / 0.17))
		if s.t > 0.17: s.m.queue_free(); _smugi.erase(s)
	for b in _blyski.duplicate():
		b.t += dt; var k: float = b.t / b.zycie; b.m.scale = Vector3.ONE * b.s * (0.6 + 0.6 * k); b.m.set_instance_shader_parameter("moc", maxf(0, 1 - k))
		if k >= 1: b.m.queue_free(); _blyski.erase(b)
	_iskry.krok(dt); _dymy.krok(dt)
