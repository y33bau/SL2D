// Kat i wrogowie: miękko ograniczone światło, jasny obrys, mrok i błysk trafienia.
shader_type spatial;
render_mode cull_disabled;
#include "res://shadery/wspolne.gdshaderinc"
instance uniform float mrok = 0.0;
instance uniform vec3 blysk = vec3(0.0);
uniform float obrys = 0.22;
uniform float prog = 1.1;
void fragment() {
	ALBEDO = lin(COLOR.rgb) * (1.0 - mrok * 0.95);
	ROUGHNESS = 0.85;
	SPECULAR = 0.3 * (1.0 - mrok);
	EMISSION = blysk + vec3(0.6, 0.6, 0.72) * pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.6) * obrys * 0.5;
}
void light() {
	vec3 l = LIGHT_COLOR * ATTENUATION / PI * clamp(dot(NORMAL, LIGHT), 0.0, 1.0);
	float s = dot(l, vec3(0.3, 0.5, 0.2));
	DIFFUSE_LIGHT += l / (1.0 + max(0.0, s - prog) * 0.9);
}
