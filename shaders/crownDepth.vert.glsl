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



layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec2 UV2;
layout(location=4) in vec4 COLOR;
layout(location=5) in vec4 place;
layout(location=6) in vec2 yaw;
layout(location=7) in vec4 row0;
layout(location=8) in vec4 row1;
layout(location=9) in vec4 row2;
layout(location=10) in vec4 INSTANCE_CUSTOM;
uniform vec4 plant;
uniform vec2 spin;
mat4 placement(vec4 p, vec2 cs) {
  return mat4(vec4(cs.x, 0., -cs.y, 0.), vec4(0., p.w, 0., 0.),
              vec4(cs.y, 0., cs.x, 0.), vec4(p.xyz, 1.));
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

flat out vec2 coverage;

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


flat out vec4 foliage; // pigment and leaf expansion/retention
flat out float freshness;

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

out float snow_side;
#endif

uniform sampler2D twig;
uniform vec3 tint;
uniform bool conifer;
uniform float density;

out float shade;
flat out float cutoff;








out vec3 vWorld, vNormal;
uniform mat4 lightClip;
uniform vec3 LIGHT;
uniform float normalBias, depthBias;
out vec3 shadowCoord;
out vec2 UV;
void main() {
  mat4 MODEL_MATRIX = placement(place, yaw);
  vec3 VERTEX = position, NORMAL = normal;
  vec4 POSITION;
  UV = uv;
  	vec2 track = UV2;
#ifndef EXPANDED
	vec4 ray = descriptor(descriptors, 2 * int(UV2.x));
	vec4 across = descriptor(descriptors, 2 * int(UV2.x) + 1);
	track = vec2(ray.w, across.w);
	VERTEX = ray.xyz * (UV.y - 0.19) + across.xyz * (UV.x - 0.5);
#endif
	vec4 joint = pose(track.x, flush);
	float scale = length(MODEL_MATRIX[0].xyz);
	coverage = band(MODEL_MATRIX[3].xyz, scale);
	if (level == 1.0 && PROJECTION_MATRIX[3].w > 0.5) coverage.y = 1.0;
	// Pull individual sprays back towards their anchor as the camera passes
	// through a crown, before a single leaf can cover the entire screen.
	vec3 anchor = (MODEL_MATRIX * vec4(joint.xyz, 1.0)).xyz;
	float range_m = length(observer - anchor);
	float extent = joint.w * scale;
	if (level >= 0.0 && PROJECTION_MATRIX[3].w < 0.5) joint.w *= smoothstep(0.85 + extent * 0.65, 1.65 + extent * 1.18, range_m);
	float weight = coverage.y - coverage.x;
	float fill = amount(weight, fract(track.y * 127.3));
	float youth = 1.0 - smoothstep(4.0, 17.0, flush);
	joint.w *= density * crown_size(fill) * (1.0 - youth * clamp(level, 0.0, 2.0) * 0.052);
	cutoff = mix(0.14, 0.40, track.y) + withdraw(fill);
#ifndef NO_SEASONS
	foliage = vec4(tint, 1.0);
	freshness = 0.0;
	if (season_tree.w > 0.5) {
		foliage = leaf_state(track.y, 0.5, true, freshness);
		joint.w *= sqrt(foliage.a);
		cutoff += 0.48 * (1.0 - foliage.a);
		if (season_tree.z > 0.5) cutoff -= 0.11 * branch_snow;
	}
	snow_side = 0.5 + 0.38 * VERTEX.y + 0.28 * (UV.y - 0.5);
#endif
	vec3 offset = VERTEX * joint.w * (conifer ? 0.53 : 0.63);
	vec3 outward = vec3(joint.x, 0.5, joint.z) + offset;
	NORMAL = normalize(outward + vec3(0.0, 0.32, 0.0));
	VERTEX = joint.xyz + offset;
	vec3 world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float wind = sin(dot(world, vec3(0.9, 0.4, 0.55)) + TIME * 1.67);
	VERTEX.xz += vec2(0.05, 0.035) * wind * UV.y * joint.w;
	float openness = clamp(length(outward.xz) * 0.32 + joint.y * 0.025, 0.0, 1.0);
	shade = (0.53 + 0.37 * UV.y + 0.42 * openness) * (0.38 + 0.75 * track.y);

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  viewVertex.xyz *= 1.0 + depthBias / max(dot(viewVertex.xyz, viewVertex.xyz), 0.01);
  gl_Position = PROJECTION_MATRIX * viewVertex;
}
