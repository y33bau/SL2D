# Dolina Watr: teren, rośliny, potok, kapliczka i watra. Jednostka = około metra.
# Na razie jest tu fragment: start, rozstaj i gaj. Cała mapa (polany i ścieżki) jest w ../gromnica-3d/gra.js (SPOT, WAYS).
class_name Dolina extends Node3D

const POLANY := {"start": [-34.0, 24.0, 6.0], "rozstaj": [-20.0, 14.0, 5.0], "gaj": [-25.0, -5.0, 8.5]}
const SCIEZKI := [["start", "rozstaj", 2.8], ["rozstaj", "gaj", 2.6]]
const X0 := -66.0
const X1 := 14.0
const Z0 := -40.0
const Z1 := 58.0
const KROK := 0.5

var przeszkody: Array = [] # [x, z, promień]
var ogniska: Array = [] # {x, z, h, pali, sila, grzanie, nazwa, swiatlo, poswiata}
var kapliczka: Dictionary
var _nx: int
var _nz: int
var _d := PackedFloat32Array() # odległość od brzegu ścieżki (ujemna = można chodzić)
var _h := PackedFloat32Array()
var _los := RandomNumberGenerator.new()
var _woda: ShaderMaterial

func _init() -> void:
	_los.seed = 20261217
	_teren()
	_potok()
	_budowle()
	_rosliny()

# ===== KSZTAŁT
static func _odcinek(x: float, z: float, a: Array, b: Array) -> float:
	var dx: float = b[0] - a[0]; var dz: float = b[1] - a[1]
	var t := clampf(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0.0, 1.0)
	return Vector2(x - a[0] - dx * t, z - a[1] - dz * t).length()

static func sciezka(x: float, z: float) -> float:
	var d := 99.0
	for s in SCIEZKI: d = minf(d, _odcinek(x, z, POLANY[s[0]], POLANY[s[1]]))
	return d

static func _sd(x: float, z: float) -> float:
	var d := 99.0
	for k in POLANY: d = minf(d, Vector2(x - POLANY[k][0], z - POLANY[k][1]).length() - POLANY[k][2])
	for s in SCIEZKI: d = minf(d, _odcinek(x, z, POLANY[s[0]], POLANY[s[1]]) - s[2])
	return d + (Narz.szum(x * 0.35, z * 0.35) - 0.5) * 2.0

static func potok(x: float) -> float:
	return 20.5 + sin(x * 0.16) * 2.6 + x * 0.08

func _z_siatki(t: PackedFloat32Array, x: float, z: float) -> float:
	var u := clampf((x - X0) / KROK, 0.0, _nx - 1.001); var v := clampf((z - Z0) / KROK, 0.0, _nz - 1.001)
	var i := int(u); var j := int(v); var n := j * _nx + i
	u -= i; v -= j
	return lerpf(lerpf(t[n], t[n + 1], u), lerpf(t[n + _nx], t[n + _nx + 1], u), v)

func brzeg(x: float, z: float) -> float: return _z_siatki(_d, x, z)
func wysokosc(x: float, z: float) -> float: return _z_siatki(_h, x, z)

func spadek(x: float, z: float) -> Vector2:
	var g := Vector2(brzeg(x + 0.3, z) - brzeg(x - 0.3, z), brzeg(x, z + 0.3) - brzeg(x, z - 0.3))
	return g.normalized() if g.length_squared() > 0 else Vector2.RIGHT

