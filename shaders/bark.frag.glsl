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




// Vertex texture lookup shared by the cambium and the leaf clusters.
// Animation row identities stay fixed when draw instances are sorted.
uniform sampler2D poses;
uniform float flush;

vec4 pose(float row, float age) {
	vec2 dims = vec2(textureSize(poses, 0));
	return textureLod(poses, (vec2(age + (dims.x * 0.25) * mod(row, 4.0), floor(row / 4.0)) + 0.5) / dims, 0.0);
}

// Two RGBA32F texels per ring or spray card. Addresses stay fixed
// across placements, time windows and the shadow camera.
uniform sampler2D descriptors;

vec4 descriptor(sampler2D source, int index) {
	return texelFetch(source, ivec2(index % 256, index / 256), 0);
}

uniform sampler2D rings;
// Neighbouring trunks divide a single ordered coverage coverage pattern.
float forest_threshold(vec2 pixel) {
	return fract(52.982 * fract(dot(floor(pixel), vec2(0.06711056, 0.00583715))));
}

// Spread leaf replacement over the crown. Each individual change takes
// about a metre at the normal detail setting and is reversible.
float close_fraction(float d, float reach, float seed) {
	float start = 0.52 + seed * 0.22;
	return 1.0 - smoothstep(start, start + 0.26, d / reach);
}

// Retire each spray at a different rate while leaving its anchor fixed.
// First open the spaces between leaves. The footprint only shrinks away
// once most of the foliage has gone. This avoids whole crowns pulsating.
float amount(float weight, float seed) {
	return weight + (seed - 0.5) * 1.4 * weight * (1.0 - weight);
}

float withdraw(float weight) {
	float k = 1.0 - weight;
	return k * (0.04 + k * k * 0.36);
}

float crown_size(float weight) {
	return sqrt(sqrt(weight));
}

uniform float level;
uniform float height_limit;
uniform vec3 observer;
uniform vec4 transitions;
uniform float reach;
// Optional transition from the last 3D level to a distant silhouette.
uniform float distant_fade;

flat in vec2 coverage;

// Use the same distance for both sides of the transition, including when
// rendering into the sun's shadow map. The portrait uses an unmasked model.
vec2 band(vec3 base, float tree_scale) {
	if (level < 0.0) return vec2(0.0, 1.0);
	vec3 gap = (observer - base) / tree_scale;
	gap.y -= clamp(gap.y, 0.0, height_limit);
	float d = length(gap);
	float mid = smoothstep(transitions.x, transitions.y, d);
	float far_level = smoothstep(transitions.z, transitions.w, d);
	if (level < 0.5) return vec2(mid, 1.0);
	if (level < 1.5) return vec2(far_level, mid);
	return vec2(0.0, far_level * (1.0 - distant_fade));
}


uniform sampler2D grain;
uniform vec3 bark;
uniform bool birch;
uniform bool pine;
uniform float rough_bark;
uniform float twig_width;
uniform float branch_snow;

// Tuned optical coverage. A shallow deposit is already white. Additional
// load mostly adds depth, while the last traces melt back to dark bark.
float snow_covering() {
	float bare = 1.0 - branch_snow;
	return 1.0 - bare * bare * bare * bare * bare * bare;
}

vec3 snow_color() {
	return vec3(0.94, 0.97, 1.0);
}

