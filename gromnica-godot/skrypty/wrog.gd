# Wrogowie. Na razie Błędnik. Liczby z ../gromnica-3d/gra.js (DEF), animacja z wrogowie.js (poseRoots).
class_name Wrog extends Node3D

const DANE := {
	"bladnik": {"nazwa": "Błędnik", "hp": 70, "v": 3.7, "r": 0.4, "h": 1.9, "postura": 28, "ciosy": [{"k": "skok", "min": 0, "max": 4.4, "wind": 0.6, "act": 0.28, "rec": 0.85, "dmg": 18, "luk": 1.3, "r": 2.1, "wypad": 11}]},
}
const PEDY := [[0.5, 0.25, 0], [0.55, -0.25, 0], [0.8, 0, 0], [0.15, 0.12, 0], [0.2, -0.16, 0], [-0.35, 0.45, 1], [-0.35, -0.45, -1], [1.1, 0.5, 0], [1, -0.4, 0]] # obrót początkowy x, z; czy przedni
const BIODRA := 1.35

var gra: Gra
var rodzaj: String; var def: Dictionary
var sz: Szkielet
var ognisko # słownik ogniska, którego pilnuje
var x0: float; var z0: float; var x: float; var z: float; var a := 0.8
var hp: float; var mrok: float; var mrok0: float
var stan := "czeka"; var t := 0.0; var gotow := 0.6; var zrobil := false
var blysk := 0.0; var pasek_t := 0.0; var postura := 0.0; var ruch := 0.0
var cios: Dictionary
var _znak: MeshInstance3D; var _pasek: MeshInstance3D; var _blask: MeshInstance3D
var _cien: Decal; var _lx: float; var _lz: float

func _init(g: Gra, rodzaj_: String, px: float, pz: float, mrok_: float, ognisko_) -> void:
	gra = g; rodzaj = rodzaj_; def = DANE[rodzaj]; x0 = px; z0 = pz; mrok0 = mrok_; ognisko = ognisko_
	sz = Szkielet.new(rodzaj); add_child(sz)
	var q := QuadMesh.new(); q.size = Vector2(1.5, 0.14); _pasek = Narz.przezroczysty(Narz.material("pasek"), q); _pasek.sorting_offset = 20; g.add_child(_pasek)
	_blask = g.efekty.poswiata(Color("59e8cf"), 1, 0.4)
	_cien = g.efekty.cien(0.9)
	od_nowa()

func od_nowa() -> void:
	_usun_znak(); x = x0; z = z0; _lx = x; _lz = z; hp = def.hp; mrok = 0.0 if ognisko and ognisko.pali else mrok0; _do("czeka"); blysk = 0; gotow = 0.6; pasek_t = 0; visible = true; scale = Vector3.ONE * 1.15

func zyje() -> bool: return stan != "martwy" and stan != "znikl"
func _do(s: String) -> void: stan = s; t = 0; zrobil = false
func _usun_znak() -> void:
	if _znak: gra.efekty.usun_znak(_znak); _znak = null
func _y() -> float: return gra.dolina.wysokosc(x, z)
func _wokol(r: float, h: float) -> Vector3: return Vector3(x + (randf() - 0.5) * r * 2, _y() + randf() * h, z + (randf() - 0.5) * r * 2)
func _losowo(v: float) -> float: return (randf() - 0.5) * v

func obudz() -> void: _do("idzie"); gra.dzwiek.graj("growl1", 0.6, 1.4); gotow = 0.7

