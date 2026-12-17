# Jedyne miejsce z klawiszami i przyciskami pada. Klawisze wg położenia na klawiaturze (WASD działa też na innych układach).
# Układ pada jest taki jak w grze 2D: lewe górne przyciski bronią, prawe atakują.
class_name Sterowanie

const KLAWISZE := {
	"gora": [KEY_W, KEY_UP], "dol": [KEY_S, KEY_DOWN], "lewo": [KEY_A, KEY_LEFT], "prawo": [KEY_D, KEY_RIGHT],
	"atak": [KEY_J], "unik": [KEY_SPACE, KEY_K], "tarcza": [KEY_L, KEY_Q], "gromnica": [KEY_F], "pauza": [KEY_ESCAPE, KEY_P], "pelny_ekran": [KEY_F11]}
const PAD := {
	"gora": [JOY_BUTTON_DPAD_UP], "dol": [JOY_BUTTON_DPAD_DOWN], "lewo": [JOY_BUTTON_DPAD_LEFT], "prawo": [JOY_BUTTON_DPAD_RIGHT],
	"atak": [JOY_BUTTON_X, JOY_BUTTON_RIGHT_SHOULDER], "unik": [JOY_BUTTON_B, JOY_BUTTON_A], "tarcza": [JOY_BUTTON_LEFT_SHOULDER], "gromnica": [JOY_BUTTON_Y], "pauza": [JOY_BUTTON_START],
	"ui_accept": [JOY_BUTTON_A], "ui_cancel": [JOY_BUTTON_B]}
const OSIE := {"gora": [JOY_AXIS_LEFT_Y, -1.0], "dol": [JOY_AXIS_LEFT_Y, 1.0], "lewo": [JOY_AXIS_LEFT_X, -1.0], "prawo": [JOY_AXIS_LEFT_X, 1.0], "unik": [JOY_AXIS_TRIGGER_LEFT, 1.0]}
# nazwy przycisków do podpowiedzi
const NAZWY := {
	"klawiatura": {"atak": "J", "unik": "spację", "tarcza": "L", "gromnica": "F"},
	"xbox": {"atak": "X", "atak2": "RB", "unik": "B", "unik2": "A", "tarcza": "LB", "gromnica": "Y", "pauza": "Start", "tak": "A", "nie": "B"},
	"sony": {"atak": "kwadrat", "atak2": "R1", "unik": "kółko", "unik2": "krzyżyk", "tarcza": "L1", "gromnica": "trójkąt", "pauza": "Options", "tak": "krzyżyk", "nie": "kółko"},
	"nintendo": {"atak": "Y", "atak2": "R", "unik": "A", "unik2": "B", "tarcza": "L", "gromnica": "X", "pauza": "+", "tak": "B", "nie": "A"}}

static var uklad := "klawiatura" # czego gracz użył ostatnio
static var _os_wcisnieta := {}

static func przygotuj() -> void:
	for n in KLAWISZE:
		if InputMap.has_action(n): continue
		InputMap.add_action(n, 0.2)
		for k in KLAWISZE[n]:
			var e := InputEventKey.new(); e.physical_keycode = k; InputMap.action_add_event(n, e)
	for n in PAD:
		for b in PAD[n]:
			var e := InputEventJoypadButton.new(); e.button_index = b; e.device = -1; InputMap.action_add_event(n, e)
	for n in OSIE:
		var e := InputEventJoypadMotion.new(); e.axis = OSIE[n][0]; e.axis_value = OSIE[n][1]; e.device = -1; InputMap.action_add_event(n, e)

# kierunek na mapie: kamera patrzy po skosie
static func ruch() -> Vector2:
	var s := Input.get_vector("lewo", "prawo", "dol", "gora")
	return Vector2(s.x - s.y, -s.x - s.y) / sqrt(2.0)

# czy to zdarzenie wciska akcję; spust pada wysyła wiele zdarzeń, więc liczymy tylko pierwsze
static func wcisniety(e: InputEvent, akcja: String) -> bool:
	if not e.is_action(akcja): return false
	if e is InputEventJoypadMotion:
		var teraz := absf(e.axis_value) > 0.5; var przedtem: bool = _os_wcisnieta.get(akcja, false); _os_wcisnieta[akcja] = teraz
		return teraz and not przedtem
	return e.is_action_pressed(akcja)

# zapamiętuje, czym gracz steruje; zwraca true, gdy to się zmieniło
static func zauwaz(e: InputEvent) -> bool:
	var nowy := uklad
	if e is InputEventJoypadButton or e is InputEventJoypadMotion and absf(e.axis_value) > 0.5:
		var n := Input.get_joy_name(e.device).to_lower(); nowy = "xbox"
		for s in ["sony", "playstation", "dualshock", "dualsense", "ps3", "ps4", "ps5"]: if s in n: nowy = "sony"
		for s in ["nintendo", "switch", "joy-con"]: if s in n: nowy = "nintendo"
	elif e is InputEventKey or e is InputEventMouseButton or e is InputEventMouseMotion and e.relative.length() > 3: nowy = "klawiatura"
	if nowy == uklad: return false
	uklad = nowy; return true

static func pad() -> bool: return uklad != "klawiatura"
static func nazwa(akcja: String) -> String: return NAZWY[uklad][akcja]
static func opis() -> String:
	if not pad(): return "Ruch: W, A, S, D lub strzałki. Cios: J albo lewy przycisk myszy. Unik: spacja.\nTarcza: L albo Q. Tuż przed ciosem paruje, przytrzymana blokuje.\nGromnica: F albo prawy przycisk myszy. Krótko leczy, przytrzymana unosi światło.\nPauza: Esc. Pełny ekran lub okno: F11."
	var p: Dictionary = NAZWY[uklad]
	return "Ruch: lewa gałka. Cios: %s albo %s. Unik: %s albo %s.\nTarcza: %s. Tuż przed ciosem paruje, przytrzymana blokuje.\nGromnica: %s. Krótko leczy, przytrzymana unosi światło.\nPauza: %s. W menu %s zatwierdza, %s wraca." % [p.atak, p.atak2, p.unik, p.unik2, p.tarcza, p.gromnica, p.pauza, p.tak, p.nie]
