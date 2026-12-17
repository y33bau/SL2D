// Drzewa, skały, budowle. wiatr > 0 rusza liśćmi.
shader_type spatial;
render_mode cull_disabled;
#include "res://shadery/wspolne.gdshaderinc"
uniform bool ciecie = true;
uniform float wiatr = 0.0;
uniform float jasnosc = 1.0;
void vertex() {
	if (wiatr > 0.0) {
		vec3 o = MODEL_MATRIX[3].xyz;
		float y = max(0.0, VERTEX.y - 0.6) * wiatr;
		VERTEX.x += (sin(TIME * 1.1 + o.x * 0.3) * 0.035 + sin(TIME * 2.9 + VERTEX.x * 2.0 + VERTEX.y * 3.0 + o.z) * 0.022) * y;
		VERTEX.z += sin(TIME * 2.3 + VERTEX.z * 3.0 + o.x) * 0.018 * y;
	}
}
void fragment() {
	if (ciecie && !IN_SHADOW_PASS && okienko(VERTEX, FRAGCOORD.xy, 0.9)) discard;
	ALBEDO = lin(COLOR.rgb) * jasnosc;
	ROUGHNESS = 1.0;
	SPECULAR = 0.2;
}