func oberwij(ile: float) -> void:
	var ciemny := mrok > 0.35; var d := roundf(ile * (0.18 if ciemny else (1.25 if stan == "dochodzi" else 1.0)))
	hp -= d; blysk = 0.12; pasek_t = 3
	if stan == "czeka": obudz()
	gra.stop = 0.02 if ciemny else 0.05; gra.wstrzas = maxf(gra.wstrzas, 0.06 if ciemny else 0.16)
	var s := Vector3(x, _y() + def.h * 0.55, z)
	if ciemny:
		gra.dzwiek.graj("hit1", 0.35, 0.6)
		for i in 9: gra.efekty.dym(s, Vector3(_losowo(4), randf() * 2, _losowo(4)), 0.6, 0.9, Efekty.MROK, 0.8, 1)
		if not gra.podpowiedz_mroku: gra.podpowiedz_mroku = true; gra.hud.powiedz("Topór nie rani mroku. Przytrzymaj F albo prawy przycisk myszy, aż mrok spłonie.", 5)
	else:
		gra.dzwiek.graj("hit%d" % randi_range(1, 3), 0.7); gra.dzwiek.graj("ehurt", 0.35); gra.efekty.wybuch(s, 14, Efekty.ZIMNY, 4); postura += d
		if postura >= def.postura and stan != "atakuje": postura = 0; _do("ogluszony"); _usun_znak()
	var o := Vector2(x - gra.kat.x, z - gra.kat.z).normalized() * 0.28; x += o.x; z += o.y
	if hp <= 0:
		hp = 0; _do("martwy"); _usun_znak(); gra.dzwiek.graj("edie", 0.8)
		for i in 24: gra.efekty.dym(_wokol(def.r, def.h), Vector3(_losowo(1.4), randf_range(0.6, 2.2), _losowo(1.4)), randf_range(1.2, 2.2), 1, Efekty.POPIOL, 0.5, 1.4)
		gra.efekty.wybuch(s, 30, Efekty.OGIEN, 5)

