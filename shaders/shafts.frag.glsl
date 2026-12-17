#version 300 es
// Generated from the Puu Godot forest shaders.
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DShadow;
const float TAU = 6.28318530718;
uniform float TIME;
uniform mat4 PROJECTION_MATRIX, VIEW_MATRIX, INV_VIEW_MATRIX;
uniform vec3 CAMERA_POSITION_WORLD;
#define FRAGCOORD gl_FragCoord
vec3 linearColor(vec3 c) {
  return c * (0.012522878 + c * (0.682171111 + 0.305306011 * c));
}
vec3 displayColor(vec3 c) {
  return max(1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, 0.0);
}


in vec2 UV;
uniform sampler2D TEXTURE;
uniform vec2 TEXTURE_PIXEL_SIZE;
out vec4 outputColor;


uniform vec2 sun;

// Integrate through gaps in the canopy at one sixteenth of the scene's
// pixel count. The full-resolution pass can interpolate the result.


void main() {
  vec4 COLOR;
  	vec2 ray = sun - UV;
	float d = length(ray * vec2(TEXTURE_PIXEL_SIZE.y / TEXTURE_PIXEL_SIZE.x, 1.0));
	float scatter = 0.0;
	float glow = 0.0;
	// A bright lichenPatch appears through gaps, attenuated when the sun
	// is behind a bough. Integrate the disk to avoid single-pixel flashes.
	if (d < 0.26) {
		float disk = 0.0;
		vec2 pixel = TEXTURE_PIXEL_SIZE * (0.0028 / TEXTURE_PIXEL_SIZE.y);
		for (int k = 0; k < 20; k++) {
			float angle = float(k) * 2.40;
			vec2 radius = vec2(cos(angle), sin(angle)) * sqrt(float(k));
			vec3 sample_rgb = texture(TEXTURE, sun + pixel * radius).rgb;
			disk += smoothstep(0.72, 0.97, dot(sample_rgb, vec3(0.29, 0.54, 0.17)));
		}
		glow = exp(-24.0 * d) * (0.06 + 0.044 * disk);
	}
	if (d < 0.83) {
		float offset = fract(52.982 * fract(dot(FRAGCOORD.xy, vec2(0.06711, 0.00584))));
		for (int i = 0; i < 24; i++) {
			float t = (float(i) + offset) / 24.0;
			vec3 sample_rgb = texture(TEXTURE, UV + ray * (t * 0.81)).rgb;
			scatter += smoothstep(0.78, 0.97, dot(sample_rgb, vec3(0.29, 0.54, 0.17))) * t;
		}
	}
	float visible = smoothstep(-0.2, 0.08, min(min(sun.x, sun.y), min(1.0 - sun.x, 1.0 - sun.y)));
	float rays = scatter * 0.048 * (1.0 - smoothstep(0.03, 0.83, d));
	COLOR = vec4(visible * rays, visible * glow, 0.0, 1.0);

  outputColor = COLOR;
}
