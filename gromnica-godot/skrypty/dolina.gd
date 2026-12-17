# Dolina Watr: teren, rośliny, potok, kapliczka i watra. Jednostka = około metra.
# Polany i ścieżki to miejsca, po których można chodzić. Wszystko poza nimi to stoki.
class_name Dolina extends Node3D

const POLANY := {"start": [-34.0, 24.0, 6.0], "rozstaj": [-20.0, 14.0, 5.0], "gaj": [-25.0, -5.0, 8.5], "potok": [2.0, 17.0, 9.0], "kolyba": [22.0, 0.0, 8.5], "srodek": [-3.0, 0.0, 6.0], "brama": [3.0, -13.0, 3.2], "jar": [8.0, -22.0, 2.6], "krag": [16.0, -35.0, 12.5], "mogila": [38.0, 12.0, 4.0]}
const SCIEZKI := [["start", "rozstaj", 2.8], ["rozstaj", "gaj", 2.6], ["rozstaj", "potok", 2.8], ["gaj", "srodek", 2.6], ["potok", "srodek", 2.6], ["potok", "kolyba", 2.8], ["kolyba", "srodek", 2.6], ["srodek", "brama", 2.8], ["brama", "jar", 2.4], ["jar", "krag", 2.6], ["kolyba", "mogila", 2.0]]
const WATRY := [["gaj", "Watra w gaju"], ["potok", "Watra nad potokiem"], ["kolyba", "Watra przy kolibach"]]
const KRAG := Vector2(16, -35) # arena Czuhajstra
const SWIECA := Vector2(39.2, 11.4)
const X0 := -66.0
const X1 := 66.0
const Z0 := -72.0
const Z1 := 58.0
const KROK := 0.5

var przeszkody: Array = [] # [x, z, promień]
var ogniska: Array = [] # {x, z, h, pali, sila, grzanie, nazwa, swiatlo, poswiata}
var kapliczka: Dictionary
var ciernie := 1.0 # 1 = brama zarośnięta, 0 = spalona
var zapora := 0.0 # korzenie zamykające arenę w czasie walki z bossem
var swieca := Node3D.new(); var _swieca_blask: MeshInstance3D
var _brama_ogien: Array[MeshInstance3D] = []; var _brama_swiatlo := OmniLight3D.new(); var _smuga_ksiezyca := SpotLight3D.new()
var _brama: Array[MeshInstance3D] = []; var _zapora: Array[MeshInstance3D] = []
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
	_d = _rzedami(func(j: int) -> PackedFloat32Array:
		var w := PackedFloat32Array(); w.resize(_nx)
		for i in _nx: w[i] = _sd(X0 + i * KROK, Z0 + j * KROK)
		return w)
	_h = _rzedami(_rzad_wysokosci)
	for i in 3: _h = _rzedami(_rzad_wygladzony) # zaokrągla ostre grzbiety między ścieżkami
	_siatka_terenu()

# liczy rzędy siatki na wszystkich rdzeniach procesora
func _rzedami(f: Callable) -> PackedFloat32Array:
	var rzedy := []; rzedy.resize(_nz)
	var id := WorkerThreadPool.add_group_task(func(j: int) -> void: rzedy[j] = f.call(j), _nz, -1, true)
	WorkerThreadPool.wait_for_group_task_completion(id)
	var w := PackedFloat32Array()
	for r: PackedFloat32Array in rzedy: w.append_array(r)
	return w

func _rzad_wysokosci(j: int) -> PackedFloat32Array:
	var w := PackedFloat32Array(); w.resize(_nx)
	for i in _nx:
		var x := X0 + i * KROK; var z := Z0 + j * KROK; var d := _d[j * _nx + i]
		var h := (Narz.fbm(x * 0.25, z * 0.25) - 0.5) * 0.35
		if d > 0.0:
			# stoki od strony kamery są łagodne, żeby nie zasłaniały Kata
			var g := spadek(x, z); var tyl := Narz.gladko(-0.1, 0.7, -(g.x + g.y) * 0.707)
			h += minf(d * (0.42 + tyl * 1.5), 3.0 + tyl * 5.0) * Narz.gladko(0, 1.2, d) + Narz.gladko(2, 9, d) * (Narz.fbm(x * 0.13, z * 0.13) - 0.3) * 5.0 * (0.45 + tyl * 0.8)
		w[i] = h - (1.0 - Narz.gladko(0.5, 2.1, absf(z - potok(x)))) * (0.55 + maxf(0.0, h) * 0.85)
	return w