func krok(dt: float) -> void:
	t += dt; blysk -= dt; pasek_t -= dt; gotow -= dt; postura = maxf(0, postura - dt * 7)
	if stan == "znikl": return
	if stan == "martwy":
		var k := clampf((t - 0.45) / 1.1, 0, 1); scale = Vector3(1 + k * 0.1, 1 - k * 0.94, 1 + k * 0.1) * 1.15
		if k > 0 and randf() < dt * 40: gra.efekty.dym(_wokol(def.r, 1 - k), Vector3(_losowo(0.6), 0.7, _losowo(0.6)), 0.9, 0.7, Efekty.POPIOL, 0.4, 1)
		if k >= 1: stan = "znikl"; visible = false
		return
	var kat := gra.kat; var dx := kat.x - x; var dz := kat.z - z; var daleko := Vector2(dx, dz).length(); var ku_katowi := atan2(dx, dz); var swiatlo := kat.lampa > 0.7 and daleko < 8.5; var plonie := false
	if mrok > 0:
		if swiatlo and (stan != "czeka" or daleko < 7.5):
			plonie = true; mrok = maxf(0, mrok - dt / 1.7)
			if randf() < dt * 40: gra.efekty.iskra(_wokol(def.r, def.h), Vector3(_losowo(1), randf_range(1, 3), _losowo(1)), 0.6, 0.28, Efekty.OGIEN)
			if stan == "czeka": obudz()
			if mrok <= 0:
				gra.efekty.wybuch(Vector3(x, _y() + def.h * 0.6, z), 30, Efekty.OGIEN, 5); gra.dzwiek.graj("blast", 0.4, 1.2)
				if stan != "atakuje": _usun_znak(); _do("ogluszony")
		if randf() < dt * 26 * mrok: gra.efekty.dym(_wokol(def.r * 1.2, def.h), Vector3(_losowo(0.5), randf_range(0.7, 1.5), _losowo(0.5)), randf_range(1.1, 1.7), 1.05, Efekty.MROK, 0.8, 1)
	var mn := 0.45 if plonie else 1.0
	if kat.stan == "martwy" and stan == "idzie": stan = "czeka"
	match stan:
		"czeka":
			if daleko < 9.5 and kat.stan != "martwy": obudz()
			elif Vector2(x0 - x, z0 - z).length() > 1: a = Narz.obrot(a, atan2(x0 - x, z0 - z), dt * 4); _naprzod(def.v * 0.6 * dt)
		"ogluszony": if t > 0.75: _do("idzie"); gotow = 0.25
		"idzie":
			if Vector2(kat.x - x0, kat.z - z0).length() > 17: _do("czeka"); return
			a = Narz.obrot(a, ku_katowi, Narz.ku(6, dt)); var l: float = daleko - def.r * 0.6
			var moge: Array = def.ciosy.filter(func(c: Dictionary) -> bool: return l >= c.min and l <= c.max)
			if gotow <= 0 and moge and Narz.roznica(a, ku_katowi) < 0.5:
				cios = moge.pick_random(); _do("zamierza"); gra.dzwiek.graj("growl1", 0.3, 1.5); _znak = gra.efekty.znak(cios.r, cios.luk); return
			if daleko > 1.5 + def.r: _naprzod(def.v * mn * dt)
		"zamierza":
			var f: float = t / cios.wind
			if plonie: t -= dt * 0.4
			if f < 0.6: a = Narz.obrot(a, ku_katowi, Narz.ku(5, dt))
			gra.efekty.ustaw_znak(_znak, Vector3(x, _y(), z), a, f * 0.999)
			if f >= 1: _do("atakuje"); _usun_znak(); gra.dzwiek.graj("swing3", 0.6, 0.85); gra.efekty.smuga(Vector3(x, _y() + def.h * 0.5, z), a, 1, cios.r, Color("ff7a4a"))
		"atakuje":
			var f: float = t / cios.act; _naprzod(cios.wypad * (1 - f * 0.5) * dt)
			if not zrobil and f >= 0.35:
				zrobil = true
				if Vector2(kat.x - x, kat.z - z).length() < cios.r + Kat.PROMIEN * 0.5 and Narz.roznica(atan2(kat.x - x, kat.z - z), a) < cios.luk / 2 + 0.12: kat.oberwij(cios.dmg, x, z)
			if f >= 1: _do("dochodzi")
		"dochodzi": if t > cios.rec: _do("idzie"); gotow = randf_range(0.45, 0.95)
	var p := gra.zderz(x, z, def.r * 0.8); x = p.x; z = p.y
	for o in gra.wrogowie:
		if o == self or not o.zyje(): continue
		var v := Vector2(x - o.x, z - o.z); var l := maxf(0.01, v.length()); var m: float = def.r + o.def.r
		if l < m: x += v.x / l * (m - l) * 0.5; z += v.y / l * (m - l) * 0.5
func _naprzod(d: float) -> void: x += sin(a) * d; z += cos(a) * d

func klatka(dt: float, czas: float) -> void:
	_pasek.visible = pasek_t > 0 and zyje(); _blask.visible = zyje(); _cien.visible = zyje(); _cien.modulate.a = 0.6
	if stan == "znikl": return
	var y := _y(); var idzie := (stan == "idzie" and Vector2(x - _lx, z - _lz).length() > dt * 0.4) or (stan == "czeka" and Vector2(x0 - x, z0 - z).length() > 1)
	_lx = x; _lz = z; ruch += ((1.0 if idzie else 0.0) - ruch) * Narz.ku(9, dt)
	_poza(dt, czas); position = Vector3(x + (sin(t * 45) * 0.04 if stan == "ogluszony" else 0.0), y, z); rotation = Vector3(0, a, 0)
	_cien.position = Vector3(x, y + 0.05, z)
	var goly := 1 - mrok; var rdzen: Node3D = sz.staw.core; _blask.position = rdzen.global_position; _blask.scale = Vector3.ONE * (0.35 + 1.25 * goly) * rdzen.scale.x
	if zyje() and randf() < dt * 14 * goly: gra.efekty.iskra(rdzen.global_position + Vector3(_losowo(0.5), -0.5 - randf() * 0.5, _losowo(0.5)), Vector3(0, 0.3, 0), 0.8, 0.14, Color(0.35, 1, 0.85), 0.9)
	var f := 0.16 if blysk > 0 else 0.0; var g := 0.05 + 0.05 * sin(czas * 22) if stan == "zamierza" else 0.0; sz.barwa(mrok, Color(f + g * 1.3, f * 0.8 + g * 0.15, f * 0.6))
	var m := (1 - mrok * 0.8) * (1.5 + 0.4 * sin(czas * 24) if stan == "zamierza" else 1 + 0.12 * sin(czas * 5 + x0)) * 1.8
	for s in sz.zary: s[0].set_instance_shader_parameter("moc", m)
	_pasek.position = Vector3(x, y + def.h + 0.55, z); _pasek.set_instance_shader_parameter("ile", hp / def.hp)

