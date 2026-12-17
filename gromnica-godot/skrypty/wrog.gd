# Wrogowie doliny: Błędnik, martwy owczarz, Wypalony i Czuhajster (boss).
# Liczby z ../gromnica-3d/gra.js (DEF, stepFoe), ruch z wrogowie.js. Pozy ciosów są w pozy.gd.
# Cios: min/max zasięg wyboru, wind zapowiedź, act uderzenie, rec odpoczynek, luk i r wycinek koła, off środek przed wrogiem, wypad krok w przód.
class_name Wrog extends Node3D

const DANE := {
	"bladnik": {"nazwa": "Błędnik", "hp": 70, "v": 3.7, "r": 0.4, "h": 1.9, "postura": 28, "biodra": 1.35, "ciosy": [
		{"k": "skok", "min": 0, "max": 4.4, "wind": 0.6, "act": 0.28, "rec": 0.85, "dmg": 18, "luk": 1.3, "r": 2.1, "wypad": 11}]},
	"owczarz": {"nazwa": "Martwy owczarz", "hp": 105, "v": 2.7, "r": 0.5, "h": 2.0, "postura": 28, "biodra": 0.84, "poly": 6, "ciosy": [
		{"k": "zamach", "min": 0, "max": 3.2, "wind": 0.75, "act": 0.2, "rec": 0.9, "dmg": 22, "luk": 2.5, "r": 3.5, "wypad": 2},
		{"k": "pchniecie", "min": 2.4, "max": 5, "wind": 0.65, "act": 0.22, "rec": 0.9, "dmg": 20, "luk": 0.55, "r": 4.4, "wypad": 5}]},
	"wypalony": {"nazwa": "Wypalony", "hp": 165, "v": 2.0, "r": 0.7, "h": 2.2, "postura": 46, "biodra": 0.94, "poly": 6, "ciosy": [
		{"k": "mlot", "min": 0, "max": 3.2, "wind": 1.05, "act": 0.2, "rec": 1.15, "dmg": 34, "r": 2.3, "off": 2, "ziemia": true},
		{"k": "zamach", "min": 0, "max": 2.6, "wind": 0.7, "act": 0.2, "rec": 0.9, "dmg": 24, "luk": 2.6, "r": 2.9, "wypad": 1}]},
	"czuhajster": {"nazwa": "Czuhajster", "hp": 480, "v": 3.1, "r": 1.15, "h": 4.0, "postura": 110, "biodra": 1.5, "boss": true, "ciosy": [
		{"k": "zamach", "min": 0, "max": 4.4, "wind": 0.85, "act": 0.22, "rec": 0.75, "dmg": 27, "luk": 2.7, "r": 5, "wypad": 2},
		{"k": "mlot", "min": 0, "max": 5.2, "wind": 1.1, "act": 0.2, "rec": 1.05, "dmg": 36, "r": 3, "off": 3.1, "ziemia": true},
		{"k": "korzenie", "min": 4.5, "max": 20, "wind": 0.8, "act": 0.3, "rec": 0.8},
		{"k": "susel", "min": 5.5, "max": 15, "wind": 0.75, "act": 0.6, "rec": 1.1, "dmg": 34, "r": 3.3, "lot": true, "ziemia": true},
		{"k": "taniec", "min": 0, "max": 9, "wind": 1, "act": 2.4, "rec": 1.5, "dmg": 20, "r": 2.9, "wir": true}]},
}
const PEDY := [[0.5, 0.25, 0], [0.55, -0.25, 0], [0.8, 0, 0], [0.15, 0.12, 0], [0.2, -0.16, 0], [-0.35, 0.45, 1], [-0.35, -0.45, -1], [1.1, 0.5, 0], [1, -0.4, 0]] # obrót początkowy x, z; czy przedni

