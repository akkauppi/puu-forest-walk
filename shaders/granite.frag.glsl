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
uniform bool pebble;
uniform float reach;
in vec3 world;
in float top;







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
  	vec2 st = world.xz + world.y * vec2(0.74, 0.76);
	float distortion = texture(grain, st * 0.16).r;
	float moss = texture(grain, st * 0.44).r;
	float stone = texture(grain, st * 1.17).r;
	vec4 grit = texture(grain, (world.xy + world.zy) * 1.23);
	float flecks = grit.b;
	vec3 granite = mix(vec3(0.27, 0.23, 0.22), vec3(0.65, 0.62, 0.56), 0.2 * distortion + 0.75 * stone);
	granite += 0.24 * smoothstep(0.63, 0.84, flecks + 0.3 * (moss - 0.5));
	vec3 lichen = mix(vec3(0.16, 0.23, 0.12), vec3(0.55, 0.59, 0.40), distortion);
	float green = smoothstep(1.34, 1.60, top + moss + 0.7 * (stone - 0.45));
	vec3 base = mix(granite, lichen, green) * (0.63 + flecks * 0.42 + moss * 0.31);
	vec4 fine = texture(grain, (world.yz - world.xy) * 0.77);
	float seams = 0.71 * fine.a + 0.29 * grit.a;
	float quartz = smoothstep(0.61, 0.73, fine.b + 0.32 * (grit.r - 0.5));
	base *= (0.69 + 0.37 * seams + 0.31 * fine.r) * (0.52 + fine.b);
	base += vec3(0.21, 0.21, 0.20) * quartz * (1.0 - green);
	float pale = smoothstep(0.65, 0.72, 0.47 * stone + 0.35 * fine.r + 0.18 * grit.r);
	base = mix(base, vec3(0.52, 0.54, 0.42) * (0.52 + fine.b), pale * 0.79);
	if (pebble) {
		base = granite * vec3(1.15, 1.07, 0.97);
	}
	ALBEDO = base;
	EMISSION = base * vec3(0.52, 0.56, 0.64) * (0.62 + 0.44 * top);

  
    vec3 eye = CAMERA_POSITION_WORLD - vWorld;
    vec3 VIEW = normalize(eye);
    float depth = dot(eye, INV_VIEW_MATRIX[2].xyz);
    float ATTENUATION = sunlight(depth);
    ALBEDO = linearColor(max(ALBEDO, vec3(0.0)));
    	DIFFUSE_LIGHT += ALBEDO * ATTENUATION * vec3(1.04, 0.89, 0.67) * max(0.0, dot(NORMAL, LIGHT));

    float transmittance = shadowFar < 0.0 ? 1.0 : exp(-0.009 * length(eye));
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    vec3 basePass = mix(haze, linearColor(EMISSION), transmittance);
    vec3 direct = DIFFUSE_LIGHT * ALBEDO * transmittance;
    vec3 finalColor = shadowFar < 0.0 ? displayColor(basePass + direct)
                                      : displayColor(basePass) + displayColor(direct);
  outputColor = vec4(finalColor, ALPHA);
}