func _teren() -> void:
	_nx = int((X1 - X0) / KROK) + 1; _nz = int((Z1 - Z0) / KROK) + 1
	var n := _nx * _nz
	_d.resize(n); _h.resize(n)
	for j in _nz: for i in _nx: _d[j * _nx + i] = _sd(X0 + i * KROK, Z0 + j * KROK)
	for j in _nz: for i in _nx:
		var x := X0 + i * KROK; var z := Z0 + j * KROK; var d := _d[j * _nx + i]
		var h := (Narz.fbm(x * 0.25, z * 0.25) - 0.5) * 0.35
		if d > 0.0:
			# stoki od strony kamery są łagodne, żeby nie zasłaniały Kata
			var g := spadek(x, z); var tyl := Narz.gladko(-0.1, 0.7, -(g.x + g.y) * 0.707)
			h += minf(d * (0.42 + tyl * 1.5), 3.0 + tyl * 5.0) * Narz.gladko(0, 1.2, d) + Narz.gladko(2, 9, d) * (Narz.fbm(x * 0.13, z * 0.13) - 0.3) * 5.0 * (0.45 + tyl * 0.8)
		_h[j * _nx + i] = h - (1.0 - Narz.gladko(0.5, 2.1, absf(z - potok(x)))) * (0.55 + maxf(0.0, h) * 0.85)
	var c1 := _lin("4d4a2a"); var c2 := _lin("7d6638"); var c3 := _lin("5c4a36"); var skala := _lin("4b4953"); var droga := _lin("8a7150"); var popiol := _lin("2c282b"); var mul := _lin("3b3630")
	var pkt := PackedVector3Array(); var nor := PackedVector3Array(); var kol := PackedColorArray(); var idx := PackedInt32Array()
	pkt.resize(n); nor.resize(n); kol.resize(n)
	for j in _nz: for i in _nx:
		var q := j * _nx + i; var x := X0 + i * KROK; var z := Z0 + j * KROK
		var l := _h[j * _nx + maxi(i - 1, 0)]; var r := _h[j * _nx + mini(i + 1, _nx - 1)]; var t := _h[maxi(j - 1, 0) * _nx + i]; var b := _h[mini(j + 1, _nz - 1) * _nx + i]
		pkt[q] = Vector3(x, _h[q], z); nor[q] = Vector3(l - r, 2.0 * KROK, t - b).normalized()
		var s := Narz.fbm(x * 0.5, z * 0.5); var stromo := Vector2(r - l, b - t).length() / (2.0 * KROK)
		var k := c1.lerp(c2, Narz.gladko(0.3, 0.7, s)).lerp(c3, Narz.gladko(0.5, 0.8, Narz.fbm(x * 0.17 + 30, z * 0.17)))
		k = k.lerp(droga, (1.0 - Narz.gladko(0.7, 1.7, sciezka(x, z) + (s - 0.5) * 1.6)) * 0.75).lerp(skala, Narz.gladko(0.7, 1.5, stromo) * 0.9)
		k = k.lerp(popiol, (1.0 - Narz.gladko(1.4, 3.4, Vector2(x - POLANY.gaj[0], z - POLANY.gaj[1]).length() + (s - 0.5) * 2.0)) * 0.85)
		k = k.lerp(mul, (1.0 - Narz.gladko(1, 2.6, absf(z - potok(x)))) * 0.8) * (0.72 + 0.55 * Narz.szum(x * 2.3, z * 2.3))
		k.a = 1.0; kol[q] = k.linear_to_srgb()
		if i < _nx - 1 and j < _nz - 1: idx.append_array([q, q + 1, q + _nx, q + 1, q + _nx + 1, q + _nx])
	var m := _bryla(pkt, nor, kol, idx)
	m.material_override = Narz.material("ziemia", {"faktura": load("res://obrazy/ziemia.png"), "nierownosci": load("res://obrazy/ziemia_n.png")})
	add_child(m)

static func _lin(hex: String) -> Color: return Color(hex).srgb_to_linear()

static func _bryla(pkt: PackedVector3Array, nor: PackedVector3Array, kol: PackedColorArray, idx: PackedInt32Array) -> MeshInstance3D:
	var t := []; t.resize(Mesh.ARRAY_MAX)
	t[Mesh.ARRAY_VERTEX] = pkt
	if nor: t[Mesh.ARRAY_NORMAL] = nor
	if kol: t[Mesh.ARRAY_COLOR] = kol
	t[Mesh.ARRAY_INDEX] = idx
	var a := ArrayMesh.new(); a.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, t)
	var m := MeshInstance3D.new(); m.mesh = a
	return m

func _potok() -> void:
	var p := PackedVector3Array(); var idx := PackedInt32Array()
	for i in int(X1 - X0) + 1:
		var x := X0 + i
		for o in [-1.9, 1.9]: p.append(Vector3(x, -0.27, potok(x) + o))
		if i < int(X1 - X0): idx.append_array([i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3])
	var m := _bryla(p, PackedVector3Array(), PackedColorArray(), idx)
	_woda = Narz.material("woda"); m.material_override = _woda
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(m)

