# Test: godot --path . -- --test        bot przechodzi fragment 20 razy i wypisuje wynik
#       godot --path . -- --test=klawisze   udaje klawisze i mysz, sprawdza sterowanie i menu
#       godot --headless --path . -- --test=zasady   brama, świeca, arena, śmierć przy bossie, tarcza
#       godot --path . -- --test=przyciecia   bot gra na żywo całą dolinę i wypisuje klatki dłuższe niż 12 ms
#       godot --path . -- --test=pomiar     mierzy czas klatki (bez synchronizacji z ekranem)
#       godot --path . -- --zrzuty=FOLDER   zapisuje zrzuty z kamery gry
#       godot --path . -- --portret=FOLDER  Kat z bliska z czterech stron i w kilku pozach
extends Node
var gra: Gra

func _ready() -> void:
	gra.recznie = true; gra.bot = Vector2.ZERO; AudioServer.set_bus_mute(0, true)
	await get_tree().process_frame
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--zrzuty="): await _zrzuty(a.trim_prefix("--zrzuty="))
		elif a.begins_with("--portret="): await _portret(a.trim_prefix("--portret="))
		elif a == "--test=klawisze": await _klawisze()
		elif a == "--test=zasady": _zasady(); _tarcza()
		elif a == "--test=przyciecia": await _przyciecia()
		elif a == "--test=pomiar": await _pomiar()
		elif a.begins_with("--test"): _bot(maxi(1, int(a.trim_prefix("--test="))) if "=" in a else 20)
	get_tree().quit()

func _kroki(n: int, f := Callable()) -> void:
	for i in n:
		if f.is_valid(): f.call()
		gra.klatka(1 / 60.0)

const TRASA := ["start", "rozstaj", "gaj", "srodek", "kolyba", "mogila", "kolyba", "potok", "srodek", "brama", "jar", "krag"]
var _i := 1; var _zg := 0
# jeden ruch bota, przepisany z ../gromnica-3d/test/bot.js
func _mysl(czas: float) -> void:
	var k := gra.kat; var tu := Vector2(k.x, k.z); var swiatlo := false; gra.bot = Vector2.ZERO
	if gra.zgony != _zg: _zg = gra.zgony; _i = 1
	var e: Wrog = null; var bd := INF
	for o in gra.wrogowie:
		var d := tu.distance_to(Vector2(o.x, o.z))
		if o.zyje() and (o.stan != "czeka" or d < 8.5) and d < bd: bd = d; e = o
	if e and k.stan != "martwy":
		var v := (Vector2(e.x, e.z) - tu).normalized(); var d: float = bd - e.def.r; var c := e.cios
		var groza: bool = (e.stan == "zamierza" and e.t > c.wind * 0.84 and (c.has("lot") or d < c.get("r", 0) + c.get("off", 0) + 1)) or (e.stan == "atakuje" and c.has("wir") and d < 4) or gra._korzenie.any(func(h: Dictionary) -> bool: return h.t < 0 and h.t > -0.25 and tu.distance_to(Vector2(h.x, h.z)) < 2)
		if groza:
			gra.bot = (-v * 0.6 + Vector2(v.y, -v.x) * (1 if int(czas) % 2 else -1)).normalized()
			if randf() < 0.35: k.nacisnij("unik")
		elif k.hp < 55 and k.ladunki and d > 3 and k.stan == "wolny": k.nacisnij("lecz")
		elif e.mrok > 0 and k.plomien > 2: swiatlo = true; gra.bot = v if d > 6 else (-v if d < 3 else Vector2.ZERO)
		elif d > 1.5: gra.bot = v
		elif k.sily > 25 and (e.stan != "zamierza" or e.t < c.wind * 0.4): k.nacisnij("atak")
	else:
		var w = null
		for o in gra.dolina.ogniska: if not o.pali and tu.distance_to(Vector2(o.x, o.z)) < 9: w = o
		if w:
			if tu.distance_to(Vector2(w.x, w.z)) > 2.8: gra.bot = (Vector2(w.x, w.z) - tu).normalized()
			else: swiatlo = true
		else:
			var p: Array = Dolina.POLANY[TRASA[_i]]; var c := Vector2(p[0], p[1]); gra.bot = (c - tu).normalized()
			if tu.distance_to(c) < (3.2 if TRASA[_i] in ["gaj", "potok", "kolyba"] else 1.6) and _i < TRASA.size() - 1: _i += 1
	if swiatlo and not k.trzyma: k.lampa_start()
	if not swiatlo and k.trzyma: k.trzyma_t = 1; k.lampa_stop()