# Błędnik płynie w powietrzu; pędy ciągną się za nim, a przednie sięgają w skoku
func _poza(dt: float, czas: float) -> void:
	var f := Narz.lagodz(t / (cios.wind * 0.8)) if stan == "zamierza" else 0.0; var skok := stan == "atakuje"; var k := Narz.ku(30 if skok else 9, dt); var b := sin(czas * 2.1 + x0)
	var y := BIODRA + b * 0.1; var bx := 0.12 + ruch * 0.3; var hx := 0.0; var ciag := 0.25 + ruch * 0.5; var zwija := 0.0; var bz := sin(czas * 1.3) * 0.08
	if f > 0: y += 0.28 * f; bx = -0.5 * f; hx = 0.35 * f; zwija = f; bz += sin(czas * 45) * 0.04 * f
	elif skok: y = BIODRA - 0.35; bx = 1.05; hx = -0.75; ciag = 1.2
	elif stan == "dochodzi": y = BIODRA - 0.45 + b * 0.05; bx = 0.5; ciag = 0.1
	elif stan == "ogluszony": bx = -0.6; y -= 0.2; bz = sin(czas * 9) * 0.2
	elif stan == "martwy": y = maxf(0.35, BIODRA - t * 2); bx = 0.9
	var tul: Node3D = sz.staw.body; tul.position.y += (y - tul.position.y) * k; sz.idz("body", bx, sin(czas * 0.9 + x0) * 0.15, bz, k); sz.idz("head", hx, 0, 0, k)
	var tx: float = sz.rot.body.x
	for n in PEDY.size(): for i in 3:
		var rx: float = PEDY[n][0]; var fala := sin(czas * 3.1 - i * 0.9 + n * 1.7) * (0.13 + i * 0.07)
		var px := (0.12 if i else rx) + ciag * (0.22 if i else 0.55) + fala; var pz: float = (0.0 if i else float(PEDY[n][1])) + cos(czas * 2.3 - i * 0.8 + n) * 0.1
		if PEDY[n][2]:
			px = -0.3 + fala if i else -0.7 + fala * 0.5
			if zwija: px = lerpf(px, -1.1 if i else -2.2, zwija)
			if skok: px = 0.08 if i else -2.35
		elif zwija: px = lerpf(px, 0.75 if i else rx * 0.4, zwija)
		else: px = maxf(-0.6, px - tx * (0.0 if i else 0.25))
		var s := "ped_%d_%d" % [n, i]; sz.ustaw(s, Vector3(lerpf(sz.rot[s].x, px, k), 0, lerpf(sz.rot[s].z, pz, k)))
	sz.ustaw("bell", Vector3(-tx * 0.8 + sin(czas * 5) * (0.12 + ruch * 0.2), 0, sin(czas * 4.1) * 0.15))
	var q := 1 + 0.12 * sin(czas * 7) + f * 0.8; sz.staw.core.scale = Vector3.ONE * q; sz.staw.wisp.scale = Vector3(1, q * (1 + 0.2 * sin(czas * 13)), 1)
