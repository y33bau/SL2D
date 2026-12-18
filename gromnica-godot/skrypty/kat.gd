# Kat: stan, ruch, ciosy i animacja. Liczby takie same jak w ../gromnica-3d (gra.js: COMBO, stepKat; kat.js: pozy).
class_name Kat extends Node3D

const CIOSY := [{"w": 0.13, "e": 0.34, "d": 16, "c": 11, "dir": 1}, {"w": 0.12, "e": 0.34, "d": 16, "c": 11, "dir": -1}, {"w": 0.24, "e": 0.56, "d": 30, "c": 17, "dir": 0}]
const PROMIEN := 0.42
const ZYCIE := 120.0
const OKNO := 0.2 # tyle trwa parowanie od wciśnięcia tarczy
const KOSZT_BLOKU := 1.25 # wytrzymałość za punkt obrażeń zatrzymanych tarczą

var gra: Gra
var max_ladunkow: int: # świeca z mogiły daje jedną więcej
	get: return 4 if gra.swieca else 3
var sz: Szkielet
var x: float; var z: float; var a: float
var vx: float; var vz: float
var hp: float; var sily: float; var plomien: float; var ladunki: int
var stan := "wolny"; var t := 0.0
var combo := 0; var combo_do := 0.0
var lampa := 0.0 # 0..1, jak wysoko uniesiona gromnica
var trzyma := false; var trzyma_t := 0.0
var tarcza := false # przycisk tarczy wciśnięty
var _tarcza_k := 0.0; var _tarcza_t := 0.0 # 0 na plecach, 1 przed Katem; czas po zatrzymanym ciosie
var bufor := ""; var bufor_t := 0.0
var nietykalny := 0.0; var blysk := 0.0; var odnowa := 0.0; var trafil := false
var chod := 0.0; var krok_nr := 0
var swiatlo := OmniLight3D.new()
var _aura: MeshInstance3D; var _cien: Decal
var _kolys := 0.0; var _kolys_v := 0.0; var _v0 := 0.0; var _tul0 := 0.0

func _init(g: Gra) -> void:
	gra = g; sz = Szkielet.new("kat", 2); add_child(sz); scale = Vector3.ONE * 1.28
	swiatlo.light_color = Color("ffae5c"); swiatlo.omni_attenuation = 1.5; swiatlo.light_size = 0.12; swiatlo.shadow_enabled = true; swiatlo.shadow_bias = 0.06
	swiatlo.shadow_caster_mask = 1 # Kat nie zasłania własnej latarni
	g.add_child(swiatlo)
	_aura = g.efekty.poswiata(Color("ffb45c"), 1, 0.55); _cien = g.efekty.cien(1.35)

func od_nowa() -> void:
	x = -33; z = 24.6; a = 2.2; vx = 0; vz = 0; hp = ZYCIE; sily = 100; plomien = 100; ladunki = max_ladunkow; stan = "wolny"; t = 0; combo = 0; combo_do = 0; lampa = 0
	tarcza = false; _tarcza_t = 0; trzyma = false; trzyma_t = 0; bufor = ""; nietykalny = 0; blysk = 0; odnowa = 0; chod = 0; krok_nr = 0

func nacisnij(b: String) -> void: bufor = b; bufor_t = 0.28
func lampa_start() -> void: trzyma = true; trzyma_t = 0
func lampa_stop() -> void:
	if trzyma and trzyma_t < 0.24: nacisnij("lecz")
	trzyma = false
func tarcza_start() -> void: tarcza = true; nacisnij("tarcza")
func tarcza_stop() -> void: tarcza = false
func poz() -> Vector3: return Vector3(x, gra.dolina.wysokosc(x, z), z)
func _do(s: String) -> void: stan = s; t = 0; trafil = false

func _kurz(ile: int, al: float) -> void:
	for i in ile: gra.efekty.dym(poz() + Vector3(randf_range(-0.25, 0.25), 0.12, randf_range(-0.25, 0.25)), Vector3(-vx * 0.08 + randf_range(-0.5, 0.5), randf_range(0.2, 0.6), -vz * 0.08 + randf_range(-0.5, 0.5)), randf_range(0.4, 0.7), 0.45, Color(0.4, 0.31, 0.24), al, 1.6)