func _bot(ile := 20) -> void:
	var k := gra.kat; var wyniki := []; var t0 := Time.get_ticks_msec()
	for proba in ile:
		gra.zacznij(); _i = 1; _zg = 0; var t := 0.0
		while t < 420 and not gra.po_bossie: _mysl(t); gra.klatka(1 / 60.0); t += 1 / 60.0
		if not gra.po_bossie: print("nie ukończył: kat ", [k.x, k.z, k.stan, k.hp, k.plomien], " cel ", TRASA[_i], " pali ", gra.ile_plonie(), " boss ", gra.boss.hp)
		wyniki.append([gra.po_bossie, snappedf(gra.czas_gry, 0.1), gra.zgony, gra.swieca])
	var zg := 0.0
	for w: Array in wyniki: zg += w[2]
	print("WYNIK: ukończone %d z %d w %d ms, średnio %.2f zgonu. [koniec, czas, zgony, świeca]: %s" % [wyniki.filter(func(w: Array) -> bool: return w[0]).size(), ile, Time.get_ticks_msec() - t0, zg / ile, wyniki])

func _zapisz(f: String, n: String) -> void:
	await get_tree().process_frame; await RenderingServer.frame_post_draw; await get_tree().process_frame; await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/%s.png" % [f, n]); print("zrzut ", n)

func _staw(x: float, z: float, a: float, n := 90) -> void:
	_kroki(n, func() -> void: gra.kat.x = x; gra.kat.z = z; gra.kat.a = a; gra.kat.hp = 120; gra.kat.nietykalny = 9)

