# Gromnica 3D: pętla gry, kamera, światło. Kierunek a: (sin a, cos a). Uruchomienie testu: AGENTS.md.
class_name Gra extends Node3D

const KAMERA := Vector3(10.2, 13.4, 10.2)
var dolina: Dolina; var efekty: Efekty; var dzwiek: Dzwiek; var hud: Hud; var kat: Kat
var wrogowie: Array[Wrog] = []
var stan := "menu" # menu, gra, pauza, koniec
var czas := 0.0; var czas_gry := 0.0
var stop := 0.0; var wstrzas := 0.0; var zgony := 0; var koniec_t := -1.0
var podpowiedz_mroku := false
var mysz_kat := INF
var bot = null # w teście: Vector2 zamiast klawiszy
var recznie := false # w teście: klatki liczy test
var _kam := Camera3D.new(); var _ksiezyc := DirectionalLight3D.new(); var _patrz := Vector3.ZERO
const USTAWIENIA := "user://ustawienia.cfg"

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	Sterowanie.przygotuj(); RenderingServer.set_default_clear_color(Color("0c0b13"))
	dzwiek = Dzwiek.new(); add_child(dzwiek)
	_swiatlo(); dolina = Dolina.new(); add_child(dolina); efekty = Efekty.new(); add_child(efekty)
	kat = Kat.new(self); add_child(kat)
	wrogowie.append(Wrog.new(self, "bladnik", -27, -8.4, 1, dolina.ogniska[0]))
	for e in wrogowie: add_child(e)
	_kam.fov = 31; _kam.near = 1; _kam.far = 90; add_child(_kam); _kam.make_current()
	hud = Hud.new(self); add_child(hud)
	var u := ConfigFile.new()
	if u.load(USTAWIENIA) == OK: dzwiek.wyciszony = u.get_value("dzwiek", "cisza", false)
	od_nowa(true); hud.menu("menu")
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--test") or arg.begins_with("--zrzuty"): var t: Node = load("res://test/test.gd").new(); t.gra = self; add_child(t); break

func zapisz_ustawienia() -> void:
	var u := ConfigFile.new(); u.set_value("dzwiek", "cisza", dzwiek.wyciszony); u.save(USTAWIENIA)

func _swiatlo() -> void:
	var e := Environment.new(); e.background_mode = Environment.BG_COLOR; e.background_color = Color("0c0b13")
	e.sky = Sky.new(); e.sky.sky_material = Narz.material("niebo"); e.sky.radiance_size = Sky.RADIANCE_SIZE_32
	e.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; e.ambient_light_energy = 0.5; e.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	e.tonemap_mode = Environment.TONE_MAPPER_ACES; e.tonemap_exposure = 1.0; e.tonemap_white = 8
	e.fog_enabled = true; e.fog_mode = Environment.FOG_MODE_DEPTH; e.fog_light_color = Color("0c0b13"); e.fog_light_energy = 1; e.fog_density = 1; e.fog_depth_begin = 27; e.fog_depth_end = 50; e.fog_depth_curve = 1; e.fog_sky_affect = 0
	e.ssao_enabled = true; e.ssao_radius = 1.2; e.ssao_intensity = 2.2; e.ssao_power = 1.5; e.ssao_light_affect = 0.15
	e.glow_enabled = true; e.glow_intensity = 0.7; e.glow_strength = 1.0; e.glow_bloom = 0.02; e.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN; e.glow_hdr_threshold = 1.0
	e.volumetric_fog_enabled = true; e.volumetric_fog_density = 0.012; e.volumetric_fog_albedo = Color("8d93b8"); e.volumetric_fog_length = 45; e.volumetric_fog_ambient_inject = 0.15; e.volumetric_fog_sky_affect = 0
	var w := WorldEnvironment.new(); w.environment = e; add_child(w)
	_ksiezyc.light_color = Color("a3aedd"); _ksiezyc.light_energy = 2.3 / PI; _ksiezyc.shadow_enabled = true; _ksiezyc.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; _ksiezyc.directional_shadow_max_distance = 48; _ksiezyc.light_angular_distance = 0.6; _ksiezyc.shadow_normal_bias = 1.5; add_child(_ksiezyc)
	_ksiezyc.look_at_from_position(Vector3(-14, 24, 7), Vector3.ZERO)
	var r := DirectionalLight3D.new(); r.light_color = Color("c4452e"); r.light_energy = 0.55 / PI; add_child(r); r.look_at_from_position(Vector3(-20, 9, -24), Vector3.ZERO) # czerwona łuna czarnego słońca

func ile_plonie() -> int: return dolina.ogniska.filter(func(o: Dictionary) -> bool: return o.pali).size()

func od_nowa(wszystko: bool) -> void:
	koniec_t = -1; stop = 0; wstrzas = 0
	if hud: hud.czysc()
	if wszystko: czas_gry = 0; zgony = 0; dolina.zgas()
	for e in wrogowie: if wszystko or e.zyje(): e.od_nowa()
	kat.od_nowa(); _patrz = kat.poz() + Vector3(0, 0.9, 0); hud.odswiez_cel()

func zacznij() -> void:
	dzwiek.muzyka("gory"); od_nowa(true); wznow(); hud.powiedz("Watra zgasła, a w mroku coś stoi. Unieś gromnicę.", 5)