# kto: wróg, który uderzył; da_sie: cios z żółtym znakiem, tarcza działa tylko na takie i tylko od przodu
func oberwij(d: float, zx: float, zz: float, kto: Wrog = null, da_sie := false) -> bool:
	if stan == "martwy" or gra.stan != "gra": return false
	da_sie = da_sie and Narz.roznica(atan2(zx - x, zz - z), a) < 1.3
	var styk := poz() + Vector3(sin(a) * 0.75, 1.1, cos(a) * 0.75)
	if da_sie and stan == "paruj" and t < OKNO:
		if kto: kto.sparowany()
		_do("wolny"); bufor = ""; _tarcza_t = 0.3; vx = 0; vz = 0; gra.stop = 0.12; gra.wstrzas = maxf(gra.wstrzas, 0.3); gra.zwolnij(0.4, 2.2)
		gra.dzwiek.graj("parry%d" % randi_range(1, 2), 1.0); gra.efekty.blysk(styk, Color("ffe2a0"), 3.4); gra.efekty.wybuch(styk, 30, Efekty.ZOLTY, 6, 0.16)
		if not gra.podpowiedz_kontry: gra.podpowiedz_kontry = true; gra.hud.powiedz("Wróg jest odsłonięty. Uderz teraz, a kontra zaboli go dużo mocniej.", 4)
		return false
	if nietykalny > 0: return false
	if da_sie and stan == "blok":
		odnowa = 0.65; var koszt := d * KOSZT_BLOKU
		if sily >= koszt:
			sily -= koszt; _tarcza_t = 0.16; gra.stop = 0.045; gra.wstrzas = maxf(gra.wstrzas, 0.22); gra.dzwiek.graj("block%d" % randi_range(1, 2), 0.8); gra.efekty.wybuch(styk, 12, Efekty.ZOLTY, 4, 0.14)
			var od := Vector2(x - zx, z - zz).normalized() * 3.2; vx = od.x; vz = od.y; return false
		sily = 0; gra.hud.brak_sil = 0.6; gra.dzwiek.graj("block2", 0.9, 0.7) # przełamany blok: cios przechodzi
	hp -= d; blysk = 0.16; nietykalny = 0.5; gra.wstrzas = 0.4; gra.stop = 0.06; gra.dzwiek.graj("hurt", 0.7); gra.efekty.wybuch(poz() + Vector3(0, 1.2, 0), 10, Efekty.KREW, 3); gra.hud.czerwien = 0.75
	var l := Vector2(x - zx, z - zz).normalized() * 6; vx = l.x; vz = l.y; _do("cios"); trzyma = false
	if hp <= 0: hp = 0; _do("martwy"); gra.zgony += 1; gra.dzwiek.graj("edie", 0.7, 0.8); gra.hud.wielki("Płomień zgasł", 2.6); gra.dzwiek.muzyka("gory")
	return true

func _zacznij_cios(mv: float, ix: float, iz: float) -> void:
	if sily < 4: return
	sily = maxf(0, sily - CIOSY[combo].c); odnowa = 0.45
	if bufor == "atak_mysz" and gra.mysz_kat != INF: a = gra.mysz_kat
	else:
		if mv > 0.2: a = atan2(ix, iz)
		var b := INF; var bd := 4.4
		for e in gra.wrogowie:
			if not e.zyje(): continue
			var d: float = Vector2(e.x - x, e.z - z).length() - e.def.r; var k := atan2(e.x - x, e.z - z)
			if d < bd and (mv < 0.2 or Narz.roznica(k, a) < 1.2): b = k; bd = d
		if b != INF: a = b
	bufor = ""; _do("atak")

# za tarczą Kat zwraca się do najbliższego wroga, a gdy nikogo nie ma, w stronę ruchu
func _ku_wrogowi(ile: float, ix: float, iz: float) -> void:
	var b := atan2(ix, iz) if Vector2(ix, iz).length() > 0.2 else a; var bd := 7.0
	for e in gra.wrogowie:
		if not e.zyje() or e.stan == "czeka": continue
		var d: float = Vector2(e.x - x, e.z - z).length() - e.def.r - (2.0 if e.stan in ["zamierza", "atakuje"] else 0.0)
		if d < bd: bd = d; b = atan2(e.x - x, e.z - z)
	a = Narz.obrot(a, b, ile)

