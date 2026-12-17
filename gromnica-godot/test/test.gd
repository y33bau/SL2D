# Test: godot --path . -- --test        bot przechodzi fragment 20 razy i wypisuje wynik
#       godot --path . -- --test=klawisze   udaje klawisze i mysz, sprawdza sterowanie i menu
#       godot --path . -- --test=pomiar     mierzy czas klatki (bez synchronizacji z ekranem)
#       godot --path . -- --zrzuty=FOLDER   zapisuje zrzuty z kamery gry
extends Node
var gra: Gra

func _ready() -> void:
	gra.recznie = true; gra.bot = Vector2.ZERO; AudioServer.set_bus_mute(0, true)
	await get_tree().process_frame
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--zrzuty="): await _zrzuty(a.trim_prefix("--zrzuty="))
		elif a == "--test=klawisze": await _klawisze()
		elif a == "--test=pomiar": await _pomiar()
		elif a.begins_with("--test"): _bot(maxi(1, int(a.trim_prefix("--test="))) if "=" in a else 20)
	get_tree().quit()

func _kroki(n: int, f := Callable()) -> void:
	for i in n:
		if f.is_valid(): f.call()
		gra.klatka(1 / 60.0)

func _bot(ile := 20) -> void:
	var k := gra.kat; var wyniki := []; var t0 := Time.get_ticks_msec()
	for proba in ile:
		gra.zacznij(); var t := 0.0; var cel := 0; var trasa := ["rozstaj", "gaj"]
		while t < 180 and gra.stan != "koniec":
			gra.bot = Vector2.ZERO; var swiatlo := false; var e := gra.wrogowie[0]; var d := Vector2(e.x - k.x, e.z - k.z); var l := maxf(0.01, d.length())
			if k.stan == "martwy": cel = 0
			elif e.zyje() and (e.stan != "czeka" or l < 8.5):
				var b := l - e.def.r as float
				if e.stan == "zamierza" and e.t > e.cios.wind * 0.84 and b < 3.2:
					gra.bot = (-d / l * 0.6 + Vector2(d.y, -d.x) / l * (1 if int(t) % 2 else -1)).normalized(); if randf() < 0.35: k.nacisnij("unik")
				elif k.hp < 55 and k.ladunki and b > 3 and k.stan == "wolny": k.nacisnij("lecz")
				elif e.mrok > 0 and k.plomien > 2: swiatlo = true; gra.bot = d / l if b > 6 else (-d / l if b < 3 else Vector2.ZERO)
				elif b > 1.5: gra.bot = d / l
				elif k.sily > 25 and (e.stan != "zamierza" or e.t < e.cios.wind * 0.4): k.nacisnij("atak")
			else:
				var w: Dictionary = gra.dolina.ogniska[0]; var p: Array = Dolina.POLANY[trasa[cel]]; var v := Vector2(p[0] - k.x, p[1] - k.z)
				if v.length() < 1.6: if cel == 0: cel = 1
				if not w.pali and Vector2(w.x - k.x, w.z - k.z).length() < 3: swiatlo = true
				elif cel == 0 or v.length() > 2.8: gra.bot = v.normalized()
			if swiatlo and not k.trzyma: k.lampa_start()
			if not swiatlo and k.trzyma: k.trzyma_t = 1; k.lampa_stop()
			gra.klatka(1 / 60.0); t += 1 / 60.0
		if gra.stan != "koniec" and proba == 0: print("utknął: kat ", [k.x, k.z, k.stan, k.hp, k.plomien], " wróg ", [gra.wrogowie[0].x, gra.wrogowie[0].z, gra.wrogowie[0].stan, gra.wrogowie[0].hp, gra.wrogowie[0].mrok], " cel ", cel, " pali ", gra.ile_plonie())
		wyniki.append([gra.stan == "koniec", snappedf(gra.czas_gry, 0.1), gra.zgony])
	var ok := wyniki.filter(func(w: Array) -> bool: return w[0]).size()
	print("WYNIK: ukończone %d z %d w %d ms. [koniec, czas, zgony]: %s" % [ok, ile, Time.get_ticks_msec() - t0, wyniki])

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
	_klawisz(KEY_ESCAPE, true); _klawisz(KEY_ESCAPE, false); await _czekaj(0.2); _ok("Esc: pauza", gra.stan == "pauza"); var t := gra.czas_gry; await _czekaj(0.2); _ok("pauza zatrzymuje czas", gra.czas_gry == t)
	_klawisz(KEY_ESCAPE, true); _klawisz(KEY_ESCAPE, false); await _czekaj(0.2); _ok("Esc: powrót", gra.stan == "gra")
	k.x = -25; k.z = -2.2; k.hp = 1; k.nietykalny = 0; k.oberwij(5, -25, -8); await _czekaj(3.4); _ok("śmierć: powrót do kapliczki", k.hp == Kat.ZYCIE and k.z > 20 and gra.zgony == 1)
	gra.dolina.ogniska[0].pali = true; e.mrok = 0; e.oberwij(999); await _czekaj(7.2); _ok("koniec próby i menu", gra.stan == "koniec")

func _pomiar() -> void:
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED); gra.recznie = false; gra.zacznij(); gra.bot = Vector2.ZERO; var k := gra.kat; var d: Dictionary = gra.dolina.ogniska[0]
	for m: Array in [["start", -33.0, 24.0, false], ["gaj z ogniem", -22.5, -1.0, true]]:
		k.x = m[1]; k.z = m[2]; d.pali = m[3]; k.nietykalny = 999; await _czekaj(1.5); var c: Array[float] = []; var t := Time.get_ticks_usec()
		for i in 600: await get_tree().process_frame; var n := Time.get_ticks_usec(); c.append((n - t) / 1000.0); t = n
		c.sort(); print("POMIAR %s: mediana %.2f ms, 99%% klatek poniżej %.2f ms, najdłuższa %.2f ms, okno %s" % [m[0], c[300], c[594], c[599], get_window().size])