var gra: Gra
var rodzaj: String; var def: Dictionary; var boss: bool
var sz: Szkielet
var ognisko # słownik ogniska, którego pilnuje; boss nie ma
var x0: float; var z0: float; var x: float; var z: float; var y := 0.0 # y: wysokość skoku
var a := 0.8; var wir := 0.0
var hp: float; var mrok: float; var mrok0: float; var faza := 0
var stan := "czeka"; var t := 0.0; var gotow := 0.6; var zrobil := false
var blysk := 0.0; var pasek_t := 0.0; var postura := 0.0; var oglusz := 0.75; var kontra := false # kontra: sparowany, następny cios Kata boli mocniej
var ruch := 0.0; var chod := 0.0
var cios := {}
var _znak: MeshInstance3D; var _pasek: MeshInstance3D; var _blask: MeshInstance3D; var _swiatlo: OmniLight3D; var _ogien: MeshInstance3D
var _cien: Decal; var _lx: float; var _lz: float; var _cel := Vector2.ZERO; var _skad := Vector2.ZERO; var _tul0 := 0.0; var _swist := 0.0

func _init(g: Gra, rodzaj_: String, px: float, pz: float, mrok_: float, ognisko_) -> void:
	gra = g; rodzaj = rodzaj_; def = DANE[rodzaj]; boss = def.has("boss"); x0 = px; z0 = pz; mrok0 = mrok_; ognisko = ognisko_
	sz = Szkielet.new(rodzaj); add_child(sz)
	if not boss:
		var q := QuadMesh.new(); q.size = Vector2(1.5, 0.14); _pasek = Narz.przezroczysty(Narz.material("pasek"), q); _pasek.sorting_offset = 20; g.add_child(_pasek)
	_cien = g.efekty.cien(def.r * 1.5 + 0.3)
	if rodzaj in ["bladnik", "owczarz"]: # Błędnik świeci zimno, pochodnia owczarza ciepło
		var zimny := rodzaj == "bladnik"
		_blask = g.efekty.poswiata(Color("59e8cf") if zimny else Color("ff8b35"), 1, 0.4)
		_swiatlo = OmniLight3D.new(); _swiatlo.light_color = Color("59e8cf") if zimny else Color("ff9a48"); _swiatlo.omni_range = 4.5 if zimny else 7.5; _swiatlo.omni_attenuation = 1.3; g.add_child(_swiatlo)
		if not zimny:
			var f := QuadMesh.new(); f.size = Vector2(0.75, 1.15); f.center_offset = Vector3(0, 0.45, 0); _ogien = Narz.przezroczysty(Narz.material("plomien"), f); _ogien.set_instance_shader_parameter("ziarno", 2.2); _ogien.extra_cull_margin = 1; g.add_child(_ogien)
	od_nowa()

func od_nowa() -> void:
	_usun_znak(); x = x0; z = z0; y = 0; _lx = x; _lz = z; hp = def.hp; mrok = 0.0 if ognisko and ognisko.pali else mrok0; _do("czeka"); blysk = 0; gotow = 0.6; pasek_t = 0; postura = 0; kontra = false; faza = 0; wir = 0; cios = {}; visible = true; scale = Vector3.ONE * 1.15

func zyje() -> bool: return stan != "martwy" and stan != "znikl"
func _do(s: String) -> void: stan = s; t = 0; zrobil = false
func _usun_znak() -> void:
	if _znak: gra.efekty.usun_znak(_znak); _znak = null
func _ziemia(px := INF, pz := INF) -> float: return gra.dolina.wysokosc(x if px == INF else px, z if pz == INF else pz)
func _wokol(r: float, h: float) -> Vector3: return Vector3(x + (randf() - 0.5) * r * 2, _ziemia() + randf() * h, z + (randf() - 0.5) * r * 2)
func _los(v: float) -> float: return (randf() - 0.5) * v

func obudz() -> void: _do("idzie"); gra.dzwiek.graj("roar1" if boss else "growl1", 0.6, 1.4 if rodzaj == "bladnik" else 1.0); gotow = 0.7
func rycz() -> void: _do("ryczy"); gra.dzwiek.graj("roar3", 0.9, 0.85 if faza else 1.0); gra.wstrzas = 0.6

