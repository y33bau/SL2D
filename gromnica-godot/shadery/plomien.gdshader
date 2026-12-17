// Płomień ogniska: pionowa płaszczyzna zwrócona do kamery, kształt z szumu.
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
instance uniform float sila = 1.0;
instance uniform float ziarno = 0.0;
#include "res://shadery/szum.gdshaderinc"
void vertex() {
	vec3 os = normalize(vec3(INV_VIEW_MATRIX[0].x, 0.0, INV_VIEW_MATRIX[0].z));
	vec3 przod = normalize(cross(os, vec3(0.0, 1.0, 0.0)));
	vec3 gora = normalize(vec3(0.0, 1.0, 0.0) + INV_VIEW_MATRIX[1].xyz * 0.6); // lekko odchylony do kamery, bo patrzymy z góry
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(vec4(os, 0.0), vec4(gora, 0.0), vec4(przod, 0.0), MODEL_MATRIX[3]);
}
void fragment() {
	float x = UV.x * 2.0 - 1.0, y = 1.0 - UV.y, t = TIME * 1.7 + ziarno * 7.0;
	float a = n(vec2(x * 2.2 + ziarno, y * 2.0 - t)) * 0.6 + n(vec2(x * 5.0, y * 4.5 - t * 1.9)) * 0.4;
	x += (n(vec2(ziarno * 3.0, y * 1.6 - t * 0.8)) - 0.5) * 0.9 * y;
	float szer = 0.62 * pow(1.0 - y, 0.75) * smoothstep(-0.12, 0.16, y) + 0.02;
	float f = (1.0 - abs(x) / szer) * 0.85 + (a - 0.55) * 1.25 - y * 0.25;
	f = clamp(f * 1.3, 0.0, 1.0) * sila;
	vec3 c = mix(vec3(0.75, 0.09, 0.01), vec3(1.25, 0.36, 0.04), smoothstep(0.08, 0.4, f));
	c = mix(c, vec3(1.9, 1.05, 0.3), smoothstep(0.5, 0.95, f));
	ALBEDO = c;
	ALPHA = smoothstep(0.04, 0.2, f) * smoothstep(0.0, 0.12, y) * smoothstep(1.0, 0.85, abs(UV.x * 2.0 - 1.0)) * smoothstep(1.0, 0.9, y);
}
