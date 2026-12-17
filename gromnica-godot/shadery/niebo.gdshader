// Niewidoczne w kadrze: daje światło z góry (zimne) i od ziemi (ciepłe).
shader_type sky;
uniform vec3 gora : source_color = vec3(0.435, 0.498, 0.706);
uniform vec3 dol : source_color = vec3(0.227, 0.165, 0.188);
void sky() { COLOR = mix(dol, gora, EYEDIR.y * 0.5 + 0.5); }
