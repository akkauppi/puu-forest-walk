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

#ifndef NO_SEASONS
// Display-space leaf keys. Disabled unless the caller supplies both a
// recording phenology and a weather year. All clocks are in fractional days.
uniform vec4 season_tree; // spring spread, red share, evergreen, enabled
uniform vec4 season_days; // since unfolding, colour, fall, autumn spread
uniform vec3 spring_leaf;
uniform vec3 summer_leaf;
uniform vec3 early_leaf;
uniform vec3 peak_leaf;
uniform vec3 brown_leaf;
uniform vec3 early_red;
uniform vec3 peak_red;
uniform vec3 brown_red;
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


flat in vec4 foliage; // pigment and leaf expansion/retention
flat in float freshness;

// Projected shoots keep their individual phase. Whole sprays approximate
// the distribution of fall dates with a wider transition about the mean.
vec4 leaf_state(float seed, float outside, bool aggregate, out float young) {
	float shift = aggregate ? 0.0 : (0.76 * (2.0 * seed - 1.0) + 0.24 * (1.0 - 2.0 * outside));
	float spring = season_days.x - season_tree.x * shift;
	if (season_tree.z > 0.5) {
		young = smoothstep(0.0, 5.0, spring) * (1.0 - smoothstep(5.0, 42.0, spring));
		return vec4(mix(summer_leaf, spring_leaf, 0.28 * young), 1.0);
	}
	float colour = season_days.y - season_days.w * shift;
	float fall = season_days.z - season_days.w * shift;
	float width = aggregate ? season_days.w + 1.25 : 1.25;
	float leaves = smoothstep(0.0, 21.0, spring) * (1.0 - smoothstep(-width, width, fall));
	young = 1.0 - smoothstep(21.0, 49.0, spring);
	float red = aggregate ? season_tree.y : step(fract(37.17 * seed + 0.31), season_tree.y);
	vec3 pigment = mix(summer_leaf, spring_leaf, young);
	pigment = mix(pigment, mix(early_leaf, early_red, red), smoothstep(0.0, 5.0, colour));
	pigment = mix(pigment, mix(peak_leaf, peak_red, red), smoothstep(5.0, 10.0, colour));
	pigment = mix(pigment, mix(brown_leaf, brown_red, red), smoothstep(-10.0, 0.0, fall));
	return vec4(pigment, leaves);
}

in float snow_side;
#endif

uniform sampler2D twig;
uniform vec3 tint;
uniform bool conifer;
uniform float density;

in float shade;
flat in float cutoff;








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
  	vec4 spray = texture(twig, UV);
	if (spray.a < cutoff) {
		discard;
	}
	float grain = clamp(spray.g * (conifer ? 2.2 : 1.51), 0.5, 1.3);
#ifdef NO_SEASONS
	ALBEDO = tint * grain * shade;
#else
	float tone = grain * shade;
	if (season_tree.z < 0.5) tone = mix(tone, min(tone, 1.09), freshness);
	ALBEDO = foliage.rgb * tone;
#endif
	EMISSION = ALBEDO * vec3(0.61, 0.65, 0.69);
#ifndef NO_SEASONS
	if (season_tree.z > 0.5 && branch_snow > 0.0) {
		// Keep the shaded bottoms of the sprays green. Apply the cap
		// after needle shading so it stays white inside the crown.
		float top = snow_side + 0.24 * (grain - 0.85) + 0.08 * branch_snow;
		float snowy = snow_covering() * smoothstep(0.47, 0.66, top);
		ALBEDO = mix(ALBEDO, snow_color(), snowy);
		EMISSION = mix(EMISSION, snow_color() * (0.66 + 0.24 * grain), snowy);
	}
#endif

  
    vec3 eye = CAMERA_POSITION_WORLD - vWorld;
    vec3 VIEW = normalize(eye);
    float depth = dot(eye, INV_VIEW_MATRIX[2].xyz);
    float ATTENUATION = sunlight(depth);
    ALBEDO = linearColor(max(ALBEDO, vec3(0.0)));
    	float lit = 0.50 + 0.47 * dot(NORMAL, LIGHT);
#ifndef NO_SEASONS
	if (season_tree.w > 0.5 && season_tree.z < 0.5) lit += freshness * 0.10 * max(0.0, -dot(LIGHT, VIEW));
#endif
	DIFFUSE_LIGHT += ALBEDO * vec3(1.02, 0.93, 0.75) * ATTENUATION * lit;

    float transmittance = shadowFar < 0.0 ? 1.0 : exp(-0.009 * length(eye));
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    vec3 basePass = mix(haze, linearColor(EMISSION), transmittance);
    vec3 direct = DIFFUSE_LIGHT * ALBEDO * transmittance;
    vec3 finalColor = shadowFar < 0.0 ? displayColor(basePass + direct)
                                      : displayColor(basePass) + displayColor(direct);
  outputColor = vec4(finalColor, ALPHA);
}
