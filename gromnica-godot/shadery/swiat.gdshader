// Drzewa, skały, budowle. wiatr > 0 rusza liśćmi.
shader_type spatial;
render_mode cull_disabled;
#include "res://shadery/wspolne.gdshaderinc"
uniform bool ciecie = true;
uniform float wiatr = 0.0;
uniform float jasnosc = 1.0;
instance uniform vec3 zar = vec3(0.0); // palące się ciernie
#include "res://shadery/szum.gdshaderinc"
varying vec3 sw;
void vertex() {
	sw = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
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
	if (zar.r > 0.0) { // żar pełznie po drewnie, reszta jest zwęglona
		float z = n(vec2(sw.x + sw.z, sw.y) * 5.0 + vec2(0.0, -TIME * 1.6)) * 0.6 + n(vec2(sw.x - sw.z, sw.y) * 13.0 + TIME) * 0.4;
		ALBEDO *= 0.25; EMISSION = zar * smoothstep(0.3, 0.8, z);
	}
	ROUGHNESS = 1.0;
	SPECULAR = 0.2;
}
