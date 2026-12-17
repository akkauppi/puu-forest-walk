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
	return textureLod(poses, (vec2(age + 61.0 * mod(row, 4.0), floor(row / 4.0)) + 0.5) / dims, 0.0);
}

// Neighbouring trunks divide a single ordered coverage mask.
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
	return vec2(0.0, far_level);
}


uniform vec3 tint;
uniform vec3 tips;
uniform vec3 wood;
uniform float flutter;

in float exposure;
in float organ;

// All representations share the same root, size, phase and wind.
float shoot_size(vec4 bud, float d, float seed) {
	return bud.w * (0.82 + 0.36 * seed) * smoothstep(0.13, 0.47, d);
}

vec3 bend(vec3 leaf, vec3 origin, float seed) {
	float gust = dot(origin, vec3(0.93, 0.52, 0.75)) + 1.65 * TIME;
	float sway = sin(gust) + 0.31 * sin(gust * 2.8 + seed * 5.0);
	leaf.xz += vec2(0.088, 0.045) * sway * leaf.z * abs(leaf.z);
	return leaf;
}

float openness(vec3 leaf, float seed, float outside) {
	return (0.67 + 0.36 * outside + 0.25 * leaf.z) * (0.87 + 0.27 * seed);
}

vec3 tissue(float tone, float young, float green, float seed) {
	float fresh = young * young * 0.65 + 0.13 * seed;
	vec3 color = mix(tint, tips, fresh);
	vec3 stem = mix(wood, tint, young * young * 0.71);
	return mix(stem, color, green) * tone * 1.24;
}


uniform sampler2D grain;
uniform float teeth;
uniform float needle_reach;

in vec3 pigment;
in float margin;
flat in float variation;
flat in float unfurl;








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
  	vec3 base = pigment;
	if (organ > 0.5 && organ < 1.5) {
		// Blade coordinates are measured from the petiole. Filter the
		// teeth, lateral veins and midrib as they become sub-pixel.
		float x = abs(UV.x - 0.5);
		float y = UV.y;
		float aa = max(fwidth(UV.y), 0.001);
		float resolved = 1.0 - smoothstep(0.012, 0.068, aa);
		float curl = sin(UV.x * 7.3 + y * 5.2 + variation * 9.0);
		// Reuse the cellular seams and mottling from the bark's grain. The
		// offset follows the blade so its veins and spots move with it.
		vec2 grain_uv = UV * vec2(0.79, 1.10) + variation * vec2(1.0, -0.83);
		vec2 tissue_detail = texture(grain, grain_uv).ga - vec2(0.42, 0.5);
		float mottle = tissue_detail.y;
		float ribs = (y - 0.40 * x - 0.28 * x * x + 0.026 * curl + 0.012 * mottle) * (5.8 + 2.5 * variation);
		float tooth = fract((y - 0.46 * x) * teeth + 0.8 * UV.x + 0.09 * mottle);
		if (margin > unfurl * (1.0 - resolved * (0.080 + 0.024 * curl + 0.048 * mottle) * tooth)) discard;
		float vein = 1.0 - smoothstep(0.01, 0.056 + aa, abs(fract(ribs + 0.5) - 0.5));
		vein *= (0.17 - 0.10 * margin) * (1.0 - 0.54 * y);
		vein += 0.20 * (1.0 - smoothstep(0.0, 0.018 * (1.0 - y) + 0.003 + aa, x));
		float wax = 0.030 * cos(TAU * ribs) - 0.19 * tissue_detail.x + 0.039 * curl;
		vec3 flecks = vec3(0.31, 0.20, 0.11) * mottle;
		base *= vec3(0.88 + 0.16 * y) + resolved * (vein + wax + flecks);
	}
	ALBEDO = base;
	EMISSION = base * vec3(0.61, 0.65, 0.69) * exposure;

  
    vec3 eye = CAMERA_POSITION_WORLD - vWorld;
    vec3 VIEW = normalize(eye);
    float depth = dot(eye, INV_VIEW_MATRIX[2].xyz);
    float ATTENUATION = sunlight(depth);
    ALBEDO = linearColor(max(ALBEDO, vec3(0.0)));
    	float cosine = dot(NORMAL, LIGHT);
	float back = max(0.0, -dot(LIGHT, VIEW));
	float lit = 0.25 + 0.64 * abs(cosine);
	vec3 diffuse = ALBEDO * vec3(1.02, 0.94, 0.80) * lit;
	if (organ > 0.5) {
		float warm = back * back * (organ > 1.5 ? 0.17 : 0.27);
		diffuse += ALBEDO * vec3(1.0, 0.92, 0.52) * warm;
		float sheen = pow(abs(dot(NORMAL, normalize(VIEW + LIGHT))), 22.0);
		diffuse += vec3(0.094, 0.091, 0.082) * sheen;
	} else {
		diffuse *= 0.33 + 0.69 * max(0.0, cosine);
	}
	DIFFUSE_LIGHT += diffuse * ATTENUATION;

    float transmittance = shadowFar < 0.0 ? 1.0 : exp(-0.009 * length(eye));
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    vec3 basePass = mix(haze, linearColor(EMISSION), transmittance);
    vec3 direct = DIFFUSE_LIGHT * ALBEDO * transmittance;
    vec3 finalColor = shadowFar < 0.0 ? displayColor(basePass + direct)
                                      : displayColor(basePass) + displayColor(direct);
  outputColor = vec4(finalColor, ALPHA);
}
