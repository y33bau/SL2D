// Ślad ciosu: jasność jest w kolorze wierzchołków.
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
instance uniform vec3 kolor : source_color = vec3(1.0, 0.85, 0.6);
instance uniform float moc = 1.0;
void fragment() { ALBEDO = kolor * moc; ALPHA = COLOR.r; }