# ===== RZECZY NA ZIEMI. Lista: [x, z, skala, obrót]. Dzielimy je na kwadraty, żeby karta rysowała tylko te w kadrze.
func postaw(nazwa: String, lista: Array, mat: ShaderMaterial, cien := true) -> void:
	var czesci := {}
	for e in lista:
		var k := Vector2i(floori(e[0] / 16.0), floori(e[1] / 16.0))
		if not czesci.has(k): czesci[k] = []
		czesci[k].append(e)
	for k in czesci:
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = Narz.siatka("o_" + nazwa); mm.instance_count = czesci[k].size()
		for i in mm.instance_count:
			var e: Array = czesci[k][i]
			mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, e[3]).scaled(Vector3.ONE * float(e[2])), Vector3(e[0], wysokosc(e[0], e[1]) - (0.075 if nazwa == "pebble" else 0.04), e[1])))
		var m := MultiMeshInstance3D.new(); m.multimesh = mm; m.material_override = mat; m.extra_cull_margin = 1.0
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if cien else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(m)

func _r(a := 0.0, b := 1.0) -> float: return _los.randf_range(a, b)

func _rosliny() -> void:
	var l := {}
	for k in ["fir", "fir2", "beech", "beech2", "dead", "rock", "slab", "bush", "stump", "grass", "grass2", "fern", "stone", "pebble", "leaves", "reed"]: l[k] = []
	var zajete: Array[Vector3] = []
	for p in przeszkody: zajete.append(Vector3(p[0], p[1], p[2]))
	for i in 4600:
		var x := _r(X0 + 2, X1 - 2); var z := _r(Z0 + 2, Z1 - 2); var d := brzeg(x, z)
		if d < 0.9 or d > 15 or absf(z - potok(x)) < 2.4: continue
		var wolne := true
		for t in zajete:
			if absf(t.x - x) < t.z + 1 and Vector2(t.x - x, t.y - z).length() <= t.z + 1: wolne = false; break
		if not wolne: continue
		# czy drzewo w tym miejscu zasłoniłoby kamerze ścieżkę za sobą
		var przod := false; var t := 1.0; var m := 5.0 + wysokosc(x, z)
		while t < m and not przod:
			przod = brzeg(x - t * 0.606, z - t * 0.795) < -0.2 or brzeg(x - t * 0.707, z - t * 0.707) < -0.2; t += 0.7
		var s := _r(0.8, 1.35); var b := Narz.fbm(x * 0.08 + 3, z * 0.08); var q := _r(); var a := _r(0, TAU)
		if przod:
			if d > 5 and _r() < 0.5: continue
			if q < (0.45 if d < 3 else 0.2): l.bush.append([x, z, s * 0.85, a]); zajete.append(Vector3(x, z, 0.4))
			elif q < 0.62 and d > 1.6: l.rock.append([x, z, s * 0.8, a]); zajete.append(Vector3(x, z, 0.7))
			elif q < 0.7: l.stump.append([x, z, s, a])
			else: l.fern.append([x, z, s * 1.1, a])
			continue
		zajete.append(Vector3(x, z, 0.75 if d < 4 else 0.35))
		if q < 0.07: l.rock.append([x, z, s * 1.5, a])
		elif q < 0.13: l.slab.append([x, z, s * 1.35, _r(0.4, 1.2)])
		elif q < 0.2: l.bush.append([x, z, s * 1.2, a])
		elif z < -18 and q < 0.5: l.dead.append([x, z, s, a])
		elif b > 0.56: (l.beech if q < 0.6 else l.beech2).append([x, z, s * 1.05, a if q < 0.6 else _r(-0.45, 0.45)])
		else: (l.fir if q < 0.6 else l.fir2).append([x, z, s, a])
	for e in [[-29, 3, "beech"], [-19, -9, "fir"], [-31, -6, "dead"], [-16, 17.6, "rock"], [-28, 20, "fir2"]]:
		l[e[2]].append([float(e[0]), float(e[1]), _r(1, 1.25), _r(0, TAU)]); przeszkody.append([float(e[0]), float(e[1]), 0.95 if e[2] == "rock" else 0.45])
	for i in 26000:
		var x := _r(X0 + 2, X1 - 2); var z := _r(Z0 + 2, Z1 - 2); var d := brzeg(x, z)
		if d > 9 or d > 3 and _r() < (d - 3) / 7 or absf(z - potok(x)) < 1.75 or Vector2(x - POLANY.gaj[0], z - POLANY.gaj[1]).length() < 2.2: continue
		if sciezka(x, z) < _r(1.25, 1.95):
			if _r() < 0.07: l.pebble.append([x, z, _r(0.8, 1.6), _r(0, TAU)])
			continue
		if Narz.fbm(x * 0.3 + 7, z * 0.3) < 0.4 and _r() < 0.6: continue
		var q := _r(); var skraj := Narz.gladko(-2.5, 0.5, d); var a := _r(0, TAU)
		if q < 0.62 - skraj * 0.12: l.grass.append([x, z, _r(0.75, 1.35) + skraj * 0.25, a])
		elif q < 0.94: l.grass2.append([x, z, _r(0.65, 1.15) + skraj * 0.35, a])
		elif q < 0.975: l.fern.append([x, z, _r(0.7, 1.2), a])
		else: l.stone.append([x, z, _r(0.6, 1.6), a])
	for e in l.beech + l.beech2: # liście pod bukami
		if brzeg(e[0], e[1]) < 4: for i in 9:
			var a := _r(0, TAU); var r := _r(0.4, 3.6); var x: float = e[0] + cos(a) * r; var z: float = e[1] + sin(a) * r
			if brzeg(x, z) < 0.4 and absf(z - potok(x)) > 2: l.leaves.append([x, z, _r(0.8, 1.4), _r(0, TAU)])
	for i in 330: # brzegi potoku
		var x := _r(X0 + 2, X1 - 2); var e := (-1.0 if _r() < 0.5 else 1.0) * _r(1.45, 2.2); var z := potok(x) + e
		if sciezka(x, z) < 1.6 and _r() < 0.75: continue
		var q := _r(); var a := _r(0, TAU)
		if q < 0.5: l.stone.append([x, z, _r(0.9, 2), a])
		elif q < 0.86 and absf(e) > 1.6: l.reed.append([x, z, _r(0.7, 1.2), a])
		else: l.grass2.append([x, z, _r(0.9, 1.3), a])
	var lisc := Narz.material("swiat", {"wiatr": 1.0}); var twarde := Narz.material("swiat"); var drobne := Narz.material("swiat", {"ciecie": false}); var trawa := Narz.material("trawa")
	for k in l:
		if k in ["fir", "fir2", "beech", "beech2", "bush"]: postaw(k, l[k], lisc)
		elif k in ["grass", "grass2", "fern", "reed"]: postaw(k, l[k], trawa, false)
		elif k == "pebble": postaw(k, l[k], Narz.material("swiat", {"ciecie": false, "jasnosc": 2.1}), false)
		elif k in ["stone", "leaves"]: postaw(k, l[k], drobne, false)
		else: postaw(k, l[k], twarde)