func oberwij(ile: float) -> void:
	var byla_kontra := kontra
	if kontra: kontra = false; ile *= 2.5 if boss else 3.0
	var ciemny := mrok > 0.35; var d := roundf(ile * (0.18 if ciemny else (1.25 if stan == "dochodzi" else 1.0)))
	hp -= d; blysk = 0.12; pasek_t = 3
	if stan == "czeka": obudz()
	gra.stop = 0.02 if ciemny else 0.05; gra.wstrzas = maxf(gra.wstrzas, 0.06 if ciemny else 0.16)
	var s := Vector3(x, _ziemia() + def.h * 0.55, z)
	if byla_kontra: gra.stop = 0.1; gra.wstrzas = 0.4; gra.dzwiek.graj("hit3", 0.9, 0.8); gra.efekty.blysk(s, Color("ffca62"), 3.2); gra.efekty.wybuch(s, 26, Efekty.ZOLTY, 6)
	if ciemny:
		gra.dzwiek.graj("hit1", 0.35, 0.6)
		for i in 9: gra.efekty.dym(s, Vector3(_los(4), randf() * 2, _los(4)), 0.6, 0.9, Efekty.MROK, 0.8, 1)
		if not gra.podpowiedz_mroku: gra.podpowiedz_mroku = true; gra.hud.powiedz("Topór nie rani mroku. Przytrzymaj %s, aż mrok spłonie." % ("F albo prawy przycisk myszy" if not Sterowanie.pad() else Sterowanie.nazwa("gromnica")), 5)
	else:
		gra.dzwiek.graj("hit%d" % randi_range(1, 3), 0.7); gra.dzwiek.graj("ehurt", 0.35); gra.efekty.wybuch(s, 14, Efekty.ZIMNY if rodzaj == "bladnik" else Efekty.OGIEN, 4); postura += d
		if postura >= def.postura and stan != "atakuje" and not (stan == "zamierza" and boss): postura = 0; _oglusz(maxf(1.5 if boss else 0.75, oglusz - t if stan == "ogluszony" else 0.0))
	var o := Vector2(x - gra.kat.x, z - gra.kat.z).normalized() * (0.05 if boss else 0.28); x += o.x; z += o.y
	if hp <= 0:
		hp = 0; _do("martwy"); _usun_znak(); gra.dzwiek.graj("edie", 0.8, 0.6 if boss else 1.0)
		for i in 60 if boss else 24: gra.efekty.dym(_wokol(def.r, def.h), Vector3(_los(1.4), randf_range(0.6, 2.2), _los(1.4)), randf_range(1.2, 2.2), 1, Efekty.POPIOL, 0.5, 1.4)
		gra.efekty.wybuch(s, 30, Efekty.OGIEN, 5)
		if boss: gra.wygrana()

func _oglusz(ile: float) -> void: _do("ogluszony"); oglusz = ile; _usun_znak()
func da_sie_sparowac() -> bool: return cios.has("luk")
# Kat odbił cios tarczą
func sparowany() -> void:
	_oglusz(1.5); kontra = true; postura = 0; wir = 0
	var o := Vector2(x - gra.kat.x, z - gra.kat.z).normalized() * (0.15 if boss else 0.5); x += o.x; z += o.y

