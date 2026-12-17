shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;
#include "res://shadery/punkt.gdshaderinc"
void fragment() { ALBEDO = COLOR.rgb; ALPHA = COLOR.a * krazek(UV) * miekko(SCREEN_UV, INV_PROJECTION_MATRIX, VERTEX.z, 0.5); }