func _zrzuty(f: String) -> void:
	DirAccess.make_dir_recursive_absolute(f); var k := gra.kat; var e := gra.wrogowie[0]; var w: Dictionary = gra.dolina.ogniska[0]
	_kroki(60); await _zapisz(f, "0_menu")
	gra.zacznij(); _staw(-33.2, 24.2, 0.6); await _zapisz(f, "1_start")
	gra.hud.czysc(); _staw(-21, 15, 2.4); await _zapisz(f, "2_rozstaj")
	var wrog := func(x: float, z: float) -> void: e.x = x; e.z = z; e.stan = "idzie"; e.gotow = 9; k.nietykalny = 9; e.a = atan2(k.x - x, k.z - z)
	gra.bot = Vector2(-0.7, -0.7); k.x = -22; k.z = 5; _kroki(40, func() -> void: wrog.call(-26.5, -2.5)); await _zapisz(f, "3_bieg")
	gra.bot = Vector2.ZERO; k.lampa_start(); _kroki(55, func() -> void: k.x = -24; k.z = 0.6; k.a = 3.6; wrog.call(-26, -3)); await _zapisz(f, "4_mrok")
	k.lampa_stop(); e.mrok = 0; w.pali = true; _kroki(120, func() -> void: k.x = -22.5; k.z = -2; k.a = -1.2; wrog.call(-25.3, -1.2)); await _zapisz(f, "5_watra")
	k.x = -21.5; k.z = -1; wrog.call(-23.8, -1); e.gotow = 0; k.a = e.a + PI; _kroki(30, func() -> void: k.nietykalny = 9); await _zapisz(f, "6_zapowiedz")
	_kroki(60); k.a = -1.4; wrog.call(k.x + sin(k.a) * 1.9, k.z + cos(k.a) * 1.9); k.nacisnij("atak"); _kroki(10, func() -> void: e.gotow = 9); await _zapisz(f, "7_cios")
	_kroki(60); k.a = 0.6; gra.bot = Vector2(0.5, 0.5); k.nacisnij("unik"); _kroki(12); await _zapisz(f, "8_unik")
	# tarcza: blok, parowanie, kontra
	var az := func(w: Callable, n := 400) -> void:
		for i in n:
			if w.call(): return
			gra.klatka(1 / 60.0)
	k.stan = "wolny"; k.sily = 100; gra.bot = Vector2.ZERO; gra.hud.czysc(); k.x = -21.5; k.z = -1; k.a = 0.3; wrog.call(k.x + sin(k.a) * 2.6, k.z + cos(k.a) * 2.6)
	k.tarcza_start(); _kroki(30, func() -> void: k.nietykalny = 9); await _zapisz(f, "9a_blok"); k.tarcza_stop(); _kroki(30); k.a = -1.0; wrog.call(k.x + sin(k.a) * 2.6, k.z + cos(k.a) * 2.6); _kroki(5)
	e.gotow = 0; e.cios = e.def.ciosy[0]; e._do("zamierza"); e._znak = gra.efekty.znak(e.cios.r, e.cios.get("luk", TAU), true); k.nietykalny = 0
	az.call(func() -> bool: return e.t > e.cios.wind - 0.25); await _zapisz(f, "9b_zolty_znak")
	az.call(func() -> bool: return e.stan == "atakuje" and e.t > e.cios.act * 0.2); k.tarcza_start(); k.tarcza_stop(); az.call(func() -> bool: return e.stan == "ogluszony"); _kroki(3); await _zapisz(f, "9c_parowanie")
	_kroki(25); k.nacisnij("atak"); az.call(func() -> bool: return not e.kontra); _kroki(2); await _zapisz(f, "9d_kontra"); e.gotow = 9; e._do("idzie")
	# reszta doliny
	var d := gra.dolina; gra.zacznij(); gra.hud.czysc(); gra.bot = Vector2.ZERO
	var scena := func(n: String, i: int, kx: float, kz: float, ex: float, ez: float, ck: String, ile: int) -> void:
		var o := gra.wrogowie[i]; o.mrok = 0; k.stan = "wolny"; k.x = kx; k.z = kz; k.a = atan2(ex - kx, ez - kz); k.sily = 100; gra.hud.czysc(); _kroki(50, func() -> void: o.x = ex; o.z = ez; o.stan = "idzie"; o.gotow = 9; o.a = k.a + PI; k.x = kx; k.z = kz; k.nietykalny = 9; k.hp = 120)
		if ck:
			o.cios = o.def.ciosy.filter(func(c: Dictionary) -> bool: return c.k == ck)[0]; o._do("zamierza")
			if o.cios.has("r"): o._znak = gra.efekty.znak(o.cios.r, o.cios.get("luk", TAU), o.da_sie_sparowac())
			_kroki(ile, func() -> void: k.nietykalny = 9; k.hp = 120)
		await _zapisz(f, n); o._usun_znak(); o.y = 0; o.wir = 0; o._do("idzie")
	var ukryj := func(i: int) -> void: gra.wrogowie[i].stan = "znikl"; gra.wrogowie[i].visible = false
	_staw(6, 19.5, -2.4); await _zapisz(f, "10_potok"); _staw(18, 1.5, 2.3); await _zapisz(f, "11_kolyba"); _staw(37.2, 12.6, 2.2); gra.hud.czysc(); await _zapisz(f, "12_mogila")
	d.ogniska[1].pali = true; await scena.call("13_owczarz", 1, 4, 13.5, 6.6, 12, "", 0); await scena.call("14_owczarz_zamach", 1, 4, 13.5, 6.6, 12, "zamach", 38); await scena.call("15_owczarz_pchniecie", 1, 3, 13.5, 6.6, 12, "pchniecie", 45); ukryj.call(1)
	d.ogniska[2].pali = true; await scena.call("16_wypalony", 2, 20, 3, 22.6, 2, "", 0); await scena.call("17_wypalony_mlot", 2, 20, 3, 22.6, 2, "mlot", 52); await scena.call("18_wypalony_po", 2, 20, 3, 22.6, 2, "mlot", 72); ukryj.call(2); ukryj.call(0)
	d.ogniska[0].pali = false; _staw(1.6, -8.6, 2.9); await _zapisz(f, "19_brama"); d.ogniska[0].pali = true; _staw(1.6, -8.6, 2.9, 75); await _zapisz(f, "20_brama_plonie"); _staw(7.6, -20, 2.7); await _zapisz(f, "21_jar")
	k.x = 14; k.z = -29.5; k.a = 2.8; _kroki(75, func() -> void: k.x = 14; k.z = -29.5; k.nietykalny = 9); await _zapisz(f, "22_czuhajster_ryk")
	for c: Array in [["23_cz_zamach", "zamach", 45], ["24_cz_mlot", "mlot", 60], ["25_cz_korzenie", "korzenie", 85], ["26_cz_susel", "susel", 62], ["27_cz_taniec", "taniec", 100]]: await scena.call(c[0], 3, 15, -33, 17.5 if c[1] != "susel" else 20.0, -36 if c[1] != "susel" else -39.5, c[1], c[2])
	gra.boss.hp = 280; gra.boss._do("idzie"); k.x = 14; k.z = -31; _kroki(120, func() -> void: k.nietykalny = 9; k.hp = 120); await _zapisz(f, "28_cz_mrok")
	k.lampa_start(); _kroki(70, func() -> void: k.nietykalny = 9; k.hp = 120; k.plomien = 100); await _zapisz(f, "29_cz_wypalanie"); k.lampa_stop()
	gra.boss.mrok = 0; gra.boss.oberwij(999); _kroki(150); await _zapisz(f, "30_koniec_walki"); _kroki(400); await _zapisz(f, "31_koniec")

