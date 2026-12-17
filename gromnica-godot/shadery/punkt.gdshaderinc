// Miękki krążek zwrócony do kamery. Wielkość bierze ze skali.
void vertex() {
	float s = length(MODEL_MATRIX[0].xyz);
	vec4 c = VIEW_MATRIX * vec4(MODEL_MATRIX[3].xyz, 1.0);
	MODELVIEW_MATRIX = mat4(vec4(s, 0.0, 0.0, 0.0), vec4(0.0, s, 0.0, 0.0), vec4(0.0, 0.0, s, 0.0), c);
}
uniform sampler2D glebia : hint_depth_texture, filter_nearest, repeat_disable;
// zanika tam, gdzie krążek wchodzi w ziemię, więc nie widać linii przecięcia
float miekko(vec2 ekran, mat4 odwr, float z, float ile) {
	vec4 p = odwr * vec4(ekran * 2.0 - 1.0, texture(glebia, ekran).r, 1.0);
	return clamp((z - p.z / p.w) / ile, 0.0, 1.0);
}
float krazek(vec2 uv) {
	float r = length(uv - vec2(0.5)) * 2.0;
	return r < 0.3 ? mix(1.0, 0.55, r / 0.3) : max(0.0, 0.55 * (1.0 - (r - 0.3) / 0.7));
}
