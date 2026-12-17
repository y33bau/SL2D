# Jedyne miejsce z klawiszami. Klawisze wg położenia na klawiaturze (WASD działa też na innych układach).
class_name Sterowanie

const KLAWISZE := {
	"gora": [KEY_W, KEY_UP], "dol": [KEY_S, KEY_DOWN], "lewo": [KEY_A, KEY_LEFT], "prawo": [KEY_D, KEY_RIGHT],
	"atak": [KEY_J], "unik": [KEY_SPACE, KEY_L], "gromnica": [KEY_F], "pauza": [KEY_ESCAPE, KEY_P], "pelny_ekran": [KEY_F11]}

static func przygotuj() -> void:
	for n in KLAWISZE:
		if InputMap.has_action(n): continue
		InputMap.add_action(n)
		for k in KLAWISZE[n]:
			var e := InputEventKey.new(); e.physical_keycode = k; InputMap.action_add_event(n, e)

# kierunek na mapie: kamera patrzy po skosie
static func ruch() -> Vector2:
	var s := Input.get_vector("lewo", "prawo", "dol", "gora")
	return Vector2(s.x - s.y, -s.x - s.y) / sqrt(2.0)