func _klawisz(k: Key, w_dol: bool) -> void:
	var e := InputEventKey.new(); e.physical_keycode = k; e.keycode = k; e.pressed = w_dol; Input.parse_input_event(e)
func _mysz(b: MouseButton, w_dol: bool, p: Vector2) -> void:
	var e := InputEventMouseButton.new(); e.button_index = b; e.pressed = w_dol; e.position = p; e.global_position = p; Input.parse_input_event(e)
func _czekaj(s: float) -> void: await get_tree().create_timer(s).timeout
func _ok(co: String, w: bool) -> void: print("OK    " if w else "BŁĄD  ", co)

func _klawisze() -> void:
	gra.recznie = false; gra.bot = null; var k := gra.kat; var e := gra.wrogowie[0]; var s := Vector2(get_window().size)
	await _czekaj(0.5); _klawisz(KEY_ENTER, true); _klawisz(KEY_ENTER, false); await _czekaj(0.3); _ok("Enter na „Zagraj” zaczyna grę", gra.stan == "gra")
	var x := k.x; var z := k.z; _klawisz(KEY_D, true); await _czekaj(0.5); _klawisz(KEY_D, false); _ok("D: ruch w prawo ekranu", k.x > x + 1 and k.z < z - 1)
	await _czekaj(0.3); _klawisz(KEY_J, true); _klawisz(KEY_J, false); await _czekaj(0.1); _ok("J: cios", k.stan == "atak")
	await _czekaj(0.8); _klawisz(KEY_SPACE, true); _klawisz(KEY_SPACE, false); await _czekaj(0.1); _ok("spacja: unik", k.stan == "unik")
	await _czekaj(0.8); _mysz(MOUSE_BUTTON_LEFT, true, s * Vector2(0.8, 0.5)); _mysz(MOUSE_BUTTON_LEFT, false, s * Vector2(0.8, 0.5)); await _czekaj(0.1); _ok("lewy przycisk myszy: cios w stronę kursora", k.stan == "atak" and Narz.roznica(k.a, 3 * PI / 4) < 0.35)
	await _czekaj(0.8); _mysz(MOUSE_BUTTON_RIGHT, true, s / 2); await _czekaj(0.7); _ok("prawy przycisk: uniesiona gromnica", k.lampa > 0.9); _mysz(MOUSE_BUTTON_RIGHT, false, s / 2); await _czekaj(0.4); _ok("puszczenie opuszcza gromnicę", k.lampa < 0.1)
	k.hp = 50; _klawisz(KEY_F, true); await _czekaj(0.08); _klawisz(KEY_F, false); await _czekaj(1.1); _ok("krótkie F leczy", k.hp == 98 and k.ladunki == 2)
	_klawisz(KEY_L, true); await _czekaj(0.05); _ok("L: parowanie", k.stan == "paruj"); await _czekaj(0.3); _ok("przytrzymane L: blok", k.stan == "blok"); _klawisz(KEY_L, false); await _czekaj(0.05); _ok("puszczone L: koniec bloku", k.stan == "wolny")
	_klawisz(KEY_ESCAPE, true); _klawisz(KEY_ESCAPE, false); await _czekaj(0.2); _ok("Esc: pauza", gra.stan == "pauza"); var t := gra.czas_gry; await _czekaj(0.2); _ok("pauza zatrzymuje czas", gra.czas_gry == t)
	_klawisz(KEY_ESCAPE, true); _klawisz(KEY_ESCAPE, false); await _czekaj(0.2); _ok("Esc: powrót", gra.stan == "gra")
	await _pad_proby(k)
	k.x = -25; k.z = -2.2; k.hp = 1; k.nietykalny = 0; k.oberwij(5, -25, -8); await _czekaj(3.4); _ok("śmierć: powrót do kapliczki", k.hp == Kat.ZYCIE and k.z > 20 and gra.zgony == 1)
	gra.zacznij(); k.x = 16; k.z = -30; await _czekaj(0.3); _ok("wejście na arenę zaczyna walkę", gra.walka)
	gra.boss.mrok = 0; gra.boss.oberwij(9999); await _czekaj(12); _ok("po bossie: ekran końca", gra.stan == "koniec")
	_klawisz(KEY_ENTER, true); _klawisz(KEY_ENTER, false); await _czekaj(0.3); _ok("„Zagraj jeszcze raz” zaczyna od nowa", gra.stan == "gra" and not gra.po_bossie and gra.boss.zyje() and gra.ile_plonie() == 0)