func _rzad_wygladzony(j: int) -> PackedFloat32Array:
	var w := PackedFloat32Array(); w.resize(_nx)
	for i in _nx:
		var q := j * _nx + i; var x := X0 + i * KROK; var z := Z0 + j * KROK
		var ile := Narz.gladko(0.4, 2.2, _d[q]) * Narz.gladko(2.0, 4.0, absf(z - potok(x))) # dno doliny i potok bez zmian
		if ile <= 0 or i < 2 or j < 2 or i > _nx - 3 or j > _nz - 3: w[i] = _h[q]; continue
		var s := 0.0
		for a in range(-2, 3): for b in range(-2, 3): s += _h[q + a * _nx + b]
		w[i] = lerpf(_h[q], s / 25.0, ile)
	return w

func _siatka_terenu() -> void:
	var n := _nx * _nz
	var c1 := _lin("4d4a2a"); var c2 := _lin("7d6638"); var c3 := _lin("5c4a36"); var skala := _lin("4b4953"); var droga := _lin("8a7150"); var popiol := _lin("2c282b"); var mul := _lin("3b3630")
	var pkt := PackedVector3Array(); var nor := PackedVector3Array(); var kol := PackedColorArray(); var idx := PackedInt32Array()
	pkt.resize(n); nor.resize(n); kol.resize(n)
	var barwy := []; barwy.resize(_nz)
	var licz := func(j: int) -> void:
		var w := PackedColorArray(); w.resize(_nx)
		for i in _nx:
			var q := j * _nx + i; var x := X0 + i * KROK; var z := Z0 + j * KROK
			var stromo := Vector2(_h[j * _nx + mini(i + 1, _nx - 1)] - _h[j * _nx + maxi(i - 1, 0)], _h[mini(j + 1, _nz - 1) * _nx + i] - _h[maxi(j - 1, 0) * _nx + i]).length() / (2.0 * KROK)
			var s := Narz.fbm(x * 0.5, z * 0.5)
			var k := c1.lerp(c2, Narz.gladko(0.3, 0.7, s)).lerp(c3, Narz.gladko(0.5, 0.8, Narz.fbm(x * 0.17 + 30, z * 0.17)))
			k = k.lerp(droga, (1.0 - Narz.gladko(0.7, 1.7, sciezka(x, z) + (s - 0.5) * 1.6)) * 0.75).lerp(skala, Narz.gladko(0.7, 1.5, stromo) * 0.9)
			for o in WATRY: k = k.lerp(popiol, (1.0 - Narz.gladko(1.4, 3.4, Vector2(x - POLANY[o[0]][0], z - POLANY[o[0]][1]).length() + (s - 0.5) * 2.0)) * 0.85)
			k = k.lerp(popiol, (1.0 - Narz.gladko(9, 12.5, Vector2(x, z).distance_to(KRAG) + (s - 0.5) * 4.0)) * 0.45)
			k = k.lerp(mul, (1.0 - Narz.gladko(1, 2.6, absf(z - potok(x)))) * 0.8) * (0.72 + 0.55 * Narz.szum(x * 2.3, z * 2.3))
			k.a = 1.0; w[i] = k.linear_to_srgb()
		barwy[j] = w
	WorkerThreadPool.wait_for_group_task_completion(WorkerThreadPool.add_group_task(licz, _nz, -1, true))
	kol.clear()
	for w: PackedColorArray in barwy: kol.append_array(w)
	for j in _nz: for i in _nx:
		var q := j * _nx + i; var x := X0 + i * KROK; var z := Z0 + j * KROK
		var l := _h[j * _nx + maxi(i - 1, 0)]; var r := _h[j * _nx + mini(i + 1, _nx - 1)]; var t := _h[maxi(j - 1, 0) * _nx + i]; var b := _h[mini(j + 1, _nz - 1) * _nx + i]
		pkt[q] = Vector3(x, _h[q], z); nor[q] = Vector3(l - r, 2.0 * KROK, t - b).normalized()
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
			mm.set_instance_transform(i, _ustaw(nazwa, e))
		var m := MultiMeshInstance3D.new(); m.multimesh = mm; m.material_override = mat; m.extra_cull_margin = 1.0
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if cien else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(m)