func krok(dt: float, ix: float, iz: float) -> void:
	_tarcza_t -= dt; t += dt; nietykalny -= dt; blysk -= dt; bufor_t -= dt; odnowa -= dt
	if bufor_t <= 0: bufor = ""
	if trzyma: trzyma_t += dt
	var mv := Vector2(ix, iz).length(); var wznosi := trzyma and trzyma_t >= 0.24 and stan == "wolny" and plomien > 0
	lampa = clampf(lampa + (dt / 0.22 if wznosi else -dt / 0.18), 0, 1)
	var przy_ogniu := false
	for o in [gra.dolina.kapliczka] + gra.dolina.ogniska:
		if o.pali and Vector2(o.x - x, o.z - z).length() < 6.5: przy_ogniu = true
	plomien = clampf(plomien + ((6.0 if przy_ogniu else -11.0) if wznosi else (34.0 if przy_ogniu else 9.0)) * dt, 0, 100)
	if plomien <= 0 and trzyma: trzyma = false; gra.hud.powiedz("Gromnica przygasła. Odczekaj chwilę albo stań przy ogniu.", 3)
	if odnowa <= 0: sily = minf(100, sily + 46 * dt)
	match stan:
		"wolny":
			var v := 3.0 if wznosi else 5.3
			if mv > 0.12:
				a = Narz.obrot(a, atan2(ix, iz), Narz.ku(15, dt)); vx = ix * v; vz = iz * v; chod += dt * v * minf(1, mv) * 1.75
				if krok_nr < floori(chod / PI): krok_nr = floori(chod / PI); gra.dzwiek.graj("step%d" % randi_range(1, 4), 0.2); _kurz(2, 0.22)
			else: var h := pow(0.7, dt * 60); vx *= h; vz *= h
			if wznosi and mv < 0.12: # stojąc ze światłem, Kat patrzy na najbliższego wroga
				var b: Wrog = null; var bd := 9.0
				for e in gra.wrogowie:
					var d := Vector2(e.x - x, e.z - z).length()
					if e.zyje() and e.stan != "czeka" and d < bd: bd = d; b = e
				if b: a = Narz.obrot(a, atan2(b.x - x, b.z - z), Narz.ku(8, dt))
			if bufor == "tarcza": bufor = ""; _do("paruj"); _ku_wrogowi(1.0, ix, iz); gra.dzwiek.graj("swing1", 0.22, 1.5)
			elif bufor == "unik" and sily >= 10:
				sily = maxf(0, sily - 22); odnowa = 0.5; bufor = ""
				if mv > 0.15: a = atan2(ix, iz)
				nietykalny = maxf(nietykalny, 0.34); _do("unik"); gra.dzwiek.graj("swing2", 0.3, 0.7); _kurz(7, 0.3)
			elif bufor.begins_with("atak"): combo = combo if combo_do > gra.czas_gry else 0; _zacznij_cios(mv, ix, iz)
			elif bufor == "lecz":
				bufor = ""
				if ladunki > 0 and hp < ZYCIE: _do("leczy")
				elif ladunki <= 0: gra.hud.powiedz("Wosk się skończył. Nowe gromnice daje kapliczka.", 2.5)
			elif tarcza and sily > 10: _do("blok")
		"paruj":
			var h := pow(0.7, dt * 60); vx *= h; vz *= h; _ku_wrogowi(Narz.ku(25, dt), ix, iz); odnowa = maxf(odnowa, 0.1) # za uniesioną tarczą siły nie wracają
			if t >= OKNO and tarcza and sily > 0: _do("blok")
			elif t >= 0.48: stan = "wolny"
		"blok": # wolny krok za tarczą, wytrzymałość się nie odnawia
			var h := Narz.ku(12, dt); vx += (ix * 2.2 - vx) * h; vz += (iz * 2.2 - vz) * h; chod += dt * mv * 2.2 * 1.75; odnowa = maxf(odnowa, 0.1); _ku_wrogowi(Narz.ku(10, dt), ix, iz)
			if not tarcza or bufor != "" or sily <= 0: stan = "wolny"
		"atak":
			var c: Dictionary = CIOSY[combo]; var pch := (3.4 if c.dir else 5.0) if t < c.w + 0.06 else 0.0
			vx = sin(a) * pch; vz = cos(a) * pch
			if not trafil and t >= c.w:
				trafil = true; gra.dzwiek.graj("swing%d" % (combo + 1), 0.5); gra.efekty.smuga(poz() + Vector3(0, 1.05, 0), a, c.dir if c.dir else 1, 2.5 if c.dir else 2.8, Color("ffd9a0"))
				for e in gra.wrogowie:
					if not e.zyje() or e.y > 0: continue
					var d: float = Vector2(e.x - x, e.z - z).length() - e.def.r
					if d < (2.05 if c.dir else 2.3) and Narz.roznica(atan2(e.x - x, e.z - z), a) < (1.2 if c.dir else 0.75) + (0.5 if d < 0.5 else 0.0): e.oberwij(c.d)
			if t > c.w + 0.1 and (bufor == "unik" and sily >= 10 or bufor == "tarcza"): stan = "wolny"
			elif t >= c.e:
				combo = (combo + 1) % 3; combo_do = gra.czas_gry + 0.4
				if combo and bufor.begins_with("atak") and sily > 4: _zacznij_cios(mv, ix, iz)
				else: stan = "wolny"
		"unik":
			var v := 10.5 * (1 - t * 1.5) if t < 0.36 else 1.5
			vx = sin(a) * v; vz = cos(a) * v
			if t > 0.44: stan = "wolny"
		"leczy":
			vx = ix * 1.4; vz = iz * 1.4
			if not trafil and t > 0.5:
				trafil = true; ladunki -= 1; hp = minf(ZYCIE, hp + 48); gra.dzwiek.graj("heal", 0.7)
				for i in 18: gra.efekty.iskra(poz() + Vector3(randf() - 0.5, randf(), randf() - 0.5), Vector3(0, 1.5 + randf(), 0), 0.8, 0.22, Efekty.OGIEN)
			if t > 0.8: stan = "wolny"
		"cios":
			var h := pow(0.88, dt * 60); vx *= h; vz *= h
			if t > 0.3: stan = "wolny"
		"martwy":
			vx = 0; vz = 0
			if t > 2.9: gra.od_nowa(false); gra.hud.powiedz("Kapliczka przyjęła Cię z powrotem." + (" Zapalone watry nadal płoną." if gra.ile_plonie() > 1 else (" Zapalona watra nadal płonie." if gra.ile_plonie() else "")), 4)
			return
	x += vx * dt; z += vz * dt
	for e in gra.wrogowie:
		if not e.zyje() or e.y > 0 or stan == "unik": continue
		var d := Vector2(x - e.x, z - e.z); var l := maxf(0.01, d.length()); var m: float = PROMIEN + e.def.r * 0.85
		if l < m: x = e.x + d.x / l * m; z = e.z + d.y / l * m
	var p := gra.zderz(x, z, PROMIEN)
	if gra.walka: p = Dolina.KRAG + (p - Dolina.KRAG).limit_length(12.2)
	x = p.x; z = p.y
	_miejsca(dt, wznosi)