func krok(dt: float) -> void:
	t += dt; blysk -= dt; pasek_t -= dt; gotow -= dt; postura = maxf(0, postura - dt * 7)
	if stan == "znikl": return
	if stan == "martwy":
		var k := clampf((t - 0.45) / 1.1, 0, 1); scale = Vector3(1 + k * 0.1, 1 - k * 0.94, 1 + k * 0.1) * 1.15
		if k > 0 and randf() < dt * (120 if boss else 40): gra.efekty.dym(_wokol(def.r, (1 - k) * def.h * 0.5), Vector3(_los(0.6), 0.7, _los(0.6)), 0.9, 0.7, Efekty.POPIOL, 0.4, 1)
		if k >= 1: stan = "znikl"; visible = false
		return
	var kat := gra.kat; var dx := kat.x - x; var dz := kat.z - z; var daleko := Vector2(dx, dz).length(); var ku_katowi := atan2(dx, dz); var swiatlo := kat.lampa > 0.7 and daleko < 8.5; var plonie := false
	if mrok > 0:
		if swiatlo and (stan != "czeka" or daleko < 7.5):
			plonie = true; mrok = maxf(0, mrok - dt / (2.6 if boss else 1.7))
			if randf() < dt * 40: gra.efekty.iskra(_wokol(def.r, def.h), Vector3(_los(1), randf_range(1, 3), _los(1)), 0.6, 0.28, Efekty.OGIEN)
			if stan == "czeka": obudz()
			if mrok <= 0:
				gra.efekty.wybuch(Vector3(x, _ziemia() + def.h * 0.6, z), 30, Efekty.OGIEN, 5); gra.dzwiek.graj("blast", 0.4, 1.2)
				if stan != "atakuje": _oglusz(1.5 if boss else 0.75)
		if randf() < dt * (60 if boss else 26) * mrok: gra.efekty.dym(_wokol(def.r * 1.2, def.h), Vector3(_los(0.5), randf_range(0.7, 1.5), _los(0.5)), randf_range(1.1, 1.7), 1.8 if boss else 1.05, Efekty.MROK, 0.8, 1)
	var mn := (0.45 if plonie else 1.0) * (1.15 if faza else 1.0)
	if kat.stan == "martwy" and stan == "idzie": stan = "czeka"
	match stan:
		"czeka":
			if not boss and daleko < 9.5 and kat.stan != "martwy": obudz()
			elif Vector2(x0 - x, z0 - z).length() > 1: a = Narz.obrot(a, atan2(x0 - x, z0 - z), dt * 4); _naprzod(def.v * 0.6 * dt); chod += dt * 5
		"ryczy":
			a = Narz.obrot(a, ku_katowi, dt * 5)
			if t > 1.5: _do("idzie")
		"ogluszony": if t > oglusz: _do("idzie"); gotow = 0.25; kontra = false
		"idzie": _idz(dt, kat, daleko, ku_katowi, mn)
		"zamierza": _zamierz(dt, kat, ku_katowi, plonie)
		"atakuje": _atakuj(dt, kat, daleko, ku_katowi, mn)
		"dochodzi": if t > cios.rec / (1.2 if faza else 1.0): _do("idzie"); gotow = 0.35 if boss else randf_range(0.45, 0.95)
	if y == 0: var p := gra.zderz(x, z, def.r * 0.8); x = p.x; z = p.y
	for o in gra.wrogowie:
		if o == self or not o.zyje(): continue
		var v := Vector2(x - o.x, z - o.z); var l := maxf(0.01, v.length()); var m: float = def.r + o.def.r
		if l < m: x += v.x / l * (m - l) * 0.5; z += v.y / l * (m - l) * 0.5

func _naprzod(d: float) -> void: x += sin(a) * d; z += cos(a) * d

func _idz(dt: float, kat: Kat, daleko: float, ku_katowi: float, mn: float) -> void:
	if not boss and Vector2(kat.x - x0, kat.z - z0).length() > 17: _do("czeka"); return
	if boss and (faza == 0 and hp < def.hp * 0.6 or faza == 1 and hp < def.hp * 0.28):
		faza += 1; mrok = 1; rycz(); gra.hud.powiedz("Zgasił ognie. Unieś gromnicę i wypal z niego mrok.", 4); return
	a = Narz.obrot(a, ku_katowi, Narz.ku(3.2 if boss else 6.0, dt)); var l: float = daleko - def.r * 0.6
	var moge: Array = def.ciosy.filter(func(c: Dictionary) -> bool: return l >= c.min and l <= c.max)
	if gotow <= 0 and moge and Narz.roznica(a, ku_katowi) < 0.5:
		if moge.size() > 1: moge = moge.filter(func(c: Dictionary) -> bool: return c != cios) # nie powtarza ciosu dwa razy z rzędu
		cios = moge.pick_random(); _do("zamierza"); gra.dzwiek.graj("roar1" if boss else "growl1", 0.3, 1.5 if rodzaj == "bladnik" else 0.9)
		if cios.has("r"): _znak = gra.efekty.znak(cios.r, cios.get("luk", TAU), da_sie_sparowac())
		if da_sie_sparowac() and mrok <= 0.35 and not gra.podpowiedz_tarczy and not gra.hud.mowi(): gra.podpowiedz_tarczy = true; gra.hud.powiedz("Żółty znak: wciśnij %s tuż przed ciosem, żeby go sparować. Przed czerwonym uciekaj." % Sterowanie.nazwa("tarcza"), 5)
		return
	if daleko > (2.6 if boss else 1.5) + def.r: _naprzod(def.v * mn * dt); chod += dt * def.v * mn * (0.95 if boss else 1.7)