# promień podstawy: na stoku rzecz wchodzi w ziemię tak, żeby jej dolny brzeg nie wisiał
const PODSTAWA := {"rock": 0.75, "slab": 0.6, "stump": 0.4, "bush": 0.35, "fir": 0.3, "fir2": 0.3, "beech": 0.35, "beech2": 0.35, "dead": 0.3, "stone": 0.2}
func _ustaw(nazwa: String, e: Array) -> Transform3D:
	var x: float = e[0]; var z: float = e[1]; var sk: float = e[2]; var h := wysokosc(x, z); var r: float = PODSTAWA.get(nazwa, 0.0) * sk
	var b := Basis(Vector3.UP, e[3])
	if nazwa in ["rock", "stone", "pebble", "leaves"]: # kamienie i liście leżą równo ze zboczem
		var n := Vector3(wysokosc(x - 0.5, z) - wysokosc(x + 0.5, z), 1.0, wysokosc(x, z - 0.5) - wysokosc(x, z + 0.5)).normalized()
		b = Basis(Quaternion(Vector3.UP, Vector3.UP.slerp(n, 0.85))) * b; r *= 0.35
	if r > 0: for i in 6: h = minf(h, wysokosc(x + cos(i * PI / 3) * r, z + sin(i * PI / 3) * r))
	return Transform3D(b.scaled(Vector3.ONE * sk), Vector3(x, h - (0.075 if nazwa == "pebble" else 0.04), z))

func _r(a := 0.0, b := 1.0) -> float: return _los.randf_range(a, b)

