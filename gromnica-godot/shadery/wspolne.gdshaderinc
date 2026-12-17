// Wspólne dla świata. Kolory wierzchołków są zapisane w sRGB.
global uniform vec3 kat_widok; // Kat w układzie kamery: x, y, odległość
global uniform vec3 kat_poz;
vec3 lin(vec3 c) { return mix(pow((c + vec3(0.055)) / 1.055, vec3(2.4)), c / 12.92, lessThan(c, vec3(0.04045))); }
// „Okienko”: to, co stoi między kamerą a Katem, robi się prześwitujące.
bool okienko(vec3 v, vec2 ekran, float prog) {
	float dz = kat_widok.z + v.z;
	if (dz <= prog) return false;
	vec2 q = v.xy / -v.z * kat_widok.z - kat_widok.xy;
	float k = 1.0 - smoothstep(1.5, 2.7, length(q));
	vec2 f = mod(floor(ekran), 2.0);
	return k > (f.x * 2.0 + f.y * 3.0 - 4.0 * f.x * f.y) * 0.25 + 0.12;
}
