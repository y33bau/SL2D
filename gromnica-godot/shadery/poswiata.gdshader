shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
#include "res://shadery/punkt.gdshaderinc"
instance uniform vec3 kolor : source_color = vec3(1.0, 0.6, 0.3);
instance uniform float moc = 0.5;
void fragment() { float k = krazek(UV); ALBEDO = kolor * moc; ALPHA = k * k * miekko(SCREEN_UV, INV_PROJECTION_MATRIX, VERTEX.z, 1.2); }
