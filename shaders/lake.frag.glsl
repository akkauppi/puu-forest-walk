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




uniform sampler2D grain;
// The distant shoreline and its reflection share a periodic silhouette.
uniform vec3 sun_direction;
const vec3 HAZE = vec3(0.56, 0.62, 0.65);

float ridge(float angle, float layer) {
	float offset = layer * 0.193;
	float hill = texture(grain, vec2(angle / TAU, offset)).r;
	return 0.05 * hill + 0.065 - 0.031 * layer
		+ 0.045 * sin(angle * 5.0 + offset * 40.0)
		+ 0.019 * sin(angle * 16.0 - offset * 30.0);
}

in vec3 world;





in vec2 UV;
in vec3 vWorld, vNormal;
out vec4 outputColor;

uniform vec3 LIGHT;
uniform highp sampler2DShadow shadow_map;
uniform float shadowFar, shadowTexel;
in vec3 shadowCoord;
float sunlight(float depth) {
  if (depth >= shadowFar) return 1.0;
  vec3 q = shadowCoord;
  vec3 d = vec3(shadowTexel, 0., 0.);
  float shadow = texture(shadow_map, q) +
                 texture(shadow_map, q + d.xyy) + texture(shadow_map, q - d.xyy)
               + texture(shadow_map, q + d.yxy) + texture(shadow_map, q - d.yxy);
  return mix(shadow * 0.2, 1.0, smoothstep(shadowFar * 0.8, shadowFar, depth));
}

void main() {
  vec3 VERTEX = vWorld;
  vec3 NORMAL = normalize(vNormal);
  
  vec3 ALBEDO = vec3(0.), EMISSION = vec3(0.), DIFFUSE_LIGHT = vec3(0.);
  float ALPHA = 1.0;
  	vec3 d = normalize(world - CAMERA_POSITION_WORLD);
	float distance_m = length(CAMERA_POSITION_WORLD - world);
	vec2 p = world.xz;
	// Crossing wave trains break up the reflection at grazing angles.
	vec2 q = mat2(vec2(0.82, -0.57), vec2(0.57, 0.82)) * p;
	float wave1 = texture(grain, p * vec2(0.071, 0.21) + vec2(TIME * 0.009, TIME * 0.023)).r;
	float wave2 = texture(grain, q * vec2(0.12, 0.36) - vec2(TIME * 0.011, TIME * 0.029)).r;
	float wave3 = texture(grain, p * 0.038 - vec2(TIME * 0.003, 0.0)).r;
	float slope = (wave1 - 0.5) * 0.16 + (wave2 - 0.5) * 0.10 + (wave3 - 0.5) * 0.07;
	float angle = atan(d.x, -d.z) + slope * 0.2;
	float hill = ridge(angle, 2.0) + 0.011;
	float sky = smoothstep(hill - 0.023, hill + 0.021, -d.y + slope);
	vec3 deep = vec3(0.13, 0.23, 0.27);
	vec3 reflection = mix(vec3(0.28, 0.37, 0.40), vec3(0.63, 0.71, 0.76), sky);
	vec3 color = mix(deep, reflection, 0.80 + 1.35 * slope + min(0.0, d.y));
	float light = pow(max(dot(d, normalize(vec3(sun_direction.x, -0.08, sun_direction.z))), 0.0), 29.0);
	color += vec3(1.0, 0.82, 0.51) * light * (0.25 + 0.68 * smoothstep(0.033, 0.064, slope));
	ALBEDO = mix(color, HAZE, smoothstep(58.0, 175.0, distance_m));

  vec3 finalColor = displayColor(linearColor(ALBEDO));
  outputColor = vec4(finalColor, ALPHA);
}