func _miejsca(dt: float, wznosi: bool) -> void:
	var k: Dictionary = gra.dolina.kapliczka
	if wznosi and Vector2(k.x - x, k.z - z).length() < 3.4 and (hp < ZYCIE or ladunki < max_ladunkow):
		hp = ZYCIE; ladunki = max_ladunkow; gra.dzwiek.graj("levelup", 0.5); gra.hud.powiedz("Kapliczka leczy rany i oddaje gromnice.", 3)
	for w in gra.dolina.ogniska:
		if w.pali: continue
		w.grzanie = clampf(w.grzanie + (dt / 1.5 if Vector2(w.x - x, w.z - z).length() < 3.6 and lampa > 0.8 else -dt * 0.5), 0, 1)
		var s := Vector3(w.x, w.h, w.z)
		if w.grzanie > 0 and randf() < dt * 30: gra.efekty.iskra(s + Vector3(randf() - 0.5, 0, randf() - 0.5), Vector3(0, randf_range(1.5, 3.5), 0), 0.7, 0.2, Efekty.OGIEN)
		if w.grzanie >= 1:
			w.pali = true; gra.dzwiek.graj("fireball", 0.8); gra.dzwiek.graj("blast", 0.5); gra.wstrzas = 0.35; gra.efekty.wybuch(s, 46, Efekty.OGIEN, 6, 0.3)
			for e in gra.wrogowie: if e.ognisko == w: e.mrok = minf(e.mrok, 0.01)
			gra.hud.odswiez_cel(); var trzy := gra.ile_plonie() == 3
			gra.hud.powiedz("Trzecia watra płonie. Na północy zajęły się ciernie." if trzy else w.nazwa + " płonie. W jej blasku mrok nie wraca.", 4.5)
			if trzy: gra.dzwiek.graj("quake", 0.8)
	if not gra.swieca and Vector2(x, z).distance_to(Dolina.SWIECA) < 1.4:
		gra.swieca = true; ladunki += 1; gra.dolina.swieca.visible = false; gra.dzwiek.graj("levelup", 0.6); gra.hud.powiedz("Świeca z cudzej mogiły. Niesiesz o jedną gromnicę więcej.", 4.5)
	if not gra.walka and not gra.po_bossie and Vector2(x, z).distance_to(Dolina.KRAG) < 10.5: gra.zacznij_walke()