# zasady doliny, bez okna
func _zasady() -> void:
	var k := gra.kat; var d := gra.dolina; gra.zacznij(); gra.bot = Vector2.ZERO
	var idz := func(cel: Vector2, n: int) -> void: _kroki(n, func() -> void: gra.bot = (cel - Vector2(k.x, k.z)).normalized(); k.nietykalny = 9; k.hp = 120)
	k.x = 1.5; k.z = -9; idz.call(Vector2(8, -22), 240); _ok("ciernie zatrzymują przed bramą", k.z > -14.5)
	for o in d.ogniska: o.pali = true
	_kroki(170); _ok("trzy watry spalają ciernie", d.ciernie == 0); idz.call(Vector2(8, -22), 240); _ok("droga do jaru wolna", k.z < -20)
	k.ladunki = 3; k.x = 38; k.z = 12; idz.call(Dolina.SWIECA, 60); _ok("świeca daje czwartą gromnicę", gra.swieca and k.ladunki == 4 and k.max_ladunkow == 4 and not d.swieca.visible)
	k.x = 14; k.z = -28; _kroki(5); _ok("boss się budzi", gra.walka and gra.boss.stan == "ryczy"); idz.call(Vector2(8, -18), 200); _ok("z areny nie da się wyjść w czasie walki", Vector2(k.x, k.z).distance_to(Dolina.KRAG) < 12.3)
	gra.boss.hp = 200; k.nietykalny = 0; k.hp = 1; k.oberwij(5, 16, -35); gra.bot = Vector2.ZERO; _kroki(200); _ok("śmierć przy bossie: kapliczka, boss zdrowy, watry płoną, świeca zostaje", k.z > 20 and not gra.walka and gra.boss.hp == 480 and gra.ile_plonie() == 3 and k.ladunki == 4)
	var zla := 0
	for i in 4000: # wysokość pod nogami nie skacze nigdzie, gdzie da się chodzić
		var x := randf_range(-42, 44); var z := randf_range(-48, 34)
		if d.brzeg(x, z) < -0.3 and absf(d.wysokosc(x, z) - d.wysokosc(x + 0.25, z)) > 0.35: zla += 1
	_ok("podłoże bez uskoków na ścieżkach (%d)" % zla, zla == 0)

func _pomiar() -> void:
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED); gra.recznie = false; gra.zacznij(); gra.bot = Vector2.ZERO; var k := gra.kat; var d: Dictionary = gra.dolina.ogniska[0]
	for m: Array in [["start", -33.0, 24.0, false], ["gaj z ogniem", -22.5, -1.0, true], ["potok", 4.0, 19.0, true], ["kolyby", 20.0, 2.0, true], ["mogiła", 37.0, 12.0, true], ["arena, walka", 14.0, -31.0, true]]:
		k.x = m[1]; k.z = m[2]; k.nietykalny = 999; k.hp = 99999; gra.dolina.ogniska.map(func(o: Dictionary) -> void: o.pali = m[3]); await _czekaj(1.5); var c: Array[float] = []; var t := Time.get_ticks_usec()
		for i in 600: await get_tree().process_frame; var n := Time.get_ticks_usec(); c.append((n - t) / 1000.0); t = n
		c.sort(); print("POMIAR %s: mediana %.2f ms, 99%% klatek poniżej %.2f ms, najdłuższa %.2f ms, okno %s" % [m[0], c[300], c[594], c[599], get_window().size])