in float upward;
in float height;
in float width;
in float shade;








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
  if (!gl_FrontFacing) NORMAL = -NORMAL;
  vec3 ALBEDO = vec3(0.), EMISSION = vec3(0.), DIFFUSE_LIGHT = vec3(0.);
  float ALPHA = 1.0;
  	float threshold = forest_threshold(FRAGCOORD.xy);
	if (threshold < coverage.x || threshold >= coverage.y) discard;
	vec4 scales = texture(grain, UV * vec2(1.0, 0.91));
	vec4 grain2 = texture(grain, UV * vec2(2.0, 2.37));
	vec4 stain = texture(grain, UV * vec2(1.0, 0.29));
	float worn = smoothstep(0.007, 0.11, width);
	float split = rough_bark * (0.28 + 0.72 * worn);
	float relief = 0.59 * scales.r + 0.23 * scales.g + 0.18 * grain2.r;
	float frost = grain2.g * 0.30 + 0.19 * scales.a + 0.36 * stain.a;
	vec3 albedo = bark * (0.64 + frost + split * (relief - 0.50) * 1.47);
	if (birch) {
		float paper = 0.71 * scales.b + 0.29 * grain2.b;
		float scar = smoothstep(0.59, 0.81, relief - stain.a * 0.32 + scales.a * 0.40 + 0.39 * (0.46 - paper));
		split *= 1.0 - smoothstep(0.37, 3.55, height + 1.6 * (stain.a - 0.5));
		float crack = smoothstep(0.19, 0.47, relief + 0.26 * (stain.g - 0.5));
		albedo = bark * (0.28 + 1.48 * paper + (frost - 0.43) * 0.58);
		albedo *= (1.0 - 0.69 * scar) * (1.0 - split * (1.24 - 1.14 * crack));
		relief = mix(paper, relief, split);
	} else {
		float upper = smoothstep(0.52, 8.8, height + 1.9 * (stain.a - 0.5));
		vec3 copper = pine ? vec3(1.24, 1.08, 0.93) : vec3(1.05, 1.01, 0.95);
		albedo *= mix(vec3(0.89, 0.97, 0.99), copper, upper);
	}
	// Broken patches of pale lichen on the older bark.
	float lichenPatch = smoothstep(0.60, 0.69, 0.35 * stain.a + 0.46 * scales.a + 0.19 * grain2.a);
	albedo = mix(albedo, vec3(0.52, 0.57, 0.46) * (0.45 + grain2.g), lichenPatch * worn * 0.78);
	albedo = mix(vec3(0.26, 0.22, 0.17), albedo, smoothstep(0.003, 0.043, width));
	albedo *= 0.63 + 0.37 * smoothstep(0.0, 0.85, height);
	// Screen-space surface gradient. A few millimetres of height variation
	// break the smooth lighting on the trunk without adding geometry.
	float bump = (relief + 0.28 * grain2.g) * (0.0015 + 0.008 * split) * worn;
	vec3 dx = dFdx(VERTEX), dy = dFdy(VERTEX);
	vec3 u = cross(dy, NORMAL), v = cross(NORMAL, dx);
	float det = dot(dx, u);
	vec3 grad = dFdx(bump) * u + dFdy(bump) * v;
	NORMAL = normalize(NORMAL - grad * sign(det) / max(0.0000001, abs(det)));
	ALBEDO = albedo;
	EMISSION = albedo * vec3(0.69, 0.71, 0.72);
#ifndef NO_SEASONS
	if (branch_snow > 0.0) {
		float snowy = snow_covering() * smoothstep(0.02, 0.38, upward + 0.16 * (relief - 0.5));
		ALBEDO = mix(ALBEDO, snow_color(), snowy);
		EMISSION = mix(EMISSION, snow_color() * 1.01, snowy);
	}
#endif

  
    vec3 eye = CAMERA_POSITION_WORLD - vWorld;
    vec3 VIEW = normalize(eye);
    float depth = dot(eye, INV_VIEW_MATRIX[2].xyz);
    float ATTENUATION = sunlight(depth);
    ALBEDO = linearColor(max(ALBEDO, vec3(0.0)));
    	DIFFUSE_LIGHT += ALBEDO * shade * ATTENUATION * vec3(0.97, 0.87, 0.75) * max(0.0, dot(NORMAL, LIGHT));

    float transmittance = shadowFar < 0.0 ? 1.0 : exp(-0.009 * length(eye));
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    vec3 basePass = mix(haze, linearColor(EMISSION), transmittance);
    vec3 direct = DIFFUSE_LIGHT * ALBEDO * transmittance;
    vec3 finalColor = shadowFar < 0.0 ? displayColor(basePass + direct)
                                      : displayColor(basePass) + displayColor(direct);
  outputColor = vec4(finalColor, ALPHA);
}