func _budowle() -> void:
	var twarde := Narz.material("swiat", {"ciecie": false})
	postaw("fence", [[-31.5, -9.0, 1.0, 0.3], [-18.0, -1.0, 1.0, 1.1]], twarde)
	postaw("cross", [[-36.5, 20.5, 1.0, 0.8]], twarde)
	postaw("shrine", [[-35.5, 22.5, 1.1, 0.785]], twarde)
	postaw("watra", [[POLANY.gaj[0], POLANY.gaj[1], 1.1, 1.0]], twarde)
	przeszkody.append_array([[-31.5, -9.0, 0.9], [-18.0, -1.0, 0.9], [-36.5, 20.5, 0.4], [-35.5, 22.5, 0.9], [POLANY.gaj[0], POLANY.gaj[1], 1.05]])
	kapliczka = _ogien(-35.2, 22.8, wysokosc(-35.5, 22.5) + 2.2, "", false)
	kapliczka.pali = true
	ogniska.append(_ogien(POLANY.gaj[0], POLANY.gaj[1], wysokosc(POLANY.gaj[0], POLANY.gaj[1]) + 0.7, "Watra w gaju", true))

func _ogien(x: float, z: float, h: float, nazwa: String, cien: bool) -> Dictionary:
	var s := OmniLight3D.new(); s.light_color = Color("ff8f3d"); s.omni_range = 17; s.omni_attenuation = 1.4; s.light_energy = 0
	s.position = Vector3(x, h + 1.2, z) if nazwa else Vector3(x + 0.75, h - 0.1, z + 0.75); s.shadow_enabled = cien; s.light_size = 0.25; s.shadow_bias = 0.05; s.light_volumetric_fog_energy = 1.5
	add_child(s)
	var p := Narz.przezroczysty(Narz.material("poswiata"), Efekty.kwadrat()); p.position = Vector3(x, h, z); add_child(p)
	p.set_instance_shader_parameter("kolor", Color("ff8b35"))
	var pl: Array = []
	if nazwa: for i in 3:
		var q := QuadMesh.new(); q.size = Vector2(1.9, 2.5) * [1.0, 0.7, 0.62][i]; q.center_offset = Vector3(0, q.size.y * 0.5, 0)
		var m := Narz.przezroczysty(Narz.material("plomien"), q); m.position = Vector3(x + [0.0, 0.3, -0.28][i], h - 0.65, z + [0.0, -0.25, 0.2][i]); m.extra_cull_margin = 2; m.set_instance_shader_parameter("ziarno", i * 1.7 + 0.3); add_child(m); pl.append(m)
	return {"plomienie": pl, "x": x, "z": z, "h": h, "pali": false, "sila": 0.0, "grzanie": 0.0, "nazwa": nazwa, "swiatlo": s, "poswiata": p}