func _rosliny() -> void:
	var l := {}
	for k in ["fir", "fir2", "beech", "beech2", "dead", "rock", "slab", "bush", "stump", "grass", "grass2", "fern", "stone", "pebble", "leaves", "reed"]: l[k] = []
	# zajęte miejsca w kratkach 4 x 4 m, żeby szybko sprawdzić sąsiadów
	var zajete := {}
	var zajmij := func(x: float, z: float, r: float) -> void:
		var k := Vector2i(floori(x / 4), floori(z / 4))
		if not zajete.has(k): zajete[k] = []
		zajete[k].append(Vector3(x, z, r))
	for p in przeszkody: zajmij.call(p[0], p[1], p[2])
	for i in 10000:
		var x := _r(X0 + 2, X1 - 2); var z := _r(Z0 + 2, Z1 - 2); var d := brzeg(x, z)
		if d < 0.9 or d > 15 or absf(z - potok(x)) < 2.4: continue
		var wolne := true
		for a in range(-1, 2): for b in range(-1, 2):
			for t: Vector3 in zajete.get(Vector2i(floori(x / 4) + a, floori(z / 4) + b), []):
				if Vector2(t.x - x, t.y - z).length() <= t.z + 1: wolne = false
		if not wolne: continue
		# czy drzewo w tym miejscu zasłoniłoby kamerze ścieżkę za sobą
		var przod := false; var t := 1.0; var m := 5.0 + wysokosc(x, z)
		while t < m and not przod:
			przod = brzeg(x - t * 0.606, z - t * 0.795) < -0.2 or brzeg(x - t * 0.707, z - t * 0.707) < -0.2; t += 0.7
		var s := _r(0.8, 1.35); var b := Narz.fbm(x * 0.08 + 3, z * 0.08); var q := _r(); var a := _r(0, TAU)
		if przod:
			if d > 5 and _r() < 0.5: continue
			if q < (0.45 if d < 3 else 0.2): l.bush.append([x, z, s * 0.85, a]); zajmij.call(x, z, 0.4)
			elif q < 0.62 and d > 1.6: l.rock.append([x, z, s * 0.8, a]); zajmij.call(x, z, 0.7)
			elif q < 0.7: l.stump.append([x, z, s, a])
			else: l.fern.append([x, z, s * 1.1, a])
			continue
		zajmij.call(x, z, 0.75 if d < 4 else 0.35)
		if q < 0.07: l.rock.append([x, z, s * 1.5, a])
		elif q < 0.13: l.slab.append([x, z, s * 1.35, _r(0.4, 1.2)])
		elif q < 0.2: l.bush.append([x, z, s * 1.2, a])
		elif z < -18 and q < 0.5: l.dead.append([x, z, s, a])
		elif b > 0.56: (l.beech if q < 0.6 else l.beech2).append([x, z, s * 1.05, a if q < 0.6 else _r(-0.45, 0.45)])
		else: (l.fir if q < 0.6 else l.fir2).append([x, z, s, a])
	for e in [[-29, 3, "beech"], [-19, -9, "fir"], [-31, -6, "dead"], [-5, 12, "beech"], [9, 11, "beech2"], [16, -5.5, "fir"], [27.5, 5, "beech"], [-7, -3, "dead"], [1, 4.4, "rock"], [-16, 17.6, "rock"], [-28, 20, "fir2"], [7, 24, "rock"], [25, -5.5, "rock"], [9, -41, "rock"], [25, -29, "rock"], [23, -42, "dead"], [7, -32, "dead"]]:
		l[e[2]].append([float(e[0]), float(e[1]), _r(1, 1.25), _r(0, TAU)]); przeszkody.append([float(e[0]), float(e[1]), 0.95 if e[2] == "rock" else 0.45])
	for i in 57000:
		var x := _r(X0 + 2, X1 - 2); var z := _r(Z0 + 2, Z1 - 2); var d := brzeg(x, z)
		if d > 9 or d > 3 and _r() < (d - 3) / 7 or absf(z - potok(x)) < 1.75 or WATRY.any(func(o: Array) -> bool: return Vector2(x - POLANY[o[0]][0], z - POLANY[o[0]][1]).length() < 2.2): continue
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
	for i in 540: # brzegi potoku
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
	postaw("fence", [[15.8, 3.8, 1.0, 0.9], [14.6, 1.6, 1.0, 1.4], [-31.5, -9.0, 1.0, 0.3], [-18.0, -1.0, 1.0, 1.1]], twarde)
	postaw("cross", [[38.5, 10.6, 1.0, 0.7], [41.0, 11.2, 0.9, 0.5], [-36.5, 20.5, 1.0, 0.8], [5.0, -9.5, 0.9, 0.6]], twarde)
	postaw("hut", [[18.2, -4.4, 1.1, 0.5], [26.8, -2.2, 0.97, -0.7]], Narz.material("swiat"))
	postaw("kiln", [[22.4, -6.6, 0.95, 0.4]], Narz.material("swiat")); postaw("logs", [[14.6, -2.6, 0.85, 1.1]], twarde)
	postaw("shrine", [[-35.5, 22.5, 1.1, 0.785]], twarde)
	postaw("watra", WATRY.map(func(o: Array) -> Array: return [POLANY[o[0]][0], POLANY[o[0]][1], 1.1, 1.0]), twarde)
	przeszkody.append_array([[-31.5, -9.0, 0.9], [-18.0, -1.0, 0.9], [15.8, 3.8, 0.9], [14.6, 1.6, 0.9], [-36.5, 20.5, 0.4], [38.5, 10.6, 0.4], [41.0, 11.2, 0.4], [5.0, -9.5, 0.4], [-35.5, 22.5, 0.9], [18.2, -4.4, 1.7], [26.8, -2.2, 1.6], [22.4, -6.6, 1.5], [14.6, -2.6, 0.95]])
	kapliczka = _ogien(-35.2, 22.8, wysokosc(-35.5, 22.5) + 2.2, "", false)
	kapliczka.pali = true
	for o in WATRY:
		var p: Array = POLANY[o[0]]; przeszkody.append([p[0], p[1], 1.05]); ogniska.append(_ogien(p[0], p[1], wysokosc(p[0], p[1]) + 0.7, o[1], true))
	# ciernie w bramie do jaru
	for i in range(-2, 3): _brama.append(_korzen("o_thorn", 3.2 + i * 1.35, -13.2 + i * 0.55, -0.4 + i * 0.2))
	for i in _brama.size():
		var q := QuadMesh.new(); q.size = Vector2(1.5, 2.9); q.center_offset = Vector3(0, 1.45, 0)
		var m := Narz.przezroczysty(Narz.material("plomien"), q); m.position = _brama[i].position + Vector3(0.15, 0.2, 0.15); m.extra_cull_margin = 2; m.set_instance_shader_parameter("ziarno", i * 2.3 + 0.7); add_child(m); _brama_ogien.append(m)
	_brama_swiatlo.light_color = Color("ff8f3d"); _brama_swiatlo.omni_range = 15; _brama_swiatlo.omni_attenuation = 1.4; _brama_swiatlo.position = Vector3(3.6, wysokosc(3.2, -13.2) + 2.2, -12.6); _brama_swiatlo.light_volumetric_fog_energy = 1.5; add_child(_brama_swiatlo)
	# chłodna poświata nad areną Czuhajstra, żeby było widać jego sylwetkę
	_smuga_ksiezyca.light_color = Color("93a6e6"); _smuga_ksiezyca.spot_range = 34; _smuga_ksiezyca.spot_angle = 34; _smuga_ksiezyca.spot_angle_attenuation = 0.7; _smuga_ksiezyca.spot_attenuation = 0.4; _smuga_ksiezyca.shadow_enabled = true; _smuga_ksiezyca.shadow_bias = 0.06; _smuga_ksiezyca.light_size = 0.4; _smuga_ksiezyca.light_volumetric_fog_energy = 0.8; add_child(_smuga_ksiezyca)
	_smuga_ksiezyca.look_at_from_position(Vector3(KRAG.x - 9, 19, KRAG.y - 3), Vector3(KRAG.x, 0, KRAG.y))
	# korzenie, które zamykają wejście na arenę
	for i in range(-3, 4):
		var v := Vector2(-8, 13).normalized().rotated(i * 0.105) * 12.9 + KRAG; _zapora.append(_korzen("o_thorn", v.x, v.y, i * 0.8))
	# świeca na cudzej mogile
	var c := Narz.przezroczysty(Narz.material("zar"), CylinderMesh.new()); (c.mesh as CylinderMesh).top_radius = 0.07; (c.mesh as CylinderMesh).bottom_radius = 0.08; (c.mesh as CylinderMesh).height = 0.5; c.position.y = 0.25; c.set_instance_shader_parameter("kolor", Color("b89a68")); c.set_instance_shader_parameter("moc", 0.8)
	var f := Narz.przezroczysty(Narz.material("plomien"), QuadMesh.new()); (f.mesh as QuadMesh).size = Vector2(0.32, 0.55); (f.mesh as QuadMesh).center_offset = Vector3(0, 0.27, 0); f.position.y = 0.46
	var sw := OmniLight3D.new(); sw.light_color = Color("ffb050"); sw.light_energy = 2.2; sw.omni_range = 5; sw.position.y = 0.9
	_swieca_blask = Narz.przezroczysty(Narz.material("poswiata"), Efekty.kwadrat()); _swieca_blask.position.y = 0.6; _swieca_blask.set_instance_shader_parameter("kolor", Color("ffb050"))
	for w: Node3D in [c, f, sw, _swieca_blask]: swieca.add_child(w)
	swieca.position = Vector3(SWIECA.x, wysokosc(SWIECA.x, SWIECA.y), SWIECA.y); add_child(swieca)