func _zamierz(dt: float, kat: Kat, ku_katowi: float, plonie: bool) -> void:
	var f: float = t / (cios.wind / (1.12 if faza else 1.0))
	if plonie: t -= dt * 0.4
	if f < 0.6: a = Narz.obrot(a, ku_katowi, Narz.ku(5, dt))
	if cios.has("lot"):
		if f < 0.75: _cel = Vector2(kat.x, kat.z)
		_cel = Dolina.KRAG + (_cel - Dolina.KRAG).limit_length(10.5)
	_rysuj_znak(f * 0.999)
	if f < 1: return
	_do("atakuje"); _skad = Vector2(x, z); gra.dzwiek.graj("swing3", 0.6, 0.6 if boss else 0.85)
	if not cios.has("wir") and not cios.has("lot"): _usun_znak()
	if cios.has("luk"): gra.efekty.smuga(Vector3(x, _ziemia() + def.h * 0.5, z), a, 1, cios.r, Color("ff7a4a"))
	if cios.k == "korzenie":
		gra.dzwiek.graj("summon", 0.7)
		for i in 6 if faza else 4:
			var w := 0.3 + i * 0.16; gra.korzen(kat.x + kat.vx * w + (_los(3.4) if i else 0.0), kat.z + kat.vz * w + (_los(3.4) if i else 0.0), 0.8 + i * 0.24)

func _atakuj(dt: float, kat: Kat, daleko: float, ku_katowi: float, mn: float) -> void:
	var f: float = t / cios.act
	if cios.has("wypad"): _naprzod(cios.wypad * (1 - f * 0.5) * dt)
	if cios.has("lot"):
		var q := minf(1, f); var p := _skad.lerp(_cel, q); x = p.x; z = p.y; y = maxf(0.001, sin(q * PI) * 4.2); _rysuj_znak(1)
	if cios.has("wir"):
		a = Narz.obrot(a, ku_katowi, Narz.ku(3, dt)); wir += dt * 13; _rysuj_znak(1)
		if daleko > 1.6: _naprzod(4.1 * mn * dt)
		if daleko < cios.r + Kat.PROMIEN: kat.oberwij(cios.dmg, x, z)
		if randf() < dt * 30: gra.efekty.dym(Vector3(x + _los(3), _ziemia() + 0.3, z + _los(3)), Vector3(0, 0.8, 0), 0.8, 1, Efekty.POPIOL, 0.3, 1.5)
		_swist -= dt
		if _swist < 0: _swist = 0.3; gra.dzwiek.graj("swing1", 0.4, 0.6)
	elif not zrobil and not cios.has("lot") and cios.has("r") and f >= 0.35: zrobil = true; _uderz(kat)
	if stan != "atakuje": return # sparowany
	if f >= 1:
		if cios.has("lot"): y = 0; _uderz(kat)
		_usun_znak(); wir = 0; _do("dochodzi")

func _miejsce() -> Vector2:
	if cios.has("lot"): return _cel
	return Vector2(x, z) + Vector2(sin(a), cos(a)) * float(cios.get("off", 0))
func _rysuj_znak(f: float) -> void:
	if _znak: var p := _miejsce(); gra.efekty.ustaw_znak(_znak, Vector3(p.x, _ziemia(p.x, p.y), p.y), a, f)
