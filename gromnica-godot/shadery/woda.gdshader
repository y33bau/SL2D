// Potok: nurt, piana przy brzegach, odblask latarni.
shader_type spatial;
render_mode unshaded, depth_draw_never, cull_disabled, shadows_disabled;
#include "res://shadery/wspolne.gdshaderinc"
uniform vec4 ogien = vec4(0.0); // x, z, siła
varying vec3 w;
#include "res://shadery/szum.gdshaderinc"
void vertex() { w = VERTEX; }
void fragment() {
	float z = w.z - (20.5 + sin(w.x * 0.16) * 2.6 + w.x * 0.08), e = abs(z);
	vec2 q = vec2(w.x * 0.55 - TIME * (1.15 - e * 0.35), z * 3.2);
	q.y += sin(w.x * 1.3 - TIME * 0.8) * 0.5 + n(vec2(w.x * 0.8 - TIME * 0.5, z * 1.5)) * 1.6;
	float a = n(q), b = n(q * vec2(2.3, 1.9) + 9.0), r = 1.0 - abs(a * 0.65 + b * 0.35 - 0.5) * 2.0;
	// błyski są krótkie i rwane; ciągłe linie wyglądały jak słoje drewna
	float rwane = smoothstep(0.5, 0.78, n(vec2(w.x * 1.5 - TIME * 1.5, z * 2.2 + 4.0)) * 0.7 + n(vec2(w.x * 4.0 - TIME * 2.3, z * 4.0)) * 0.3);
	float line = smoothstep(0.82, 0.99, r) * rwane;
	vec3 c = mix(vec3(0.003, 0.006, 0.012), vec3(0.009, 0.015, 0.026), a) + vec3(0.05, 0.07, 0.12) * line * 0.8;
	float lamp = 1.0 - smoothstep(0.5, 6.5, distance(w.xz, kat_poz.xz)), wat = ogien.z * (1.0 - smoothstep(2.0, 10.0, distance(w.xz, ogien.xy)));
	c += vec3(1.0, 0.5, 0.16) * (lamp * 0.5 + wat) * (line * 0.75 + 0.05 * a);
	float edge = n(vec2(w.x * 0.9, z) + TIME * 0.07) * 0.3 + n(vec2(w.x * 3.1, z * 2.0) + TIME * 0.15) * 0.1;
	float foam = smoothstep(1.02, 1.2, e + edge) * (1.0 - smoothstep(1.3, 1.5, e + edge)) * smoothstep(0.5, 0.95, n(vec2(w.x * 1.7 - TIME * 0.9, z * 5.0)));
	ALBEDO = c + vec3(0.1, 0.12, 0.16) * foam;
	ALPHA = 0.93 * (1.0 - smoothstep(1.35, 1.62, e + edge * 0.6));
}
