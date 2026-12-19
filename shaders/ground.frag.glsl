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
uniform sampler2D moss_floor;
uniform sampler2D contacts;
uniform vec2 sun_slope;
in float canopy;
uniform float flush;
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
  	vec2 p = world.xz;
	float slope = texture(grain, p * 0.013).r;
	float soil = texture(grain, p * 0.072).r;
	vec4 debris = texture(grain, p * 0.37);
	vec4 sand = texture(grain, p * 0.89);
	float moss = debris.r;
	float strip = 1.0 - smoothstep(0.39, 0.98, UV.x + (soil - 0.5) * 0.81 + (moss - 0.5) * 0.67);
	vec3 shade = texture(contacts, 0.5 + p / 128.0).rgb;
	float planted = 60.0 * shade.b / max(shade.r, 0.001);
	float roots = shade.r * smoothstep(0.0, 20.0, flush - planted);
	vec3 floor_tint = mix(vec3(0.18, 0.23, 0.12), vec3(0.48, 0.53, 0.30), slope + soil * 0.21);
	float dry = smoothstep(0.48, 0.90, soil + 0.29 * (moss - 0.5) + roots * 0.38);
	floor_tint = mix(floor_tint, vec3(0.36, 0.31, 0.22), dry);
	// Layer the fine carpet over a larger, rotated sample. The coarser
	// patches stay visible after the 3D grasses thin out along the path.
	vec4 carpet = texture(moss_floor, p * 0.315);
	vec4 shrubs = texture(moss_floor, p * mat2(vec2(0.083, 0.104), vec2(-0.104, 0.083)));
	vec3 growth = carpet.rgb * vec3(0.83, 0.91, 0.98) * (0.40 + 1.63 * shrubs.a);
	floor_tint = mix(floor_tint, growth, 0.72 - 0.28 * dry);
	floor_tint *= 0.74 + soil * 0.26 + 0.34 * shrubs.r + 0.18 * slope;
	vec3 dirt = mix(vec3(0.31, 0.26, 0.21), vec3(0.58, 0.51, 0.43), 0.25 + 0.44 * moss + 0.28 * slope);
	vec3 base = mix(floor_tint, dirt, strip);
	base = mix(vec3(0.51, 0.43, 0.31), base, smoothstep(0.0, 1.1, world.y));
	base *= 0.32 + soil * 0.17 + moss * 0.16 + debris.b * 0.36 + sand.b * 0.54 + sand.r * 0.14;
	float litter = max(debris.g, sand.g * 0.66);
	base = mix(base, vec3(0.72, 0.60, 0.41) * (0.18 + litter),
		smoothstep(0.08, 0.39, litter) * (0.53 + 0.47 * dry));
	base *= 1.0 - 0.45 * max(roots, shade.g);
	ALBEDO = base;
	EMISSION = base * vec3(0.70, 0.78, 0.76);

  
    vec3 eye = CAMERA_POSITION_WORLD - vWorld;
    vec3 VIEW = normalize(eye);
    float depth = dot(eye, INV_VIEW_MATRIX[2].xyz);
    float ATTENUATION = sunlight(depth);
    ALBEDO = linearColor(max(ALBEDO, vec3(0.0)));
    	float lit = max(dot(LIGHT, NORMAL), 0.0);
	DIFFUSE_LIGHT += ALBEDO * ATTENUATION * vec3(0.97, 0.91, 0.74) * (0.52 + 0.71 * lit) * (1.0 - canopy);

    float transmittance = shadowFar < 0.0 ? 1.0 : exp(-0.009 * length(eye));
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    vec3 basePass = mix(haze, linearColor(EMISSION), transmittance);
    vec3 direct = DIFFUSE_LIGHT * ALBEDO * transmittance;
    vec3 finalColor = shadowFar < 0.0 ? displayColor(basePass + direct)
                                      : displayColor(basePass) + displayColor(direct);
  outputColor = vec4(finalColor, ALPHA);
}