# ===== ANIMACJA
# pozy: [pochylenie, skręt, przechył, bark P x,y,z, łokieć P x,y, topór, bark L x,y,z, łokieć L x,y, biodra, udo L, udo P, kolano L, kolano P]
const SPOCZ := [0.06, -0.12, 0, -0.3, 0, -0.22, -1.15, 0, 0.1, -0.3, 0, 0.18, -1.75, -0.75, 0, 0.12, -0.16, 0.1, 0.16]
const POZY := { # zamach, cios, wybrzmienie
	1: [[0.1, -1.15, 0.06, -1.1, 0, -1.05, -1.2, 0, 0.9, -0.5, 0, 0.35, -1.6, -0.5, -0.1, -0.5, 0.45, 0.6, 0.35], [0.26, 0.95, -0.08, -1.5, 0, 0.35, -0.12, 0, 1.42, -0.2, 0, 0.5, -1.5, -0.5, -0.12, -0.75, 0.5, 0.75, 0.2], [0.2, 1.2, -0.06, -1.15, 0, 0.75, -0.5, 0, 1.2, -0.2, 0, 0.5, -1.6, -0.6, -0.1, -0.6, 0.4, 0.65, 0.2]],
	-1: [[0.12, 1.2, -0.05, -1.35, 0, 0.85, -0.95, 0, 0.9, -0.2, 0, 0.6, -1.5, -0.4, -0.1, 0.4, -0.5, 0.3, 0.6], [0.24, -0.95, 0.08, -1.45, 0, -0.6, -0.1, 0, 1.42, -0.5, 0, 0.4, -1.5, -0.5, -0.12, 0.5, -0.75, 0.2, 0.75], [0.18, -1.15, 0.06, -1.15, 0, -1, -0.4, 0, 1.2, -0.5, 0, 0.35, -1.6, -0.6, -0.1, 0.4, -0.6, 0.2, 0.6]],
	0: [[-0.3, -0.25, 0, -2.75, 0, -0.15, -1.15, 0, 0.5, -0.9, 0, 0.3, -1.7, -0.5, 0.05, 0.25, -0.2, 0.15, 0.3], [0.72, 0.15, 0, -0.95, 0, 0.1, -0.1, 0, 1.35, 0.3, 0, 0.6, -1.3, -0.3, -0.27, -1.05, 0.55, 1.15, 0.45], [0.6, 0.15, 0, -0.75, 0, 0.1, -0.25, 0, 1.25, 0.2, 0, 0.5, -1.4, -0.4, -0.24, -0.95, 0.5, 1.05, 0.45]]}