func wznow() -> void: stan = "gra"; hud.menu("")
func pauza() -> void: stan = "pauza"; kat.trzyma = false; hud.menu("pauza")

# ===== STEROWANIE
func _notification(co: int) -> void:
	if co == NOTIFICATION_APPLICATION_FOCUS_OUT and stan == "gra" and bot == null: pauza()
func _input(e: InputEvent) -> void:
	if e.is_action_pressed("pelny_ekran"):
		var okno := get_window(); okno.mode = Window.MODE_WINDOWED if okno.mode == Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
	elif e.is_action_pressed("pauza"):
		if stan == "gra": pauza(); get_viewport().set_input_as_handled()
		elif stan == "pauza": wznow(); get_viewport().set_input_as_handled()
func _unhandled_input(e: InputEvent) -> void:
	if stan != "gra" or bot != null: return
	if e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_LEFT and e.pressed: _celuj(e.position); kat.nacisnij("atak_mysz")
		elif e.button_index == MOUSE_BUTTON_RIGHT:
			if e.pressed: kat.lampa_start()
			else: kat.lampa_stop()
	elif e.is_action_pressed("atak"): kat.nacisnij("atak")
	elif e.is_action_pressed("unik"): kat.nacisnij("unik")
	elif e.is_action_pressed("gromnica"): kat.lampa_start()
	elif e.is_action_released("gromnica"): kat.lampa_stop()
func _celuj(p: Vector2) -> void:
	var t = Plane(Vector3.UP, kat.poz().y + 0.8).intersects_ray(_kam.project_ray_origin(p), _kam.project_ray_normal(p))
	mysz_kat = atan2(t.x - kat.x, t.z - kat.z) if t != null else INF

# ===== KOLIZJE: brzeg ścieżki i okrągłe przeszkody
func zderz(x: float, z: float, r: float) -> Vector2:
	for n in 2:
		var d := dolina.brzeg(x, z) + r
		if d > 0: var g := dolina.spadek(x, z); x -= g.x * d; z -= g.y * d
		for p in dolina.przeszkody:
			var dx: float = x - p[0]; var dz: float = z - p[1]; var m: float = p[2] + r
			if absf(dx) > m or absf(dz) > m: continue
			var l := maxf(0.01, sqrt(dx * dx + dz * dz))
			if l < m: x = p[0] + dx / l * m; z = p[1] + dz / l * m
	return Vector2(x, z)

# ===== KLATKA
func _process(dt: float) -> void: if not recznie: klatka(minf(0.1, dt))
func klatka(dt: float) -> void:
	if stan == "pauza": return
	if stan == "gra":
		if koniec_t < 0 and ile_plonie() == dolina.ogniska.size() and not wrogowie.any(func(e: Wrog) -> bool: return e.zyje()): koniec_t = 0; hud.odswiez_cel()
		elif koniec_t >= 0:
			var p := koniec_t; koniec_t += dt
			if p < 1.4 and koniec_t >= 1.4: dzwiek.graj("levelup", 0.7); hud.wielki("Watra znowu płonie", 3.6)
			if koniec_t > 6.2: koniec_t = -1; stan = "koniec"; hud.menu("koniec")
	if stan != "menu":
		if stop > 0: stop -= dt; dt *= 0.06
		if stan == "gra":
			var n := maxi(1, ceili(dt * 60 - 0.05))
			for i in n: _krok(dt / n)
		hud.klatka(dt)
	_swiat(dt)

func _krok(dt: float) -> void:
	czas_gry += dt; var r: Vector2 = bot if bot != null else Sterowanie.ruch()
	kat.krok(dt, r.x, r.y)
	for e in wrogowie: e.krok(dt)

func _swiat(dt: float) -> void:
	czas += dt; kat.klatka(dt, czas)
	for e in wrogowie: e.klatka(dt, czas)
	dolina.klatka(dt, czas, Vector2(kat.x, kat.z), efekty)
	if randf() < dt * 9: # drobinki w powietrzu
		var a := randf() * TAU; var r := randf_range(3, 14); efekty.iskra(kat.poz() + Vector3(cos(a) * r, 0.3 + randf() * 3, sin(a) * r), Vector3(randf_range(0.4, 0.9), randf_range(0.15, 0.45), 0.1), 3, 0.09, Efekty.OGIEN if randf() < 0.5 else Color(0.5, 0.55, 0.8), 0.8)
	efekty.krok(dt)
	_patrz = _patrz.lerp(kat.poz() + Vector3(kat.vx * 0.16, 0.9, kat.vz * 0.16), Narz.ku(6, dt)); wstrzas = maxf(0, wstrzas - dt * 1.6)
	var s := wstrzas * wstrzas * 1.3; _kam.position = _patrz + KAMERA * (0.8 if stan == "menu" else 1.0) + Vector3(sin(czas * 71), sin(czas * 83), 0) * s; _kam.look_at(_patrz)
	var v := _kam.global_transform.affine_inverse() * (kat.poz() + Vector3(0, 1, 0)); RenderingServer.global_shader_parameter_set("kat_widok", Vector3(v.x, v.y, -v.z))