func _uderz(kat: Kat) -> void:
	var p := _miejsce(); var h := _ziemia(p.x, p.y); var v := Vector2(kat.x, kat.z) - p
	if cios.has("ziemia"):
		gra.wstrzas = maxf(gra.wstrzas, 0.5); gra.dzwiek.graj("quake", 0.6, 0.8 if boss else 1.1)
		for i in 22: var q := i / 22.0 * TAU; gra.efekty.dym(Vector3(p.x + cos(q) * cios.r * 0.5, h + 0.2, p.y + sin(q) * cios.r * 0.5), Vector3(cos(q) * 3, 0.6, sin(q) * 3), 0.7, 1, Efekty.POPIOL, 0.45, 1)
		if rodzaj == "wypalony": gra.efekty.wybuch(Vector3(p.x, h + 0.3, p.y), 24, Efekty.OGIEN, 5)
	if v.length() < cios.r + Kat.PROMIEN * 0.5 and (not cios.has("luk") or Narz.roznica(atan2(v.x, v.y), a) < cios.luk / 2 + 0.12): kat.oberwij(cios.dmg, x, z, self, da_sie_sparowac())

# ===== WYGLĄD
func klatka(dt: float, czas: float) -> void:
	var zywy := zyje(); var goly := 1 - mrok; _cien.visible = zywy; _cien.modulate.a = 0.6
	if _pasek: _pasek.visible = pasek_t > 0 and zywy
	if _blask: _blask.visible = zywy and goly > 0.1 or zywy and rodzaj == "bladnik"; _swiatlo.visible = zywy
	if _ogien: _ogien.visible = zywy and goly > 0.05
	if stan == "znikl": return
	var h := _ziemia(); var idzie := (stan == "idzie" and Vector2(x - _lx, z - _lz).length() > dt * 0.4) or (stan == "czeka" and Vector2(x0 - x, z0 - z).length() > 1)
	_lx = x; _lz = z; ruch += ((1.0 if idzie else 0.0) - ruch) * Narz.ku(9, dt)
	if rodzaj == "bladnik": _poza_bladnika(dt, czas)
	else: _poza(dt, czas)
	position = Vector3(x + (sin(t * 45) * 0.04 if stan == "ogluszony" else 0.0), h + y, z); rotation = Vector3(0, a + wir, 0); _cien.position = Vector3(x, h + 0.05, z)
	match rodzaj:
		"bladnik":
			var rdzen: Node3D = sz.staw.core; var p := rdzen.global_position; _blask.position = p; _blask.scale = Vector3.ONE * (0.35 + 1.25 * goly) * rdzen.scale.x; _swiatlo.position = p + Vector3(0, 0.3, 0); _swiatlo.light_energy = 1.3 * goly * rdzen.scale.x
			if zywy and randf() < dt * 14 * goly: gra.efekty.iskra(p + Vector3(_los(0.5), -0.5 - randf() * 0.5, _los(0.5)), Vector3(0, 0.3, 0), 0.8, 0.14, Color(0.35, 1, 0.85), 0.9)
		"owczarz":
			var p: Vector3 = sz.staw.torchTip.global_position; var m := 1 + 0.12 * sin(czas * 17) + 0.06 * sin(czas * 31); _blask.position = p; _blask.scale = Vector3.ONE * maxf(0.01, 1.7 * goly * m); _ogien.position = p - Vector3(0, 0.12, 0); _ogien.set_instance_shader_parameter("sila", goly); _swiatlo.position = p + Vector3(0, 0.4, 0); _swiatlo.light_energy = 3.0 * goly * m
			if zywy and randf() < dt * 8 * goly: gra.efekty.iskra(p, Vector3(_los(0.6), randf_range(1.3, 2.5), _los(0.6)), randf_range(0.5, 0.9), 0.09, Efekty.ZOLTY)
			if zywy and randf() < dt * 6 * goly: gra.efekty.dym(p + Vector3(0, 0.7, 0), Vector3(0.1, 1.1, 0), 1.4, 0.4, Color(0.1, 0.09, 0.1), 0.35, 2)
		"wypalony": if zywy and randf() < dt * (40 if stan == "zamierza" else 9) * goly: gra.efekty.iskra(Vector3(x + _los(0.7), h + 0.5 + randf() * 1.5, z + _los(0.7)), Vector3(_los(0.4), 0.8 + randf(), _los(0.4)), 0.8, 0.12, Efekty.OGIEN)
	var f := 0.16 if blysk > 0 else 0.0; var g := 0.05 + 0.05 * sin(czas * 22) if stan == "zamierza" else 0.0; var ko := 0.1 + 0.07 * sin(czas * 16) if kontra else 0.0 # odsłonięty po sparowaniu świeci na złoto
	var zol := 0.75 if da_sie_sparowac() else 0.1
	sz.barwa(mrok, Color(f + g * 1.3 + ko, f * 0.8 + g * zol + ko * 0.7, f * 0.6 + ko * 0.15))
	var puls := (1.5 + 0.4 * sin(czas * 24) if stan == "zamierza" else 1 + 0.12 * sin(czas * 5 + x0)) * 1.8
	for s in sz.zary: s[0].set_instance_shader_parameter("moc", puls * (1 - mrok * 0.8) if s[1] == Color("ff6a1a") or rodzaj == "bladnik" else 1.8) # oczy widać także w mroku
	if _pasek: _pasek.position = Vector3(x, h + def.h + 0.55, z); _pasek.set_instance_shader_parameter("ile", hp / def.hp)

