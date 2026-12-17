shader_type spatial;
render_mode unshaded, depth_draw_never, depth_test_disabled, cull_disabled, shadows_disabled, fog_disabled;
instance uniform float ile = 1.0;
void vertex() {
	vec4 c = VIEW_MATRIX * vec4(MODEL_MATRIX[3].xyz, 1.0);
	MODELVIEW_MATRIX = mat4(vec4(1.0, 0.0, 0.0, 0.0), vec4(0.0, 1.0, 0.0, 0.0), vec4(0.0, 0.0, 1.0, 0.0), c);
}
void fragment() {
	bool w = UV.x > 0.016 && UV.x < 0.984 && UV.y > 0.16 && UV.y < 0.84 && UV.x < 0.016 + 0.968 * ile;
	ALBEDO = w ? vec3(0.46, 0.04, 0.023) : vec3(0.007, 0.004, 0.005);
}