func _przyciecia() -> void:
	print("wczytanie do menu: %d ms" % Time.get_ticks_msec()); DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED); await _czekaj(1)
	gra.recznie = false; gra.bot = Vector2.ZERO; gra.zacznij(); _i = 1; _zg = 0; var t := Time.get_ticks_usec(); var t0 := t; var ile := 0; var dlugie := 0
	while not gra.po_bossie and t - t0 < 240e6:
		gra.kat.hp = maxf(gra.kat.hp, 60); _mysl(gra.czas_gry); await get_tree().process_frame; var n := Time.get_ticks_usec(); var ms := (n - t) / 1000.0; t = n; ile += 1
		if ms > 12: dlugie += 1; print("  %.1f ms w %.1f s: kat %s, wrogowie %s" % [ms, (t - t0) / 1e6, gra.kat.stan, gra.wrogowie.map(func(e: Wrog) -> String: return e.stan + ":" + str(e.cios.get("k", "")))])
	print("KONIEC: %s, %.0f s, %d klatek, dłuższych niż 12 ms: %d" % [gra.po_bossie, (t - t0) / 1e6, ile, dlugie])

func _guzik(b: JoyButton, w_dol: bool) -> void:
	var e := InputEventJoypadButton.new(); e.button_index = b; e.pressed = w_dol; e.device = 0; Input.parse_input_event(e)
func _gałka(os: JoyAxis, v: float) -> void:
	var e := InputEventJoypadMotion.new(); e.axis = os; e.axis_value = v; e.device = 0; Input.parse_input_event(e)

func _pad_proby(k: Kat) -> void:
	await _czekaj(0.8); var x := k.x; _gałka(JOY_AXIS_LEFT_X, 1.0); await _czekaj(0.5); _gałka(JOY_AXIS_LEFT_X, 0.0); _ok("pad: gałka w prawo idzie w prawo ekranu", k.x > x + 1 and Sterowanie.pad())
	_ok("pad: podpowiedzi z nazwami przycisków", "LB" in Sterowanie.opis() and Input.mouse_mode == Input.MOUSE_MODE_HIDDEN)
	await _czekaj(0.3); _guzik(JOY_BUTTON_X, true); _guzik(JOY_BUTTON_X, false); await _czekaj(0.1); _ok("pad: X to cios", k.stan == "atak")
	await _czekaj(0.8); _guzik(JOY_BUTTON_LEFT_SHOULDER, true); await _czekaj(0.05); _ok("pad: LB paruje", k.stan == "paruj"); await _czekaj(0.3); _ok("pad: przytrzymany LB blokuje", k.stan == "blok"); _guzik(JOY_BUTTON_LEFT_SHOULDER, false); await _czekaj(0.6)
	var s := k.sily; for v in [0.6, 0.8, 1.0, 0.9]: _gałka(JOY_AXIS_TRIGGER_LEFT, v)
	await _czekaj(0.1); _ok("pad: LT to jeden unik", k.stan == "unik" and absf(k.sily - (s - 22)) < 3); _gałka(JOY_AXIS_TRIGGER_LEFT, 0.0)
	await _czekaj(0.8); _guzik(JOY_BUTTON_START, true); _guzik(JOY_BUTTON_START, false); await _czekaj(0.2); _ok("pad: Start to pauza", gra.stan == "pauza")
	_guzik(JOY_BUTTON_B, true); _guzik(JOY_BUTTON_B, false); await _czekaj(0.2); _ok("pad: B wraca do gry", gra.stan == "gra")
	_guzik(JOY_BUTTON_START, true); _guzik(JOY_BUTTON_START, false); await _czekaj(0.2); _gałka(JOY_AXIS_LEFT_X, 0.0)
	_guzik(JOY_BUTTON_A, true); _guzik(JOY_BUTTON_A, false); await _czekaj(0.2); _ok("pad: A zatwierdza „Wróć do gry”", gra.stan == "gra")
	_klawisz(KEY_W, true); _klawisz(KEY_W, false); await _czekaj(0.1); _ok("klawiatura znowu: podpowiedzi klawiszy", not Sterowanie.pad() and Input.mouse_mode == Input.MOUSE_MODE_VISIBLE)