func _poza(dt: float, czas: float) -> void:
	var tab: Dictionary = Pozy.WROG[rodzaj]; var kuleje := rodzaj == "wypalony"; var w := sin(chod); var co := cos(chod); var odd := sin(czas * (1.3 if boss else 1.8) + x0); var p: Array = tab.idle.duplicate(); var k := Narz.ku(9 if boss else 12, dt); var bi: float = def.biodra
	p[0] += odd * 0.03; p[3] += odd * 0.04; p[9] -= odd * 0.04; p[14] += odd * (0.025 if boss else 0.01)
	var m := ruch
	if m > 0.01: # chód; Wypalony ciągnie lewą nogę
		var st := 0.55 if boss else (0.62 if kuleje else 0.7); var lewa := 0.55 if kuleje and w < 0 else 1.0
		p[1] += -w * 0.16 * m; p[2] += co * (0.1 if boss else (0.12 if kuleje else 0.05)) * m; p[3] += w * 0.12 * m; p[9] -= w * 0.4 * m; p[14] += (absf(co) * (0.1 if boss else 0.06) - 0.05) * m
		p[15] = lerpf(p[15], -w * st * lewa, m); p[16] = lerpf(p[16], w * st, m); p[17] = lerpf(p[17], 0.25 + 0.9 * maxf(0, co) * lewa, m); p[18] = lerpf(p[18], 0.25 + 0.9 * maxf(0, -co), m)
	if kuleje and stan != "zamierza" and stan != "atakuje": p[2] += sin(czas * 11) * 0.015; p[3] += sin(czas * 13) * 0.03
	var ck: String = cios.get("k", ""); var c = tab.get(ck)
	if stan == "zamierza" and c:
		p = Narz.mieszaj(p, c[0], Narz.lagodz(t / (cios.wind * 0.65))); k = Narz.ku(18, dt); var dr := maxf(0, t / cios.wind - 0.6) * 0.06; p[3] += sin(czas * 50) * dr; p[0] += sin(czas * 43) * dr * 0.5
	elif stan == "atakuje" and c:
		p = (c[1] as Array).duplicate(); k = Narz.ku(38, dt)
		if ck == "susel" and t / cios.act > 0.72: p = tab.ladowanie
		if ck == "taniec": p[15] = sin(czas * 16) * 0.5; p[16] = -p[15]; p[17] = 0.6; p[18] = 0.6; p[14] = absf(sin(czas * 16)) * 0.18
	elif stan == "dochodzi" and c:
		p = Narz.mieszaj(tab.ladowanie if ck == "susel" else (Pozy.OGLUSZONY if ck == "taniec" else c[1]), p, Narz.lagodz((t - cios.rec * 0.35) / (cios.rec * 0.6))); k = Narz.ku(14, dt)
		if ck == "taniec": p[2] += sin(czas * 5) * 0.15
	elif stan == "ogluszony": p = Pozy.OGLUSZONY.duplicate(); p[2] += sin(czas * 6) * 0.06; k = Narz.ku(16, dt)
	elif stan == "ryczy": p = Narz.mieszaj(p, Pozy.RYK, Narz.lagodz(t / 0.35)); p[2] += sin(czas * 38) * 0.025; k = Narz.ku(14, dt)
	elif stan == "martwy": p = Narz.mieszaj(p, [1.1, 0.2, 0.2, -0.5, 0, -0.4, -0.3, 0, 1.2, -0.6, 0, 0.3, -0.3, 0, -bi * 0.45, -0.9, -0.5, 1.8, 1.6], Narz.lagodz(t / 0.5)); k = Narz.ku(14, dt)
	var tul: Node3D = sz.staw.body; tul.position.y += (bi + p[14] * (1.5 if boss else 1.0) - tul.position.y) * k; sz.staw.lL.position.y = tul.position.y - 0.02; sz.staw.lR.position.y = tul.position.y - 0.02
	sz.idz("body", p[0], p[1], p[2], k); sz.idz("head", -p[0] * 0.75 + (-0.35 if stan == "ryczy" else 0.0) + (sin(czas * 2.7) * 0.06 * (1 - m) if kuleje else 0.0), -p[1] * 0.6 + (sin(czas * 0.7 + x0) * 0.4 if stan == "czeka" else 0.0), -p[2] * 0.7, k)
	sz.idz("aR", p[3], p[4], p[5], k); sz.idz("eR", p[6], p[7], 0, k); sz.idz("aL", p[9], p[10], p[11], k); sz.idz("eL", p[12], p[13], 0, k); sz.idz("lL", p[15], 0, 0.05, k); sz.idz("lR", p[16], 0, -0.05, k); sz.idz("kL", p[17], 0, 0, k); sz.idz("kR", p[18], 0, 0, k)
	if sz.staw.has("tool"): sz.idz("tool", p[8], 0, 0, k)
	if def.has("poly"): # łachmany odchylają się od nóg
		var tr: Vector3 = sz.rot.body; var skret := absf(tr.y - _tul0) / maxf(dt, 0.004); _tul0 = tr.y
		for i: int in def.poly:
			var ka: float = (i + 0.5) / def.poly * TAU; var fr := cos(ka); var noga: float = sz.rot.lL.x if sin(ka) > 0 else sz.rot.lR.x
			var chce := -(maxf(0, -noga * fr) * 0.8 + maxf(0, noga * -fr) * 0.35 + maxf(0, -fr) * m * 0.2 + clampf(skret * 0.03, 0, 0.4) + 0.03 * sin(czas * 2.2 + ka * 2)) + tr.x * fr * 0.8
			sz.idz("pola_%d" % i, clampf(chce, -1.1, 0.5), 0, 0, Narz.ku(12, dt))

