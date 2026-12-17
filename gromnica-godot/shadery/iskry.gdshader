shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
#include "res://shadery/punkt.gdshaderinc"
uniform float moc = 1.6;
void fragment() { float k = krazek(UV); ALBEDO = COLOR.rgb * moc; ALPHA = COLOR.a * k * k; }