func _korzen(nazwa: String, x: float, z: float, obrot: float) -> MeshInstance3D:
	var m := MeshInstance3D.new(); m.mesh = Narz.siatka(nazwa); m.material_override = Narz.material("swiat"); m.position = Vector3(x, wysokosc(x, z) - 0.1, z); m.rotation.y = obrot; m.scale = Vector3.ONE * 1.15; add_child(m); return m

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
	ciernie = 1.0; zapora = 0.0; swieca.visible = true

# wywoływane co klatkę: migotanie ognia
func klatka(dt: float, czas: float, kat: Vector2, ef: Efekty, przygas: float) -> void:
	for o in [kapliczka] + ogniska:
		var male: bool = o.nazwa == ""
		o.sila += ((1.0 - przygas * 0.8 if o.pali else o.grzanie * 0.4) - o.sila) * Narz.ku(4, dt)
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
	var plonie := minf(1, sin(PI * pow(1 - ciernie, 0.7)) * 1.3) if ciernie > 0 and ciernie < 1 else 0.0
	_brama_swiatlo.visible = plonie > 0.02; _brama_swiatlo.light_energy = plonie * 26 * (1 + 0.12 * sin(czas * 17))
	_smuga_ksiezyca.visible = kat.distance_to(KRAG) < 32; _smuga_ksiezyca.light_energy = 2.4 * (1 - przygas * 0.9)
	for i in _brama.size():
		var m := _brama[i]; m.visible = ciernie > 0; m.scale.y = 1.15 * maxf(0.02, ciernie); m.set_instance_shader_parameter("zar", Vector3(2.4, 0.55, 0.06) * plonie)
		_brama_ogien[i].visible = plonie > 0.02; _brama_ogien[i].set_instance_shader_parameter("sila", plonie)
		if ciernie > 0 and ciernie < 1 and randf() < dt * 14: ef.iskra(m.position + Vector3(randf() - 0.5, randf() * 2.5 * ciernie, randf() - 0.5), Vector3(0, randf_range(2, 4), 0), 0.9, 0.35, Efekty.OGIEN)
	for m in _zapora: m.visible = zapora > 0.01; m.scale.y = maxf(0.02, zapora) * 1.05
	_swieca_blask.scale = Vector3.ONE * (2.2 + 0.3 * sin(czas * 9))
	var w: Dictionary = ogniska[1]
	_woda.set_shader_parameter("ogien", Vector4(w.x, w.z, w.sila, 0))
