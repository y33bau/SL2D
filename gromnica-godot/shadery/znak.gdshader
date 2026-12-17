// Znak zapowiedzi: wycinek koła, który wypełnia się do chwili ciosu. Żółty da się sparować, przed czerwonym trzeba uciekać.
shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
instance uniform float luk = 6.2832;
instance uniform float postep = 0.0;
instance uniform float zolty = 0.0;
varying vec2 p;
void vertex() { p = VERTEX.xz; }
void fragment() {
	float r = length(p), a = abs(atan(p.x, p.y)), px = fwidth(r);
	float w = (1.0 - smoothstep(1.0 - px, 1.0, r)) * (1.0 - smoothstep(luk * 0.5 - 0.01, luk * 0.5 + 0.01, a));
	vec3 wnetrze = mix(vec3(0.55, 0.004, 0.004), vec3(0.62, 0.34, 0.02), zolty), obrys = mix(vec3(1.35, 0.03, 0.02), vec3(1.5, 0.95, 0.16), zolty);
	float kraw = smoothstep(0.955 - px, 0.955 + px, r);
	float pelne = 1.0 - smoothstep(postep - px * 2.0, postep, r);
	float czolo = pelne * smoothstep(postep - 0.28, postep, r); // jaśniejszy brzeg fali, która dochodzi do krawędzi
	ALBEDO = mix(wnetrze, obrys, max(kraw, czolo * 0.45));
	ALPHA = w * clamp(0.1 + 0.1 * r + pelne * (0.14 + 0.16 * r) + czolo * 0.2 + kraw * 0.8, 0.0, 1.0);
}