const UNIK := [1.05, 0, 0, -0.9, 0, 0.25, -1.9, 0, 0.4, -0.9, 0, -0.1, -2, -0.5, -0.2, -1.65, -1.5, 1.9, 1.8]
const OBRYW := [-0.42, 0.25, 0.12, -0.5, 0, -0.95, -0.6, 0, 0.2, -0.4, 0, 0.9, -1, -0.2, -0.06, -0.3, 0.35, 0.5, 0.3]
const KLEKA := [0.75, 0, 0.1, -0.2, 0, -0.3, -0.3, 0, 1, -0.7, 0, 0.2, -1.3, -0.5, -0.36, -0.35, 0.55, 1.95, 1.1]
const PADA := [1.35, 0.1, 0.2, -1.2, 0, -0.5, -0.5, 0, 1.3, -1.9, 0, 0.2, -0.4, 0, -0.62, -0.1, 0.1, 1.5, 1.4]
const BLOK := [0.2, 0.3, 0, -0.5, 0, -0.55, -1.2, 0, 0.35, -1.15, 0, 0.1, -1.0, -0.7, -0.08] # bez nóg
const BIODRA := 0.8

func klatka(dt: float, czas: float) -> void:
	var predkosc := Vector2(vx, vz).length(); var mv := clampf(predkosc / 4.6, 0, 1) if stan in ["wolny", "leczy", "blok"] else 0.0
	var w := sin(chod); var co := cos(chod); var odd := sin(czas * 1.9); var p: Array = SPOCZ.duplicate(); var k := Narz.ku(15, dt); var salto := 0.0
	p[0] += odd * 0.015; p[3] += odd * 0.025; p[9] -= odd * 0.03; p[14] += odd * 0.008
	if mv > 0.02:
		p[0] += 0.2 * mv; p[1] += -w * 0.17 * mv; p[2] += co * 0.035 * mv; p[3] += w * 0.42 * mv; p[6] -= 0.12 * mv; p[9] -= w * 0.1 * mv; p[14] += (absf(co) * 0.085 - 0.05) * mv
		p[15] = p[15] * (1 - mv) - w * 0.88 * mv; p[16] = p[16] * (1 - mv) + w * 0.88 * mv; p[17] = p[17] * (1 - mv) + (0.22 + 0.95 * maxf(0, co)) * mv; p[18] = p[18] * (1 - mv) + (0.22 + 0.95 * maxf(0, -co)) * mv
	if lampa > 0.05 and stan == "wolny":
		var u := Narz.lagodz(lampa); p[0] -= 0.12 * u; p[1] += 0.3 * u; p[9] += (-2.75 - p[9]) * u; p[11] += (-0.1 - p[11]) * u; p[12] += (-0.22 - p[12]) * u; p[13] *= 1 - u
	if stan in ["paruj", "blok"] or _tarcza_t > 0 and stan == "wolny":
		for i in BLOK.size(): p[i] = BLOK[i] + (p[i] - SPOCZ[i]) * 0.4
		# Dopiero gdy tarcza minie łokieć, dłoń z latarnią wychodzi obok jej krawędzi.
		var bok := smoothstep(0.65, 0.96, _tarcza_k)
		p[9] += 0.17 * bok
		p[11] += 0.27 * bok
		p[12] -= 0.16 * bok
		p[13] += 1.09 * bok
		p[15] -= 0.18 * (1 - mv); p[16] += 0.3 * (1 - mv); p[17] += 0.25; p[18] += 0.2; k = Narz.ku(26, dt)
		if stan == "paruj": var u := sin(PI * clampf(t / 0.26, 0, 1)); p[1] += 0.3 * u; p[9] -= 0.35 * u; p[12] += 0.5 * u # wypchnięcie tarczy
		if _tarcza_t > 0: p[0] -= 0.3 * _tarcza_t / 0.16 if stan == "blok" else 0.0
	_ustaw_tarcze(dt)
	match stan:
		"atak":
			var c: Dictionary = CIOSY[combo]; var q: Array = POZY[c.dir]; var e: float = t - c.w; k = Narz.ku(30 if e < 0 else 55, dt)
			p = Narz.mieszaj(p, q[0], _wyb(t / (c.w * 0.8))) if e < 0 else (Narz.mieszaj(q[0], q[1], _wyb(e / 0.085)) if e < 0.085 else Narz.mieszaj(q[1], q[2], Narz.lagodz((e - 0.085) / (c.e - c.w))))
		"unik":
			var u := clampf(t / 0.4, 0, 1); salto = u * TAU if u < 1 else 0.0; p = UNIK; k = Narz.ku(26, dt)
		"leczy":
			var u := Narz.lagodz(t / 0.3) * (1 - Narz.lagodz((t - 0.6) / 0.2)); p[0] += 0.2 * u; p[9] += (-1.25 - p[9]) * u; p[12] += (-1.9 - p[12]) * u; p[13] += (-0.95 - p[13]) * u
		"cios": p = OBRYW
		"martwy":
			p = Narz.mieszaj(p, KLEKA, Narz.lagodz(t / 0.5))
			if t > 0.6: p = Narz.mieszaj(p, PADA, Narz.lagodz((t - 0.6) / 0.6))
	var tul: Node3D = sz.staw.body
	tul.position.y += (BIODRA + p[14] - tul.position.y) * k; sz.staw.lL.position.y = tul.position.y - 0.02; sz.staw.lR.position.y = tul.position.y - 0.02
	sz.idz("body", p[0], p[1], p[2], k); sz.idz("head", -p[0] * 0.75 - 0.1, -p[1] * 0.7, -p[2], k); sz.idz("aR", p[3], p[4], p[5], k); sz.idz("eR", p[6], p[7], 0, k); sz.idz("tool", p[8], 0, 0, k)
	sz.idz("aL", p[9], p[10], p[11], k); sz.idz("eL", p[12], p[13], 0, k); sz.idz("lL", p[15], 0, 0.05, k); sz.idz("lR", p[16], 0, -0.05, k); sz.idz("kL", p[17], 0, 0, k); sz.idz("kR", p[18], 0, 0, k)
	# latarnia wisi pionowo i lekko się kołysze
	_kolys_v = _kolys_v * exp(-dt * 3) + (-_kolys * 60 - (predkosc - _v0) * 1.6 / maxf(dt, 0.004) * 0.016) * dt; _kolys += _kolys_v * dt; _v0 = predkosc
	var odwr: Quaternion = (tul.quaternion * sz.staw.aL.quaternion * sz.staw.eL.quaternion).inverse()
	sz.staw.held.quaternion = odwr * Basis.from_euler(Vector3(clampf(_kolys * 6, -0.5, 0.5) + sin(czas * 2.3) * 0.04 + w * 0.12 * mv, 0, sin(czas * 1.7) * 0.03), EULER_ORDER_XYZ).get_rotation_quaternion()
	# poły kożucha odchylają się od nóg i ciągną za ruchem
	var ciag := clampf(predkosc / 10, 0, 0.75); var tr: Vector3 = sz.rot.body; var skret := (tr.y - _tul0) / maxf(dt, 0.004); _tul0 = tr.y
	# Kolana względem pasa, z uwzględnieniem skrętu i pochylenia tułowia.
	var pas := tul.transform.affine_inverse()
	var kolana: Array[Vector3] = [
		pas * (sz.staw.lL.transform * sz.staw.kL.position) + Vector3.UP * 0.02,
		pas * (sz.staw.lR.transform * sz.staw.kR.position) + Vector3.UP * 0.02,
	]
	for i in 8:
		var ka := (i + 0.5) * PI / 4
		var kierunek := Vector3(sin(ka), 0, cos(ka))
		var chce := tr.x * kierunek.z * 0.75 - maxf(0, -kierunek.z) * ciag * 0.22
		chce -= minf(absf(skret) * 0.018, 0.24) + 0.02 + 0.02 * sin(czas * 2 + ka * 2)
		# Styczna do nogawki o promieniu 0,15 m. Materiał już przy pasie odstaje o 0,05 m,
		# a ku dołowi rozszerza się o 0,26 rad. Kolano wypycha go bez opóźnienia.
		var granica := 0.35
		for kolano in kolana:
			var bok := kolano.dot(kierunek) - 0.27
			if bok < -0.2 or absf(kolano.cross(kierunek).y) > 0.34: continue
			var odleglosc := Vector2(bok, kolano.y).length()
			var kat := atan2(bok, -kolano.y) + asin(0.1 / maxf(0.1, odleglosc))
			granica = minf(granica, 0.26 - kat)
		var nazwa := "pola_%d" % i
		var wychylenie := lerpf(sz.rot[nazwa].x, minf(chce, granica), Narz.ku(16, dt))
		sz.ustaw(nazwa, Vector3(clampf(minf(wychylenie, granica), -1.02, 0.35), 0, 0))
	# Ręcznik spoczywa na bardziej wysuniętej z przednich poł, także w wykroku.
	var przod := minf(sz.rot.pola_0.x, sz.rot.pola_7.x)
	var re: Vector3 = sz.rot.towel
	re.x = przod - 0.24
	re.z += (-w * 0.13 * mv - re.z) * Narz.ku(8, dt)
	sz.ustaw("towel", re)
	# całe ciało na mapie; przy uniku obrót wokół środka
	var y := gra.dolina.wysokosc(x, z); var bas := Basis.from_euler(Vector3(salto, a, 0), EULER_ORDER_YXZ)
	position = Vector3(x, y, z) + ((Vector3(0, 0.72, 0) - bas * Vector3(0, 0.72, 0)) if salto else Vector3.ZERO); basis = bas.scaled(Vector3.ONE * 1.28)
	_cien.position = Vector3(x, y + 0.05, z)
	var pl := 1 + 0.07 * sin(czas * 13) + 0.05 * sin(czas * 29); var na := maxf(0, 1 - t) if stan == "martwy" else 1.0; var moc := (0.35 + 0.65 * plomien / 100) * na
	for i in sz.zary.size(): var f: MeshInstance3D = sz.zary[i][0]; f.visible = na > 0.05; f.scale.y = (0.7 if i else 1.0) * (1 + 0.18 * sin(czas * 17 + i * 2)); f.set_instance_shader_parameter("moc", 2.5 + lampa * 2)
	var r: Vector3 = sz.staw.held.global_position - Vector3(0, 0.3, 0)
	_aura.position = r; _aura.scale = Vector3.ONE * maxf(0.01, (0.62 + lampa * 2.2) * pl * moc)
	swiatlo.position = r + Vector3(0.55 + sin(a) * 0.6, 0.75 + lampa * 0.5, 0.55 + cos(a) * 0.6); swiatlo.light_energy = (17 + lampa * 46) * pl * moc / PI; swiatlo.omni_range = 13 + lampa * 9
	sz.barwa(0, Color(0.6 if blysk > 0 else 0.0, 0, 0))
	RenderingServer.global_shader_parameter_set("kat_poz", Vector3(x, y, z))

# tarcza wędruje z pleców przez lewy bok przed Kata
func _ustaw_tarcze(dt: float) -> void:
	var przod := stan in ["paruj", "blok"] or _tarcza_t > 0 and stan == "wolny"; _tarcza_k += ((1.0 if przod else 0.0) - _tarcza_k) * Narz.ku(26 if przod else 9, dt)
	var u := _tarcza_k; var th := lerpf(PI, 0.12, u); var pch := 0.2 * sin(PI * clampf(t / 0.26, 0, 1)) if stan == "paruj" else (-0.14 * clampf(_tarcza_t / 0.16, 0, 1) if stan == "blok" else 0.0)
	sz.staw.tarcza.position = Vector3(sin(th) * 0.6 - 0.03 * (1 - u), lerpf(0.27, 0.22, u), cos(th) * (lerpf(0.4, 0.56, u) + pch)); sz.ustaw("tarcza", Vector3(0.1 - 0.3 * u, th, 0.75 * (1 - u)))

static func _wyb(v: float) -> float: return 1 - pow(1 - clampf(v, 0, 1), 3)
