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

out float upward;
out float height;
out float width;
out float shade;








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
  	vec4 joint = pose(UV2.x, flush);
#ifdef EXPANDED
	vec3 radial = VERTEX;
#else
	float row = UV2.x;
	vec4 rotation = descriptor(rings, 2 * int(row));
	vec4 traits = descriptor(rings, 2 * int(row) + 1);
	// Rotate a unit circle by the stored frame. Neither the view nor the
	// changing pose participates in the choice of seam.
	vec3 radial = vec3(VERTEX.x, 0.0, VERTEX.y);
	radial += 2.0 * cross(rotation.xyz, cross(rotation.xyz, radial) + rotation.w * radial);
	float flare = 1.0 + traits.z * (0.50 + 0.25 * VERTEX.z);
	radial *= mix(1.07, flare, traits.y);
	radial.y -= traits.w;
	UV.y = traits.x;
#endif
	// Offset the repeating bark pattern consistently across all detail levels.
	UV += fract(MODEL_MATRIX[3].xz * vec2(0.13, 0.39));
	coverage = band(MODEL_MATRIX[3].xyz, length(MODEL_MATRIX[0].xyz));
	if (level == 1.0 && PROJECTION_MATRIX[3].w > 0.5) coverage.y = 1.0;
	width = joint.w;
	height = joint.y;
	float range_m = length(observer - MODEL_MATRIX[3].xyz);
	shade = level < 0.0 ? 1.0 : 1.0 - 0.41 * smoothstep(12.0, 23.0, range_m)
		* smoothstep(5.0, 25.0, flush) * (1.0 - smoothstep(0.0, 0.68 * height_limit, height));
	NORMAL = normalize(radial);
	upward = NORMAL.y;
#ifndef NO_SEASONS
	// Tuned cap depth in local metres. Keep fine, horizontal strokes
	// visible at distance without lifting the underside of the branch.
	float snow_depth = (0.044 * snow_covering() + 0.062 * branch_snow)
		* mix(0.54, 1.0, smoothstep(5.0, 25.0, range_m));
	if (UV2.y < 0.0) {
		// Subpixel twigs need a little extra width at distance. Keep their
		// root on the recorded ring and collapse with it during growth.
		float station = VERTEX.x;
		float seed = fract(UV2.x * 0.618034);
		float angle = seed * TAU;
		vec3 ray = normalize(vec3(cos(angle), 0.55 + 0.45 * sin(angle * 7.0), sin(angle))
			+ vec3(joint.x, 0.0, joint.z) * 0.20);
		vec3 side = normalize(cross(ray, vec3(0.0, 1.0, 0.0)));
		vec3 point = ray * (0.32 * station);
		if (station == 2.0) point += side * 0.07;
		if (station == 3.0) point.y += 0.13;
		if (station == 4.0) point = ray * 0.62 - side * 0.29 + vec3(0.0, 0.14, 0.0);
		if (station == 5.0) point = ray * 0.83 + side * 0.33 + vec3(0.0, 0.07, 0.0);
		vec3 eye = normalize((observer - MODEL_MATRIX[3].xyz) * mat3(MODEL_MATRIX));
		vec3 across = normalize(cross(ray, eye));
		float size = smoothstep(0.0, 0.006, joint.w) * (1.0 - smoothstep(0.034, 0.085, joint.w));
		size *= smoothstep(1.0, 6.0, joint.y) * (0.75 + 0.56 * fract(seed * 23.7));
		width = mix(0.014, 0.0045, min(1.0, station / 3.0));
		upward = VERTEX.y * across.y;
		float cap = max(0.0, upward) * (1.0 - ray.y * ray.y) * snow_depth * (0.68 + 0.32 * seed);
		VERTEX = joint.xyz + size * (point + across * VERTEX.y * (width + cap) * twig_width);
		NORMAL = eye;
		// The dark lower edge only spans the original twig radius.
		upward += cap / width;
	} else
#endif
	{
		VERTEX = joint.xyz + radial * joint.w;
#ifndef NO_SEASONS
		if (UV2.y < 0.75) {
			float cap = snow_depth * smoothstep(0.0, 0.008, joint.w) * smoothstep(0.0, 0.78, upward);
			VERTEX.y += cap;
			VERTEX.xz += radial.xz * (0.25 * cap);
			upward += cap / max(0.012, joint.w);
		}
#endif
	}

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  viewVertex.xyz *= 1.0 + depthBias / max(dot(viewVertex.xyz, viewVertex.xyz), 0.01);
  gl_Position = PROJECTION_MATRIX * viewVertex;
}
