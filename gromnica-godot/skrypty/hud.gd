# Paski, napisy, menu.
class_name Hud extends CanvasLayer

const JASNY := Color("f1dfba")
var gra: Gra
var czerwien := 0.0; var brak_sil := 0.0 # błysk paska wytrzymałości po przełamanym bloku
var _opis_sterowania: Label
var _srodek := CenterContainer.new(); var _menu_cien := TextureRect.new()
var _gora := Control.new(); var _menu := ColorRect.new(); var _kolumna := VBoxContainer.new()
var _paski := {}; var _wart := {"hp": 1.0, "sily": 1.0, "plomien": 1.0}
var _wosk: Label; var _cel1: Label; var _cel2: Label; var _powiedz: Label; var _wielki: Label; var _tip: Label
var _powiedz_t := 0.0; var _wielki_t := 0.0
var _drogowskaz := Control.new(); var _cien: ShaderMaterial; var _czerw: ShaderMaterial
var _boss := Control.new(); var _boss_pasek: TextureRect
var _gotyk: FontVariation; var _tekst: Font

func _init(g: Gra) -> void:
	gra = g; process_mode = Node.PROCESS_MODE_ALWAYS
	var cyfry := {TextServerManager.get_primary_interface().name_to_tag("lnum"): 1} # pełne cyfry: zero nie wygląda jak litera „o”
	var zwykly := FontVariation.new(); zwykly.base_font = load("res://font/texturina.ttf"); zwykly.opentype_features = cyfry; _tekst = zwykly; _gotyk = FontVariation.new(); _gotyk.opentype_features = cyfry; _gotyk.base_font = load("res://font/grenze-gotisch-latin.woff2"); _gotyk.fallbacks = [load("res://font/grenze-gotisch-latin-ext.woff2")]
	_cien = _winieta(Color("07060c"), 0.5, 0.72); _czerw = _winieta(Color("8e1512"), 0.35, 0.0)
	_pelny(_gora); add_child(_gora)
	var y := 16.0
	for d in [["hp", 270, 13, "c9412f", "7d1a1a"], ["sily", 210, 8, "a6a05b", "686329"], ["plomien", 210, 8, "ffd98a", "d98325"]]:
		_paski[d[0]] = _pasek(_gora, Vector2(20, y), Vector2(d[1], d[2]), d[3], d[4]); y += d[2] + 6
	_wosk = _napis(_gora, "", 16, _tekst, Color("ffdca0")); _wosk.position = Vector2(20, y)
	_cel1 = _napis(_gora, "", 26, _gotyk, Color("ffe7bb")); _cel2 = _napis(_gora, "", 16, _tekst, Color("e5cb9c"))
	for c in [[_cel1, 10], [_cel2, 42]]: c[0].set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE); c[0].offset_right = -22; c[0].offset_left = 400; c[0].offset_top = c[1]; c[0].horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_powiedz = _napis(_gora, "", 21, _tekst, Color("ffe9c4")); _wielki = _napis(_gora, "", 84, _gotyk, Color("ffe2ad")); _tip = _napis(_gora, "", 18, _tekst, Color("ffe0a6"))
	for c in [[_powiedz, 0.8], [_wielki, 0.12], [_tip, 0.74]]:
		c[0].anchor_left = 0.2; c[0].anchor_right = 0.8; c[0].anchor_top = c[1]; c[0].anchor_bottom = c[1]; c[0].horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c[0].autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; c[0].modulate.a = 0
	_drogowskaz.draw.connect(func() -> void:
		for i in 4: _drogowskaz.draw_circle(Vector2.ZERO, 9 + i * 4, Color(1, 0.6, 0.2, 0.09))
		_drogowskaz.draw_colored_polygon([Vector2(0, -13), Vector2(9, 8), Vector2(0, 4), Vector2(-9, 8)], Color("ffbf5e")))
	_gora.add_child(_drogowskaz)
	# pasek bossa na dole
	_boss.set_anchors_preset(Control.PRESET_CENTER_BOTTOM); _boss.position = Vector2(-280, -84); _boss.visible = false; _gora.add_child(_boss)
	var bn := _napis(_boss, "Czuhajster", 28, _gotyk, Color("ffe7bb")); bn.size = Vector2(560, 34); bn.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_boss_pasek = _pasek(_boss, Vector2(0, 40), Vector2(560, 14), "a99b6a", "5d4d2b")
	_menu.color = Color("08070dc4"); _pelny(_menu); _menu.mouse_filter = Control.MOUSE_FILTER_STOP; add_child(_menu)
	var gr := Gradient.new(); gr.offsets = [0.0, 0.42, 0.75]; gr.colors = [Color("07060ce8"), Color("07060cc0"), Color("07060c00")]; var tx := GradientTexture2D.new(); tx.gradient = gr
	_menu_cien.texture = tx; _menu_cien.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; _pelny(_menu_cien); _menu.add_child(_menu_cien)
	_pelny(_srodek); _menu.add_child(_srodek); _srodek.add_child(_kolumna); _kolumna.add_theme_constant_override("separation", 16)