# Błędnik płynie w powietrzu; pędy ciągną się za nim, a przednie sięgają w skoku
func _poza_bladnika(dt: float, czas: float) -> void:
	var f := Narz.lagodz(t / (cios.wind * 0.8)) if stan == "zamierza" else 0.0; var skok := stan == "atakuje"; var k := Narz.ku(30 if skok else 9, dt); var b := sin(czas * 2.1 + x0); var bi: float = def.biodra
	var wy := bi + b * 0.1; var bx := 0.12 + ruch * 0.3; var hx := 0.0; var ciag := 0.25 + ruch * 0.5; var zwija := 0.0; var bz := sin(czas * 1.3) * 0.08
	if f > 0: wy += 0.28 * f; bx = -0.5 * f; hx = 0.35 * f; zwija = f; bz += sin(czas * 45) * 0.04 * f
	elif skok: wy = bi - 0.35; bx = 1.05; hx = -0.75; ciag = 1.2
	elif stan == "dochodzi": wy = bi - 0.45 + b * 0.05; bx = 0.5; ciag = 0.1
	elif stan == "ogluszony": bx = -0.6; wy -= 0.2; bz = sin(czas * 9) * 0.2
	elif stan == "martwy": wy = maxf(0.35, bi - t * 2); bx = 0.9
	var tul: Node3D = sz.staw.body; tul.position.y += (wy - tul.position.y) * k; sz.idz("body", bx, sin(czas * 0.9 + x0) * 0.15, bz, k); sz.idz("head", hx, 0, 0, k)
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
