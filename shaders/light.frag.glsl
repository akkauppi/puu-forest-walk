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


uniform sampler2D shafts;
uniform bool controls;
uniform bool smooth_edges;
uniform vec2 downsample_offset;



void main() {
  vec4 COLOR;
  	vec3 rgb = texture(TEXTURE, UV).rgb;
	if (downsample_offset.x > 0.0 || downsample_offset.y > 0.0) {
		vec2 d = downsample_offset * TEXTURE_PIXEL_SIZE;
		// Four bilinear taps cover the wider pixel footprint when downsampling.
		rgb = 0.25 * (
			texture(TEXTURE, UV + vec2(-d.x, -d.y)).rgb +
			texture(TEXTURE, UV + vec2( d.x, -d.y)).rgb +
			texture(TEXTURE, UV + vec2(-d.x,  d.y)).rgb +
			texture(TEXTURE, UV + d).rgb);
	} else if (smooth_edges) {
		// A light filter for sub-pixel needles and leaf edges. Sample across
		// the local contrast gradient, keeping even surfaces at full detail.
		vec2 px = TEXTURE_PIXEL_SIZE;
		vec3 n = texture(TEXTURE, UV - vec2(0.0, px.y)).rgb;
		vec3 s = texture(TEXTURE, UV + vec2(0.0, px.y)).rgb;
		vec3 e = texture(TEXTURE, UV + vec2(px.x, 0.0)).rgb;
		vec3 w = texture(TEXTURE, UV - vec2(px.x, 0.0)).rgb;
		vec3 neighbours = 0.25 * (n + s + e + w);
		float edge = smoothstep(0.025, 0.22, abs(rgb.g - neighbours.g));
		rgb = mix(rgb, neighbours, 0.36 * edge);
	}
	vec2 sunlight = texture(shafts, UV).rg;
	vec3 scatter = vec3(0.85, 0.73, 0.56) * sunlight.r + vec3(1.0, 0.74, 0.49) * sunlight.g;
	rgb += scatter * (1.0 - rgb);
	// The sky and sunlit surfaces approach neutral white. Retain the
	// differences between olive, moss and spruce green in the lower tones.
	float brightness = dot(rgb, vec3(0.213, 0.715, 0.072));
	rgb = mix(rgb, vec3(brightness), 0.04 + 0.42 * smoothstep(0.36, 0.95, brightness));
	rgb = mix(rgb, rgb * rgb * (3.0 - 2.0 * rgb), 0.26);
	rgb = rgb * vec3(1.025, 1.004, 0.991) + vec3(0.021, 0.017, 0.014);
	// Preserve forest greens in deep shade, with a warmer pale light in the gaps.
	float shade = 1.0 - smoothstep(0.18, 0.41, brightness);
	rgb *= mix(vec3(1.0), vec3(0.94, 1.025, 0.87), shade);
	rgb.b *= 1.0 - 0.032 * smoothstep(0.76, 1.0, brightness);
	vec2 edge = UV - 0.5;
	rgb *= 1.0 - 0.27 * dot(edge, edge);
	if (controls) {
		rgb *= 1.0 - 0.53 * smoothstep(0.76, 1.0, 1.0 - UV.y);
		rgb *= 1.0 - 0.52 * (1.0 - smoothstep(0.0, 0.20, 1.0 - UV.y)) * (1.0 - smoothstep(0.18, 0.54, UV.x));
	}
	COLOR = vec4(rgb, 1.0);

  outputColor = COLOR;
}