func _pelny(c: Control) -> void: c.set_anchors_preset(Control.PRESET_FULL_RECT); c.mouse_filter = Control.MOUSE_FILTER_IGNORE
func _winieta(c: Color, od: float, moc: float) -> ShaderMaterial:
	var r := ColorRect.new(); _pelny(r); var m := ShaderMaterial.new(); m.shader = Shader.new()
	m.shader.code = "shader_type canvas_item; uniform vec4 kolor; uniform float od; uniform float moc; void fragment(){ COLOR=vec4(kolor.rgb, smoothstep(od,1.02,length(UV-vec2(0.5))*1.414)*moc); }"
	m.set_shader_parameter("kolor", c); m.set_shader_parameter("od", od); m.set_shader_parameter("moc", moc); r.material = m; add_child(r); return m
func _pasek(rodzic: Control, poz: Vector2, roz: Vector2, c1: String, c2: String) -> TextureRect:
	var ram := Panel.new(); var st := StyleBoxFlat.new(); st.bg_color = Color("120d12d9"); st.border_color = Color("6d5334"); st.set_border_width_all(1); ram.add_theme_stylebox_override("panel", st)
	ram.position = poz; ram.size = roz; rodzic.add_child(ram)
	var gr := Gradient.new(); gr.colors = [Color(c1), Color(c2)]; var tx := GradientTexture2D.new(); tx.gradient = gr; tx.fill_to = Vector2(0, 1); tx.width = 4; tx.height = 16
	var p := TextureRect.new(); p.texture = tx; p.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; p.position = Vector2(1, 1); p.size = roz - Vector2(2, 2); ram.add_child(p); return p
func _napis(rodzic: Control, t: String, rozmiar: int, f: Font, c: Color) -> Label:
	var l := Label.new(); l.text = t; l.add_theme_font_override("font", f); l.add_theme_font_size_override("font_size", rozmiar); l.add_theme_color_override("font_color", c); l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.85)); l.add_theme_constant_override("shadow_offset_y", 2); l.add_theme_constant_override("shadow_offset_x", 0); l.add_theme_constant_override("shadow_outline_size", 5)
	rodzic.add_child(l); return l

func mowi() -> bool: return _powiedz_t > 0
func zmiana_sterowania() -> void:
	Input.mouse_mode = Input.MOUSE_MODE_HIDDEN if Sterowanie.pad() else Input.MOUSE_MODE_VISIBLE
	if is_instance_valid(_opis_sterowania): _opis_sterowania.text = Sterowanie.opis()
func powiedz(t: String, s := 4.0) -> void: _powiedz.text = t; _powiedz_t = s
func wielki(t: String, s := 2.6) -> void: _wielki.text = t; _wielki_t = s
func czysc() -> void: _powiedz_t = 0; _wielki_t = 0; _powiedz.modulate.a = 0; _wielki.modulate.a = 0; czerwien = 0
func odswiez_cel() -> void:
	var n := gra.ile_plonie()
	if gra.po_bossie: _cel1.text = "Dolina Watr"; _cel2.text = ""
	elif n < 3: _cel1.text = "Watry: %d z 3" % n; _cel2.text = "Unieś gromnicę przy wygasłym ognisku."
	else: _cel1.text = "Jar"; _cel2.text = "Ciernie spłonęły. Droga prowadzi na północ."

func klatka(dt: float) -> void:
	var k := gra.kat
	for d in [["hp", k.hp / Kat.ZYCIE], ["sily", k.sily / 100], ["plomien", k.plomien / 100]]: _wart[d[0]] += (d[1] - _wart[d[0]]) * Narz.ku(14, dt); _paski[d[0]].scale.x = maxf(0, _wart[d[0]])
	_wosk.text = "Gromnice: %d" % k.ladunki
	_powiedz_t -= dt; _wielki_t -= dt; _powiedz.modulate.a = move_toward(_powiedz.modulate.a, 1.0 if _powiedz_t > 0 else 0.0, dt * 2.5); _wielki.modulate.a = move_toward(_wielki.modulate.a, 1.0 if _wielki_t > 0 else 0.0, dt * 1.4)
	brak_sil = maxf(0, brak_sil - dt); _paski.sily.modulate = Color(2.2, 0.5, 0.4) if brak_sil > 0 and fmod(brak_sil, 0.2) > 0.08 else Color.WHITE
	czerwien = maxf(0, czerwien - dt * 1.8); _czerw.set_shader_parameter("moc", czerwien)
	# drogowskaz do najbliższej wygasłej watry albo do jaru, podpowiedź klawisza
	_boss.visible = gra.walka; _boss_pasek.scale.x = lerpf(_boss_pasek.scale.x, maxf(0, gra.boss.hp / gra.boss.def.hp), Narz.ku(10, dt))
	var tip := ""; _drogowskaz.visible = false; var cel := Vector2.INF; var bd := INF; var tu := Vector2(k.x, k.z)
	for w in gra.dolina.ogniska:
		if w.pali: continue
		var d := tu.distance_to(Vector2(w.x, w.z))
		if d < bd: bd = d; cel = Vector2(w.x, w.z)
		if d < 4.2: tip = "Przytrzymaj %s, żeby rozpalić watrę" % Sterowanie.nazwa("gromnica")
	if bd == INF and not gra.walka and not gra.po_bossie: cel = Dolina.KRAG; bd = tu.distance_to(cel)
	if cel != Vector2.INF and bd > 9:
		var r := cel - tu; var v := Vector2((r.x - r.y) / 1.414, (r.x + r.y) / 1.414 * 0.8).normalized(); var s := _gora.size; var q := minf((s.x / 2 - 60) / maxf(0.001, absf(v.x)), (s.y / 2 - 70) / maxf(0.001, absf(v.y)))
		_drogowskaz.visible = true; _drogowskaz.position = s / 2 + v * q; _drogowskaz.rotation = v.angle() + PI / 2
	var kp: Dictionary = gra.dolina.kapliczka
	if Vector2(kp.x - k.x, kp.z - k.z).length() < 3.4 and (k.hp < Kat.ZYCIE or k.ladunki < k.max_ladunkow): tip = "Unieś gromnicę przy kapliczce"
	if tip: _tip.text = tip
	_tip.modulate.a = move_toward(_tip.modulate.a, 1.0 if tip and k.lampa < 0.5 else 0.0, dt * 4)

