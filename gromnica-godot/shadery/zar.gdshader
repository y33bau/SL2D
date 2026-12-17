// Oczy, płomyki świec, żar: świecą same i dają poświatę.
shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
instance uniform vec3 kolor : source_color = vec3(1.0);
instance uniform float moc = 2.0;
void fragment() { ALBEDO = kolor * moc; }
