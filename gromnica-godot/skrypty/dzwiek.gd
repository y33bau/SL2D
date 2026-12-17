class_name Dzwiek extends Node

var _probki := {}
var _glosy: Array[AudioStreamPlayer] = []
var _nast := 0
var _muzyka := AudioStreamPlayer.new()
var wyciszony := false:
	set(v): wyciszony = v; AudioServer.set_bus_mute(0, v)

func _init() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for n in ["swing1", "swing2", "swing3", "hit1", "hit2", "hit3", "ehurt", "edie", "hurt", "parry1", "parry2", "block1", "block2", "heal", "step1", "step2", "step3", "step4", "growl1", "roar1", "roar3", "quake", "summon", "fireball", "blast", "levelup", "ui"]: _probki[n] = load("res://dzwiek/%s.mp3" % n)
	for i in 20: var p := AudioStreamPlayer.new(); add_child(p); _glosy.append(p)
	add_child(_muzyka)

func graj(n: String, glosnosc := 0.6, ton := 1.0) -> void:
	var p := _glosy[_nast]; _nast = (_nast + 1) % _glosy.size()
	p.stream = _probki[n]; p.volume_db = linear_to_db(glosnosc * 0.8); p.pitch_scale = ton * randf_range(0.95, 1.05); p.play()

func muzyka(n: String) -> void:
	var s: AudioStreamMP3 = load("res://dzwiek/music_%s.mp3" % n); s.loop = true
	if _muzyka.stream == s and _muzyka.playing: return
	_muzyka.stream = s; _muzyka.volume_db = -60; _muzyka.play(); create_tween().tween_property(_muzyka, "volume_db", linear_to_db(0.34 * 0.8), 2.0).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_EXPO)
