// Trawa: kołysze się na wietrze i rozchyla się wokół Kata.
shader_type spatial;
render_mode cull_disabled, world_vertex_coords;
#include "res://shadery/wspolne.gdshaderinc"
void vertex() {
	vec3 o = MODEL_MATRIX[3].xyz;
	float y = max(0.0, VERTEX.y - o.y);
	VERTEX.x += (sin(TIME * 1.6 + o.x * 0.35 + o.z * 0.2) + 0.5 * sin(TIME * 3.7 + o.z)) * 0.11 * y;
	vec2 d = o.xz - kat_poz.xz;
	float k = smoothstep(1.3, 0.2, length(d));
	VERTEX.xz += normalize(d + vec2(0.001)) * k * y * 0.8;
	VERTEX.y -= k * y * 0.4;
	// źdźbła łapią światło z góry, a nie z boku, więc nie migają
	NORMAL = normalize(mix(NORMAL, vec3(0.0, 1.0, 0.0), 0.55));
}
void fragment() {
	ALBEDO = lin(COLOR.rgb);
	ROUGHNESS = 1.0;
	SPECULAR = 0.1;
	BACKLIGHT = ALBEDO * 0.35;
	if (!FRONT_FACING) NORMAL = -NORMAL;
}