func zgas() -> void:
	for o in ogniska: o.pali = false; o.grzanie = 0.0

# wywoływane co klatkę: migotanie ognia
func klatka(dt: float, czas: float, kat: Vector2, ef: Efekty) -> void:
	for o in [kapliczka] + ogniska:
		var male: bool = o.nazwa == ""
		o.sila += ((1.0 if o.pali else o.grzanie * 0.4) - o.sila) * Narz.ku(4, dt)
		var f: float = o.sila * (1 + 0.1 * sin(czas * 11 + o.x) + 0.07 * sin(czas * 23 + o.z))
		o.swiatlo.light_energy = f * (15.0 if male else 85.0) / PI; o.swiatlo.visible = f > 0.01
		o.poswiata.visible = f > 0.01; o.poswiata.scale = Vector3.ONE * maxf(0.01, f * (1.5 if male else 5.2))
		for p in o.plomienie: p.visible = o.sila > 0.03; p.set_instance_shader_parameter("sila", o.sila)
		if male or Vector2(o.x, o.z).distance_to(kat) > 26: continue
		if o.sila > 0.5:
			if randf() < dt * 16:
				var a := randf() * TAU; var r := randf() * 0.45
				ef.iskra(Vector3(o.x + cos(a) * r, o.h - 0.15, o.z + sin(a) * r), Vector3(randf_range(-0.25, 0.25), randf_range(1.8, 3.6), randf_range(-0.25, 0.25)), randf_range(0.5, 0.9), 0.4, Efekty.ZOLTY if randf() < 0.35 else Efekty.OGIEN, 0.75, 0.0, -0.6)
			if randf() < dt * 7: ef.iskra(Vector3(o.x, o.h + 0.5, o.z), Vector3(randf_range(-0.7, 0.9), randf_range(2, 4), randf_range(-0.7, 0.7)), randf_range(1, 2), 0.07, Efekty.ZOLTY, 1.0)
		elif not o.pali and randf() < dt * 4: ef.dym(Vector3(o.x, o.h, o.z), Vector3(0.15, 0.8, 0), 3, 0.5, Color(0.2, 0.22, 0.28), 0.35, 2.5)
	var w: Dictionary = ogniska[0]
	_woda.set_shader_parameter("ogien", Vector4(w.x, w.z, w.sila, 0))