# ===== MENU
func _guzik(t: String, f: Callable, glowny := true) -> Button:
	var b := Button.new(); b.text = t; b.add_theme_font_override("font", _tekst); b.add_theme_font_size_override("font_size", 21 if glowny else 17)
	for s in ["font_color", "font_hover_color", "font_focus_color", "font_pressed_color"]: b.add_theme_color_override(s, Color("ffeccb"))
	for s in [["normal", 0.0], ["hover", 0.12], ["pressed", -0.1], ["focus", 0.0]]:
		var st := StyleBoxFlat.new(); st.bg_color = Color("6d331ce6" if glowny else "1b1318e6").lightened(maxf(0, s[1])).darkened(maxf(0, -s[1])); st.border_color = Color("ffcf88" if glowny else "8d6a3f"); st.set_border_width_all(2 if s[0] == "focus" else 1); st.set_corner_radius_all(4)
		if s[0] == "focus": st.draw_center = false
		st.content_margin_left = 30 if glowny else 20; st.content_margin_right = st.content_margin_left; st.content_margin_top = 10; st.content_margin_bottom = 10; b.add_theme_stylebox_override(s[0], st)
	b.pressed.connect(func() -> void: gra.dzwiek.graj("ui", 0.4); f.call()); return b

func menu(rodzaj: String) -> void:
	_menu.color = Color(0, 0, 0, 0) if rodzaj == "menu" else Color("08070dc4"); _menu_cien.visible = rodzaj == "menu"; _srodek.anchor_right = 0.56 if rodzaj == "menu" else 1.0 # na starcie Kat stoi po prawej, tekst po lewej
	_menu.visible = rodzaj != ""; _gora.visible = rodzaj != "menu"
	for c in _kolumna.get_children(): c.queue_free()
	if rodzaj == "": return
	var rzad := HBoxContainer.new(); rzad.alignment = BoxContainer.ALIGNMENT_CENTER; rzad.add_theme_constant_override("separation", 12)
	var tytul := {"menu": "Gromnica", "pauza": "Pauza", "koniec": "Koniec próby"}; var opis := ""
	match rodzaj:
		"menu": opis = "Dolina Watr. Pasterze zostawili tu trzy ogniska i żadne już nie płonie.\nW jarze ktoś tańczy po ciemku."; rzad.add_child(_guzik("Zagraj", gra.zacznij))
		"pauza": rzad.add_child(_guzik("Wróć do gry", gra.wznow)); rzad.add_child(_guzik("Zacznij od nowa", gra.zacznij, false))
		"koniec": opis = "Trzy watry płoną, a Czuhajster ucichł.\nCzas: %d:%02d. Zgony: %d." % [int(gra.czas_gry / 60), int(gra.czas_gry) % 60, gra.zgony]; rzad.add_child(_guzik("Zagraj jeszcze raz", gra.zacznij))
	var cisza := func() -> String: return "Dźwięk: wyłączony" if gra.dzwiek.wyciszony else "Dźwięk: włączony"
	var bd := _guzik(cisza.call(), func() -> void: pass, false); bd.pressed.connect(func() -> void: gra.dzwiek.wyciszony = not gra.dzwiek.wyciszony; bd.text = cisza.call(); gra.zapisz_ustawienia()); rzad.add_child(bd)
	rzad.add_child(_guzik("Wyjdź z gry", func() -> void: gra.get_tree().quit(), false))
	for d in [[tytul[rodzaj], 92, _gotyk, Color("ffe2ad")], [opis, 19, _tekst, Color("e5cda2")]]:
		if d[0]: var l := _napis(_kolumna, d[0], d[1], d[2], d[3]); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_kolumna.add_child(rzad); (rzad.get_child(0) as Button).grab_focus.call_deferred()
	if rodzaj != "koniec":
		var l := _napis(_kolumna, Sterowanie.opis(), 16, _tekst, Color("bfa47a")); _opis_sterowania = l; l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
