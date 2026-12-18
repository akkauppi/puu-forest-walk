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


uniform vec3 tint;
uniform vec3 tips;
uniform vec3 wood;
uniform float flutter;

out float exposure;
out float organ;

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

vec3 tissue(float tone, float young, float green, float seed, vec4 state, float young_leaf, float upward) {
	float fresh = young * young * 0.65 + 0.13 * seed;
	vec3 color = mix(tint, tips, fresh);
	vec3 stem = mix(wood, tint, young * young * 0.71);
	if (season_tree.w > 0.5) {
		color = state.rgb;
		if (season_tree.z > 0.5) {
			color = mix(summer_leaf, spring_leaf, young_leaf * smoothstep(0.52, 1.0, young));
		} else {
			tone = mix(tone, min(tone, 0.88), young_leaf);
		}
		stem = wood;
	}
	vec3 pigment = mix(stem, color, green) * tone * 1.24;
#ifndef NO_SEASONS
	if (branch_snow > 0.0) {
		float snowy = snow_covering() * smoothstep(-0.16, 0.35, upward);
		pigment = mix(pigment, snow_color() * 1.18, snowy * (season_tree.z > 0.5 ? 1.0 : 1.0 - green));
	}
#endif
	return pigment;
}


uniform sampler2D grain;
uniform float teeth;
uniform float needle_reach;

out vec3 pigment;
out float margin;
flat out float variation;
flat out float unfurl;








out vec3 vWorld, vNormal;
uniform mat4 lightClip;
uniform vec3 LIGHT;
uniform float normalBias, depthBias;
out vec3 shadowCoord;
out vec2 UV;
void main() {
  mat4 MODEL_MATRIX = placement(plant, spin) * mat4(transpose(mat3(row0.xyz, row1.xyz, row2.xyz)));
  vec3 VERTEX = position, NORMAL = normal;
  vec4 POSITION;
  UV = uv;
  	// One address, split to retain exact row numbers on half-float hardware.
	float row = INSTANCE_CUSTOM.x + 2048.0 * INSTANCE_CUSTOM.y;
	vec4 bud = pose(row, flush);
	float scale = length(MODEL_MATRIX[0].xyz);
	vec3 origin = (MODEL_MATRIX * vec4(bud.xyz, 1.0)).xyz;
	float distance_m = length(observer - origin);
	float d = distance_m / scale;
	float seed = INSTANCE_CUSTOM.z;
	float fine = close_fraction(d, reach, seed);
	// Cells along the edge of the view still contain many hidden shoots.
	// Reject entire needle spirals and offscreen shoots before bending or
	// lighting their individual vertices. A sphere covers all wind poses.
	vec3 view_center = (VIEW_MATRIX * vec4(origin, 1.0)).xyz;
	vec2 lens = vec2(PROJECTION_MATRIX[0].x, PROJECTION_MATRIX[1].y);
	vec2 edge = abs(view_center.xy) * lens + view_center.z;
	vec2 bounds = (bud.w * scale * 0.93) * sqrt(1.0 + lens * lens);
	if (bud.w == 0.0 || fine == 0.0 || (UV.x < -2.5 && d >= needle_reach)
			|| any(greaterThan(edge, bounds))) {
		VERTEX = bud.xyz;
	} else {
		float area = 1.0 - band(MODEL_MATRIX[3].xyz, scale).x;
		// Keep every attachment and midrib fixed while resolving the leaves.
		// Open individual blades across their width instead of expanding a
		// whole branch from its base in front of the approaching viewer.
		unfurl = fine + 0.32 * fine * (1.0 - fine);
		float size = shoot_size(bud, distance_m, seed) * crown_size(amount(area, seed));
		vec3 leaf = bend(VERTEX, origin, seed);
		vec3 face = NORMAL;
		float fresh = floor(UV2.x / 32.0) / 31.0;
		float tone = mod(UV2.x, 32.0) / 31.0;
		float phase = mod(UV2.y, 2.0);
		organ = UV.x < -1.5 ? 2.0 : (UV.x < -0.5 ? 0.0 : 1.0);
		if (UV.x == -1.25) {
			leaf -= NORMAL * UV.y * (1.0 - unfurl);
		} else if (UV.x < 0.0) {
			// The narrower parts have a circular cross section. Open the two
			// edges by their signed radii along the projected perpendicular.
			vec3 view = normalize((CAMERA_POSITION_WORLD - origin) * mat3(MODEL_MATRIX));
			vec3 side = cross(NORMAL, view);
			side *= inversesqrt(max(0.00001, dot(side, side)));
			float width = UV.y;
			if (organ > 1.5) {
				float progress = smoothstep(needle_reach / 3.0, needle_reach, d);
				float retreat = smoothstep(0.40 * phase, 0.60 + 0.40 * phase, progress);
				width *= UV.x < -2.5 ? 1.0 - retreat : 1.0 + 1.36 * progress;
			} else {
				width *= 1.0 + 0.32 * smoothstep(0.85, 3.2, d);
			}
#ifndef NO_SEASONS
			// Widen the top edge of close needles and the twigs beneath.
			float upper = sign(width) * (mat3(MODEL_MATRIX) * side).y / scale;
			width *= 1.0 + 2.0 * branch_snow * max(0.0, upper);
#endif
			leaf += side * width * unfurl;
			face = normalize(cross(side, NORMAL) + 0.55 * NORMAL + 0.36 * sign(width) * side);
		} else if (organ > 0.5) {
			// Long petioles flutter independently of their supporting twig.
			float gust = dot(origin, vec3(0.93, 0.52, 0.75)) + 1.65 * TIME;
			float ripple = sin(gust * 3.8 + phase * 17.2 + seed * 12.0) * flutter;
			leaf += face * (0.0075 * ripple * UV.y);
			face.x += ripple * UV.y * 0.46;
		}
		VERTEX = bud.xyz + leaf * size;
		NORMAL = normalize(face);
		exposure = openness(leaf, seed, INSTANCE_CUSTOM.w);
		if (organ > 1.5) exposure *= 1.15;
		foliage = vec4(1.0);
		freshness = 0.0;
		if (season_tree.w > 0.5) {
			foliage = leaf_state(seed, INSTANCE_CUSTOM.w, false, freshness);
			if (organ > 0.5) unfurl *= foliage.a;
		}
		float upward = normalize(mat3(MODEL_MATRIX) * face).y;
		pigment = tissue(tone, fresh, min(1.0, organ), seed, foliage, freshness, upward);
		margin = step(1.0, UV2.y);
		variation = phase + 0.21 * (seed - 0.5);
	}

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = PROJECTION_MATRIX * viewVertex;
}