# parowanie, kontra i blok, bez okna
func _tarcza() -> void:
	var k := gra.kat; gra.zacznij(); gra.bot = Vector2.ZERO; var sily := [100.0]
	var proba := func(i: int, ck: String, przed: float, trzymaj: bool) -> Wrog:
		var o := gra.wrogowie[i]; for w in gra.wrogowie: if w != o: w.stan = "znikl"
		o.od_nowa(); o.mrok = 0; o.x = -20; o.z = -6 - o.def.r; k.x = -20; k.z = o.z + o.def.r + 1.2; k.a = PI; k.stan = "wolny"; k.hp = 120; k.sily = sily[0]; k.nietykalny = 0; k.tarcza = false; k.bufor = ""
		o.a = 0; o.cios = o.def.ciosy.filter(func(c: Dictionary) -> bool: return c.k == ck)[0]; o._do("zamierza")
		var uderzy: float = o.cios.wind + o.cios.act * 0.35; var t := 0.0; var wcisnal := false
		while t < uderzy + 0.5:
			if not wcisnal and t >= uderzy - przed: wcisnal = true; k.tarcza_start(); if not trzymaj: k.tarcza_stop()
			o.x = -20; o.z = -6 - o.def.r; gra.klatka(1 / 60.0); t += 1 / 60.0
		k.tarcza_stop(); return o
	var o: Wrog = proba.call(0, "skok", 0.1, false); _ok("parowanie tuż przed ciosem: bez obrażeń, wróg ogłuszony", k.hp == 120 and o.stan == "ogluszony" and o.kontra)
	k.nacisnij("atak"); _kroki(50); _ok("kontra: cios ×3 (Błędnik 70 → %d)" % o.hp, o.hp == 70 - 48)
	o = proba.call(0, "skok", 0.45, false); _ok("za wczesne parowanie: cios trafia (%d)" % k.hp, k.hp == 120 - 18)
	o = proba.call(0, "skok", 0.5, true); _ok("blok: bez obrażeń, wytrzymałość −22,5 (%d)" % k.sily, k.hp == 120 and absf(k.sily - (100 - 22.5)) < 0.01 + 46 * 0.0)
	sily[0] = 12.0; o = proba.call(0, "skok", 0.5, true); sily[0] = 100.0; _ok("za mało sił na blok: cios przechodzi (%d)" % k.hp, k.hp == 120 - 18 and k.sily < 1)
	o = proba.call(2, "mlot", 0.1, true); _ok("czerwony cios (młot Wypalonego) przechodzi przez tarczę (%d)" % k.hp, k.hp == 120 - 34)
	o = proba.call(1, "zamach", 0.1, false); _ok("parowanie zamachu owczarza", k.hp == 120 and o.kontra)
	o = proba.call(3, "zamach", 0.1, false); _ok("parowanie zamachu Czuhajstra", k.hp == 120 and o.kontra and o.stan == "ogluszony")
	k.nacisnij("atak"); _kroki(50); _ok("kontra na bossa: ×2,5 (480 → %d)" % o.hp, o.hp == 480 - 40)
	k.stan = "blok"; k.a = 0; k.nietykalny = 0; k.hp = 120; k.oberwij(20, k.x, k.z - 3, null, true); _ok("blok od tyłu nie chroni", k.hp == 100)

# Kat z bliska: kamera krąży wokół niego (do oceny modelu)
func _portret(f: String) -> void:
	DirAccess.make_dir_recursive_absolute(f); var k := gra.kat; gra.zacznij(); gra.hud.czysc(); gra.hud.visible = false
	for w in gra.wrogowie: w.stan = "znikl"; w.visible = false
	var ujecie := func(n: String, b: float, odl := 7.5, wys := 2.6) -> void:
		var c := k.poz() + Vector3(0, 1.05 if odl > 5 else 1.75, 0); gra._kam.position = c + Vector3(sin(k.a + b) * odl, wys, cos(k.a + b) * odl); gra._kam.look_at(c); await _zapisz(f, n)
	_staw(-31.5, 22.5, 0.3, 120)
	for b: Array in [["1_przod", 0.0], ["2_bok_lewy", PI / 2], ["3_tyl", PI], ["4_bok_prawy", -PI / 2], ["5_trzy_czwarte", 0.6]]: await ujecie.call(b[0], b[1])
	await ujecie.call("6_glowa", 0.35, 3.4, 1.0)
	k.tarcza_start(); _kroki(30); await ujecie.call("7_blok", 0.6); k.tarcza_stop(); _kroki(40)
	gra.bot = Vector2(sin(k.a), cos(k.a)); _kroki(40); await ujecie.call("8_bieg", 1.2); gra.bot = Vector2.ZERO; _kroki(30)
	k.nacisnij("atak"); _kroki(14); await ujecie.call("9_cios", 0.9)
