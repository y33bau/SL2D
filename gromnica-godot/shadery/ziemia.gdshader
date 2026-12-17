shader_type spatial;
#include "res://shadery/wspolne.gdshaderinc"
uniform sampler2D faktura : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D nierownosci : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
varying vec2 u;
void vertex() {
	u = VERTEX.xz * 0.24;
	TANGENT = normalize(vec3(1.0, 0.0, 0.0) - NORMAL * NORMAL.x);
	BINORMAL = normalize(cross(TANGENT, NORMAL));
}
void fragment() {
	if (!IN_SHADOW_PASS && okienko(VERTEX, FRAGCOORD.xy, 2.4)) discard;
	// druga, większa i obrócona warstwa ukrywa powtarzanie się wzoru
	vec2 u2 = vec2(u.x * 0.29 + u.y * 0.21, u.y * 0.29 - u.x * 0.21);
	float t = texture(faktura, u).r * mix(0.75, 1.35, texture(faktura, u2).r);
	ALBEDO = lin(COLOR.rgb) * t * 0.95;
	NORMAL_MAP = texture(nierownosci, u).rgb;
	NORMAL_MAP_DEPTH = 0.35;
	ROUGHNESS = 0.95;
	SPECULAR = 0.15;
}
