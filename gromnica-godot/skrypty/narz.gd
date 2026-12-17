# Wspólne narzędzia: matematyka, szum, materiały i modele.
class_name Narz

static var _mat := {}
static var _siatki := {}

static func gladko(a: float, b: float, x: float) -> float:
	x = clampf((x - a) / (b - a), 0.0, 1.0)
	return x * x * (3.0 - 2.0 * x)

static func lagodz(x: float) -> float:
	return gladko(0.0, 1.0, x)

# ile drogi do celu pokonać w czasie dt przy szybkości k (niezależnie od liczby klatek)
static func ku(k: float, dt: float) -> float:
	return 1.0 - exp(-dt * k)

static func obrot(a: float, b: float, k: float) -> float:
	return a + angle_difference(a, b) * k

static func roznica(a: float, b: float) -> float:
	return absf(angle_difference(a, b))

static func _hasz(x: float, z: float) -> float:
	var s := sin(x * 127.1 + z * 311.7) * 43758.5453
	return s - floorf(s)

static func szum(x: float, z: float) -> float:
	var i := floorf(x); var j := floorf(z); var u := x - i; var v := z - j
	u = u * u * (3.0 - 2.0 * u); v = v * v * (3.0 - 2.0 * v)
	return lerpf(lerpf(_hasz(i, j), _hasz(i + 1, j), u), lerpf(_hasz(i, j + 1), _hasz(i + 1, j + 1), u), v)

static func fbm(x: float, z: float) -> float:
	return szum(x, z) * 0.55 + szum(x * 2.1 + 9, z * 2.1) * 0.28 + szum(x * 4.3, z * 4.3 + 5) * 0.17

static func mieszaj(a: Array, b: Array, k: float) -> Array:
	var w := []
	for i in a.size(): w.append(a[i] + (b[i] - a[i]) * k)
	return w

# materiał z pliku shadery/<nazwa>.gdshader; ten sam klucz zwraca ten sam materiał
static func material(nazwa: String, par := {}) -> ShaderMaterial:
	var klucz := nazwa + str(par)
	if not _mat.has(klucz):
		var m := ShaderMaterial.new()
		m.shader = load("res://shadery/%s.gdshader" % nazwa)
		for k in par: m.set_shader_parameter(k, par[k])
		_mat[klucz] = m
	return _mat[klucz]

static func siatka(nazwa: String) -> Mesh:
	if not _siatki.has(nazwa):
		var s: Node = (load("res://modele/%s.glb" % nazwa) as PackedScene).instantiate()
		_siatki[nazwa] = (s.find_children("*", "MeshInstance3D", true, false)[0] as MeshInstance3D).mesh
		s.free()
	return _siatki[nazwa]

static func przezroczysty(mat: ShaderMaterial, siatka_: Mesh) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	m.mesh = siatka_; m.material_override = mat
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return m
