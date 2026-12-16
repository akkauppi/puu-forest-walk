(()=>{var Id=Object.defineProperty;var Dd=(i,e)=>{for(var t in e)Id(i,t,{get:e[t],enumerable:!0})};var w={pine:{id:"pinus-sylvestris",bark:"846e60",relief:1,leaf:"56684c",tips:"909858",twig:"765a40",flutter:.15,teeth:0,sprayScale:[1.04,.98]},spruce:{id:"picea-abies",bark:"79726a",relief:.78,leaf:"465b44",tips:"7c9057",twig:"695440",flutter:.12,teeth:0,sprayScale:[1.14,.89]},birch:{id:"betula-pendula",bark:"d0cdc3",relief:.66,leaf:"778548",tips:"a1ae5e",twig:"63503c",flutter:.8,teeth:20,sprayScale:[1.03,.97]},rowan:{id:"sorbus-aucuparia",bark:"77705f",relief:.14,leaf:"647940",tips:"9da75e",twig:"855941",flutter:.42,teeth:13,sprayScale:[.96,.92]},downy:{id:"betula-pubescens",bark:"c3c4b7",relief:.38,leaf:"70854f",tips:"a2ac6a",twig:"74553e",flutter:.69,teeth:16,sprayScale:[1.04,.94]},aspen:{id:"populus-tremula",bark:"949581",relief:.36,leaf:"668054",tips:"a7b26a",twig:"7b6343",flutter:1.69,teeth:13,sprayScale:[1.12,1.02]},alder:{id:"alnus-glutinosa",bark:"706759",relief:.88,leaf:"526c46",tips:"89a05f",twig:"635039",flutter:.52,teeth:15,sprayScale:[1.15,1.07]}};var M={sky:[`#version 300 es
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


out vec2 UV;
void main() {
  UV = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(UV * 2.0 - 1.0, 1.0, 1.0);
}`,`#version 300 es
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




void main() {
  vec3 COLOR;
    vec3 EYEDIR = mat3(INV_VIEW_MATRIX) * vec3((UV * 2.0 - 1.0) /
      vec2(PROJECTION_MATRIX[0].x, PROJECTION_MATRIX[1].y), -1.0);
  	vec3 d = normalize(EYEDIR);
	vec3 sun = sun_direction;
	float y = max(d.y, 0.0);
	float a = max(dot(d, sun), 0.0);
	vec3 color = mix(vec3(0.95, 0.96, 0.96), vec3(0.39, 0.57, 0.77), pow(y, 0.57));
	vec2 st = d.xz / (0.12 + y) * vec2(0.15, 0.25);
	float billow = texture(grain, st).r + 0.35 * texture(grain, st * 3.5).r;
	color = mix(color, vec3(0.96, 0.97, 0.98), smoothstep(0.63, 1.10, billow) * 0.72);
	color += vec3(1.0, 0.84, 0.68) * (0.13 * pow(a, 9.0) + 0.56 * pow(a, 140.0));
	color += vec3(1.0, 0.9, 0.72) * smoothstep(0.9996, 0.9999, a);
	float theta = atan(d.x, -d.z);
	for (int i = 0; i < 3; i++) {
		float offset = float(i) * 0.193;
		float hill = ridge(theta, float(i));
		float spires = texture(grain, vec2(theta * 50.0 / TAU, offset)).r;
		float line = 1.0 - smoothstep(hill, hill + 0.002, d.y - spires * 0.021);
		color = mix(color, mix(vec3(0.81, 0.84, 0.79), vec3(0.32, 0.43, 0.45), 0.46 * float(i)), line);
	}
	COLOR = mix(HAZE, color, smoothstep(-0.04, 0.0, d.y));

  
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    float forwardLight = pow(max(0.0, dot(normalize(EYEDIR), sun_direction)), 8.0);
    haze += 0.439823 * forwardLight * linearColor(vec3(1., 0.937255, 0.862745));
    outputColor = vec4(displayColor(mix(linearColor(COLOR), haze, 0.05)), 1.0);
}`],shafts:[`#version 300 es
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


out vec2 UV;
void main() {
  UV = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(UV * 2.0 - 1.0, 1.0, 1.0);
}`,`#version 300 es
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


uniform vec2 sun;

// Integrate through gaps in the canopy at one sixteenth of the scene's
// pixel count. The full-resolution pass can interpolate the result.


void main() {
  vec4 COLOR;
  	vec2 ray = sun - UV;
	float d = length(ray * vec2(TEXTURE_PIXEL_SIZE.y / TEXTURE_PIXEL_SIZE.x, 1.0));
	float scatter = 0.0;
	float glow = 0.0;
	// A bright lichenPatch appears through gaps, attenuated when the sun
	// is behind a bough. Integrate the disk to avoid single-pixel flashes.
	if (d < 0.26) {
		float disk = 0.0;
		vec2 pixel = TEXTURE_PIXEL_SIZE * (0.0028 / TEXTURE_PIXEL_SIZE.y);
		for (int k = 0; k < 20; k++) {
			float angle = float(k) * 2.40;
			vec2 radius = vec2(cos(angle), sin(angle)) * sqrt(float(k));
			vec3 sample_rgb = texture(TEXTURE, sun + pixel * radius).rgb;
			disk += smoothstep(0.72, 0.97, dot(sample_rgb, vec3(0.29, 0.54, 0.17)));
		}
		glow = exp(-24.0 * d) * (0.06 + 0.044 * disk);
	}
	if (d < 0.83) {
		float offset = fract(52.982 * fract(dot(FRAGCOORD.xy, vec2(0.06711, 0.00584))));
		for (int i = 0; i < 24; i++) {
			float t = (float(i) + offset) / 24.0;
			vec3 sample_rgb = texture(TEXTURE, UV + ray * (t * 0.81)).rgb;
			scatter += smoothstep(0.78, 0.97, dot(sample_rgb, vec3(0.29, 0.54, 0.17))) * t;
		}
	}
	float visible = smoothstep(-0.2, 0.08, min(min(sun.x, sun.y), min(1.0 - sun.x, 1.0 - sun.y)));
	float rays = scatter * 0.048 * (1.0 - smoothstep(0.03, 0.83, d));
	COLOR = vec4(visible * rays, visible * glow, 0.0, 1.0);

  outputColor = COLOR;
}`],light:[`#version 300 es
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


out vec2 UV;
void main() {
  UV = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(UV * 2.0 - 1.0, 1.0, 1.0);
}`,`#version 300 es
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



void main() {
  vec4 COLOR;
  	vec3 rgb = texture(TEXTURE, UV).rgb;
	// A light filter for sub-pixel needles and leaf edges. Sample across
	// the local contrast gradient, keeping even surfaces at full detail.
	if (smooth_edges) {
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
}`],ground:[`#version 300 es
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



uniform sampler2D grain;
uniform sampler2D moss_floor;
uniform sampler2D contacts;
uniform vec2 sun_slope;
out float canopy;
uniform float flush;
out vec3 world;







out vec3 vWorld, vNormal;
uniform mat4 lightClip;
uniform vec3 LIGHT;
uniform float normalBias, depthBias;
out vec3 shadowCoord;
out vec2 UV;
void main() {
  mat4 MODEL_MATRIX = mat4(1.);
  vec3 VERTEX = position, NORMAL = normal;
  vec4 POSITION;
  UV = uv;
  	world = VERTEX;
	// The coarse levels of the root contact map describe the density of
	// the surrounding stand. Use them to keep distant ground in shade
	// beyond the moving shadow map, with a longer reach as trees grow.
	float height = min(13.0, flush * 0.32);
	vec2 p = world.xz + sun_slope * height;
	float density = textureLod(contacts, 0.5 + p / 128.0, 4.1).r;
	canopy = smoothstep(0.0, 17.0, flush) * smoothstep(9.0, 29.0, length(CAMERA_POSITION_WORLD - world));
	canopy *= 0.27 + 0.55 * smoothstep(0.02, 0.29, density);

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
	vec2 shade = texture(contacts, 0.5 + p / 128.0).rg;
	float roots = shade.r * smoothstep(0.0, 20.0, flush);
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
}`],lake:[`#version 300 es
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

out vec3 world;





out vec3 vWorld, vNormal;
uniform mat4 lightClip;
uniform vec3 LIGHT;
uniform float normalBias, depthBias;
out vec3 shadowCoord;
out vec2 UV;
void main() {
  mat4 MODEL_MATRIX = mat4(1.);
  vec3 VERTEX = position, NORMAL = normal;
  vec4 POSITION;
  UV = uv;
  	world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
}`],herbs:[`#version 300 es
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



uniform float reach;
out vec3 tint;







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
  	vec3 base = MODEL_MATRIX[3].xyz;
	float distance_fade = 1.0 - smoothstep(reach * 0.60, reach, length(CAMERA_POSITION_WORLD - base));
	float phase = dot(base.xz, vec2(0.95, 1.92));
	float wind = sin(phase + 2.0 * TIME) + 0.37 * sin(phase * 2.84 - 3.2 * TIME);
	VERTEX.x += wind * max(VERTEX.y, 0.0) * 0.125;
	tint = COLOR.rgb * (0.79 + 0.23 * fract(phase) + 0.13 * wind);
	VERTEX *= distance_fade;

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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




uniform float reach;
in vec3 tint;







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
  	ALBEDO = tint;
	EMISSION = tint * vec3(0.66, 0.72, 0.73);

  
    vec3 eye = CAMERA_POSITION_WORLD - vWorld;
    vec3 VIEW = normalize(eye);
    float depth = dot(eye, INV_VIEW_MATRIX[2].xyz);
    float ATTENUATION = sunlight(depth);
    ALBEDO = linearColor(max(ALBEDO, vec3(0.0)));
    	DIFFUSE_LIGHT += ALBEDO * ATTENUATION * vec3(0.82, 0.76, 0.57);

    float transmittance = shadowFar < 0.0 ? 1.0 : exp(-0.009 * length(eye));
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    vec3 basePass = mix(haze, linearColor(EMISSION), transmittance);
    vec3 direct = DIFFUSE_LIGHT * ALBEDO * transmittance;
    vec3 finalColor = shadowFar < 0.0 ? displayColor(basePass + direct)
                                      : displayColor(basePass) + displayColor(direct);
  outputColor = vec4(finalColor, ALPHA);
}`],granite:[`#version 300 es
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



uniform sampler2D grain;
uniform bool pebble;
uniform float reach;
out vec3 world;
out float top;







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
  	float d = length(MODEL_MATRIX[3].xyz - CAMERA_POSITION_WORLD);
	float taper = smoothstep(0.72 * reach, reach, d);
	VERTEX *= 1.0 - taper;
	world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	top = NORMAL.y + VERTEX.y * 0.53;

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
}`],pollen:[`#version 300 es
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



out float strength;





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
  	// Wrap in world space so the motes stay in the air as the walker turns.
	vec3 p = MODEL_MATRIX[3].xyz;
	p += vec3(0.093 * TIME, 0.26 * sin(p.x + TIME * 0.75), 0.084 * TIME);
	vec3 box = vec3(20.0, 10.0, 20.0);
	vec3 delta = mod(p - CAMERA_POSITION_WORLD + 0.5 * box, box) - box * 0.5;
	float d = length(delta);
	strength = (1.0 - smoothstep(5.5, 9.5, d)) * smoothstep(0.55, 1.6, d);
	strength *= 0.24 + 0.20 * sin(TIME * 1.3 + p.z * 12.1);
	vec3 offset = (INV_VIEW_MATRIX * vec4(VERTEX, 0.0)).xyz * (0.021 + 0.012 * sin(p.y));
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(CAMERA_POSITION_WORLD + delta + offset, 1.0);

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = POSITION;
}`,`#version 300 es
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




in float strength;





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
  	float r = length(UV * 2.0 - 1.0);
	ALBEDO = vec3(1.0, 0.86, 0.54);
	ALPHA = (1.0 - smoothstep(0.02, 0.9, r)) * strength;

  vec3 finalColor = displayColor(linearColor(ALBEDO));
  outputColor = vec4(finalColor, ALPHA);
}`],bark:[`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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
	return vec2(0.0, far_level);
}


uniform sampler2D grain;
uniform vec3 bark;
uniform bool birch;
uniform bool pine;
uniform float rough_bark;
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
  	// Offset the repeating bark pattern consistently across all detail levels.
	UV += fract(MODEL_MATRIX[3].xz * vec2(0.13, 0.39));
	coverage = band(MODEL_MATRIX[3].xyz, length(MODEL_MATRIX[0].xyz));
	if (level == 1.0 && PROJECTION_MATRIX[3].w > 0.5) coverage.y = 1.0;
	vec4 joint = pose(UV2.x, flush);
	width = joint.w;
	height = joint.y;
	float range_m = length(observer - MODEL_MATRIX[3].xyz);
	shade = level < 0.0 ? 1.0 : 1.0 - 0.41 * smoothstep(12.0, 23.0, range_m)
		* smoothstep(5.0, 25.0, flush) * (1.0 - smoothstep(0.0, 0.68 * height_limit, height));
	NORMAL = normalize(VERTEX);
	VERTEX = joint.xyz + VERTEX * joint.w;

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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


uniform sampler2D grain;
uniform vec3 bark;
uniform bool birch;
uniform bool pine;
uniform float rough_bark;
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
}`],crown:[`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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
	return vec2(0.0, far_level);
}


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
  	vec4 joint = pose(UV2.x, flush);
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
	float fill = amount(weight, fract(UV2.y * 127.3));
	float youth = 1.0 - smoothstep(4.0, 17.0, flush);
	joint.w *= density * crown_size(fill) * (1.0 - youth * clamp(level, 0.0, 2.0) * 0.052);
	cutoff = mix(0.14, 0.40, UV2.y) + withdraw(fill);
	vec3 offset = VERTEX * joint.w * (conifer ? 0.53 : 0.63);
	vec3 outward = vec3(joint.x, 0.5, joint.z) + offset;
	NORMAL = normalize(outward + vec3(0.0, 0.32, 0.0));
	VERTEX = joint.xyz + offset;
	vec3 world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float wind = sin(dot(world, vec3(0.9, 0.4, 0.55)) + TIME * 1.67);
	VERTEX.xz += vec2(0.05, 0.035) * wind * UV.y * joint.w;
	float openness = clamp(length(outward.xz) * 0.32 + joint.y * 0.025, 0.0, 1.0);
	shade = (0.53 + 0.37 * UV.y + 0.42 * openness) * (0.38 + 0.75 * UV2.y);

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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
	ALBEDO = tint * grain * shade;
	EMISSION = ALBEDO * vec3(0.61, 0.65, 0.69);

  
    vec3 eye = CAMERA_POSITION_WORLD - vWorld;
    vec3 VIEW = normalize(eye);
    float depth = dot(eye, INV_VIEW_MATRIX[2].xyz);
    float ATTENUATION = sunlight(depth);
    ALBEDO = linearColor(max(ALBEDO, vec3(0.0)));
    	float lit = 0.50 + 0.47 * dot(NORMAL, LIGHT);
	DIFFUSE_LIGHT += ALBEDO * vec3(1.02, 0.93, 0.75) * ATTENUATION * lit;

    float transmittance = shadowFar < 0.0 ? 1.0 : exp(-0.009 * length(eye));
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    vec3 basePass = mix(haze, linearColor(EMISSION), transmittance);
    vec3 direct = DIFFUSE_LIGHT * ALBEDO * transmittance;
    vec3 finalColor = shadowFar < 0.0 ? displayColor(basePass + direct)
                                      : displayColor(basePass) + displayColor(direct);
  outputColor = vec4(finalColor, ALPHA);
}`],projection:[`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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
	return vec2(0.0, far_level);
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

vec3 tissue(float tone, float young, float green, float seed) {
	float fresh = young * young * 0.65 + 0.13 * seed;
	vec3 color = mix(tint, tips, fresh);
	vec3 stem = mix(wood, tint, young * young * 0.71);
	return mix(stem, color, green) * tone * 1.24;
}


uniform sampler2D silhouette;
uniform bool conifer;

flat out float phase;
flat out float cutoff;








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
	phase = INSTANCE_CUSTOM.z;
	float thin = 1.0 - close_fraction(d, reach, phase);
	float area = amount(1.0 - band(MODEL_MATRIX[3].xyz, scale).x, phase);
	float size = shoot_size(bud, distance_m, phase) * crown_size(area);
	// Let openings between leaves widen before withdrawing the projection.
	// Its branch and the detailed branch retain nearly the same footprint.
	size *= sqrt(sqrt(sqrt(thin)));
	vec3 leaf = bend(VERTEX, origin, phase);
	VERTEX = bud.xyz + leaf * size;
	exposure = openness(leaf, phase, INSTANCE_CUSTOM.w);
	cutoff = (conifer ? 0.192 : 0.235) + 0.11 * phase;
	cutoff += withdraw(area) + (1.0 - thin) * (0.32 + 0.43 * (1.0 - thin));
	organ = conifer ? 2.0 : 1.0;
	if (conifer) exposure *= 1.15;

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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


uniform sampler2D silhouette;
uniform bool conifer;

flat in float phase;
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
  	vec4 sample_leaf = texture(silhouette, UV);
	if (sample_leaf.a < cutoff) discard;
	vec3 base = tissue(sample_leaf.r, sample_leaf.g, sample_leaf.b, phase);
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
}`],sprigs:[`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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
	return vec2(0.0, far_level);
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

vec3 tissue(float tone, float young, float green, float seed) {
	float fresh = young * young * 0.65 + 0.13 * seed;
	vec3 color = mix(tint, tips, fresh);
	vec3 stem = mix(wood, tint, young * young * 0.71);
	return mix(stem, color, green) * tone * 1.24;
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
		pigment = tissue(tone, fresh, min(1.0, organ), seed);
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
}`,`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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
}`],graniteDepth:[`#version 300 es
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



uniform sampler2D grain;
uniform bool pebble;
uniform float reach;
out vec3 world;
out float top;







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
  	float d = length(MODEL_MATRIX[3].xyz - CAMERA_POSITION_WORLD);
	float taper = smoothstep(0.72 * reach, reach, d);
	VERTEX *= 1.0 - taper;
	world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	top = NORMAL.y + VERTEX.y * 0.53;

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  viewVertex.xyz *= 1.0 + depthBias / max(dot(viewVertex.xyz, viewVertex.xyz), 0.01);
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
void main() {  }`],barkDepth:[`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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
	return vec2(0.0, far_level);
}


uniform sampler2D grain;
uniform vec3 bark;
uniform bool birch;
uniform bool pine;
uniform float rough_bark;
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
  	// Offset the repeating bark pattern consistently across all detail levels.
	UV += fract(MODEL_MATRIX[3].xz * vec2(0.13, 0.39));
	coverage = band(MODEL_MATRIX[3].xyz, length(MODEL_MATRIX[0].xyz));
	if (level == 1.0 && PROJECTION_MATRIX[3].w > 0.5) coverage.y = 1.0;
	vec4 joint = pose(UV2.x, flush);
	width = joint.w;
	height = joint.y;
	float range_m = length(observer - MODEL_MATRIX[3].xyz);
	shade = level < 0.0 ? 1.0 : 1.0 - 0.41 * smoothstep(12.0, 23.0, range_m)
		* smoothstep(5.0, 25.0, flush) * (1.0 - smoothstep(0.0, 0.68 * height_limit, height));
	NORMAL = normalize(VERTEX);
	VERTEX = joint.xyz + VERTEX * joint.w;

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  viewVertex.xyz *= 1.0 + depthBias / max(dot(viewVertex.xyz, viewVertex.xyz), 0.01);
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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


uniform sampler2D grain;
uniform vec3 bark;
uniform bool birch;
uniform bool pine;
uniform float rough_bark;
in float height;
in float width;
in float shade;







in vec2 UV;
void main() { float t = forest_threshold(FRAGCOORD.xy); if (t < coverage.x || t >= coverage.y) discard; }`],crownDepth:[`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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
	return vec2(0.0, far_level);
}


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
  	vec4 joint = pose(UV2.x, flush);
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
	float fill = amount(weight, fract(UV2.y * 127.3));
	float youth = 1.0 - smoothstep(4.0, 17.0, flush);
	joint.w *= density * crown_size(fill) * (1.0 - youth * clamp(level, 0.0, 2.0) * 0.052);
	cutoff = mix(0.14, 0.40, UV2.y) + withdraw(fill);
	vec3 offset = VERTEX * joint.w * (conifer ? 0.53 : 0.63);
	vec3 outward = vec3(joint.x, 0.5, joint.z) + offset;
	NORMAL = normalize(outward + vec3(0.0, 0.32, 0.0));
	VERTEX = joint.xyz + offset;
	vec3 world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float wind = sin(dot(world, vec3(0.9, 0.4, 0.55)) + TIME * 1.67);
	VERTEX.xz += vec2(0.05, 0.035) * wind * UV.y * joint.w;
	float openness = clamp(length(outward.xz) * 0.32 + joint.y * 0.025, 0.0, 1.0);
	shade = (0.53 + 0.37 * UV.y + 0.42 * openness) * (0.38 + 0.75 * UV2.y);

  vWorld = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
  vNormal = mat3(MODEL_MATRIX) * NORMAL;
  vec3 n = normalize(vNormal);
  vec3 shadowOffset = n * normalBias * (1.0 - max(0.0, -dot(n, LIGHT)));
  shadowCoord = 0.5 + 0.5 * (lightClip * vec4(vWorld + shadowOffset, 1.)).xyz;
  vec4 viewVertex = VIEW_MATRIX * vec4(vWorld, 1.);
  viewVertex.xyz *= 1.0 + depthBias / max(dot(viewVertex.xyz, viewVertex.xyz), 0.01);
  gl_Position = PROJECTION_MATRIX * viewVertex;
}`,`#version 300 es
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
// UV2.x is a stable recording row, UV2.y is local surface variation.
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


uniform sampler2D twig;
uniform vec3 tint;
uniform bool conifer;
uniform float density;

in float shade;
flat in float cutoff;







in vec2 UV;
void main() { if (texture(twig, UV).a < cutoff) discard; }`]};var Xo=0,Pr=1,qo=2;var zi=1,Yo=2,yn=3,wn=0,De=1,Ct=2,jo=1;var It=0,Mn=1,di=2,Fr=3,Nr=4,Zo=5,Jt=100,Jo=101,Ko=102,Or=103,Ur=104,Qo=200,$o=201,ea=202,ta=203,Bi=204,Vi=205,na=206,ia=207,ra=208,oa=209,aa=210,sa=0,la=1,ca=2,fi=3,ha=4,da=5,fa=6,ua=7,Gi=0,pa=1,ma=2,Kt=0,ga=1,va=2,xa=3,_a=4,ya=5,zr=300,Fn=301,ui=302,Br=303,Vr=304,Nn=306,pi=307,En=1e3,et=1001,mi=1002,Ne=1003,Gr=1004;var kr=1005;var Oe=1006,wa=1007;var Qt=1008;var On=1009,Ma=1010,Ea=1011,bn=1012,ba=1013,$t=1014,wt=1015,Bt=1016,Ta=1017,Sa=1018,Aa=1019,en=1020,Ra=1021,tn=1022,ke=1023,La=1024,Ca=1025;var Vt=1026,nn=1027,Ia=1028,Da=1029,ki=1030,Pa=1031,Fa=1032,Na=1033,Wr=33776,Hr=33777,Xr=33778,qr=33779,Yr=35840,jr=35841,Zr=35842,Jr=35843,Oa=36196,Kr=37492,Qr=37496,Ua=37808,za=37809,Ba=37810,Va=37811,Ga=37812,ka=37813,Wa=37814,Ha=37815,Xa=37816,qa=37817,Ya=37818,ja=37819,Za=37820,Ja=37821,Ka=36492,Qa=37840,$a=37841,es=37842,ts=37843,ns=37844,is=37845,rs=37846,os=37847,as=37848,ss=37849,ls=37850,cs=37851,hs=37852,ds=37853;var rn=3e3,fs=3001,us=3007,ps=3002,ms=3003,gs=3004,vs=3005,xs=3006,_s=3200,ys=3201,ws=0,Ms=1;var Wi=7680;var Es=519,gi=35044;var bs=35040;var vi="300 es";var rt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let r=this._listeners[e];if(r!==void 0){let o=r.indexOf(t);o!==-1&&r.splice(o,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let r=n.slice(0);for(let o=0,a=r.length;o<a;o++)r[o].call(this,e);e.target=null}}};var Ye=[];for(let i=0;i<256;i++)Ye[i]=(i<16?"0":"")+i.toString(16);var Hi=Math.PI/180,$r=180/Math.PI;function lt(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ye[i&255]+Ye[i>>8&255]+Ye[i>>16&255]+Ye[i>>24&255]+"-"+Ye[e&255]+Ye[e>>8&255]+"-"+Ye[e>>16&15|64]+Ye[e>>24&255]+"-"+Ye[t&63|128]+Ye[t>>8&255]+"-"+Ye[t>>16&255]+Ye[t>>24&255]+Ye[n&255]+Ye[n>>8&255]+Ye[n>>16&255]+Ye[n>>24&255]).toUpperCase()}function ot(i,e,t){return Math.max(e,Math.min(t,i))}function Ts(i,e){return(i%e+e)%e}function Xi(i,e,t){return(1-t)*i+t*e}function eo(i){return(i&i-1)===0&&i!==0}function Ss(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function As(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}var fe=class{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e,t){return t!==void 0?(console.warn("THREE.Vector2: .add() now only accepts one argument. Use .addVectors( a, b ) instead."),this.addVectors(e,t)):(this.x+=e.x,this.y+=e.y,this)}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e,t){return t!==void 0?(console.warn("THREE.Vector2: .sub() now only accepts one argument. Use .subVectors( a, b ) instead."),this.subVectors(e,t)):(this.x-=e.x,this.y-=e.y,this)}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=this.x<0?Math.ceil(this.x):Math.floor(this.x),this.y=this.y<0?Math.ceil(this.y):Math.floor(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t,n){return n!==void 0&&console.warn("THREE.Vector2: offset has been removed from .fromBufferAttribute()."),this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),o=this.x-e.x,a=this.y-e.y;return this.x=o*n-a*r+e.x,this.y=o*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}};fe.prototype.isVector2=!0;var Ve=class{constructor(){this.elements=[1,0,0,0,1,0,0,0,1],arguments.length>0&&console.error("THREE.Matrix3: the constructor no longer reads arguments. use .set() instead.")}set(e,t,n,r,o,a,s,l,h){let f=this.elements;return f[0]=e,f[1]=r,f[2]=s,f[3]=t,f[4]=o,f[5]=l,f[6]=n,f[7]=a,f[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,o=this.elements,a=n[0],s=n[3],l=n[6],h=n[1],f=n[4],d=n[7],c=n[2],p=n[5],g=n[8],v=r[0],x=r[3],m=r[6],u=r[1],D=r[4],I=r[7],L=r[2],_=r[5],P=r[8];return o[0]=a*v+s*u+l*L,o[3]=a*x+s*D+l*_,o[6]=a*m+s*I+l*P,o[1]=h*v+f*u+d*L,o[4]=h*x+f*D+d*_,o[7]=h*m+f*I+d*P,o[2]=c*v+p*u+g*L,o[5]=c*x+p*D+g*_,o[8]=c*m+p*I+g*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],o=e[3],a=e[4],s=e[5],l=e[6],h=e[7],f=e[8];return t*a*f-t*s*h-n*o*f+n*s*l+r*o*h-r*a*l}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],o=e[3],a=e[4],s=e[5],l=e[6],h=e[7],f=e[8],d=f*a-s*h,c=s*l-f*o,p=h*o-a*l,g=t*d+n*c+r*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return e[0]=d*v,e[1]=(r*h-f*n)*v,e[2]=(s*n-r*a)*v,e[3]=c*v,e[4]=(f*t-r*l)*v,e[5]=(r*o-s*t)*v,e[6]=p*v,e[7]=(n*l-h*t)*v,e[8]=(a*t-n*o)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,o,a,s){let l=Math.cos(o),h=Math.sin(o);return this.set(n*l,n*h,-n*(l*a+h*s)+a+e,-r*h,r*l,-r*(-h*a+l*s)+s+t,0,0,1),this}scale(e,t){let n=this.elements;return n[0]*=e,n[3]*=e,n[6]*=e,n[1]*=t,n[4]*=t,n[7]*=t,this}rotate(e){let t=Math.cos(e),n=Math.sin(e),r=this.elements,o=r[0],a=r[3],s=r[6],l=r[1],h=r[4],f=r[7];return r[0]=t*o+n*l,r[3]=t*a+n*h,r[6]=t*s+n*f,r[1]=-n*o+t*l,r[4]=-n*a+t*h,r[7]=-n*s+t*f,this}translate(e,t){let n=this.elements;return n[0]+=e*n[2],n[3]+=e*n[5],n[6]+=e*n[8],n[1]+=t*n[2],n[4]+=t*n[5],n[7]+=t*n[8],this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Ve.prototype.isMatrix3=!0;var Un,qi=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Un===void 0&&(Un=document.createElementNS("http://www.w3.org/1999/xhtml","canvas")),Un.width=e.width,Un.height=e.height;let n=Un.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Un}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}};var Nd=0,We=class i extends rt{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=et,r=et,o=Oe,a=Qt,s=ke,l=On,h=1,f=rn){super(),Object.defineProperty(this,"id",{value:Nd++}),this.uuid=lt(),this.name="",this.image=e,this.mipmaps=[],this.mapping=t,this.wrapS=n,this.wrapT=r,this.magFilter=o,this.minFilter=a,this.anisotropy=h,this.format=s,this.internalFormat=null,this.type=l,this.offset=new fe(0,0),this.repeat=new fe(1,1),this.center=new fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ve,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.encoding=f,this.version=0,this.onUpdate=null}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.image=e.image,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.encoding=e.encoding,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.5,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,mapping:this.mapping,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,type:this.type,encoding:this.encoding,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(this.image!==void 0){let r=this.image;if(r.uuid===void 0&&(r.uuid=lt()),!t&&e.images[r.uuid]===void 0){let o;if(Array.isArray(r)){o=[];for(let a=0,s=r.length;a<s;a++)r[a].isDataTexture?o.push(to(r[a].image)):o.push(to(r[a]))}else o=to(r);e.images[r.uuid]={uuid:r.uuid,url:o}}n.image=r.uuid}return t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==zr)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case En:e.x=e.x-Math.floor(e.x);break;case et:e.x=e.x<0?0:1;break;case mi:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case En:e.y=e.y-Math.floor(e.y);break;case et:e.y=e.y<0?0:1;break;case mi:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&this.version++}};We.DEFAULT_IMAGE=void 0;We.DEFAULT_MAPPING=zr;We.prototype.isTexture=!0;function to(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?qi.getDataURL(i):i.data?{data:Array.prototype.slice.call(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Pe=class{constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e,t){return t!==void 0?(console.warn("THREE.Vector4: .add() now only accepts one argument. Use .addVectors( a, b ) instead."),this.addVectors(e,t)):(this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this)}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e,t){return t!==void 0?(console.warn("THREE.Vector4: .sub() now only accepts one argument. Use .subVectors( a, b ) instead."),this.subVectors(e,t)):(this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this)}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,o=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*o,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*o,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*o,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*o,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,o,l=e.elements,h=l[0],f=l[4],d=l[8],c=l[1],p=l[5],g=l[9],v=l[2],x=l[6],m=l[10];if(Math.abs(f-c)<.01&&Math.abs(d-v)<.01&&Math.abs(g-x)<.01){if(Math.abs(f+c)<.1&&Math.abs(d+v)<.1&&Math.abs(g+x)<.1&&Math.abs(h+p+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let D=(h+1)/2,I=(p+1)/2,L=(m+1)/2,_=(f+c)/4,P=(d+v)/4,z=(g+x)/4;return D>I&&D>L?D<.01?(n=0,r=.707106781,o=.707106781):(n=Math.sqrt(D),r=_/n,o=P/n):I>L?I<.01?(n=.707106781,r=0,o=.707106781):(r=Math.sqrt(I),n=_/r,o=z/r):L<.01?(n=.707106781,r=.707106781,o=0):(o=Math.sqrt(L),n=P/o,r=z/o),this.set(n,r,o,t),this}let u=Math.sqrt((x-g)*(x-g)+(d-v)*(d-v)+(c-f)*(c-f));return Math.abs(u)<.001&&(u=1),this.x=(x-g)/u,this.y=(d-v)/u,this.z=(c-f)/u,this.w=Math.acos((h+p+m-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=this.x<0?Math.ceil(this.x):Math.floor(this.x),this.y=this.y<0?Math.ceil(this.y):Math.floor(this.y),this.z=this.z<0?Math.ceil(this.z):Math.floor(this.z),this.w=this.w<0?Math.ceil(this.w):Math.floor(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t,n){return n!==void 0&&console.warn("THREE.Vector4: offset has been removed from .fromBufferAttribute()."),this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}};Pe.prototype.isVector4=!0;var tt=class extends rt{constructor(e,t,n){super(),this.width=e,this.height=t,this.depth=1,this.scissor=new Pe(0,0,e,t),this.scissorTest=!1,this.viewport=new Pe(0,0,e,t),n=n||{},this.texture=new We(void 0,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.encoding),this.texture.image={},this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=1,this.texture.generateMipmaps=n.generateMipmaps!==void 0?n.generateMipmaps:!1,this.texture.minFilter=n.minFilter!==void 0?n.minFilter:Oe,this.depthBuffer=n.depthBuffer!==void 0?n.depthBuffer:!0,this.stencilBuffer=n.stencilBuffer!==void 0?n.stencilBuffer:!1,this.depthTexture=n.depthTexture!==void 0?n.depthTexture:null}setTexture(e){e.image={width:this.width,height:this.height,depth:this.depth},this.texture=e}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.width=e.width,this.height=e.height,this.depth=e.depth,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.depthTexture=e.depthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}};tt.prototype.isWebGLRenderTarget=!0;var zn=class extends tt{constructor(e,t,n){super(e,t,n),this.samples=4}copy(e){return super.copy.call(this,e),this.samples=e.samples,this}};zn.prototype.isWebGLMultisampleRenderTarget=!0;var gt=class{constructor(e=0,t=0,n=0,r=1){this._x=e,this._y=t,this._z=n,this._w=r}static slerp(e,t,n,r){return console.warn("THREE.Quaternion: Static .slerp() has been deprecated. Use qm.slerpQuaternions( qa, qb, t ) instead."),n.slerpQuaternions(e,t,r)}static slerpFlat(e,t,n,r,o,a,s){let l=n[r+0],h=n[r+1],f=n[r+2],d=n[r+3],c=o[a+0],p=o[a+1],g=o[a+2],v=o[a+3];if(s===0){e[t+0]=l,e[t+1]=h,e[t+2]=f,e[t+3]=d;return}if(s===1){e[t+0]=c,e[t+1]=p,e[t+2]=g,e[t+3]=v;return}if(d!==v||l!==c||h!==p||f!==g){let x=1-s,m=l*c+h*p+f*g+d*v,u=m>=0?1:-1,D=1-m*m;if(D>Number.EPSILON){let L=Math.sqrt(D),_=Math.atan2(L,m*u);x=Math.sin(x*_)/L,s=Math.sin(s*_)/L}let I=s*u;if(l=l*x+c*I,h=h*x+p*I,f=f*x+g*I,d=d*x+v*I,x===1-s){let L=1/Math.sqrt(l*l+h*h+f*f+d*d);l*=L,h*=L,f*=L,d*=L}}e[t]=l,e[t+1]=h,e[t+2]=f,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,r,o,a){let s=n[r],l=n[r+1],h=n[r+2],f=n[r+3],d=o[a],c=o[a+1],p=o[a+2],g=o[a+3];return e[t]=s*g+f*d+l*p-h*c,e[t+1]=l*g+f*c+h*d-s*p,e[t+2]=h*g+f*p+s*c-l*d,e[t+3]=f*g-s*d-l*c-h*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t){if(!(e&&e.isEuler))throw new Error("THREE.Quaternion: .setFromEuler() now expects an Euler rotation rather than a Vector3 and order.");let n=e._x,r=e._y,o=e._z,a=e._order,s=Math.cos,l=Math.sin,h=s(n/2),f=s(r/2),d=s(o/2),c=l(n/2),p=l(r/2),g=l(o/2);switch(a){case"XYZ":this._x=c*f*d+h*p*g,this._y=h*p*d-c*f*g,this._z=h*f*g+c*p*d,this._w=h*f*d-c*p*g;break;case"YXZ":this._x=c*f*d+h*p*g,this._y=h*p*d-c*f*g,this._z=h*f*g-c*p*d,this._w=h*f*d+c*p*g;break;case"ZXY":this._x=c*f*d-h*p*g,this._y=h*p*d+c*f*g,this._z=h*f*g+c*p*d,this._w=h*f*d-c*p*g;break;case"ZYX":this._x=c*f*d-h*p*g,this._y=h*p*d+c*f*g,this._z=h*f*g-c*p*d,this._w=h*f*d+c*p*g;break;case"YZX":this._x=c*f*d+h*p*g,this._y=h*p*d+c*f*g,this._z=h*f*g-c*p*d,this._w=h*f*d-c*p*g;break;case"XZY":this._x=c*f*d-h*p*g,this._y=h*p*d-c*f*g,this._z=h*f*g+c*p*d,this._w=h*f*d+c*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t!==!1&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],o=t[8],a=t[1],s=t[5],l=t[9],h=t[2],f=t[6],d=t[10],c=n+s+d;if(c>0){let p=.5/Math.sqrt(c+1);this._w=.25/p,this._x=(f-l)*p,this._y=(o-h)*p,this._z=(a-r)*p}else if(n>s&&n>d){let p=2*Math.sqrt(1+n-s-d);this._w=(f-l)/p,this._x=.25*p,this._y=(r+a)/p,this._z=(o+h)/p}else if(s>d){let p=2*Math.sqrt(1+s-n-d);this._w=(o-h)/p,this._x=(r+a)/p,this._y=.25*p,this._z=(l+f)/p}else{let p=2*Math.sqrt(1+d-n-s);this._w=(a-r)/p,this._x=(o+h)/p,this._y=(l+f)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e,t){return t!==void 0?(console.warn("THREE.Quaternion: .multiply() now only accepts one argument. Use .multiplyQuaternions( a, b ) instead."),this.multiplyQuaternions(e,t)):this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,o=e._z,a=e._w,s=t._x,l=t._y,h=t._z,f=t._w;return this._x=n*f+a*s+r*h-o*l,this._y=r*f+a*l+o*s-n*h,this._z=o*f+a*h+n*l-r*s,this._w=a*f-n*s-r*l-o*h,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,o=this._z,a=this._w,s=a*e._w+n*e._x+r*e._y+o*e._z;if(s<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,s=-s):this.copy(e),s>=1)return this._w=a,this._x=n,this._y=r,this._z=o,this;let l=1-s*s;if(l<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*r+t*this._y,this._z=p*o+t*this._z,this.normalize(),this._onChangeCallback(),this}let h=Math.sqrt(l),f=Math.atan2(h,s),d=Math.sin((1-t)*f)/h,c=Math.sin(t*f)/h;return this._w=a*d+this._w*c,this._x=n*d+this._x*c,this._y=r*d+this._y*c,this._z=o*d+this._z*c,this._onChangeCallback(),this}slerpQuaternions(e,t,n){this.copy(e).slerp(t,n)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}};gt.prototype.isQuaternion=!0;var T=class{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e,t){return t!==void 0?(console.warn("THREE.Vector3: .add() now only accepts one argument. Use .addVectors( a, b ) instead."),this.addVectors(e,t)):(this.x+=e.x,this.y+=e.y,this.z+=e.z,this)}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e,t){return t!==void 0?(console.warn("THREE.Vector3: .sub() now only accepts one argument. Use .subVectors( a, b ) instead."),this.subVectors(e,t)):(this.x-=e.x,this.y-=e.y,this.z-=e.z,this)}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e,t){return t!==void 0?(console.warn("THREE.Vector3: .multiply() now only accepts one argument. Use .multiplyVectors( a, b ) instead."),this.multiplyVectors(e,t)):(this.x*=e.x,this.y*=e.y,this.z*=e.z,this)}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return e&&e.isEuler||console.error("THREE.Vector3: .applyEuler() now expects an Euler rotation rather than a Vector3 and order."),this.applyQuaternion(Rs.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Rs.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,o=e.elements;return this.x=o[0]*t+o[3]*n+o[6]*r,this.y=o[1]*t+o[4]*n+o[7]*r,this.z=o[2]*t+o[5]*n+o[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,o=e.elements,a=1/(o[3]*t+o[7]*n+o[11]*r+o[15]);return this.x=(o[0]*t+o[4]*n+o[8]*r+o[12])*a,this.y=(o[1]*t+o[5]*n+o[9]*r+o[13])*a,this.z=(o[2]*t+o[6]*n+o[10]*r+o[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,o=e.x,a=e.y,s=e.z,l=e.w,h=l*t+a*r-s*n,f=l*n+s*t-o*r,d=l*r+o*n-a*t,c=-o*t-a*n-s*r;return this.x=h*l+c*-o+f*-s-d*-a,this.y=f*l+c*-a+d*-o-h*-s,this.z=d*l+c*-s+h*-a-f*-o,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*r,this.y=o[1]*t+o[5]*n+o[9]*r,this.z=o[2]*t+o[6]*n+o[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=this.x<0?Math.ceil(this.x):Math.floor(this.x),this.y=this.y<0?Math.ceil(this.y):Math.floor(this.y),this.z=this.z<0?Math.ceil(this.z):Math.floor(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e,t){return t!==void 0?(console.warn("THREE.Vector3: .cross() now only accepts one argument. Use .crossVectors( a, b ) instead."),this.crossVectors(e,t)):this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,o=e.z,a=t.x,s=t.y,l=t.z;return this.x=r*l-o*s,this.y=o*a-n*l,this.z=n*s-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return no.copy(this).projectOnVector(e),this.sub(no)}reflect(e){return this.sub(no.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ot(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t,n){return n!==void 0&&console.warn("THREE.Vector3: offset has been removed from .fromBufferAttribute()."),this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}};T.prototype.isVector3=!0;var no=new T,Rs=new gt;var Mt=class{constructor(e=new T(1/0,1/0,1/0),t=new T(-1/0,-1/0,-1/0)){this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){let t=1/0,n=1/0,r=1/0,o=-1/0,a=-1/0,s=-1/0;for(let l=0,h=e.length;l<h;l+=3){let f=e[l],d=e[l+1],c=e[l+2];f<t&&(t=f),d<n&&(n=d),c<r&&(r=c),f>o&&(o=f),d>a&&(a=d),c>s&&(s=c)}return this.min.set(t,n,r),this.max.set(o,a,s),this}setFromBufferAttribute(e){let t=1/0,n=1/0,r=1/0,o=-1/0,a=-1/0,s=-1/0;for(let l=0,h=e.count;l<h;l++){let f=e.getX(l),d=e.getY(l),c=e.getZ(l);f<t&&(t=f),d<n&&(n=d),c<r&&(r=c),f>o&&(o=f),d>a&&(a=d),c>s&&(s=c)}return this.min.set(t,n,r),this.max.set(o,a,s),this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=xi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e){return this.makeEmpty(),this.expandByObject(e)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return e===void 0&&(console.warn("THREE.Box3: .getCenter() target is now required"),e=new T),this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return e===void 0&&(console.warn("THREE.Box3: .getSize() target is now required"),e=new T),this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e){e.updateWorldMatrix(!1,!1);let t=e.geometry;t!==void 0&&(t.boundingBox===null&&t.computeBoundingBox(),io.copy(t.boundingBox),io.applyMatrix4(e.matrixWorld),this.union(io));let n=e.children;for(let r=0,o=n.length;r<o;r++)this.expandByObject(n[r]);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t===void 0&&(console.warn("THREE.Box3: .getParameter() target is now required"),t=new T),t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,xi),xi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(_i),Yi.subVectors(this.max,_i),Bn.subVectors(e.a,_i),Vn.subVectors(e.b,_i),Gn.subVectors(e.c,_i),on.subVectors(Vn,Bn),an.subVectors(Gn,Vn),Tn.subVectors(Bn,Gn);let t=[0,-on.z,on.y,0,-an.z,an.y,0,-Tn.z,Tn.y,on.z,0,-on.x,an.z,0,-an.x,Tn.z,0,-Tn.x,-on.y,on.x,0,-an.y,an.x,0,-Tn.y,Tn.x,0];return!ro(t,Bn,Vn,Gn,Yi)||(t=[1,0,0,0,1,0,0,0,1],!ro(t,Bn,Vn,Gn,Yi))?!1:(ji.crossVectors(on,an),t=[ji.x,ji.y,ji.z],ro(t,Bn,Vn,Gn,Yi))}clampPoint(e,t){return t===void 0&&(console.warn("THREE.Box3: .clampPoint() target is now required"),t=new T),t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return xi.copy(e).clamp(this.min,this.max).sub(e).length()}getBoundingSphere(e){return e===void 0&&console.error("THREE.Box3: .getBoundingSphere() target is now required"),this.getCenter(e.center),e.radius=this.getSize(xi).length()*.5,e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Gt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Gt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Gt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Gt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Gt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Gt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Gt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Gt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Gt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}};Mt.prototype.isBox3=!0;var Gt=[new T,new T,new T,new T,new T,new T,new T,new T],xi=new T,io=new Mt,Bn=new T,Vn=new T,Gn=new T,on=new T,an=new T,Tn=new T,_i=new T,Yi=new T,ji=new T,Sn=new T;function ro(i,e,t,n,r){for(let o=0,a=i.length-3;o<=a;o+=3){Sn.fromArray(i,o);let s=r.x*Math.abs(Sn.x)+r.y*Math.abs(Sn.y)+r.z*Math.abs(Sn.z),l=e.dot(Sn),h=t.dot(Sn),f=n.dot(Sn);if(Math.max(-Math.max(l,h,f),Math.min(l,h,f))>s)return!1}return!0}var Od=new Mt,Ls=new T,oo=new T,ao=new T,sn=class{constructor(e=new T,t=-1){this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Od.setFromPoints(e).getCenter(n);let r=0;for(let o=0,a=e.length;o<a;o++)r=Math.max(r,n.distanceToSquared(e[o]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t===void 0&&(console.warn("THREE.Sphere: .clampPoint() target is now required"),t=new T),t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return e===void 0&&(console.warn("THREE.Sphere: .getBoundingBox() target is now required"),e=new Mt),this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){ao.subVectors(e,this.center);let t=ao.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),r=(n-this.radius)*.5;this.center.add(ao.multiplyScalar(r/n)),this.radius+=r}return this}union(e){return oo.subVectors(e.center,this.center).normalize().multiplyScalar(e.radius),this.expandByPoint(Ls.copy(e.center).add(oo)),this.expandByPoint(Ls.copy(e.center).sub(oo)),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}};var kt=new T,so=new T,Zi=new T,ln=new T,lo=new T,Ji=new T,co=new T,An=class{constructor(e=new T,t=new T(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t===void 0&&(console.warn("THREE.Ray: .at() target is now required"),t=new T),t.copy(this.direction).multiplyScalar(e).add(this.origin)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,kt)),this}closestPointToPoint(e,t){t===void 0&&(console.warn("THREE.Ray: .closestPointToPoint() target is now required"),t=new T),t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.direction).multiplyScalar(n).add(this.origin)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=kt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(kt.copy(this.direction).multiplyScalar(t).add(this.origin),kt.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){so.copy(e).add(t).multiplyScalar(.5),Zi.copy(t).sub(e).normalize(),ln.copy(this.origin).sub(so);let o=e.distanceTo(t)*.5,a=-this.direction.dot(Zi),s=ln.dot(this.direction),l=-ln.dot(Zi),h=ln.lengthSq(),f=Math.abs(1-a*a),d,c,p,g;if(f>0)if(d=a*l-s,c=a*s-l,g=o*f,d>=0)if(c>=-g)if(c<=g){let v=1/f;d*=v,c*=v,p=d*(d+a*c+2*s)+c*(a*d+c+2*l)+h}else c=o,d=Math.max(0,-(a*c+s)),p=-d*d+c*(c+2*l)+h;else c=-o,d=Math.max(0,-(a*c+s)),p=-d*d+c*(c+2*l)+h;else c<=-g?(d=Math.max(0,-(-a*o+s)),c=d>0?-o:Math.min(Math.max(-o,-l),o),p=-d*d+c*(c+2*l)+h):c<=g?(d=0,c=Math.min(Math.max(-o,-l),o),p=c*(c+2*l)+h):(d=Math.max(0,-(a*o+s)),c=d>0?o:Math.min(Math.max(-o,-l),o),p=-d*d+c*(c+2*l)+h);else c=a>0?-o:o,d=Math.max(0,-(a*c+s)),p=-d*d+c*(c+2*l)+h;return n&&n.copy(this.direction).multiplyScalar(d).add(this.origin),r&&r.copy(Zi).multiplyScalar(c).add(so),p}intersectSphere(e,t){kt.subVectors(e.center,this.origin);let n=kt.dot(this.direction),r=kt.dot(kt)-n*n,o=e.radius*e.radius;if(r>o)return null;let a=Math.sqrt(o-r),s=n-a,l=n+a;return s<0&&l<0?null:s<0?this.at(l,t):this.at(s,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,o,a,s,l,h=1/this.direction.x,f=1/this.direction.y,d=1/this.direction.z,c=this.origin;return h>=0?(n=(e.min.x-c.x)*h,r=(e.max.x-c.x)*h):(n=(e.max.x-c.x)*h,r=(e.min.x-c.x)*h),f>=0?(o=(e.min.y-c.y)*f,a=(e.max.y-c.y)*f):(o=(e.max.y-c.y)*f,a=(e.min.y-c.y)*f),n>a||o>r||((o>n||n!==n)&&(n=o),(a<r||r!==r)&&(r=a),d>=0?(s=(e.min.z-c.z)*d,l=(e.max.z-c.z)*d):(s=(e.max.z-c.z)*d,l=(e.min.z-c.z)*d),n>l||s>r)||((s>n||n!==n)&&(n=s),(l<r||r!==r)&&(r=l),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,kt)!==null}intersectTriangle(e,t,n,r,o){lo.subVectors(t,e),Ji.subVectors(n,e),co.crossVectors(lo,Ji);let a=this.direction.dot(co),s;if(a>0){if(r)return null;s=1}else if(a<0)s=-1,a=-a;else return null;ln.subVectors(this.origin,e);let l=s*this.direction.dot(Ji.crossVectors(ln,Ji));if(l<0)return null;let h=s*this.direction.dot(lo.cross(ln));if(h<0||l+h>a)return null;let f=-s*ln.dot(co);return f<0?null:this.at(f/a,o)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}};var Ae=class i{constructor(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],arguments.length>0&&console.error("THREE.Matrix4: the constructor no longer reads arguments. use .set() instead.")}set(e,t,n,r,o,a,s,l,h,f,d,c,p,g,v,x){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=r,m[1]=o,m[5]=a,m[9]=s,m[13]=l,m[2]=h,m[6]=f,m[10]=d,m[14]=c,m[3]=p,m[7]=g,m[11]=v,m[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/kn.setFromMatrixColumn(e,0).length(),o=1/kn.setFromMatrixColumn(e,1).length(),a=1/kn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*o,t[5]=n[5]*o,t[6]=n[6]*o,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){e&&e.isEuler||console.error("THREE.Matrix4: .makeRotationFromEuler() now expects a Euler rotation rather than a Vector3 and order.");let t=this.elements,n=e.x,r=e.y,o=e.z,a=Math.cos(n),s=Math.sin(n),l=Math.cos(r),h=Math.sin(r),f=Math.cos(o),d=Math.sin(o);if(e.order==="XYZ"){let c=a*f,p=a*d,g=s*f,v=s*d;t[0]=l*f,t[4]=-l*d,t[8]=h,t[1]=p+g*h,t[5]=c-v*h,t[9]=-s*l,t[2]=v-c*h,t[6]=g+p*h,t[10]=a*l}else if(e.order==="YXZ"){let c=l*f,p=l*d,g=h*f,v=h*d;t[0]=c+v*s,t[4]=g*s-p,t[8]=a*h,t[1]=a*d,t[5]=a*f,t[9]=-s,t[2]=p*s-g,t[6]=v+c*s,t[10]=a*l}else if(e.order==="ZXY"){let c=l*f,p=l*d,g=h*f,v=h*d;t[0]=c-v*s,t[4]=-a*d,t[8]=g+p*s,t[1]=p+g*s,t[5]=a*f,t[9]=v-c*s,t[2]=-a*h,t[6]=s,t[10]=a*l}else if(e.order==="ZYX"){let c=a*f,p=a*d,g=s*f,v=s*d;t[0]=l*f,t[4]=g*h-p,t[8]=c*h+v,t[1]=l*d,t[5]=v*h+c,t[9]=p*h-g,t[2]=-h,t[6]=s*l,t[10]=a*l}else if(e.order==="YZX"){let c=a*l,p=a*h,g=s*l,v=s*h;t[0]=l*f,t[4]=v-c*d,t[8]=g*d+p,t[1]=d,t[5]=a*f,t[9]=-s*f,t[2]=-h*f,t[6]=p*d+g,t[10]=c-v*d}else if(e.order==="XZY"){let c=a*l,p=a*h,g=s*l,v=s*h;t[0]=l*f,t[4]=-d,t[8]=h*f,t[1]=c*d+v,t[5]=a*f,t[9]=p*d-g,t[2]=g*d-p,t[6]=s*f,t[10]=v*d+c}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ud,e,zd)}lookAt(e,t,n){let r=this.elements;return ct.subVectors(e,t),ct.lengthSq()===0&&(ct.z=1),ct.normalize(),cn.crossVectors(n,ct),cn.lengthSq()===0&&(Math.abs(n.z)===1?ct.x+=1e-4:ct.z+=1e-4,ct.normalize(),cn.crossVectors(n,ct)),cn.normalize(),Ki.crossVectors(ct,cn),r[0]=cn.x,r[4]=Ki.x,r[8]=ct.x,r[1]=cn.y,r[5]=Ki.y,r[9]=ct.y,r[2]=cn.z,r[6]=Ki.z,r[10]=ct.z,this}multiply(e,t){return t!==void 0?(console.warn("THREE.Matrix4: .multiply() now only accepts one argument. Use .multiplyMatrices( a, b ) instead."),this.multiplyMatrices(e,t)):this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,o=this.elements,a=n[0],s=n[4],l=n[8],h=n[12],f=n[1],d=n[5],c=n[9],p=n[13],g=n[2],v=n[6],x=n[10],m=n[14],u=n[3],D=n[7],I=n[11],L=n[15],_=r[0],P=r[4],z=r[8],O=r[12],B=r[1],H=r[5],G=r[9],S=r[13],F=r[2],N=r[6],A=r[10],W=r[14],Z=r[3],j=r[7],te=r[11],ne=r[15];return o[0]=a*_+s*B+l*F+h*Z,o[4]=a*P+s*H+l*N+h*j,o[8]=a*z+s*G+l*A+h*te,o[12]=a*O+s*S+l*W+h*ne,o[1]=f*_+d*B+c*F+p*Z,o[5]=f*P+d*H+c*N+p*j,o[9]=f*z+d*G+c*A+p*te,o[13]=f*O+d*S+c*W+p*ne,o[2]=g*_+v*B+x*F+m*Z,o[6]=g*P+v*H+x*N+m*j,o[10]=g*z+v*G+x*A+m*te,o[14]=g*O+v*S+x*W+m*ne,o[3]=u*_+D*B+I*F+L*Z,o[7]=u*P+D*H+I*N+L*j,o[11]=u*z+D*G+I*A+L*te,o[15]=u*O+D*S+I*W+L*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],o=e[12],a=e[1],s=e[5],l=e[9],h=e[13],f=e[2],d=e[6],c=e[10],p=e[14],g=e[3],v=e[7],x=e[11],m=e[15];return g*(+o*l*d-r*h*d-o*s*c+n*h*c+r*s*p-n*l*p)+v*(+t*l*p-t*h*c+o*a*c-r*a*p+r*h*f-o*l*f)+x*(+t*h*d-t*s*p-o*a*d+n*a*p+o*s*f-n*h*f)+m*(-r*s*f-t*l*d+t*s*c+r*a*d-n*a*c+n*l*f)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],o=e[3],a=e[4],s=e[5],l=e[6],h=e[7],f=e[8],d=e[9],c=e[10],p=e[11],g=e[12],v=e[13],x=e[14],m=e[15],u=d*x*h-v*c*h+v*l*p-s*x*p-d*l*m+s*c*m,D=g*c*h-f*x*h-g*l*p+a*x*p+f*l*m-a*c*m,I=f*v*h-g*d*h+g*s*p-a*v*p-f*s*m+a*d*m,L=g*d*l-f*v*l-g*s*c+a*v*c+f*s*x-a*d*x,_=t*u+n*D+r*I+o*L;if(_===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/_;return e[0]=u*P,e[1]=(v*c*o-d*x*o-v*r*p+n*x*p+d*r*m-n*c*m)*P,e[2]=(s*x*o-v*l*o+v*r*h-n*x*h-s*r*m+n*l*m)*P,e[3]=(d*l*o-s*c*o-d*r*h+n*c*h+s*r*p-n*l*p)*P,e[4]=D*P,e[5]=(f*x*o-g*c*o+g*r*p-t*x*p-f*r*m+t*c*m)*P,e[6]=(g*l*o-a*x*o-g*r*h+t*x*h+a*r*m-t*l*m)*P,e[7]=(a*c*o-f*l*o+f*r*h-t*c*h-a*r*p+t*l*p)*P,e[8]=I*P,e[9]=(g*d*o-f*v*o-g*n*p+t*v*p+f*n*m-t*d*m)*P,e[10]=(a*v*o-g*s*o+g*n*h-t*v*h-a*n*m+t*s*m)*P,e[11]=(f*s*o-a*d*o-f*n*h+t*d*h+a*n*p-t*s*p)*P,e[12]=L*P,e[13]=(f*v*r-g*d*r+g*n*c-t*v*c-f*n*x+t*d*x)*P,e[14]=(g*s*r-a*v*r-g*n*l+t*v*l+a*n*x-t*s*x)*P,e[15]=(a*d*r-f*s*r+f*n*l-t*d*l-a*n*c+t*s*c)*P,this}scale(e){let t=this.elements,n=e.x,r=e.y,o=e.z;return t[0]*=n,t[4]*=r,t[8]*=o,t[1]*=n,t[5]*=r,t[9]*=o,t[2]*=n,t[6]*=r,t[10]*=o,t[3]*=n,t[7]*=r,t[11]*=o,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),o=1-n,a=e.x,s=e.y,l=e.z,h=o*a,f=o*s;return this.set(h*a+n,h*s-r*l,h*l+r*s,0,h*s+r*l,f*s+n,f*l-r*a,0,h*l-r*s,f*l+r*a,o*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n){return this.set(1,t,n,0,e,1,n,0,e,t,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,o=t._x,a=t._y,s=t._z,l=t._w,h=o+o,f=a+a,d=s+s,c=o*h,p=o*f,g=o*d,v=a*f,x=a*d,m=s*d,u=l*h,D=l*f,I=l*d,L=n.x,_=n.y,P=n.z;return r[0]=(1-(v+m))*L,r[1]=(p+I)*L,r[2]=(g-D)*L,r[3]=0,r[4]=(p-I)*_,r[5]=(1-(c+m))*_,r[6]=(x+u)*_,r[7]=0,r[8]=(g+D)*P,r[9]=(x-u)*P,r[10]=(1-(c+v))*P,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,o=kn.set(r[0],r[1],r[2]).length(),a=kn.set(r[4],r[5],r[6]).length(),s=kn.set(r[8],r[9],r[10]).length();this.determinant()<0&&(o=-o),e.x=r[12],e.y=r[13],e.z=r[14],Et.copy(this);let h=1/o,f=1/a,d=1/s;return Et.elements[0]*=h,Et.elements[1]*=h,Et.elements[2]*=h,Et.elements[4]*=f,Et.elements[5]*=f,Et.elements[6]*=f,Et.elements[8]*=d,Et.elements[9]*=d,Et.elements[10]*=d,t.setFromRotationMatrix(Et),n.x=o,n.y=a,n.z=s,this}makePerspective(e,t,n,r,o,a){a===void 0&&console.warn("THREE.Matrix4: .makePerspective() has been redefined and has a new signature. Please check the docs.");let s=this.elements,l=2*o/(t-e),h=2*o/(n-r),f=(t+e)/(t-e),d=(n+r)/(n-r),c=-(a+o)/(a-o),p=-2*a*o/(a-o);return s[0]=l,s[4]=0,s[8]=f,s[12]=0,s[1]=0,s[5]=h,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=c,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,o,a){let s=this.elements,l=1/(t-e),h=1/(n-r),f=1/(a-o),d=(t+e)*l,c=(n+r)*h,p=(a+o)*f;return s[0]=2*l,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*h,s[9]=0,s[13]=-c,s[2]=0,s[6]=0,s[10]=-2*f,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Ae.prototype.isMatrix4=!0;var kn=new T,Et=new Ae,Ud=new T(0,0,0),zd=new T(1,1,1),cn=new T,Ki=new T,ct=new T;var Cs=new Ae,Is=new gt,Rn=class i{constructor(e=0,t=0,n=0,r=i.DefaultOrder){this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._order=r||this._order,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t,n){let r=e.elements,o=r[0],a=r[4],s=r[8],l=r[1],h=r[5],f=r[9],d=r[2],c=r[6],p=r[10];switch(t=t||this._order,t){case"XYZ":this._y=Math.asin(ot(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-f,p),this._z=Math.atan2(-a,o)):(this._x=Math.atan2(c,h),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(s,p),this._z=Math.atan2(l,h)):(this._y=Math.atan2(-d,o),this._z=0);break;case"ZXY":this._x=Math.asin(ot(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(l,o));break;case"ZYX":this._y=Math.asin(-ot(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(c,p),this._z=Math.atan2(l,o)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(ot(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,h),this._y=Math.atan2(-d,o)):(this._x=0,this._y=Math.atan2(s,p));break;case"XZY":this._z=Math.asin(-ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(c,h),this._y=Math.atan2(s,o)):(this._x=Math.atan2(-f,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n!==!1&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Cs.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Cs,t,n)}setFromVector3(e,t){return this.set(e.x,e.y,e.z,t||this._order)}reorder(e){return Is.setFromEuler(this),this.setFromQuaternion(Is,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}toVector3(e){return e?e.set(this._x,this._y,this._z):new T(this._x,this._y,this._z)}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}};Rn.prototype.isEuler=!0;Rn.DefaultOrder="XYZ";Rn.RotationOrders=["XYZ","YZX","ZXY","XZY","YXZ","ZYX"];var Qi=class{constructor(){this.mask=1}set(e){this.mask=1<<e|0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}};var Bd=0,Ds=new T,Wn=new gt,Wt=new Ae,$i=new T,yi=new T,Vd=new T,Gd=new gt,Ps=new T(1,0,0),Fs=new T(0,1,0),Ns=new T(0,0,1),kd={type:"added"},Os={type:"removed"},je=class i extends rt{constructor(){super(),Object.defineProperty(this,"id",{value:Bd++}),this.uuid=lt(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DefaultUp.clone();let e=new T,t=new Rn,n=new gt,r=new T(1,1,1);function o(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(o),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Ae},normalMatrix:{value:new Ve}}),this.matrix=new Ae,this.matrixWorld=new Ae,this.matrixAutoUpdate=i.DefaultMatrixAutoUpdate,this.matrixWorldNeedsUpdate=!1,this.layers=new Qi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Wn.setFromAxisAngle(e,t),this.quaternion.multiply(Wn),this}rotateOnWorldAxis(e,t){return Wn.setFromAxisAngle(e,t),this.quaternion.premultiply(Wn),this}rotateX(e){return this.rotateOnAxis(Ps,e)}rotateY(e){return this.rotateOnAxis(Fs,e)}rotateZ(e){return this.rotateOnAxis(Ns,e)}translateOnAxis(e,t){return Ds.copy(e).applyQuaternion(this.quaternion),this.position.add(Ds.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ps,e)}translateY(e){return this.translateOnAxis(Fs,e)}translateZ(e){return this.translateOnAxis(Ns,e)}localToWorld(e){return e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return e.applyMatrix4(Wt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?$i.copy(e):$i.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),yi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wt.lookAt(yi,$i,this.up):Wt.lookAt($i,yi,this.up),this.quaternion.setFromRotationMatrix(Wt),r&&(Wt.extractRotation(r.matrixWorld),Wn.setFromRotationMatrix(Wt),this.quaternion.premultiply(Wn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(kd)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Os)),this}clear(){for(let e=0;e<this.children.length;e++){let t=this.children[e];t.parent=null,t.dispatchEvent(Os)}return this.children.length=0,this}attach(e){return this.updateWorldMatrix(!0,!1),Wt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Wt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Wt),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getWorldPosition(e){return e===void 0&&(console.warn("THREE.Object3D: .getWorldPosition() target is now required"),e=new T),this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return e===void 0&&(console.warn("THREE.Object3D: .getWorldQuaternion() target is now required"),e=new gt),this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yi,e,Vd),e}getWorldScale(e){return e===void 0&&(console.warn("THREE.Object3D: .getWorldScale() target is now required"),e=new T),this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yi,Gd,e),e}getWorldDirection(e){e===void 0&&(console.warn("THREE.Object3D: .getWorldDirection() target is now required"),e=new T),this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{}},n.metadata={version:4.5,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),JSON.stringify(this.userData)!=="{}"&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()));function o(s,l){return s[l.uuid]===void 0&&(s[l.uuid]=l.toJSON(e)),l.uuid}if(this.isMesh||this.isLine||this.isPoints){r.geometry=o(e.geometries,this.geometry);let s=this.geometry.parameters;if(s!==void 0&&s.shapes!==void 0){let l=s.shapes;if(Array.isArray(l))for(let h=0,f=l.length;h<f;h++){let d=l[h];o(e.shapes,d)}else o(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let s=[];for(let l=0,h=this.material.length;l<h;l++)s.push(o(e.materials,this.material[l]));r.material=s}else r.material=o(e.materials,this.material);if(this.children.length>0){r.children=[];for(let s=0;s<this.children.length;s++)r.children.push(this.children[s].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let s=0;s<this.animations.length;s++){let l=this.animations[s];r.animations.push(o(e.animations,l))}}if(t){let s=a(e.geometries),l=a(e.materials),h=a(e.textures),f=a(e.images),d=a(e.shapes),c=a(e.skeletons),p=a(e.animations);s.length>0&&(n.geometries=s),l.length>0&&(n.materials=l),h.length>0&&(n.textures=h),f.length>0&&(n.images=f),d.length>0&&(n.shapes=d),c.length>0&&(n.skeletons=c),p.length>0&&(n.animations=p)}return n.object=r,n;function a(s){let l=[];for(let h in s){let f=s[h];delete f.metadata,l.push(f)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let r=e.children[n];this.add(r.clone())}return this}};je.DefaultUp=new T(0,1,0);je.DefaultMatrixAutoUpdate=!0;je.prototype.isObject3D=!0;var ho=new T,Wd=new T,Hd=new Ve,at=class{constructor(e=new T(1,0,0),t=0){this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ho.subVectors(n,t).cross(Wd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t===void 0&&(console.warn("THREE.Plane: .projectPoint() target is now required"),t=new T),t.copy(this.normal).multiplyScalar(-this.distanceToPoint(e)).add(e)}intersectLine(e,t){t===void 0&&(console.warn("THREE.Plane: .intersectLine() target is now required"),t=new T);let n=e.delta(ho),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return o<0||o>1?null:t.copy(n).multiplyScalar(o).add(e.start)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e===void 0&&(console.warn("THREE.Plane: .coplanarPoint() target is now required"),e=new T),e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Hd.getNormalMatrix(e),r=this.coplanarPoint(ho).applyMatrix4(e),o=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(o),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}};at.prototype.isPlane=!0;var bt=new T,Ht=new T,fo=new T,Xt=new T,Hn=new T,Xn=new T,Us=new T,uo=new T,po=new T,mo=new T,qn=class i{constructor(e=new T,t=new T,n=new T){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r===void 0&&(console.warn("THREE.Triangle: .getNormal() target is now required"),r=new T),r.subVectors(n,t),bt.subVectors(e,t),r.cross(bt);let o=r.lengthSq();return o>0?r.multiplyScalar(1/Math.sqrt(o)):r.set(0,0,0)}static getBarycoord(e,t,n,r,o){bt.subVectors(r,t),Ht.subVectors(n,t),fo.subVectors(e,t);let a=bt.dot(bt),s=bt.dot(Ht),l=bt.dot(fo),h=Ht.dot(Ht),f=Ht.dot(fo),d=a*h-s*s;if(o===void 0&&(console.warn("THREE.Triangle: .getBarycoord() target is now required"),o=new T),d===0)return o.set(-2,-1,-1);let c=1/d,p=(h*l-s*f)*c,g=(a*f-s*l)*c;return o.set(1-p-g,g,p)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Xt),Xt.x>=0&&Xt.y>=0&&Xt.x+Xt.y<=1}static getUV(e,t,n,r,o,a,s,l){return this.getBarycoord(e,t,n,r,Xt),l.set(0,0),l.addScaledVector(o,Xt.x),l.addScaledVector(a,Xt.y),l.addScaledVector(s,Xt.z),l}static isFrontFacing(e,t,n,r){return bt.subVectors(n,t),Ht.subVectors(e,t),bt.cross(Ht).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return bt.subVectors(this.c,this.b),Ht.subVectors(this.a,this.b),bt.cross(Ht).length()*.5}getMidpoint(e){return e===void 0&&(console.warn("THREE.Triangle: .getMidpoint() target is now required"),e=new T),e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e===void 0&&(console.warn("THREE.Triangle: .getPlane() target is now required"),e=new at),e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,r,o){return i.getUV(e,this.a,this.b,this.c,t,n,r,o)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){t===void 0&&(console.warn("THREE.Triangle: .closestPointToPoint() target is now required"),t=new T);let n=this.a,r=this.b,o=this.c,a,s;Hn.subVectors(r,n),Xn.subVectors(o,n),uo.subVectors(e,n);let l=Hn.dot(uo),h=Xn.dot(uo);if(l<=0&&h<=0)return t.copy(n);po.subVectors(e,r);let f=Hn.dot(po),d=Xn.dot(po);if(f>=0&&d<=f)return t.copy(r);let c=l*d-f*h;if(c<=0&&l>=0&&f<=0)return a=l/(l-f),t.copy(n).addScaledVector(Hn,a);mo.subVectors(e,o);let p=Hn.dot(mo),g=Xn.dot(mo);if(g>=0&&p<=g)return t.copy(o);let v=p*h-l*g;if(v<=0&&h>=0&&g<=0)return s=h/(h-g),t.copy(n).addScaledVector(Xn,s);let x=f*g-p*d;if(x<=0&&d-f>=0&&p-g>=0)return Us.subVectors(o,r),s=(d-f)/(d-f+(p-g)),t.copy(r).addScaledVector(Us,s);let m=1/(x+v+c);return a=v*m,s=c*m,t.copy(n).addScaledVector(Hn,a).addScaledVector(Xn,s)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}};var Xd=0;function Tt(){Object.defineProperty(this,"id",{value:Xd++}),this.uuid=lt(),this.name="",this.type="Material",this.fog=!0,this.blending=Mn,this.side=wn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.blendSrc=Bi,this.blendDst=Vi,this.blendEquation=Jt,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.depthFunc=fi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Es,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Wi,this.stencilZFail=Wi,this.stencilZPass=Wi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaTest=0,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0}Tt.prototype=Object.assign(Object.create(rt.prototype),{constructor:Tt,isMaterial:!0,onBuild:function(){},onBeforeCompile:function(){},customProgramCacheKey:function(){return this.onBeforeCompile.toString()},setValues:function(i){if(i!==void 0)for(let e in i){let t=i[e];if(t===void 0){console.warn("THREE.Material: '"+e+"' parameter is undefined.");continue}if(e==="shading"){console.warn("THREE."+this.type+": .shading has been removed. Use the boolean .flatShading instead."),this.flatShading=t===jo;continue}let n=this[e];if(n===void 0){console.warn("THREE."+this.type+": '"+e+"' is not a property of this material.");continue}n&&n.isColor?n.set(t):n&&n.isVector3&&t&&t.isVector3?n.copy(t):this[e]=t}},toJSON:function(i){let e=i===void 0||typeof i=="string";e&&(i={textures:{},images:{}});let t={metadata:{version:4.5,type:"Material",generator:"Material.toJSON"}};t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),this.color&&this.color.isColor&&(t.color=this.color.getHex()),this.roughness!==void 0&&(t.roughness=this.roughness),this.metalness!==void 0&&(t.metalness=this.metalness),this.sheen&&this.sheen.isColor&&(t.sheen=this.sheen.getHex()),this.emissive&&this.emissive.isColor&&(t.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(t.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(t.specular=this.specular.getHex()),this.shininess!==void 0&&(t.shininess=this.shininess),this.clearcoat!==void 0&&(t.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(t.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(t.clearcoatMap=this.clearcoatMap.toJSON(i).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(t.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(i).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(t.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(i).uuid,t.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.map&&this.map.isTexture&&(t.map=this.map.toJSON(i).uuid),this.matcap&&this.matcap.isTexture&&(t.matcap=this.matcap.toJSON(i).uuid),this.alphaMap&&this.alphaMap.isTexture&&(t.alphaMap=this.alphaMap.toJSON(i).uuid),this.lightMap&&this.lightMap.isTexture&&(t.lightMap=this.lightMap.toJSON(i).uuid,t.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(t.aoMap=this.aoMap.toJSON(i).uuid,t.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(t.bumpMap=this.bumpMap.toJSON(i).uuid,t.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(t.normalMap=this.normalMap.toJSON(i).uuid,t.normalMapType=this.normalMapType,t.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(t.displacementMap=this.displacementMap.toJSON(i).uuid,t.displacementScale=this.displacementScale,t.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(t.roughnessMap=this.roughnessMap.toJSON(i).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(t.metalnessMap=this.metalnessMap.toJSON(i).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(t.emissiveMap=this.emissiveMap.toJSON(i).uuid),this.specularMap&&this.specularMap.isTexture&&(t.specularMap=this.specularMap.toJSON(i).uuid),this.envMap&&this.envMap.isTexture&&(t.envMap=this.envMap.toJSON(i).uuid,this.combine!==void 0&&(t.combine=this.combine)),this.envMapIntensity!==void 0&&(t.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(t.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(t.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(t.gradientMap=this.gradientMap.toJSON(i).uuid),this.size!==void 0&&(t.size=this.size),this.shadowSide!==null&&(t.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(t.sizeAttenuation=this.sizeAttenuation),this.blending!==Mn&&(t.blending=this.blending),this.side!==wn&&(t.side=this.side),this.vertexColors&&(t.vertexColors=!0),this.opacity<1&&(t.opacity=this.opacity),this.transparent===!0&&(t.transparent=this.transparent),t.depthFunc=this.depthFunc,t.depthTest=this.depthTest,t.depthWrite=this.depthWrite,t.colorWrite=this.colorWrite,t.stencilWrite=this.stencilWrite,t.stencilWriteMask=this.stencilWriteMask,t.stencilFunc=this.stencilFunc,t.stencilRef=this.stencilRef,t.stencilFuncMask=this.stencilFuncMask,t.stencilFail=this.stencilFail,t.stencilZFail=this.stencilZFail,t.stencilZPass=this.stencilZPass,this.rotation&&this.rotation!==0&&(t.rotation=this.rotation),this.polygonOffset===!0&&(t.polygonOffset=!0),this.polygonOffsetFactor!==0&&(t.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(t.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth&&this.linewidth!==1&&(t.linewidth=this.linewidth),this.dashSize!==void 0&&(t.dashSize=this.dashSize),this.gapSize!==void 0&&(t.gapSize=this.gapSize),this.scale!==void 0&&(t.scale=this.scale),this.dithering===!0&&(t.dithering=!0),this.alphaTest>0&&(t.alphaTest=this.alphaTest),this.alphaToCoverage===!0&&(t.alphaToCoverage=this.alphaToCoverage),this.premultipliedAlpha===!0&&(t.premultipliedAlpha=this.premultipliedAlpha),this.wireframe===!0&&(t.wireframe=this.wireframe),this.wireframeLinewidth>1&&(t.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(t.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(t.wireframeLinejoin=this.wireframeLinejoin),this.morphTargets===!0&&(t.morphTargets=!0),this.morphNormals===!0&&(t.morphNormals=!0),this.skinning===!0&&(t.skinning=!0),this.flatShading===!0&&(t.flatShading=this.flatShading),this.visible===!1&&(t.visible=!1),this.toneMapped===!1&&(t.toneMapped=!1),JSON.stringify(this.userData)!=="{}"&&(t.userData=this.userData);function n(r){let o=[];for(let a in r){let s=r[a];delete s.metadata,o.push(s)}return o}if(e){let r=n(i.textures),o=n(i.images);r.length>0&&(t.textures=r),o.length>0&&(t.images=o)}return t},clone:function(){return new this.constructor().copy(this)},copy:function(i){this.name=i.name,this.fog=i.fog,this.blending=i.blending,this.side=i.side,this.vertexColors=i.vertexColors,this.opacity=i.opacity,this.transparent=i.transparent,this.blendSrc=i.blendSrc,this.blendDst=i.blendDst,this.blendEquation=i.blendEquation,this.blendSrcAlpha=i.blendSrcAlpha,this.blendDstAlpha=i.blendDstAlpha,this.blendEquationAlpha=i.blendEquationAlpha,this.depthFunc=i.depthFunc,this.depthTest=i.depthTest,this.depthWrite=i.depthWrite,this.stencilWriteMask=i.stencilWriteMask,this.stencilFunc=i.stencilFunc,this.stencilRef=i.stencilRef,this.stencilFuncMask=i.stencilFuncMask,this.stencilFail=i.stencilFail,this.stencilZFail=i.stencilZFail,this.stencilZPass=i.stencilZPass,this.stencilWrite=i.stencilWrite;let e=i.clippingPlanes,t=null;if(e!==null){let n=e.length;t=new Array(n);for(let r=0;r!==n;++r)t[r]=e[r].clone()}return this.clippingPlanes=t,this.clipIntersection=i.clipIntersection,this.clipShadows=i.clipShadows,this.shadowSide=i.shadowSide,this.colorWrite=i.colorWrite,this.precision=i.precision,this.polygonOffset=i.polygonOffset,this.polygonOffsetFactor=i.polygonOffsetFactor,this.polygonOffsetUnits=i.polygonOffsetUnits,this.dithering=i.dithering,this.alphaTest=i.alphaTest,this.alphaToCoverage=i.alphaToCoverage,this.premultipliedAlpha=i.premultipliedAlpha,this.visible=i.visible,this.toneMapped=i.toneMapped,this.userData=JSON.parse(JSON.stringify(i.userData)),this},dispose:function(){this.dispatchEvent({type:"dispose"})}});Object.defineProperty(Tt.prototype,"needsUpdate",{set:function(i){i===!0&&this.version++}});var zs={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},St={h:0,s:0,l:0},er={h:0,s:0,l:0};function go(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}function vo(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function xo(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var me=class{constructor(e,t,n){return t===void 0&&n===void 0?this.set(e):this.setRGB(e,t,n)}set(e){return e&&e.isColor?this.copy(e):typeof e=="number"?this.setHex(e):typeof e=="string"&&this.setStyle(e),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,this}setRGB(e,t,n){return this.r=e,this.g=t,this.b=n,this}setHSL(e,t,n){if(e=Ts(e,1),t=ot(t,0,1),n=ot(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=go(o,r,e+1/3),this.g=go(o,r,e),this.b=go(o,r,e-1/3)}return this}setStyle(e){function t(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let n;if(n=/^((?:rgb|hsl)a?)\(([^\)]*)\)/.exec(e)){let r,o=n[1],a=n[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return this.r=Math.min(255,parseInt(r[1],10))/255,this.g=Math.min(255,parseInt(r[2],10))/255,this.b=Math.min(255,parseInt(r[3],10))/255,t(r[4]),this;if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return this.r=Math.min(100,parseInt(r[1],10))/100,this.g=Math.min(100,parseInt(r[2],10))/100,this.b=Math.min(100,parseInt(r[3],10))/100,t(r[4]),this;break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a)){let s=parseFloat(r[1])/360,l=parseInt(r[2],10)/100,h=parseInt(r[3],10)/100;return t(r[4]),this.setHSL(s,l,h)}break}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=n[1],o=r.length;if(o===3)return this.r=parseInt(r.charAt(0)+r.charAt(0),16)/255,this.g=parseInt(r.charAt(1)+r.charAt(1),16)/255,this.b=parseInt(r.charAt(2)+r.charAt(2),16)/255,this;if(o===6)return this.r=parseInt(r.charAt(0)+r.charAt(1),16)/255,this.g=parseInt(r.charAt(2)+r.charAt(3),16)/255,this.b=parseInt(r.charAt(4)+r.charAt(5),16)/255,this}return e&&e.length>0?this.setColorName(e):this}setColorName(e){let t=zs[e.toLowerCase()];return t!==void 0?this.setHex(t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copyGammaToLinear(e,t=2){return this.r=Math.pow(e.r,t),this.g=Math.pow(e.g,t),this.b=Math.pow(e.b,t),this}copyLinearToGamma(e,t=2){let n=t>0?1/t:1;return this.r=Math.pow(e.r,n),this.g=Math.pow(e.g,n),this.b=Math.pow(e.b,n),this}convertGammaToLinear(e){return this.copyGammaToLinear(this,e),this}convertLinearToGamma(e){return this.copyLinearToGamma(this,e),this}copySRGBToLinear(e){return this.r=vo(e.r),this.g=vo(e.g),this.b=vo(e.b),this}copyLinearToSRGB(e){return this.r=xo(e.r),this.g=xo(e.g),this.b=xo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(){return this.r*255<<16^this.g*255<<8^this.b*255<<0}getHexString(){return("000000"+this.getHex().toString(16)).slice(-6)}getHSL(e){e===void 0&&(console.warn("THREE.Color: .getHSL() target is now required"),e={h:0,s:0,l:0});let t=this.r,n=this.g,r=this.b,o=Math.max(t,n,r),a=Math.min(t,n,r),s,l,h=(a+o)/2;if(a===o)s=0,l=0;else{let f=o-a;switch(l=h<=.5?f/(o+a):f/(2-o-a),o){case t:s=(n-r)/f+(n<r?6:0);break;case n:s=(r-t)/f+2;break;case r:s=(t-n)/f+4;break}s/=6}return e.h=s,e.s=l,e.l=h,e}getStyle(){return"rgb("+(this.r*255|0)+","+(this.g*255|0)+","+(this.b*255|0)+")"}offsetHSL(e,t,n){return this.getHSL(St),St.h+=e,St.s+=t,St.l+=n,this.setHSL(St.h,St.s,St.l),this}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(St),e.getHSL(er);let n=Xi(St.h,er.h,t),r=Xi(St.s,er.s,t),o=Xi(St.l,er.l,t);return this.setHSL(n,r,o),this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),e.normalized===!0&&(this.r/=255,this.g/=255,this.b/=255),this}toJSON(){return this.getHex()}};me.NAMES=zs;me.prototype.isColor=!0;me.prototype.r=1;me.prototype.g=1;me.prototype.b=1;var wi=class extends Tt{constructor(e){super(),this.type="MeshBasicMaterial",this.color=new me(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Gi,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.skinning=!1,this.morphTargets=!1,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.skinning=e.skinning,this.morphTargets=e.morphTargets,this}};wi.prototype.isMeshBasicMaterial=!0;var Ie=new T,tr=new fe,He=class{constructor(e,t,n){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n===!0,this.usage=gi,this.updateRange={offset:0,count:-1},this.version=0,this.onUploadCallback=function(){}}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,o=this.itemSize;r<o;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}copyColorsArray(e){let t=this.array,n=0;for(let r=0,o=e.length;r<o;r++){let a=e[r];a===void 0&&(console.warn("THREE.BufferAttribute.copyColorsArray(): color is undefined",r),a=new me),t[n++]=a.r,t[n++]=a.g,t[n++]=a.b}return this}copyVector2sArray(e){let t=this.array,n=0;for(let r=0,o=e.length;r<o;r++){let a=e[r];a===void 0&&(console.warn("THREE.BufferAttribute.copyVector2sArray(): vector is undefined",r),a=new fe),t[n++]=a.x,t[n++]=a.y}return this}copyVector3sArray(e){let t=this.array,n=0;for(let r=0,o=e.length;r<o;r++){let a=e[r];a===void 0&&(console.warn("THREE.BufferAttribute.copyVector3sArray(): vector is undefined",r),a=new T),t[n++]=a.x,t[n++]=a.y,t[n++]=a.z}return this}copyVector4sArray(e){let t=this.array,n=0;for(let r=0,o=e.length;r<o;r++){let a=e[r];a===void 0&&(console.warn("THREE.BufferAttribute.copyVector4sArray(): vector is undefined",r),a=new Pe),t[n++]=a.x,t[n++]=a.y,t[n++]=a.z,t[n++]=a.w}return this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)tr.fromBufferAttribute(this,t),tr.applyMatrix3(e),this.setXY(t,tr.x,tr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ie.fromBufferAttribute(this,t),Ie.applyMatrix3(e),this.setXYZ(t,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ie.x=this.getX(t),Ie.y=this.getY(t),Ie.z=this.getZ(t),Ie.applyMatrix4(e),this.setXYZ(t,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ie.x=this.getX(t),Ie.y=this.getY(t),Ie.z=this.getZ(t),Ie.applyNormalMatrix(e),this.setXYZ(t,Ie.x,Ie.y,Ie.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ie.x=this.getX(t),Ie.y=this.getY(t),Ie.z=this.getZ(t),Ie.transformDirection(e),this.setXYZ(t,Ie.x,Ie.y,Ie.z);return this}set(e,t=0){return this.array.set(e,t),this}getX(e){return this.array[e*this.itemSize]}setX(e,t){return this.array[e*this.itemSize]=t,this}getY(e){return this.array[e*this.itemSize+1]}setY(e,t){return this.array[e*this.itemSize+1]=t,this}getZ(e){return this.array[e*this.itemSize+2]}setZ(e,t){return this.array[e*this.itemSize+2]=t,this}getW(e){return this.array[e*this.itemSize+3]}setW(e,t){return this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,o){return e*=this.itemSize,this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=o,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.prototype.slice.call(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==gi&&(e.usage=this.usage),(this.updateRange.offset!==0||this.updateRange.count!==-1)&&(e.updateRange=this.updateRange),e}};He.prototype.isBufferAttribute=!0;var Yn=class extends He{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var jn=class extends He{constructor(e,t,n){super(new Uint32Array(e),t,n)}},_o=class extends He{constructor(e,t,n){super(new Uint16Array(e),t,n)}};_o.prototype.isFloat16BufferAttribute=!0;var vt=class extends He{constructor(e,t,n){super(new Float32Array(e),t,n)}};function nr(i){if(i.length===0)return-1/0;let e=i[0];for(let t=1,n=i.length;t<n;++t)i[t]>e&&(e=i[t]);return e}var qd=0,Dt=new Ae,yo=new je,Zn=new T,ht=new Mt,Mi=new Mt,Xe=new T,Ke=class i extends rt{constructor(){super(),Object.defineProperty(this,"id",{value:qd++}),this.uuid=lt(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(nr(e)>65535?jn:Yn)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let o=new Ve().getNormalMatrix(e);n.applyNormalMatrix(o),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}rotateX(e){return Dt.makeRotationX(e),this.applyMatrix4(Dt),this}rotateY(e){return Dt.makeRotationY(e),this.applyMatrix4(Dt),this}rotateZ(e){return Dt.makeRotationZ(e),this.applyMatrix4(Dt),this}translate(e,t,n){return Dt.makeTranslation(e,t,n),this.applyMatrix4(Dt),this}scale(e,t,n){return Dt.makeScale(e,t,n),this.applyMatrix4(Dt),this}lookAt(e){return yo.lookAt(e),yo.updateMatrix(),this.applyMatrix4(yo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Zn).negate(),this.translate(Zn.x,Zn.y,Zn.z),this}setFromPoints(e){let t=[];for(let n=0,r=e.length;n<r;n++){let o=e[n];t.push(o.x,o.y,o.z||0)}return this.setAttribute("position",new vt(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Mt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new T(-1/0,-1/0,-1/0),new T(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){let o=t[n];ht.setFromBufferAttribute(o),this.morphTargetsRelative?(Xe.addVectors(this.boundingBox.min,ht.min),this.boundingBox.expandByPoint(Xe),Xe.addVectors(this.boundingBox.max,ht.max),this.boundingBox.expandByPoint(Xe)):(this.boundingBox.expandByPoint(ht.min),this.boundingBox.expandByPoint(ht.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new sn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new T,1/0);return}if(e){let n=this.boundingSphere.center;if(ht.setFromBufferAttribute(e),t)for(let o=0,a=t.length;o<a;o++){let s=t[o];Mi.setFromBufferAttribute(s),this.morphTargetsRelative?(Xe.addVectors(ht.min,Mi.min),ht.expandByPoint(Xe),Xe.addVectors(ht.max,Mi.max),ht.expandByPoint(Xe)):(ht.expandByPoint(Mi.min),ht.expandByPoint(Mi.max))}ht.getCenter(n);let r=0;for(let o=0,a=e.count;o<a;o++)Xe.fromBufferAttribute(e,o),r=Math.max(r,n.distanceToSquared(Xe));if(t)for(let o=0,a=t.length;o<a;o++){let s=t[o],l=this.morphTargetsRelative;for(let h=0,f=s.count;h<f;h++)Xe.fromBufferAttribute(s,h),l&&(Zn.fromBufferAttribute(e,h),Xe.add(Zn)),r=Math.max(r,n.distanceToSquared(Xe))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeFaceNormals(){}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.array,r=t.position.array,o=t.normal.array,a=t.uv.array,s=r.length/3;t.tangent===void 0&&this.setAttribute("tangent",new He(new Float32Array(4*s),4));let l=t.tangent.array,h=[],f=[];for(let B=0;B<s;B++)h[B]=new T,f[B]=new T;let d=new T,c=new T,p=new T,g=new fe,v=new fe,x=new fe,m=new T,u=new T;function D(B,H,G){d.fromArray(r,B*3),c.fromArray(r,H*3),p.fromArray(r,G*3),g.fromArray(a,B*2),v.fromArray(a,H*2),x.fromArray(a,G*2),c.sub(d),p.sub(d),v.sub(g),x.sub(g);let S=1/(v.x*x.y-x.x*v.y);isFinite(S)&&(m.copy(c).multiplyScalar(x.y).addScaledVector(p,-v.y).multiplyScalar(S),u.copy(p).multiplyScalar(v.x).addScaledVector(c,-x.x).multiplyScalar(S),h[B].add(m),h[H].add(m),h[G].add(m),f[B].add(u),f[H].add(u),f[G].add(u))}let I=this.groups;I.length===0&&(I=[{start:0,count:n.length}]);for(let B=0,H=I.length;B<H;++B){let G=I[B],S=G.start,F=G.count;for(let N=S,A=S+F;N<A;N+=3)D(n[N+0],n[N+1],n[N+2])}let L=new T,_=new T,P=new T,z=new T;function O(B){P.fromArray(o,B*3),z.copy(P);let H=h[B];L.copy(H),L.sub(P.multiplyScalar(P.dot(H))).normalize(),_.crossVectors(z,H);let S=_.dot(f[B])<0?-1:1;l[B*4]=L.x,l[B*4+1]=L.y,l[B*4+2]=L.z,l[B*4+3]=S}for(let B=0,H=I.length;B<H;++B){let G=I[B],S=G.start,F=G.count;for(let N=S,A=S+F;N<A;N+=3)O(n[N+0]),O(n[N+1]),O(n[N+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new He(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let c=0,p=n.count;c<p;c++)n.setXYZ(c,0,0,0);let r=new T,o=new T,a=new T,s=new T,l=new T,h=new T,f=new T,d=new T;if(e)for(let c=0,p=e.count;c<p;c+=3){let g=e.getX(c+0),v=e.getX(c+1),x=e.getX(c+2);r.fromBufferAttribute(t,g),o.fromBufferAttribute(t,v),a.fromBufferAttribute(t,x),f.subVectors(a,o),d.subVectors(r,o),f.cross(d),s.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),h.fromBufferAttribute(n,x),s.add(f),l.add(f),h.add(f),n.setXYZ(g,s.x,s.y,s.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(x,h.x,h.y,h.z)}else for(let c=0,p=t.count;c<p;c+=3)r.fromBufferAttribute(t,c+0),o.fromBufferAttribute(t,c+1),a.fromBufferAttribute(t,c+2),f.subVectors(a,o),d.subVectors(r,o),f.cross(d),n.setXYZ(c+0,f.x,f.y,f.z),n.setXYZ(c+1,f.x,f.y,f.z),n.setXYZ(c+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}merge(e,t){if(!(e&&e.isBufferGeometry)){console.error("THREE.BufferGeometry.merge(): geometry not an instance of THREE.BufferGeometry.",e);return}t===void 0&&(t=0,console.warn("THREE.BufferGeometry.merge(): Overwriting original geometry, starting at offset=0. Use BufferGeometryUtils.mergeBufferGeometries() for lossless merge."));let n=this.attributes;for(let r in n){if(e.attributes[r]===void 0)continue;let a=n[r].array,s=e.attributes[r],l=s.array,h=s.itemSize*t,f=Math.min(l.length,a.length-h);for(let d=0,c=h;d<f;d++,c++)a[c]=l[d]}return this}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Xe.fromBufferAttribute(e,t),Xe.normalize(),e.setXYZ(t,Xe.x,Xe.y,Xe.z)}toNonIndexed(){function e(s,l){let h=s.array,f=s.itemSize,d=s.normalized,c=new h.constructor(l.length*f),p=0,g=0;for(let v=0,x=l.length;v<x;v++){p=l[v]*f;for(let m=0;m<f;m++)c[g++]=h[p++]}return new He(c,f,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,r=this.attributes;for(let s in r){let l=r[s],h=e(l,n);t.setAttribute(s,h)}let o=this.morphAttributes;for(let s in o){let l=[],h=o[s];for(let f=0,d=h.length;f<d;f++){let c=h[f],p=e(c,n);l.push(p)}t.morphAttributes[s]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let s=0,l=a.length;s<l;s++){let h=a[s];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){let e={metadata:{version:4.5,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let h in l)l[h]!==void 0&&(e[h]=l[h]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let h=n[l];e.data.attributes[l]=h.toJSON(e.data)}let r={},o=!1;for(let l in this.morphAttributes){let h=this.morphAttributes[l],f=[];for(let d=0,c=h.length;d<c;d++){let p=h[d];f.push(p.toJSON(e.data))}f.length>0&&(r[l]=f,o=!0)}o&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let s=this.boundingSphere;return s!==null&&(e.data.boundingSphere={center:s.center.toArray(),radius:s.radius}),e}clone(){return new i().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let h in r){let f=r[h];this.setAttribute(h,f.clone(t))}let o=e.morphAttributes;for(let h in o){let f=[],d=o[h];for(let c=0,p=d.length;c<p;c++)f.push(d[c].clone(t));this.morphAttributes[h]=f}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let h=0,f=a.length;h<f;h++){let d=a[h];this.addGroup(d.start,d.count,d.materialIndex)}let s=e.boundingBox;s!==null&&(this.boundingBox=s.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}};Ke.prototype.isBufferGeometry=!0;var Bs=new Ae,Jn=new An,wo=new sn,hn=new T,dn=new T,fn=new T,Mo=new T,Eo=new T,bo=new T,ir=new T,rr=new T,or=new T,ar=new fe,sr=new fe,lr=new fe,To=new T,cr=new T,dt=class extends je{constructor(e=new Ke,t=new wi){super(),this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e){return super.copy(e),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry;if(e.isBufferGeometry){let t=e.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,a=r.length;o<a;o++){let s=r[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[s]=o}}}}else{let t=e.morphTargets;t!==void 0&&t.length>0&&console.error("THREE.Mesh.updateMorphTargets() no longer supports THREE.Geometry. Use THREE.BufferGeometry instead.")}}raycast(e,t){let n=this.geometry,r=this.material,o=this.matrixWorld;if(r===void 0||(n.boundingSphere===null&&n.computeBoundingSphere(),wo.copy(n.boundingSphere),wo.applyMatrix4(o),e.ray.intersectsSphere(wo)===!1)||(Bs.copy(o).invert(),Jn.copy(e.ray).applyMatrix4(Bs),n.boundingBox!==null&&Jn.intersectsBox(n.boundingBox)===!1))return;let a;if(n.isBufferGeometry){let s=n.index,l=n.attributes.position,h=n.morphAttributes.position,f=n.morphTargetsRelative,d=n.attributes.uv,c=n.attributes.uv2,p=n.groups,g=n.drawRange;if(s!==null)if(Array.isArray(r))for(let v=0,x=p.length;v<x;v++){let m=p[v],u=r[m.materialIndex],D=Math.max(m.start,g.start),I=Math.min(m.start+m.count,g.start+g.count);for(let L=D,_=I;L<_;L+=3){let P=s.getX(L),z=s.getX(L+1),O=s.getX(L+2);a=hr(this,u,e,Jn,l,h,f,d,c,P,z,O),a&&(a.faceIndex=Math.floor(L/3),a.face.materialIndex=m.materialIndex,t.push(a))}}else{let v=Math.max(0,g.start),x=Math.min(s.count,g.start+g.count);for(let m=v,u=x;m<u;m+=3){let D=s.getX(m),I=s.getX(m+1),L=s.getX(m+2);a=hr(this,r,e,Jn,l,h,f,d,c,D,I,L),a&&(a.faceIndex=Math.floor(m/3),t.push(a))}}else if(l!==void 0)if(Array.isArray(r))for(let v=0,x=p.length;v<x;v++){let m=p[v],u=r[m.materialIndex],D=Math.max(m.start,g.start),I=Math.min(m.start+m.count,g.start+g.count);for(let L=D,_=I;L<_;L+=3){let P=L,z=L+1,O=L+2;a=hr(this,u,e,Jn,l,h,f,d,c,P,z,O),a&&(a.faceIndex=Math.floor(L/3),a.face.materialIndex=m.materialIndex,t.push(a))}}else{let v=Math.max(0,g.start),x=Math.min(l.count,g.start+g.count);for(let m=v,u=x;m<u;m+=3){let D=m,I=m+1,L=m+2;a=hr(this,r,e,Jn,l,h,f,d,c,D,I,L),a&&(a.faceIndex=Math.floor(m/3),t.push(a))}}}else n.isGeometry&&console.error("THREE.Mesh.raycast() no longer supports THREE.Geometry. Use THREE.BufferGeometry instead.")}};dt.prototype.isMesh=!0;function Yd(i,e,t,n,r,o,a,s){let l;if(e.side===De?l=n.intersectTriangle(a,o,r,!0,s):l=n.intersectTriangle(r,o,a,e.side!==Ct,s),l===null)return null;cr.copy(s),cr.applyMatrix4(i.matrixWorld);let h=t.ray.origin.distanceTo(cr);return h<t.near||h>t.far?null:{distance:h,point:cr.clone(),object:i}}function hr(i,e,t,n,r,o,a,s,l,h,f,d){hn.fromBufferAttribute(r,h),dn.fromBufferAttribute(r,f),fn.fromBufferAttribute(r,d);let c=i.morphTargetInfluences;if(e.morphTargets&&o&&c){ir.set(0,0,0),rr.set(0,0,0),or.set(0,0,0);for(let g=0,v=o.length;g<v;g++){let x=c[g],m=o[g];x!==0&&(Mo.fromBufferAttribute(m,h),Eo.fromBufferAttribute(m,f),bo.fromBufferAttribute(m,d),a?(ir.addScaledVector(Mo,x),rr.addScaledVector(Eo,x),or.addScaledVector(bo,x)):(ir.addScaledVector(Mo.sub(hn),x),rr.addScaledVector(Eo.sub(dn),x),or.addScaledVector(bo.sub(fn),x)))}hn.add(ir),dn.add(rr),fn.add(or)}i.isSkinnedMesh&&e.skinning&&(i.boneTransform(h,hn),i.boneTransform(f,dn),i.boneTransform(d,fn));let p=Yd(i,e,t,n,hn,dn,fn,To);if(p){s&&(ar.fromBufferAttribute(s,h),sr.fromBufferAttribute(s,f),lr.fromBufferAttribute(s,d),p.uv=qn.getUV(To,hn,dn,fn,ar,sr,lr,new fe)),l&&(ar.fromBufferAttribute(l,h),sr.fromBufferAttribute(l,f),lr.fromBufferAttribute(l,d),p.uv2=qn.getUV(To,hn,dn,fn,ar,sr,lr,new fe));let g={a:h,b:f,c:d,normal:new T,materialIndex:0};qn.getNormal(hn,dn,fn,g.normal),p.face=g}return p}var Kn=class extends Ke{constructor(e=1,t=1,n=1,r=1,o=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:o,depthSegments:a};let s=this;r=Math.floor(r),o=Math.floor(o),a=Math.floor(a);let l=[],h=[],f=[],d=[],c=0,p=0;g("z","y","x",-1,-1,n,t,e,a,o,0),g("z","y","x",1,-1,n,t,-e,a,o,1),g("x","z","y",1,1,e,n,t,r,a,2),g("x","z","y",1,-1,e,n,-t,r,a,3),g("x","y","z",1,-1,e,t,n,r,o,4),g("x","y","z",-1,-1,e,t,-n,r,o,5),this.setIndex(l),this.setAttribute("position",new vt(h,3)),this.setAttribute("normal",new vt(f,3)),this.setAttribute("uv",new vt(d,2));function g(v,x,m,u,D,I,L,_,P,z,O){let B=I/P,H=L/z,G=I/2,S=L/2,F=_/2,N=P+1,A=z+1,W=0,Z=0,j=new T;for(let te=0;te<A;te++){let ne=te*H-S;for(let se=0;se<N;se++){let le=se*B-G;j[v]=le*u,j[x]=ne*D,j[m]=F,h.push(j.x,j.y,j.z),j[v]=0,j[x]=0,j[m]=_>0?1:-1,f.push(j.x,j.y,j.z),d.push(se/P),d.push(1-te/z),W+=1}}for(let te=0;te<z;te++)for(let ne=0;ne<P;ne++){let se=c+ne+N*te,le=c+ne+N*(te+1),C=c+(ne+1)+N*(te+1),be=c+(ne+1)+N*te;l.push(se,le,be),l.push(le,C,be),Z+=6}s.addGroup(p,Z,O),p+=Z,c+=W}}};function qt(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let r=i[t][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?e[t][n]=r.clone():Array.isArray(r)?e[t][n]=r.slice():e[t][n]=r}}return e}function Ze(i){let e={};for(let t=0;t<i.length;t++){let n=qt(i[t]);for(let r in n)e[r]=n[r]}return e}var Vs={clone:qt,merge:Ze};var Gs=`
void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;var ks=`
void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}
`;var xt=class extends Tt{constructor(e){super(),this.type="ShaderMaterial",this.defines={},this.uniforms={},this.vertexShader=Gs,this.fragmentShader=ks,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.skinning=!1,this.morphTargets=!1,this.morphNormals=!1,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv2:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&(e.attributes!==void 0&&console.error("THREE.ShaderMaterial: attributes should now be defined in THREE.BufferGeometry instead."),this.setValues(e))}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=qt(e.uniforms),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.lights=e.lights,this.clipping=e.clipping,this.skinning=e.skinning,this.morphTargets=e.morphTargets,this.morphNormals=e.morphNormals,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader;let n={};for(let r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}};xt.prototype.isShaderMaterial=!0;var Ln=class extends je{constructor(){super(),this.type="Camera",this.matrixWorldInverse=new Ae,this.projectionMatrix=new Ae,this.projectionMatrixInverse=new Ae}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this}getWorldDirection(e){e===void 0&&(console.warn("THREE.Camera: .getWorldDirection() target is now required"),e=new T),this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(-t[8],-t[9],-t[10]).normalize()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}};Ln.prototype.isCamera=!0;var qe=class extends Ln{constructor(e=50,t=1,n=.1,r=2e3){super(),this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=$r*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Hi*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return $r*2*Math.atan(Math.tan(Hi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,r,o,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=o,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Hi*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,o=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,h=a.fullHeight;o+=a.offsetX*r/l,t-=a.offsetY*n/h,r*=a.width/l,n*=a.height/h}let s=this.filmOffset;s!==0&&(o+=e*s/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+r,t,t-n,e,this.far),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};qe.prototype.isPerspectiveCamera=!0;var Qn=90,$n=1,dr=class extends je{constructor(e,t,n){if(super(),this.type="CubeCamera",n.isWebGLCubeRenderTarget!==!0){console.error("THREE.CubeCamera: The constructor now expects an instance of WebGLCubeRenderTarget as third parameter.");return}this.renderTarget=n;let r=new qe(Qn,$n,e,t);r.layers=this.layers,r.up.set(0,-1,0),r.lookAt(new T(1,0,0)),this.add(r);let o=new qe(Qn,$n,e,t);o.layers=this.layers,o.up.set(0,-1,0),o.lookAt(new T(-1,0,0)),this.add(o);let a=new qe(Qn,$n,e,t);a.layers=this.layers,a.up.set(0,0,1),a.lookAt(new T(0,1,0)),this.add(a);let s=new qe(Qn,$n,e,t);s.layers=this.layers,s.up.set(0,0,-1),s.lookAt(new T(0,-1,0)),this.add(s);let l=new qe(Qn,$n,e,t);l.layers=this.layers,l.up.set(0,-1,0),l.lookAt(new T(0,0,1)),this.add(l);let h=new qe(Qn,$n,e,t);h.layers=this.layers,h.up.set(0,-1,0),h.lookAt(new T(0,0,-1)),this.add(h)}update(e,t){this.parent===null&&this.updateMatrixWorld();let n=this.renderTarget,[r,o,a,s,l,h]=this.children,f=e.xr.enabled,d=e.getRenderTarget();e.xr.enabled=!1;let c=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0),e.render(t,r),e.setRenderTarget(n,1),e.render(t,o),e.setRenderTarget(n,2),e.render(t,a),e.setRenderTarget(n,3),e.render(t,s),e.setRenderTarget(n,4),e.render(t,l),n.texture.generateMipmaps=c,e.setRenderTarget(n,5),e.render(t,h),e.setRenderTarget(d),e.xr.enabled=f}};var Cn=class extends We{constructor(e,t,n,r,o,a,s,l,h,f){e=e!==void 0?e:[],t=t!==void 0?t:Fn,s=s!==void 0?s:tn,super(e,t,n,r,o,a,s,l,h,f),this._needsFlipEnvMap=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};Cn.prototype.isCubeTexture=!0;var Ei=class extends tt{constructor(e,t,n){Number.isInteger(t)&&(console.warn("THREE.WebGLCubeRenderTarget: constructor signature is now WebGLCubeRenderTarget( size, options )"),t=n),super(e,e,t),t=t||{},this.texture=new Cn(void 0,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.encoding),this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Oe,this.texture._needsFlipEnvMap=!1}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.format=ke,this.texture.encoding=t.encoding,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Kn(5,5,5),o=new xt({name:"CubemapFromEquirect",uniforms:qt(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:De,blending:It});o.uniforms.tEquirect.value=t;let a=new dt(r,o),s=t.minFilter;return t.minFilter===Qt&&(t.minFilter=Oe),new dr(1,10,this).update(e,a),t.minFilter=s,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let o=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,r);e.setRenderTarget(o)}};Ei.prototype.isWebGLCubeRenderTarget=!0;var Yt=class extends We{constructor(e,t,n,r,o,a,s,l,h,f,d,c){super(null,a,s,l,h,f,r,o,d,c),this.image={data:e||null,width:t||1,height:n||1},this.magFilter=h!==void 0?h:Ne,this.minFilter=f!==void 0?f:Ne,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.needsUpdate=!0}};Yt.prototype.isDataTexture=!0;var ei=new sn,fr=new T,Pt=class{constructor(e=new at,t=new at,n=new at,r=new at,o=new at,a=new at){this.planes=[e,t,n,r,o,a]}set(e,t,n,r,o,a){let s=this.planes;return s[0].copy(e),s[1].copy(t),s[2].copy(n),s[3].copy(r),s[4].copy(o),s[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e){let t=this.planes,n=e.elements,r=n[0],o=n[1],a=n[2],s=n[3],l=n[4],h=n[5],f=n[6],d=n[7],c=n[8],p=n[9],g=n[10],v=n[11],x=n[12],m=n[13],u=n[14],D=n[15];return t[0].setComponents(s-r,d-l,v-c,D-x).normalize(),t[1].setComponents(s+r,d+l,v+c,D+x).normalize(),t[2].setComponents(s+o,d+h,v+p,D+m).normalize(),t[3].setComponents(s-o,d-h,v-p,D-m).normalize(),t[4].setComponents(s-a,d-f,v-g,D-u).normalize(),t[5].setComponents(s+a,d+f,v+g,D+u).normalize(),this}intersectsObject(e){let t=e.geometry;return t.boundingSphere===null&&t.computeBoundingSphere(),ei.copy(t.boundingSphere).applyMatrix4(e.matrixWorld),this.intersectsSphere(ei)}intersectsSprite(e){return ei.center.set(0,0,0),ei.radius=.7071067811865476,ei.applyMatrix4(e.matrixWorld),this.intersectsSphere(ei)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let o=0;o<6;o++)if(t[o].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(fr.x=r.normal.x>0?e.max.x:e.min.x,fr.y=r.normal.y>0?e.max.y:e.min.y,fr.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(fr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function ur(){let i=null,e=!1,t=null,n=null;function r(o,a){t(o,a),n=i.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(o){t=o},setContext:function(o){i=o}}}function Ws(i,e){let t=e.isWebGL2,n=new WeakMap;function r(h,f){let d=h.array,c=h.usage,p=i.createBuffer();i.bindBuffer(f,p),i.bufferData(f,d,c),h.onUploadCallback();let g=i.FLOAT;return d instanceof Float32Array?g=i.FLOAT:d instanceof Float64Array?console.warn("THREE.WebGLAttributes: Unsupported data buffer format: Float64Array."):d instanceof Uint16Array?h.isFloat16BufferAttribute?t?g=i.HALF_FLOAT:console.warn("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2."):g=i.UNSIGNED_SHORT:d instanceof Int16Array?g=i.SHORT:d instanceof Uint32Array?g=i.UNSIGNED_INT:d instanceof Int32Array?g=i.INT:d instanceof Int8Array?g=i.BYTE:d instanceof Uint8Array&&(g=i.UNSIGNED_BYTE),{buffer:p,type:g,bytesPerElement:d.BYTES_PER_ELEMENT,version:h.version}}function o(h,f,d){let c=f.array,p=f.updateRange;i.bindBuffer(d,h),p.count===-1?i.bufferSubData(d,0,c):(t?i.bufferSubData(d,p.offset*c.BYTES_PER_ELEMENT,c,p.offset,p.count):i.bufferSubData(d,p.offset*c.BYTES_PER_ELEMENT,c.subarray(p.offset,p.offset+p.count)),p.count=-1)}function a(h){return h.isInterleavedBufferAttribute&&(h=h.data),n.get(h)}function s(h){h.isInterleavedBufferAttribute&&(h=h.data);let f=n.get(h);f&&(i.deleteBuffer(f.buffer),n.delete(h))}function l(h,f){if(h.isGLBufferAttribute){let c=n.get(h);(!c||c.version<h.version)&&n.set(h,{buffer:h.buffer,type:h.type,bytesPerElement:h.elementSize,version:h.version});return}h.isInterleavedBufferAttribute&&(h=h.data);let d=n.get(h);d===void 0?n.set(h,r(h,f)):d.version<h.version&&(o(d.buffer,h,f),d.version=h.version)}return{get:a,remove:s,update:l}}var pr=class extends Ke{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let o=e/2,a=t/2,s=Math.floor(n),l=Math.floor(r),h=s+1,f=l+1,d=e/s,c=t/l,p=[],g=[],v=[],x=[];for(let m=0;m<f;m++){let u=m*c-a;for(let D=0;D<h;D++){let I=D*d-o;g.push(I,-u,0),v.push(0,0,1),x.push(D/s),x.push(1-m/l)}}for(let m=0;m<l;m++)for(let u=0;u<s;u++){let D=u+h*m,I=u+h*(m+1),L=u+1+h*(m+1),_=u+1+h*m;p.push(D,I,_),p.push(I,L,_)}this.setIndex(p),this.setAttribute("position",new vt(g,3)),this.setAttribute("normal",new vt(v,3)),this.setAttribute("uv",new vt(x,2))}};var Hs=`
#ifdef USE_ALPHAMAP

	diffuseColor.a *= texture2D( alphaMap, vUv ).g;

#endif
`;var Xs=`
#ifdef USE_ALPHAMAP

	uniform sampler2D alphaMap;

#endif
`;var qs=`
#ifdef ALPHATEST

	if ( diffuseColor.a < ALPHATEST ) discard;

#endif
`;var Ys=`
#ifdef USE_AOMAP

	// reads channel R, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	float ambientOcclusion = ( texture2D( aoMap, vUv2 ).r - 1.0 ) * aoMapIntensity + 1.0;

	reflectedLight.indirectDiffuse *= ambientOcclusion;

	#if defined( USE_ENVMAP ) && defined( STANDARD )

		float dotNV = saturate( dot( geometry.normal, geometry.viewDir ) );

		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.specularRoughness );

	#endif

#endif
`;var js=`
#ifdef USE_AOMAP

	uniform sampler2D aoMap;
	uniform float aoMapIntensity;

#endif
`;var Zs=`
vec3 transformed = vec3( position );
`;var Js=`
vec3 objectNormal = vec3( normal );

#ifdef USE_TANGENT

	vec3 objectTangent = vec3( tangent.xyz );

#endif
`;var Ks=`

// Analytical approximation of the DFG LUT, one half of the
// split-sum approximation used in indirect specular lighting.
// via 'environmentBRDF' from "Physically Based Shading on Mobile"
// https://www.unrealengine.com/blog/physically-based-shading-on-mobile - environmentBRDF for GGX on mobile
vec2 integrateSpecularBRDF( const in float dotNV, const in float roughness ) {
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );

	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );

	vec4 r = roughness * c0 + c1;

	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;

	return vec2( -1.04, 1.04 ) * a004 + r.zw;

}

float punctualLightIntensityToIrradianceFactor( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {

#if defined ( PHYSICALLY_CORRECT_LIGHTS )

	// based upon Frostbite 3 Moving to Physically-based Rendering
	// page 32, equation 26: E[window1]
	// https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
	// this is intended to be used on spot and point lights who are represented as luminous intensity
	// but who must be converted to luminous irradiance for surface lighting calculation
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );

	if( cutoffDistance > 0.0 ) {

		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );

	}

	return distanceFalloff;

#else

	if( cutoffDistance > 0.0 && decayExponent > 0.0 ) {

		return pow( saturate( -lightDistance / cutoffDistance + 1.0 ), decayExponent );

	}

	return 1.0;

#endif

}

vec3 BRDF_Diffuse_Lambert( const in vec3 diffuseColor ) {

	return RECIPROCAL_PI * diffuseColor;

} // validated

vec3 F_Schlick( const in vec3 specularColor, const in float dotLH ) {

	// Original approximation by Christophe Schlick '94
	// float fresnel = pow( 1.0 - dotLH, 5.0 );

	// Optimized variant (presented by Epic at SIGGRAPH '13)
	// https://cdn2.unrealengine.com/Resources/files/2013SiggraphPresentationsNotes-26915738.pdf
	float fresnel = exp2( ( -5.55473 * dotLH - 6.98316 ) * dotLH );

	return ( 1.0 - specularColor ) * fresnel + specularColor;

} // validated

vec3 F_Schlick_RoughnessDependent( const in vec3 F0, const in float dotNV, const in float roughness ) {

	// See F_Schlick
	float fresnel = exp2( ( -5.55473 * dotNV - 6.98316 ) * dotNV );
	vec3 Fr = max( vec3( 1.0 - roughness ), F0 ) - F0;

	return Fr * fresnel + F0;

}


// Microfacet Models for Refraction through Rough Surfaces - equation (34)
// http://graphicrants.blogspot.com/2013/08/specular-brdf-reference.html
// alpha is "roughness squared" in Disney\u2019s reparameterization
float G_GGX_Smith( const in float alpha, const in float dotNL, const in float dotNV ) {

	// geometry term (normalized) = G(l)\u22C5G(v) / 4(n\u22C5l)(n\u22C5v)
	// also see #12151

	float a2 = pow2( alpha );

	float gl = dotNL + sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	float gv = dotNV + sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );

	return 1.0 / ( gl * gv );

} // validated

// Moving Frostbite to Physically Based Rendering 3.0 - page 12, listing 2
// https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
float G_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {

	float a2 = pow2( alpha );

	// dotNL and dotNV are explicitly swapped. This is not a mistake.
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );

	return 0.5 / max( gv + gl, EPSILON );

}

// Microfacet Models for Refraction through Rough Surfaces - equation (33)
// http://graphicrants.blogspot.com/2013/08/specular-brdf-reference.html
// alpha is "roughness squared" in Disney\u2019s reparameterization
float D_GGX( const in float alpha, const in float dotNH ) {

	float a2 = pow2( alpha );

	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0; // avoid alpha = 0 with dotNH = 1

	return RECIPROCAL_PI * a2 / pow2( denom );

}

// GGX Distribution, Schlick Fresnel, GGX-Smith Visibility
vec3 BRDF_Specular_GGX( const in IncidentLight incidentLight, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float roughness ) {

	float alpha = pow2( roughness ); // UE4's roughness

	vec3 halfDir = normalize( incidentLight.direction + viewDir );

	float dotNL = saturate( dot( normal, incidentLight.direction ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotLH = saturate( dot( incidentLight.direction, halfDir ) );

	vec3 F = F_Schlick( specularColor, dotLH );

	float G = G_GGX_SmithCorrelated( alpha, dotNL, dotNV );

	float D = D_GGX( alpha, dotNH );

	return F * ( G * D );

} // validated

// Rect Area Light

// Real-Time Polygonal-Light Shading with Linearly Transformed Cosines
// by Eric Heitz, Jonathan Dupuy, Stephen Hill and David Neubelt
// code: https://github.com/selfshadow/ltc_code/

vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {

	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;

	float dotNV = saturate( dot( N, V ) );

	// texture parameterized by sqrt( GGX alpha ) and sqrt( 1 - cos( theta ) )
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );

	uv = uv * LUT_SCALE + LUT_BIAS;

	return uv;

}

float LTC_ClippedSphereFormFactor( const in vec3 f ) {

	// Real-Time Area Lighting: a Journey from Research to Production (p.102)
	// An approximation of the form factor of a horizon-clipped rectangle.

	float l = length( f );

	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );

}

vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {

	float x = dot( v1, v2 );

	float y = abs( x );

	// rational polynomial approximation to theta / sin( theta ) / 2PI
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;

	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;

	return cross( v1, v2 ) * theta_sintheta;

}

vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {

	// bail if point is on back side of plane of light
	// assumes ccw winding order of light vertices
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );

	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );

	// construct orthonormal basis around N
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 ); // negated from paper; possibly due to a different handedness of world coordinate system

	// compute transform
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );

	// transform rect
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );

	// project rect onto sphere
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );

	// calculate vector form factor
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );

	// adjust for horizon clipping
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );

/*
	// alternate method of adjusting for horizon clipping (see referece)
	// refactoring required
	float len = length( vectorFormFactor );
	float z = vectorFormFactor.z / len;

	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;

	// tabulated horizon-clipped sphere, apparently...
	vec2 uv = vec2( z * 0.5 + 0.5, len );
	uv = uv * LUT_SCALE + LUT_BIAS;

	float scale = texture2D( ltc_2, uv ).w;

	float result = len * scale;
*/

	return vec3( result );

}

// End Rect Area Light

// ref: https://www.unrealengine.com/blog/physically-based-shading-on-mobile - environmentBRDF for GGX on mobile
vec3 BRDF_Specular_GGX_Environment( const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float roughness ) {

	float dotNV = saturate( dot( normal, viewDir ) );

	vec2 brdf = integrateSpecularBRDF( dotNV, roughness );

	return specularColor * brdf.x + brdf.y;

} // validated

// Fdez-Ag\xFCera's "Multiple-Scattering Microfacet Model for Real-Time Image Based Lighting"
// Approximates multiscattering in order to preserve energy.
// http://www.jcgt.org/published/0008/01/03/
void BRDF_Specular_Multiscattering_Environment( const in GeometricContext geometry, const in vec3 specularColor, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {

	float dotNV = saturate( dot( geometry.normal, geometry.viewDir ) );

	vec3 F = F_Schlick_RoughnessDependent( specularColor, dotNV, roughness );
	vec2 brdf = integrateSpecularBRDF( dotNV, roughness );
	vec3 FssEss = F * brdf.x + brdf.y;

	float Ess = brdf.x + brdf.y;
	float Ems = 1.0 - Ess;

	vec3 Favg = specularColor + ( 1.0 - specularColor ) * 0.047619; // 1/21
	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );

	singleScatter += FssEss;
	multiScatter += Fms * Ems;

}

float G_BlinnPhong_Implicit( /* const in float dotNL, const in float dotNV */ ) {

	// geometry term is (n dot l)(n dot v) / 4(n dot l)(n dot v)
	return 0.25;

}

float D_BlinnPhong( const in float shininess, const in float dotNH ) {

	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );

}

vec3 BRDF_Specular_BlinnPhong( const in IncidentLight incidentLight, const in GeometricContext geometry, const in vec3 specularColor, const in float shininess ) {

	vec3 halfDir = normalize( incidentLight.direction + geometry.viewDir );

	//float dotNL = saturate( dot( geometry.normal, incidentLight.direction ) );
	//float dotNV = saturate( dot( geometry.normal, geometry.viewDir ) );
	float dotNH = saturate( dot( geometry.normal, halfDir ) );
	float dotLH = saturate( dot( incidentLight.direction, halfDir ) );

	vec3 F = F_Schlick( specularColor, dotLH );

	float G = G_BlinnPhong_Implicit( /* dotNL, dotNV */ );

	float D = D_BlinnPhong( shininess, dotNH );

	return F * ( G * D );

} // validated

// source: http://simonstechblog.blogspot.ca/2011/12/microfacet-brdf.html
float GGXRoughnessToBlinnExponent( const in float ggxRoughness ) {
	return ( 2.0 / pow2( ggxRoughness + 0.0001 ) - 2.0 );
}

float BlinnExponentToGGXRoughness( const in float blinnExponent ) {
	return sqrt( 2.0 / ( blinnExponent + 2.0 ) );
}

#if defined( USE_SHEEN )

// https://github.com/google/filament/blob/master/shaders/src/brdf.fs#L94
float D_Charlie(float roughness, float NoH) {
	// Estevez and Kulla 2017, "Production Friendly Microfacet Sheen BRDF"
	float invAlpha = 1.0 / roughness;
	float cos2h = NoH * NoH;
	float sin2h = max(1.0 - cos2h, 0.0078125); // 2^(-14/2), so sin2h^2 > 0 in fp16
	return (2.0 + invAlpha) * pow(sin2h, invAlpha * 0.5) / (2.0 * PI);
}

// https://github.com/google/filament/blob/master/shaders/src/brdf.fs#L136
float V_Neubelt(float NoV, float NoL) {
	// Neubelt and Pettineo 2013, "Crafting a Next-gen Material Pipeline for The Order: 1886"
	return saturate(1.0 / (4.0 * (NoL + NoV - NoL * NoV)));
}

vec3 BRDF_Specular_Sheen( const in float roughness, const in vec3 L, const in GeometricContext geometry, vec3 specularColor ) {

	vec3 N = geometry.normal;
	vec3 V = geometry.viewDir;

	vec3 H = normalize( V + L );
	float dotNH = saturate( dot( N, H ) );

	return specularColor * D_Charlie( roughness, dotNH ) * V_Neubelt( dot(N, V), dot(N, L) );

}

#endif
`;var Qs=`
#ifdef USE_BUMPMAP

	uniform sampler2D bumpMap;
	uniform float bumpScale;

	// Bump Mapping Unparametrized Surfaces on the GPU by Morten S. Mikkelsen
	// http://api.unrealengine.com/attachments/Engine/Rendering/LightingAndShadows/BumpMappingWithoutTangentSpace/mm_sfgrad_bump.pdf

	// Evaluate the derivative of the height w.r.t. screen-space using forward differencing (listing 2)

	vec2 dHdxy_fwd() {

		vec2 dSTdx = dFdx( vUv );
		vec2 dSTdy = dFdy( vUv );

		float Hll = bumpScale * texture2D( bumpMap, vUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vUv + dSTdy ).x - Hll;

		return vec2( dBx, dBy );

	}

	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {

		// Workaround for Adreno 3XX dFd*( vec3 ) bug. See #9988

		vec3 vSigmaX = vec3( dFdx( surf_pos.x ), dFdx( surf_pos.y ), dFdx( surf_pos.z ) );
		vec3 vSigmaY = vec3( dFdy( surf_pos.x ), dFdy( surf_pos.y ), dFdy( surf_pos.z ) );
		vec3 vN = surf_norm;		// normalized

		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );

		float fDet = dot( vSigmaX, R1 ) * faceDirection;

		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );

	}

#endif
`;var $s=`
#if NUM_CLIPPING_PLANES > 0

	vec4 plane;

	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {

		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;

	}
	#pragma unroll_loop_end

	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES

		bool clipped = true;

		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {

			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;

		}
		#pragma unroll_loop_end

		if ( clipped ) discard;

	#endif

#endif
`;var el=`
#if NUM_CLIPPING_PLANES > 0

	varying vec3 vClipPosition;

	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];

#endif
`;var tl=`
#if NUM_CLIPPING_PLANES > 0

	varying vec3 vClipPosition;

#endif
`;var nl=`
#if NUM_CLIPPING_PLANES > 0

	vClipPosition = - mvPosition.xyz;

#endif
`;var il=`
#if defined( USE_COLOR_ALPHA )

	diffuseColor *= vColor;

#elif defined( USE_COLOR )

	diffuseColor.rgb *= vColor;

#endif
`;var rl=`
#if defined( USE_COLOR_ALPHA )

	varying vec4 vColor;

#elif defined( USE_COLOR )

	varying vec3 vColor;

#endif
`;var ol=`
#if defined( USE_COLOR_ALPHA )

	varying vec4 vColor;

#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )

	varying vec3 vColor;

#endif
`;var al=`
#if defined( USE_COLOR_ALPHA )

	vColor = vec4( 1.0 );

#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )

	vColor = vec3( 1.0 );

#endif

#ifdef USE_COLOR

	vColor *= color;

#endif

#ifdef USE_INSTANCING_COLOR

	vColor.xyz *= instanceColor.xyz;

#endif
`;var sl=`
#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6

#ifndef saturate
// <tonemapping_pars_fragment> may have defined saturate() already
#define saturate(a) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement(a) ( 1.0 - saturate( a ) )

float pow2( const in float x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float average( const in vec3 color ) { return dot( color, vec3( 0.3333 ) ); }
// expects values in the range of [0,1]x[0,1], returns values in the [0,1] range.
// do not collapse into a single function per: http://byteblacksmith.com/improvements-to-the-canonical-one-liner-glsl-rand-for-opengl-es-2-0/
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract(sin(sn) * c);
}

#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float max3( vec3 v ) { return max( max( v.x, v.y ), v.z ); }
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif

struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};

struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};

struct GeometricContext {
	vec3 position;
	vec3 normal;
	vec3 viewDir;
#ifdef CLEARCOAT
	vec3 clearcoatNormal;
#endif
};

vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

}

vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {

	// dir can be either a direction vector or a normal vector
	// upper-left 3x3 of matrix is assumed to be orthogonal

	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );

}

vec3 projectOnPlane(in vec3 point, in vec3 pointOnPlane, in vec3 planeNormal ) {

	float distance = dot( planeNormal, point - pointOnPlane );

	return - distance * planeNormal + point;

}

float sideOfPlane( in vec3 point, in vec3 pointOnPlane, in vec3 planeNormal ) {

	return sign( dot( point - pointOnPlane, planeNormal ) );

}

vec3 linePlaneIntersect( in vec3 pointOnLine, in vec3 lineDirection, in vec3 pointOnPlane, in vec3 planeNormal ) {

	return lineDirection * ( dot( planeNormal, pointOnPlane - pointOnLine ) / dot( planeNormal, lineDirection ) ) + pointOnLine;

}

mat3 transposeMat3( const in mat3 m ) {

	mat3 tmp;

	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );

	return tmp;

}

// https://en.wikipedia.org/wiki/Relative_luminance
float linearToRelativeLuminance( const in vec3 color ) {

	vec3 weights = vec3( 0.2126, 0.7152, 0.0722 );

	return dot( weights, color.rgb );

}

bool isPerspectiveMatrix( mat4 m ) {

	return m[ 2 ][ 3 ] == - 1.0;

}

vec2 equirectUv( in vec3 dir ) {

	// dir is assumed to be unit length

	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;

	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;

	return vec2( u, v );

}
`;var ll=`
#ifdef ENVMAP_TYPE_CUBE_UV

	#define cubeUV_maxMipLevel 8.0
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_maxTileSize 256.0
	#define cubeUV_minTileSize 16.0

	// These shader functions convert between the UV coordinates of a single face of
	// a cubemap, the 0-5 integer index of a cube face, and the direction vector for
	// sampling a textureCube (not generally normalized ).

	float getFace( vec3 direction ) {

		vec3 absDirection = abs( direction );

		float face = - 1.0;

		if ( absDirection.x > absDirection.z ) {

			if ( absDirection.x > absDirection.y )

				face = direction.x > 0.0 ? 0.0 : 3.0;

			else

				face = direction.y > 0.0 ? 1.0 : 4.0;

		} else {

			if ( absDirection.z > absDirection.y )

				face = direction.z > 0.0 ? 2.0 : 5.0;

			else

				face = direction.y > 0.0 ? 1.0 : 4.0;

		}

		return face;

	}

	// RH coordinate system; PMREM face-indexing convention
	vec2 getUV( vec3 direction, float face ) {

		vec2 uv;

		if ( face == 0.0 ) {

			uv = vec2( direction.z, direction.y ) / abs( direction.x ); // pos x

		} else if ( face == 1.0 ) {

			uv = vec2( - direction.x, - direction.z ) / abs( direction.y ); // pos y

		} else if ( face == 2.0 ) {

			uv = vec2( - direction.x, direction.y ) / abs( direction.z ); // pos z

		} else if ( face == 3.0 ) {

			uv = vec2( - direction.z, direction.y ) / abs( direction.x ); // neg x

		} else if ( face == 4.0 ) {

			uv = vec2( - direction.x, direction.z ) / abs( direction.y ); // neg y

		} else {

			uv = vec2( direction.x, direction.y ) / abs( direction.z ); // neg z

		}

		return 0.5 * ( uv + 1.0 );

	}

	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {

		float face = getFace( direction );

		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );

		mipInt = max( mipInt, cubeUV_minMipLevel );

		float faceSize = exp2( mipInt );

		float texelSize = 1.0 / ( 3.0 * cubeUV_maxTileSize );

		vec2 uv = getUV( direction, face ) * ( faceSize - 1.0 );

		vec2 f = fract( uv );

		uv += 0.5 - f;

		if ( face > 2.0 ) {

			uv.y += faceSize;

			face -= 3.0;

		}

		uv.x += face * faceSize;

		if ( mipInt < cubeUV_maxMipLevel ) {

			uv.y += 2.0 * cubeUV_maxTileSize;

		}

		uv.y += filterInt * 2.0 * cubeUV_minTileSize;

		uv.x += 3.0 * max( 0.0, cubeUV_maxTileSize - 2.0 * faceSize );

		uv *= texelSize;

		vec3 tl = envMapTexelToLinear( texture2D( envMap, uv ) ).rgb;

		uv.x += texelSize;

		vec3 tr = envMapTexelToLinear( texture2D( envMap, uv ) ).rgb;

		uv.y += texelSize;

		vec3 br = envMapTexelToLinear( texture2D( envMap, uv ) ).rgb;

		uv.x -= texelSize;

		vec3 bl = envMapTexelToLinear( texture2D( envMap, uv ) ).rgb;

		vec3 tm = mix( tl, tr, f.x );

		vec3 bm = mix( bl, br, f.x );

		return mix( tm, bm, f.y );

	}

	// These defines must match with PMREMGenerator

	#define r0 1.0
	#define v0 0.339
	#define m0 - 2.0
	#define r1 0.8
	#define v1 0.276
	#define m1 - 1.0
	#define r4 0.4
	#define v4 0.046
	#define m4 2.0
	#define r5 0.305
	#define v5 0.016
	#define m5 3.0
	#define r6 0.21
	#define v6 0.0038
	#define m6 4.0

	float roughnessToMip( float roughness ) {

		float mip = 0.0;

		if ( roughness >= r1 ) {

			mip = ( r0 - roughness ) * ( m1 - m0 ) / ( r0 - r1 ) + m0;

		} else if ( roughness >= r4 ) {

			mip = ( r1 - roughness ) * ( m4 - m1 ) / ( r1 - r4 ) + m1;

		} else if ( roughness >= r5 ) {

			mip = ( r4 - roughness ) * ( m5 - m4 ) / ( r4 - r5 ) + m4;

		} else if ( roughness >= r6 ) {

			mip = ( r5 - roughness ) * ( m6 - m5 ) / ( r5 - r6 ) + m5;

		} else {

			mip = - 2.0 * log2( 1.16 * roughness ); // 1.16 = 1.79^0.25
		}

		return mip;

	}

	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {

		float mip = clamp( roughnessToMip( roughness ), m0, cubeUV_maxMipLevel );

		float mipF = fract( mip );

		float mipInt = floor( mip );

		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );

		if ( mipF == 0.0 ) {

			return vec4( color0, 1.0 );

		} else {

			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );

			return vec4( mix( color0, color1, mipF ), 1.0 );

		}

	}

#endif
`;var cl=`
vec3 transformedNormal = objectNormal;

#ifdef USE_INSTANCING

	// this is in lieu of a per-instance normal-matrix
	// shear transforms in the instance matrix are not supported

	mat3 m = mat3( instanceMatrix );

	transformedNormal /= vec3( dot( m[ 0 ], m[ 0 ] ), dot( m[ 1 ], m[ 1 ] ), dot( m[ 2 ], m[ 2 ] ) );

	transformedNormal = m * transformedNormal;

#endif

transformedNormal = normalMatrix * transformedNormal;

#ifdef FLIP_SIDED

	transformedNormal = - transformedNormal;

#endif

#ifdef USE_TANGENT

	vec3 transformedTangent = ( modelViewMatrix * vec4( objectTangent, 0.0 ) ).xyz;

	#ifdef FLIP_SIDED

		transformedTangent = - transformedTangent;

	#endif

#endif
`;var hl=`
#ifdef USE_DISPLACEMENTMAP

	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;

#endif
`;var dl=`
#ifdef USE_DISPLACEMENTMAP

	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vUv ).x * displacementScale + displacementBias );

#endif
`;var fl=`
#ifdef USE_EMISSIVEMAP

	vec4 emissiveColor = texture2D( emissiveMap, vUv );

	emissiveColor.rgb = emissiveMapTexelToLinear( emissiveColor ).rgb;

	totalEmissiveRadiance *= emissiveColor.rgb;

#endif
`;var ul=`
#ifdef USE_EMISSIVEMAP

	uniform sampler2D emissiveMap;

#endif
`;var pl=`
gl_FragColor = linearToOutputTexel( gl_FragColor );
`;var ml=`
// For a discussion of what this is, please read this: http://lousodrome.net/blog/light/2013/05/26/gamma-correct-and-hdr-rendering-in-a-32-bits-buffer/

vec4 LinearToLinear( in vec4 value ) {
	return value;
}

vec4 GammaToLinear( in vec4 value, in float gammaFactor ) {
	return vec4( pow( value.rgb, vec3( gammaFactor ) ), value.a );
}

vec4 LinearToGamma( in vec4 value, in float gammaFactor ) {
	return vec4( pow( value.rgb, vec3( 1.0 / gammaFactor ) ), value.a );
}

vec4 sRGBToLinear( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}

vec4 LinearTosRGB( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}

vec4 RGBEToLinear( in vec4 value ) {
	return vec4( value.rgb * exp2( value.a * 255.0 - 128.0 ), 1.0 );
}

vec4 LinearToRGBE( in vec4 value ) {
	float maxComponent = max( max( value.r, value.g ), value.b );
	float fExp = clamp( ceil( log2( maxComponent ) ), -128.0, 127.0 );
	return vec4( value.rgb / exp2( fExp ), ( fExp + 128.0 ) / 255.0 );
	// return vec4( value.brg, ( 3.0 + 128.0 ) / 256.0 );
}

// reference: http://iwasbeingirony.blogspot.ca/2010/06/difference-between-rgbm-and-rgbd.html
vec4 RGBMToLinear( in vec4 value, in float maxRange ) {
	return vec4( value.rgb * value.a * maxRange, 1.0 );
}

vec4 LinearToRGBM( in vec4 value, in float maxRange ) {
	float maxRGB = max( value.r, max( value.g, value.b ) );
	float M = clamp( maxRGB / maxRange, 0.0, 1.0 );
	M = ceil( M * 255.0 ) / 255.0;
	return vec4( value.rgb / ( M * maxRange ), M );
}

// reference: http://iwasbeingirony.blogspot.ca/2010/06/difference-between-rgbm-and-rgbd.html
vec4 RGBDToLinear( in vec4 value, in float maxRange ) {
	return vec4( value.rgb * ( ( maxRange / 255.0 ) / value.a ), 1.0 );
}

vec4 LinearToRGBD( in vec4 value, in float maxRange ) {
	float maxRGB = max( value.r, max( value.g, value.b ) );
	float D = max( maxRange / maxRGB, 1.0 );
	// NOTE: The implementation with min causes the shader to not compile on
	// a common Alcatel A502DL in Chrome 78/Android 8.1. Some research suggests 
	// that the chipset is Mediatek MT6739 w/ IMG PowerVR GE8100 GPU.
	// D = min( floor( D ) / 255.0, 1.0 );
	D = clamp( floor( D ) / 255.0, 0.0, 1.0 );
	return vec4( value.rgb * ( D * ( 255.0 / maxRange ) ), D );
}

// LogLuv reference: http://graphicrants.blogspot.ca/2009/04/rgbm-color-encoding.html

// M matrix, for encoding
const mat3 cLogLuvM = mat3( 0.2209, 0.3390, 0.4184, 0.1138, 0.6780, 0.7319, 0.0102, 0.1130, 0.2969 );
vec4 LinearToLogLuv( in vec4 value ) {
	vec3 Xp_Y_XYZp = cLogLuvM * value.rgb;
	Xp_Y_XYZp = max( Xp_Y_XYZp, vec3( 1e-6, 1e-6, 1e-6 ) );
	vec4 vResult;
	vResult.xy = Xp_Y_XYZp.xy / Xp_Y_XYZp.z;
	float Le = 2.0 * log2(Xp_Y_XYZp.y) + 127.0;
	vResult.w = fract( Le );
	vResult.z = ( Le - ( floor( vResult.w * 255.0 ) ) / 255.0 ) / 255.0;
	return vResult;
}

// Inverse M matrix, for decoding
const mat3 cLogLuvInverseM = mat3( 6.0014, -2.7008, -1.7996, -1.3320, 3.1029, -5.7721, 0.3008, -1.0882, 5.6268 );
vec4 LogLuvToLinear( in vec4 value ) {
	float Le = value.z * 255.0 + value.w;
	vec3 Xp_Y_XYZp;
	Xp_Y_XYZp.y = exp2( ( Le - 127.0 ) / 2.0 );
	Xp_Y_XYZp.z = Xp_Y_XYZp.y / value.y;
	Xp_Y_XYZp.x = value.x * Xp_Y_XYZp.z;
	vec3 vRGB = cLogLuvInverseM * Xp_Y_XYZp.rgb;
	return vec4( max( vRGB, 0.0 ), 1.0 );
}
`;var gl=`
#ifdef USE_ENVMAP

	#ifdef ENV_WORLDPOS

		vec3 cameraToFrag;

		if ( isOrthographic ) {

			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );

		} else {

			cameraToFrag = normalize( vWorldPosition - cameraPosition );

		}

		// Transforming Normal Vectors with the Inverse Transformation
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );

		#ifdef ENVMAP_MODE_REFLECTION

			vec3 reflectVec = reflect( cameraToFrag, worldNormal );

		#else

			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );

		#endif

	#else

		vec3 reflectVec = vReflect;

	#endif

	#ifdef ENVMAP_TYPE_CUBE

		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );

	#elif defined( ENVMAP_TYPE_CUBE_UV )

		vec4 envColor = textureCubeUV( envMap, reflectVec, 0.0 );

	#else

		vec4 envColor = vec4( 0.0 );

	#endif

	#ifndef ENVMAP_TYPE_CUBE_UV

		envColor = envMapTexelToLinear( envColor );

	#endif

	#ifdef ENVMAP_BLENDING_MULTIPLY

		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );

	#elif defined( ENVMAP_BLENDING_MIX )

		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );

	#elif defined( ENVMAP_BLENDING_ADD )

		outgoingLight += envColor.xyz * specularStrength * reflectivity;

	#endif

#endif
`;var vl=`
#ifdef USE_ENVMAP

	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform int maxMipLevel;

	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif
`;var xl=`
#ifdef USE_ENVMAP

	uniform float reflectivity;

	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG )

		#define ENV_WORLDPOS

	#endif

	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif

#endif
`;var _l=`
#ifdef USE_ENVMAP

	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) ||defined( PHONG )

		#define ENV_WORLDPOS

	#endif

	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;

	#else

		varying vec3 vReflect;
		uniform float refractionRatio;

	#endif

#endif
`;var yl=`
#ifdef USE_ENVMAP

	#ifdef ENV_WORLDPOS

		vWorldPosition = worldPosition.xyz;

	#else

		vec3 cameraToVertex;

		if ( isOrthographic ) {

			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );

		} else {

			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );

		}

		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );

		#ifdef ENVMAP_MODE_REFLECTION

			vReflect = reflect( cameraToVertex, worldNormal );

		#else

			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );

		#endif

	#endif

#endif
`;var wl=`
#ifdef USE_FOG

	fogDepth = - mvPosition.z;

#endif
`;var Ml=`
#ifdef USE_FOG

	varying float fogDepth;

#endif
`;var El=`
#ifdef USE_FOG

	#ifdef FOG_EXP2

		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * fogDepth * fogDepth );

	#else

		float fogFactor = smoothstep( fogNear, fogFar, fogDepth );

	#endif

	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );

#endif
`;var bl=`
#ifdef USE_FOG

	uniform vec3 fogColor;
	varying float fogDepth;

	#ifdef FOG_EXP2

		uniform float fogDensity;

	#else

		uniform float fogNear;
		uniform float fogFar;

	#endif

#endif
`;var Tl=`

#ifdef USE_GRADIENTMAP

	uniform sampler2D gradientMap;

#endif

vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {

	// dotNL will be from -1.0 to 1.0
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );

	#ifdef USE_GRADIENTMAP

		return texture2D( gradientMap, coord ).rgb;

	#else

		return ( coord.x < 0.7 ) ? vec3( 0.7 ) : vec3( 1.0 );

	#endif

}
`;var Sl=`
#ifdef USE_LIGHTMAP

	vec4 lightMapTexel= texture2D( lightMap, vUv2 );
	reflectedLight.indirectDiffuse += PI * lightMapTexelToLinear( lightMapTexel ).rgb * lightMapIntensity; // factor of PI should not be present; included here to prevent breakage

#endif
`;var Al=`
#ifdef USE_LIGHTMAP

	uniform sampler2D lightMap;
	uniform float lightMapIntensity;

#endif
`;var Rl=`
vec3 diffuse = vec3( 1.0 );

GeometricContext geometry;
geometry.position = mvPosition.xyz;
geometry.normal = normalize( transformedNormal );
geometry.viewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( -mvPosition.xyz );

GeometricContext backGeometry;
backGeometry.position = geometry.position;
backGeometry.normal = -geometry.normal;
backGeometry.viewDir = geometry.viewDir;

vLightFront = vec3( 0.0 );
vIndirectFront = vec3( 0.0 );
#ifdef DOUBLE_SIDED
	vLightBack = vec3( 0.0 );
	vIndirectBack = vec3( 0.0 );
#endif

IncidentLight directLight;
float dotNL;
vec3 directLightColor_Diffuse;

vIndirectFront += getAmbientLightIrradiance( ambientLightColor );

vIndirectFront += getLightProbeIrradiance( lightProbe, geometry );

#ifdef DOUBLE_SIDED

	vIndirectBack += getAmbientLightIrradiance( ambientLightColor );

	vIndirectBack += getLightProbeIrradiance( lightProbe, backGeometry );

#endif

#if NUM_POINT_LIGHTS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

		getPointDirectLightIrradiance( pointLights[ i ], geometry, directLight );

		dotNL = dot( geometry.normal, directLight.direction );
		directLightColor_Diffuse = PI * directLight.color;

		vLightFront += saturate( dotNL ) * directLightColor_Diffuse;

		#ifdef DOUBLE_SIDED

			vLightBack += saturate( -dotNL ) * directLightColor_Diffuse;

		#endif

	}
	#pragma unroll_loop_end

#endif

#if NUM_SPOT_LIGHTS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

		getSpotDirectLightIrradiance( spotLights[ i ], geometry, directLight );

		dotNL = dot( geometry.normal, directLight.direction );
		directLightColor_Diffuse = PI * directLight.color;

		vLightFront += saturate( dotNL ) * directLightColor_Diffuse;

		#ifdef DOUBLE_SIDED

			vLightBack += saturate( -dotNL ) * directLightColor_Diffuse;

		#endif
	}
	#pragma unroll_loop_end

#endif

/*
#if NUM_RECT_AREA_LIGHTS > 0

	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

		// TODO (abelnation): implement

	}

#endif
*/

#if NUM_DIR_LIGHTS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

		getDirectionalDirectLightIrradiance( directionalLights[ i ], geometry, directLight );

		dotNL = dot( geometry.normal, directLight.direction );
		directLightColor_Diffuse = PI * directLight.color;

		vLightFront += saturate( dotNL ) * directLightColor_Diffuse;

		#ifdef DOUBLE_SIDED

			vLightBack += saturate( -dotNL ) * directLightColor_Diffuse;

		#endif

	}
	#pragma unroll_loop_end

#endif

#if NUM_HEMI_LIGHTS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

		vIndirectFront += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry );

		#ifdef DOUBLE_SIDED

			vIndirectBack += getHemisphereLightIrradiance( hemisphereLights[ i ], backGeometry );

		#endif

	}
	#pragma unroll_loop_end

#endif
`;var Ll=`
uniform bool receiveShadow;
uniform vec3 ambientLightColor;
uniform vec3 lightProbe[ 9 ];

// get the irradiance (radiance convolved with cosine lobe) at the point 'normal' on the unit sphere
// source: https://graphics.stanford.edu/papers/envmap/envmap.pdf
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {

	// normal is assumed to have unit length

	float x = normal.x, y = normal.y, z = normal.z;

	// band 0
	vec3 result = shCoefficients[ 0 ] * 0.886227;

	// band 1
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;

	// band 2
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );

	return result;

}

vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in GeometricContext geometry ) {

	vec3 worldNormal = inverseTransformDirection( geometry.normal, viewMatrix );

	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );

	return irradiance;

}

vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {

	vec3 irradiance = ambientLightColor;

	#ifndef PHYSICALLY_CORRECT_LIGHTS

		irradiance *= PI;

	#endif

	return irradiance;

}

#if NUM_DIR_LIGHTS > 0

	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};

	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];

	void getDirectionalDirectLightIrradiance( const in DirectionalLight directionalLight, const in GeometricContext geometry, out IncidentLight directLight ) {

		directLight.color = directionalLight.color;
		directLight.direction = directionalLight.direction;
		directLight.visible = true;

	}

#endif


#if NUM_POINT_LIGHTS > 0

	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};

	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];

	// directLight is an out parameter as having it as a return value caused compiler errors on some devices
	void getPointDirectLightIrradiance( const in PointLight pointLight, const in GeometricContext geometry, out IncidentLight directLight ) {

		vec3 lVector = pointLight.position - geometry.position;
		directLight.direction = normalize( lVector );

		float lightDistance = length( lVector );

		directLight.color = pointLight.color;
		directLight.color *= punctualLightIntensityToIrradianceFactor( lightDistance, pointLight.distance, pointLight.decay );
		directLight.visible = ( directLight.color != vec3( 0.0 ) );

	}

#endif


#if NUM_SPOT_LIGHTS > 0

	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};

	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];

	// directLight is an out parameter as having it as a return value caused compiler errors on some devices
	void getSpotDirectLightIrradiance( const in SpotLight spotLight, const in GeometricContext geometry, out IncidentLight directLight ) {

		vec3 lVector = spotLight.position - geometry.position;
		directLight.direction = normalize( lVector );

		float lightDistance = length( lVector );
		float angleCos = dot( directLight.direction, spotLight.direction );

		if ( angleCos > spotLight.coneCos ) {

			float spotEffect = smoothstep( spotLight.coneCos, spotLight.penumbraCos, angleCos );

			directLight.color = spotLight.color;
			directLight.color *= spotEffect * punctualLightIntensityToIrradianceFactor( lightDistance, spotLight.distance, spotLight.decay );
			directLight.visible = true;

		} else {

			directLight.color = vec3( 0.0 );
			directLight.visible = false;

		}
	}

#endif


#if NUM_RECT_AREA_LIGHTS > 0

	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};

	// Pre-computed values of LinearTransformedCosine approximation of BRDF
	// BRDF approximation Texture is 64x64
	uniform sampler2D ltc_1; // RGBA Float
	uniform sampler2D ltc_2; // RGBA Float

	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];

#endif


#if NUM_HEMI_LIGHTS > 0

	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};

	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];

	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in GeometricContext geometry ) {

		float dotNL = dot( geometry.normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;

		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );

		#ifndef PHYSICALLY_CORRECT_LIGHTS

			irradiance *= PI;

		#endif

		return irradiance;

	}

#endif
`;var Cl=`
#if defined( USE_ENVMAP )

	#ifdef ENVMAP_MODE_REFRACTION
		uniform float refractionRatio;
	#endif

	vec3 getLightProbeIndirectIrradiance( /*const in SpecularLightProbe specularLightProbe,*/ const in GeometricContext geometry, const in int maxMIPLevel ) {

		vec3 worldNormal = inverseTransformDirection( geometry.normal, viewMatrix );

		#ifdef ENVMAP_TYPE_CUBE

			vec3 queryVec = vec3( flipEnvMap * worldNormal.x, worldNormal.yz );

			// TODO: replace with properly filtered cubemaps and access the irradiance LOD level, be it the last LOD level
			// of a specular cubemap, or just the default level of a specially created irradiance cubemap.

			#ifdef TEXTURE_LOD_EXT

				vec4 envMapColor = textureCubeLodEXT( envMap, queryVec, float( maxMIPLevel ) );

			#else

				// force the bias high to get the last LOD level as it is the most blurred.
				vec4 envMapColor = textureCube( envMap, queryVec, float( maxMIPLevel ) );

			#endif

			envMapColor.rgb = envMapTexelToLinear( envMapColor ).rgb;

		#elif defined( ENVMAP_TYPE_CUBE_UV )

			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );

		#else

			vec4 envMapColor = vec4( 0.0 );

		#endif

		return PI * envMapColor.rgb * envMapIntensity;

	}

	// Trowbridge-Reitz distribution to Mip level, following the logic of http://casual-effects.blogspot.ca/2011/08/plausible-environment-lighting-in-two.html
	float getSpecularMIPLevel( const in float roughness, const in int maxMIPLevel ) {

		float maxMIPLevelScalar = float( maxMIPLevel );

		float sigma = PI * roughness * roughness / ( 1.0 + roughness );
		float desiredMIPLevel = maxMIPLevelScalar + log2( sigma );

		// clamp to allowable LOD ranges.
		return clamp( desiredMIPLevel, 0.0, maxMIPLevelScalar );

	}

	vec3 getLightProbeIndirectRadiance( /*const in SpecularLightProbe specularLightProbe,*/ const in vec3 viewDir, const in vec3 normal, const in float roughness, const in int maxMIPLevel ) {

		#ifdef ENVMAP_MODE_REFLECTION

			vec3 reflectVec = reflect( -viewDir, normal );

			// Mixing the reflection with the normal is more accurate and keeps rough objects from gathering light from behind their tangent plane.
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );

		#else

			vec3 reflectVec = refract( -viewDir, normal, refractionRatio );

		#endif

		reflectVec = inverseTransformDirection( reflectVec, viewMatrix );

		float specularMIPLevel = getSpecularMIPLevel( roughness, maxMIPLevel );

		#ifdef ENVMAP_TYPE_CUBE

			vec3 queryReflectVec = vec3( flipEnvMap * reflectVec.x, reflectVec.yz );

			#ifdef TEXTURE_LOD_EXT

				vec4 envMapColor = textureCubeLodEXT( envMap, queryReflectVec, specularMIPLevel );

			#else

				vec4 envMapColor = textureCube( envMap, queryReflectVec, specularMIPLevel );

			#endif

			envMapColor.rgb = envMapTexelToLinear( envMapColor ).rgb;

		#elif defined( ENVMAP_TYPE_CUBE_UV )

			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );

		#endif

		return envMapColor.rgb * envMapIntensity;

	}

#endif
`;var Il=`
ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;
`;var Dl=`
varying vec3 vViewPosition;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif


struct ToonMaterial {

	vec3 diffuseColor;

};

void RE_Direct_Toon( const in IncidentLight directLight, const in GeometricContext geometry, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {

	vec3 irradiance = getGradientIrradiance( geometry.normal, directLight.direction ) * directLight.color;

	#ifndef PHYSICALLY_CORRECT_LIGHTS

		irradiance *= PI; // punctual light

	#endif

	reflectedLight.directDiffuse += irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );

}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in GeometricContext geometry, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );

}

#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon

#define Material_LightProbeLOD( material )	(0)
`;var Pl=`
BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;
`;var Fl=`
varying vec3 vViewPosition;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif


struct BlinnPhongMaterial {

	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;

};

void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in GeometricContext geometry, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometry.normal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;

	#ifndef PHYSICALLY_CORRECT_LIGHTS

		irradiance *= PI; // punctual light

	#endif

	reflectedLight.directDiffuse += irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );

	reflectedLight.directSpecular += irradiance * BRDF_Specular_BlinnPhong( directLight, geometry, material.specularColor, material.specularShininess ) * material.specularStrength;

}

void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in GeometricContext geometry, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );

}

#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong

#define Material_LightProbeLOD( material )	(0)
`;var Nl=`
PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );

vec3 dxy = max( abs( dFdx( geometryNormal ) ), abs( dFdy( geometryNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );

material.specularRoughness = max( roughnessFactor, 0.0525 );// 0.0525 corresponds to the base mip of a 256 cubemap.
material.specularRoughness += geometryRoughness;
material.specularRoughness = min( material.specularRoughness, 1.0 );

#ifdef REFLECTIVITY

	material.specularColor = mix( vec3( MAXIMUM_SPECULAR_COEFFICIENT * pow2( reflectivity ) ), diffuseColor.rgb, metalnessFactor );

#else

	material.specularColor = mix( vec3( DEFAULT_SPECULAR_COEFFICIENT ), diffuseColor.rgb, metalnessFactor );

#endif

#ifdef CLEARCOAT

	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;

	#ifdef USE_CLEARCOATMAP

		material.clearcoat *= texture2D( clearcoatMap, vUv ).x;

	#endif

	#ifdef USE_CLEARCOAT_ROUGHNESSMAP

		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vUv ).y;

	#endif

	material.clearcoat = saturate( material.clearcoat ); // Burley clearcoat model
	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );

#endif

#ifdef USE_SHEEN

	material.sheenColor = sheen;

#endif
`;var Ol=`
struct PhysicalMaterial {

	vec3 diffuseColor;
	float specularRoughness;
	vec3 specularColor;

#ifdef CLEARCOAT
	float clearcoat;
	float clearcoatRoughness;
#endif
#ifdef USE_SHEEN
	vec3 sheenColor;
#endif

};

#define MAXIMUM_SPECULAR_COEFFICIENT 0.16
#define DEFAULT_SPECULAR_COEFFICIENT 0.04

// Clear coat directional hemishperical reflectance (this approximation should be improved)
float clearcoatDHRApprox( const in float roughness, const in float dotNL ) {

	return DEFAULT_SPECULAR_COEFFICIENT + ( 1.0 - DEFAULT_SPECULAR_COEFFICIENT ) * ( pow( 1.0 - dotNL, 5.0 ) * pow( 1.0 - roughness, 2.0 ) );

}

#if NUM_RECT_AREA_LIGHTS > 0

	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

		vec3 normal = geometry.normal;
		vec3 viewDir = geometry.viewDir;
		vec3 position = geometry.position;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.specularRoughness;

		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight; // counterclockwise; light shines in local neg z direction
		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;

		vec2 uv = LTC_Uv( normal, viewDir, roughness );

		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );

		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);

		// LTC Fresnel Approximation by Stephen Hill
		// http://blog.selfshadow.com/publications/s2016-advances/s2016_ltc_fresnel.pdf
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );

		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );

		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );

	}

#endif

void RE_Direct_Physical( const in IncidentLight directLight, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometry.normal, directLight.direction ) );

	vec3 irradiance = dotNL * directLight.color;

	#ifndef PHYSICALLY_CORRECT_LIGHTS

		irradiance *= PI; // punctual light

	#endif

	#ifdef CLEARCOAT

		float ccDotNL = saturate( dot( geometry.clearcoatNormal, directLight.direction ) );

		vec3 ccIrradiance = ccDotNL * directLight.color;

		#ifndef PHYSICALLY_CORRECT_LIGHTS

			ccIrradiance *= PI; // punctual light

		#endif

		float clearcoatDHR = material.clearcoat * clearcoatDHRApprox( material.clearcoatRoughness, ccDotNL );

		reflectedLight.directSpecular += ccIrradiance * material.clearcoat * BRDF_Specular_GGX( directLight, geometry.viewDir, geometry.clearcoatNormal, vec3( DEFAULT_SPECULAR_COEFFICIENT ), material.clearcoatRoughness );

	#else

		float clearcoatDHR = 0.0;

	#endif

	#ifdef USE_SHEEN
		reflectedLight.directSpecular += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Specular_Sheen(
			material.specularRoughness,
			directLight.direction,
			geometry,
			material.sheenColor
		);
	#else
		reflectedLight.directSpecular += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Specular_GGX( directLight, geometry.viewDir, geometry.normal, material.specularColor, material.specularRoughness);
	#endif

	reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );
}

void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );

}

void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {

	#ifdef CLEARCOAT

		float ccDotNV = saturate( dot( geometry.clearcoatNormal, geometry.viewDir ) );

		reflectedLight.indirectSpecular += clearcoatRadiance * material.clearcoat * BRDF_Specular_GGX_Environment( geometry.viewDir, geometry.clearcoatNormal, vec3( DEFAULT_SPECULAR_COEFFICIENT ), material.clearcoatRoughness );

		float ccDotNL = ccDotNV;
		float clearcoatDHR = material.clearcoat * clearcoatDHRApprox( material.clearcoatRoughness, ccDotNL );

	#else

		float clearcoatDHR = 0.0;

	#endif

	float clearcoatInv = 1.0 - clearcoatDHR;

	// Both indirect specular and indirect diffuse light accumulate here

	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;

	BRDF_Specular_Multiscattering_Environment( geometry, material.specularColor, material.specularRoughness, singleScattering, multiScattering );

	vec3 diffuse = material.diffuseColor * ( 1.0 - ( singleScattering + multiScattering ) );

	reflectedLight.indirectSpecular += clearcoatInv * radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;

	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;

}

#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical

// ref: https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {

	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );

}
`;var Ul=`
/**
 * This is a template that can be used to light a material, it uses pluggable
 * RenderEquations (RE)for specific lighting scenarios.
 *
 * Instructions for use:
 * - Ensure that both RE_Direct, RE_IndirectDiffuse and RE_IndirectSpecular are defined
 * - If you have defined an RE_IndirectSpecular, you need to also provide a Material_LightProbeLOD. <---- ???
 * - Create a material parameter that is to be passed as the third parameter to your lighting functions.
 *
 * TODO:
 * - Add area light support.
 * - Add sphere light support.
 * - Add diffuse light probe (irradiance cubemap) support.
 */

GeometricContext geometry;

geometry.position = - vViewPosition;
geometry.normal = normal;
geometry.viewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

#ifdef CLEARCOAT

	geometry.clearcoatNormal = clearcoatNormal;

#endif

IncidentLight directLight;

#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )

	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

		pointLight = pointLights[ i ];

		getPointDirectLightIrradiance( pointLight, geometry, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif

		RE_Direct( directLight, geometry, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )

	SpotLight spotLight;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

		spotLight = spotLights[ i ];

		getSpotDirectLightIrradiance( spotLight, geometry, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotShadowCoord[ i ] ) : 1.0;
		#endif

		RE_Direct( directLight, geometry, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )

	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

		directionalLight = directionalLights[ i ];

		getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif

		RE_Direct( directLight, geometry, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )

	RectAreaLight rectAreaLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometry, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if defined( RE_IndirectDiffuse )

	vec3 iblIrradiance = vec3( 0.0 );

	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

	irradiance += getLightProbeIrradiance( lightProbe, geometry );

	#if ( NUM_HEMI_LIGHTS > 0 )

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry );

		}
		#pragma unroll_loop_end

	#endif

#endif

#if defined( RE_IndirectSpecular )

	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );

#endif
`;var zl=`
#if defined( RE_IndirectDiffuse )

	#ifdef USE_LIGHTMAP

		vec4 lightMapTexel= texture2D( lightMap, vUv2 );
		vec3 lightMapIrradiance = lightMapTexelToLinear( lightMapTexel ).rgb * lightMapIntensity;

		#ifndef PHYSICALLY_CORRECT_LIGHTS

			lightMapIrradiance *= PI; // factor of PI should not be present; included here to prevent breakage

		#endif

		irradiance += lightMapIrradiance;

	#endif

	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )

		iblIrradiance += getLightProbeIndirectIrradiance( /*lightProbe,*/ geometry, maxMipLevel );

	#endif

#endif

#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )

	radiance += getLightProbeIndirectRadiance( /*specularLightProbe,*/ geometry.viewDir, geometry.normal, material.specularRoughness, maxMipLevel );

	#ifdef CLEARCOAT

		clearcoatRadiance += getLightProbeIndirectRadiance( /*specularLightProbe,*/ geometry.viewDir, geometry.clearcoatNormal, material.clearcoatRoughness, maxMipLevel );

	#endif

#endif
`;var Bl=`
#if defined( RE_IndirectDiffuse )

	RE_IndirectDiffuse( irradiance, geometry, material, reflectedLight );

#endif

#if defined( RE_IndirectSpecular )

	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometry, material, reflectedLight );

#endif
`;var Vl=`
#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )

	// Doing a strict comparison with == 1.0 can cause noise artifacts
	// on some platforms. See issue #17623.
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;

#endif
`;var Gl=`
#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )

	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;

#endif
`;var kl=`
#ifdef USE_LOGDEPTHBUF

	#ifdef USE_LOGDEPTHBUF_EXT

		varying float vFragDepth;
		varying float vIsPerspective;

	#else

		uniform float logDepthBufFC;

	#endif

#endif
`;var Wl=`
#ifdef USE_LOGDEPTHBUF

	#ifdef USE_LOGDEPTHBUF_EXT

		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );

	#else

		if ( isPerspectiveMatrix( projectionMatrix ) ) {

			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;

			gl_Position.z *= gl_Position.w;

		}

	#endif

#endif
`;var Hl=`
#ifdef USE_MAP

	vec4 texelColor = texture2D( map, vUv );

	texelColor = mapTexelToLinear( texelColor );
	diffuseColor *= texelColor;

#endif
`;var Xl=`
#ifdef USE_MAP

	uniform sampler2D map;

#endif
`;var ql=`
#if defined( USE_MAP ) || defined( USE_ALPHAMAP )

	vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;

#endif

#ifdef USE_MAP

	vec4 mapTexel = texture2D( map, uv );
	diffuseColor *= mapTexelToLinear( mapTexel );

#endif

#ifdef USE_ALPHAMAP

	diffuseColor.a *= texture2D( alphaMap, uv ).g;

#endif
`;var Yl=`
#if defined( USE_MAP ) || defined( USE_ALPHAMAP )

	uniform mat3 uvTransform;

#endif

#ifdef USE_MAP

	uniform sampler2D map;

#endif

#ifdef USE_ALPHAMAP

	uniform sampler2D alphaMap;

#endif
`;var jl=`
float metalnessFactor = metalness;

#ifdef USE_METALNESSMAP

	vec4 texelMetalness = texture2D( metalnessMap, vUv );

	// reads channel B, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	metalnessFactor *= texelMetalness.b;

#endif
`;var Zl=`
#ifdef USE_METALNESSMAP

	uniform sampler2D metalnessMap;

#endif
`;var Jl=`
#ifdef USE_MORPHNORMALS

	// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:
	// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in normal = sum((target - base) * influence)
	// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting
	objectNormal *= morphTargetBaseInfluence;
	objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
	objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
	objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
	objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];

#endif
`;var Kl=`
#ifdef USE_MORPHTARGETS

	uniform float morphTargetBaseInfluence;

	#ifndef USE_MORPHNORMALS

		uniform float morphTargetInfluences[ 8 ];

	#else

		uniform float morphTargetInfluences[ 4 ];

	#endif

#endif
`;var Ql=`
#ifdef USE_MORPHTARGETS

	// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:
	// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in position = sum((target - base) * influence)
	// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting
	transformed *= morphTargetBaseInfluence;
	transformed += morphTarget0 * morphTargetInfluences[ 0 ];
	transformed += morphTarget1 * morphTargetInfluences[ 1 ];
	transformed += morphTarget2 * morphTargetInfluences[ 2 ];
	transformed += morphTarget3 * morphTargetInfluences[ 3 ];

	#ifndef USE_MORPHNORMALS

		transformed += morphTarget4 * morphTargetInfluences[ 4 ];
		transformed += morphTarget5 * morphTargetInfluences[ 5 ];
		transformed += morphTarget6 * morphTargetInfluences[ 6 ];
		transformed += morphTarget7 * morphTargetInfluences[ 7 ];

	#endif

#endif
`;var $l=`
float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;

#ifdef FLAT_SHADED

	// Workaround for Adreno GPUs not able to do dFdx( vViewPosition )

	vec3 fdx = vec3( dFdx( vViewPosition.x ), dFdx( vViewPosition.y ), dFdx( vViewPosition.z ) );
	vec3 fdy = vec3( dFdy( vViewPosition.x ), dFdy( vViewPosition.y ), dFdy( vViewPosition.z ) );
	vec3 normal = normalize( cross( fdx, fdy ) );

#else

	vec3 normal = normalize( vNormal );

	#ifdef DOUBLE_SIDED

		normal = normal * faceDirection;

	#endif

	#ifdef USE_TANGENT

		vec3 tangent = normalize( vTangent );
		vec3 bitangent = normalize( vBitangent );

		#ifdef DOUBLE_SIDED

			tangent = tangent * faceDirection;
			bitangent = bitangent * faceDirection;

		#endif

		#if defined( TANGENTSPACE_NORMALMAP ) || defined( USE_CLEARCOAT_NORMALMAP )

			mat3 vTBN = mat3( tangent, bitangent, normal );

		#endif

	#endif

#endif

// non perturbed normal for clearcoat among others

vec3 geometryNormal = normal;

`;var ec=`

#ifdef OBJECTSPACE_NORMALMAP

	normal = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0; // overrides both flatShading and attribute normals

	#ifdef FLIP_SIDED

		normal = - normal;

	#endif

	#ifdef DOUBLE_SIDED

		normal = normal * faceDirection;

	#endif

	normal = normalize( normalMatrix * normal );

#elif defined( TANGENTSPACE_NORMALMAP )

	vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;

	#ifdef USE_TANGENT

		normal = normalize( vTBN * mapN );

	#else

		normal = perturbNormal2Arb( -vViewPosition, normal, mapN, faceDirection );

	#endif

#elif defined( USE_BUMPMAP )

	normal = perturbNormalArb( -vViewPosition, normal, dHdxy_fwd(), faceDirection );

#endif
`;var tc=`
#ifdef USE_NORMALMAP

	uniform sampler2D normalMap;
	uniform vec2 normalScale;

#endif

#ifdef OBJECTSPACE_NORMALMAP

	uniform mat3 normalMatrix;

#endif

#if ! defined ( USE_TANGENT ) && ( defined ( TANGENTSPACE_NORMALMAP ) || defined ( USE_CLEARCOAT_NORMALMAP ) )

	// Normal Mapping Without Precomputed Tangents
	// http://www.thetenthplanet.de/archives/1180

	vec3 perturbNormal2Arb( vec3 eye_pos, vec3 surf_norm, vec3 mapN, float faceDirection ) {

		// Workaround for Adreno 3XX dFd*( vec3 ) bug. See #9988

		vec3 q0 = vec3( dFdx( eye_pos.x ), dFdx( eye_pos.y ), dFdx( eye_pos.z ) );
		vec3 q1 = vec3( dFdy( eye_pos.x ), dFdy( eye_pos.y ), dFdy( eye_pos.z ) );
		vec2 st0 = dFdx( vUv.st );
		vec2 st1 = dFdy( vUv.st );

		vec3 N = surf_norm; // normalized

		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );

		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;

		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : faceDirection * inversesqrt( det );

		return normalize( T * ( mapN.x * scale ) + B * ( mapN.y * scale ) + N * mapN.z );

	}

#endif
`;var nc=`
#ifdef CLEARCOAT

	vec3 clearcoatNormal = geometryNormal;

#endif
`;var ic=`
#ifdef USE_CLEARCOAT_NORMALMAP

	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;

	#ifdef USE_TANGENT

		clearcoatNormal = normalize( vTBN * clearcoatMapN );

	#else

		clearcoatNormal = perturbNormal2Arb( - vViewPosition, clearcoatNormal, clearcoatMapN, faceDirection );

	#endif

#endif
`;var rc=`

#ifdef USE_CLEARCOATMAP

	uniform sampler2D clearcoatMap;

#endif

#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	uniform sampler2D clearcoatRoughnessMap;

#endif

#ifdef USE_CLEARCOAT_NORMALMAP

	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;

#endif
`;var oc=`
vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}

vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}

const float PackUpscale = 256. / 255.; // fraction -> 0..1 (including 1)
const float UnpackDownscale = 255. / 256.; // 0..1 -> fraction (excluding 1)

const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );

const float ShiftRight8 = 1. / 256.;

vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8; // tidy overflow
	return r * PackUpscale;
}

float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}

vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ));
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w);
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}

// NOTE: viewZ/eyeZ is < 0 when in front of the camera per OpenGL conventions

float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float linearClipZ, const in float near, const in float far ) {
	return linearClipZ * ( near - far ) - near;
}

// NOTE: https://twitter.com/gonnavis/status/1377183786949959682

float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return (( near + viewZ ) * far ) / (( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float invClipZ, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * invClipZ - far );
}
`;var ac=`
#ifdef PREMULTIPLIED_ALPHA

	// Get get normal blending with premultipled, use with CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AddEquation.
	gl_FragColor.rgb *= gl_FragColor.a;

#endif
`;var sc=`
vec4 mvPosition = vec4( transformed, 1.0 );

#ifdef USE_INSTANCING

	mvPosition = instanceMatrix * mvPosition;

#endif

mvPosition = modelViewMatrix * mvPosition;

gl_Position = projectionMatrix * mvPosition;
`;var lc=`
#ifdef DITHERING

	gl_FragColor.rgb = dithering( gl_FragColor.rgb );

#endif
`;var cc=`
#ifdef DITHERING

	// based on https://www.shadertoy.com/view/MslGR8
	vec3 dithering( vec3 color ) {
		//Calculate grid position
		float grid_position = rand( gl_FragCoord.xy );

		//Shift the individual colors differently, thus making it even harder to see the dithering pattern
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );

		//modify shift acording to grid position.
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );

		//shift the color by dither_shift
		return color + dither_shift_RGB;
	}

#endif
`;var hc=`
float roughnessFactor = roughness;

#ifdef USE_ROUGHNESSMAP

	vec4 texelRoughness = texture2D( roughnessMap, vUv );

	// reads channel G, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	roughnessFactor *= texelRoughness.g;

#endif
`;var dc=`
#ifdef USE_ROUGHNESSMAP

	uniform sampler2D roughnessMap;

#endif
`;var fc=`
#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];

		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		varying vec4 vSpotShadowCoord[ NUM_SPOT_LIGHT_SHADOWS ];

		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];

		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};

		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): create uniforms for area light shadows

	#endif
	*/

	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {

		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );

	}

	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {

		return unpackRGBATo2Half( texture2D( shadow, uv ) );

	}

	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){

		float occlusion = 1.0;

		vec2 distribution = texture2DDistribution( shadow, uv );

		float hard_shadow = step( compare , distribution.x ); // Hard Shadow

		if (hard_shadow != 1.0 ) {

			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance ); // Chebeyshevs inequality
			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 ); // 0.3 reduces light bleed
			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );

		}
		return occlusion;

	}

	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {

		float shadow = 1.0;

		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;

		// if ( something && something ) breaks ATI OpenGL shader compiler
		// if ( all( something, something ) ) using this instead

		bvec4 inFrustumVec = bvec4 ( shadowCoord.x >= 0.0, shadowCoord.x <= 1.0, shadowCoord.y >= 0.0, shadowCoord.y <= 1.0 );
		bool inFrustum = all( inFrustumVec );

		bvec2 frustumTestVec = bvec2( inFrustum, shadowCoord.z <= 1.0 );

		bool frustumTest = all( frustumTestVec );

		if ( frustumTest ) {

		#if defined( SHADOWMAP_TYPE_PCF )

			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;

			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;

			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );

		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )

			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;

			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;

			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ), 
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ), 
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ), 
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ), 
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ), 
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ), 
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );

		#elif defined( SHADOWMAP_TYPE_VSM )

			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );

		#else // no percentage-closer filtering:

			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );

		#endif

		}

		return shadow;

	}

	// cubeToUV() maps a 3D direction vector suitable for cube texture mapping to a 2D
	// vector suitable for 2D texture mapping. This code uses the following layout for the
	// 2D texture:
	//
	// xzXZ
	//  y Y
	//
	// Y - Positive y direction
	// y - Negative y direction
	// X - Positive x direction
	// x - Negative x direction
	// Z - Positive z direction
	// z - Negative z direction
	//
	// Source and test bed:
	// https://gist.github.com/tschw/da10c43c467ce8afd0c4

	vec2 cubeToUV( vec3 v, float texelSizeY ) {

		// Number of texels to avoid at the edge of each square

		vec3 absV = abs( v );

		// Intersect unit cube

		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;

		// Apply scale to avoid seams

		// two texels less per square (one texel will do for NEAREST)
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );

		// Unwrap

		// space: -1 ... 1 range for each square
		//
		// #X##		dim    := ( 4 , 2 )
		//  # #		center := ( 1 , 1 )

		vec2 planar = v.xy;

		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;

		if ( absV.z >= almostOne ) {

			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;

		} else if ( absV.x >= almostOne ) {

			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;

		} else if ( absV.y >= almostOne ) {

			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;

		}

		// Transform to UV space

		// scale := 0.5 / dim
		// translate := ( center + 0.5 ) / dim
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );

	}

	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {

		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );

		// for point lights, the uniform @vShadowCoord is re-purposed to hold
		// the vector from the light to the world-space position of the fragment.
		vec3 lightToPosition = shadowCoord.xyz;

		// dp = normalized distance from light to fragment position
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear ); // need to clamp?
		dp += shadowBias;

		// bd3D = base direction 3D
		vec3 bd3D = normalize( lightToPosition );

		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )

			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;

			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );

		#else // no percentage-closer filtering

			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );

		#endif

	}

#endif
`;var uc=`
#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];

		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

		uniform mat4 spotShadowMatrix[ NUM_SPOT_LIGHT_SHADOWS ];
		varying vec4 vSpotShadowCoord[ NUM_SPOT_LIGHT_SHADOWS ];

		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];

		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};

		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): uniforms for area light shadows

	#endif
	*/

#endif
`;var pc=`
#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SPOT_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0

		// Offsetting the position used for querying occlusion along the world normal can be used to reduce shadow acne.
		vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		vec4 shadowWorldPosition;

	#endif

	#if NUM_DIR_LIGHT_SHADOWS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {

		shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
		vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;

	}
	#pragma unroll_loop_end

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {

		shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias, 0 );
		vSpotShadowCoord[ i ] = spotShadowMatrix[ i ] * shadowWorldPosition;

	}
	#pragma unroll_loop_end

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {

		shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
		vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;

	}
	#pragma unroll_loop_end

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): update vAreaShadowCoord with area light info

	#endif
	*/

#endif
`;var mc=`
float getShadowMask() {

	float shadow = 1.0;

	#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

	DirectionalLightShadow directionalLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {

		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

	SpotLightShadow spotLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {

		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotShadowCoord[ i ] ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

	PointLightShadow pointLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {

		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): update shadow for Area light

	#endif
	*/

	#endif

	return shadow;

}
`;var gc=`
#ifdef USE_SKINNING

	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );

#endif
`;var vc=`
#ifdef USE_SKINNING

	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;

	#ifdef BONE_TEXTURE

		uniform highp sampler2D boneTexture;
		uniform int boneTextureSize;

		mat4 getBoneMatrix( const in float i ) {

			float j = i * 4.0;
			float x = mod( j, float( boneTextureSize ) );
			float y = floor( j / float( boneTextureSize ) );

			float dx = 1.0 / float( boneTextureSize );
			float dy = 1.0 / float( boneTextureSize );

			y = dy * ( y + 0.5 );

			vec4 v1 = texture2D( boneTexture, vec2( dx * ( x + 0.5 ), y ) );
			vec4 v2 = texture2D( boneTexture, vec2( dx * ( x + 1.5 ), y ) );
			vec4 v3 = texture2D( boneTexture, vec2( dx * ( x + 2.5 ), y ) );
			vec4 v4 = texture2D( boneTexture, vec2( dx * ( x + 3.5 ), y ) );

			mat4 bone = mat4( v1, v2, v3, v4 );

			return bone;

		}

	#else

		uniform mat4 boneMatrices[ MAX_BONES ];

		mat4 getBoneMatrix( const in float i ) {

			mat4 bone = boneMatrices[ int(i) ];
			return bone;

		}

	#endif

#endif
`;var xc=`
#ifdef USE_SKINNING

	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );

	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;

	transformed = ( bindMatrixInverse * skinned ).xyz;

#endif
`;var _c=`
#ifdef USE_SKINNING

	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;

	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;

	#ifdef USE_TANGENT

		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;

	#endif

#endif
`;var yc=`
float specularStrength;

#ifdef USE_SPECULARMAP

	vec4 texelSpecular = texture2D( specularMap, vUv );
	specularStrength = texelSpecular.r;

#else

	specularStrength = 1.0;

#endif
`;var wc=`
#ifdef USE_SPECULARMAP

	uniform sampler2D specularMap;

#endif
`;var Mc=`
#if defined( TONE_MAPPING )

	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );

#endif
`;var Ec=`
#ifndef saturate
// <common> may have defined saturate() already
#define saturate(a) clamp( a, 0.0, 1.0 )
#endif

uniform float toneMappingExposure;

// exposure only
vec3 LinearToneMapping( vec3 color ) {

	return toneMappingExposure * color;

}

// source: https://www.cs.utah.edu/~reinhard/cdrom/
vec3 ReinhardToneMapping( vec3 color ) {

	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );

}

// source: http://filmicworlds.com/blog/filmic-tonemapping-operators/
vec3 OptimizedCineonToneMapping( vec3 color ) {

	// optimized filmic operator by Jim Hejl and Richard Burgess-Dawson
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );

}

// source: https://github.com/selfshadow/ltc_code/blob/master/webgl/shaders/ltc/ltc_blit.fs
vec3 RRTAndODTFit( vec3 v ) {

	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;

}

// this implementation of ACES is modified to accommodate a brighter viewing environment.
// the scale factor of 1/0.6 is subjective. see discussion in #19621.

vec3 ACESFilmicToneMapping( vec3 color ) {

	// sRGB => XYZ => D65_2_D60 => AP1 => RRT_SAT
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ), // transposed from source
		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);

	// ODT_SAT => XYZ => D60_2_D65 => sRGB
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ), // transposed from source
		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);

	color *= toneMappingExposure / 0.6;

	color = ACESInputMat * color;

	// Apply RRT and ODT
	color = RRTAndODTFit( color );

	color = ACESOutputMat * color;

	// Clamp to [0, 1]
	return saturate( color );

}

vec3 CustomToneMapping( vec3 color ) { return color; }
`;var bc=`
#ifdef USE_TRANSMISSIONMAP

	totalTransmission *= texture2D( transmissionMap, vUv ).r;

#endif
`;var Tc=`
#ifdef USE_TRANSMISSIONMAP

	uniform sampler2D transmissionMap;

#endif
`;var Sc=`
#if ( defined( USE_UV ) && ! defined( UVS_VERTEX_ONLY ) )

	varying vec2 vUv;

#endif
`;var Ac=`
#ifdef USE_UV

	#ifdef UVS_VERTEX_ONLY

		vec2 vUv;

	#else

		varying vec2 vUv;

	#endif

	uniform mat3 uvTransform;

#endif
`;var Rc=`
#ifdef USE_UV

	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;

#endif
`;var Lc=`
#if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )

	varying vec2 vUv2;

#endif
`;var Cc=`
#if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )

	attribute vec2 uv2;
	varying vec2 vUv2;

	uniform mat3 uv2Transform;

#endif
`;var Ic=`
#if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )

	vUv2 = ( uv2Transform * vec3( uv2, 1 ) ).xy;

#endif
`;var Dc=`
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP )

	vec4 worldPosition = vec4( transformed, 1.0 );

	#ifdef USE_INSTANCING

		worldPosition = instanceMatrix * worldPosition;

	#endif

	worldPosition = modelMatrix * worldPosition;

#endif
`;var Pc=`
uniform sampler2D t2D;

varying vec2 vUv;

void main() {

	vec4 texColor = texture2D( t2D, vUv );

	gl_FragColor = mapTexelToLinear( texColor );

	#include <tonemapping_fragment>
	#include <encodings_fragment>

}
`;var Fc=`
varying vec2 vUv;
uniform mat3 uvTransform;

void main() {

	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;

	gl_Position = vec4( position.xy, 1.0, 1.0 );

}
`;var Nc=`
#include <envmap_common_pars_fragment>
uniform float opacity;

varying vec3 vWorldDirection;

#include <cube_uv_reflection_fragment>

void main() {

	vec3 vReflect = vWorldDirection;
	#include <envmap_fragment>

	gl_FragColor = envColor;
	gl_FragColor.a *= opacity;

	#include <tonemapping_fragment>
	#include <encodings_fragment>

}
`;var Oc=`
varying vec3 vWorldDirection;

#include <common>

void main() {

	vWorldDirection = transformDirection( position, modelMatrix );

	#include <begin_vertex>
	#include <project_vertex>

	gl_Position.z = gl_Position.w; // set z to camera.far

}
`;var Uc=`
#if DEPTH_PACKING == 3200

	uniform float opacity;

#endif

#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

varying vec2 vHighPrecisionZW;

void main() {

	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( 1.0 );

	#if DEPTH_PACKING == 3200

		diffuseColor.a = opacity;

	#endif

	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>

	#include <logdepthbuf_fragment>

	// Higher precision equivalent of gl_FragCoord.z. This assumes depthRange has been left to its default values.
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;

	#if DEPTH_PACKING == 3200

		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );

	#elif DEPTH_PACKING == 3201

		gl_FragColor = packDepthToRGBA( fragCoordZ );

	#endif

}
`;var zc=`
#include <common>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

// This is used for computing an equivalent of gl_FragCoord.z that is as high precision as possible.
// Some platforms compute gl_FragCoord at a lower precision which makes the manually computed value better for
// depth-based postprocessing effects. Reproduced on iPad with A10 processor / iPadOS 13.3.1.
varying vec2 vHighPrecisionZW;

void main() {

	#include <uv_vertex>

	#include <skinbase_vertex>

	#ifdef USE_DISPLACEMENTMAP

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vHighPrecisionZW = gl_Position.zw;

}
`;var Bc=`
#define DISTANCE

uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;

#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <clipping_planes_pars_fragment>

void main () {

	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( 1.0 );

	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>

	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist ); // clamp to [ 0, 1 ]

	gl_FragColor = packDepthToRGBA( dist );

}
`;var Vc=`
#define DISTANCE

varying vec3 vWorldPosition;

#include <common>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>

	#include <skinbase_vertex>

	#ifdef USE_DISPLACEMENTMAP

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>

	vWorldPosition = worldPosition.xyz;

}
`;var Gc=`
uniform sampler2D tEquirect;

varying vec3 vWorldDirection;

#include <common>

void main() {

	vec3 direction = normalize( vWorldDirection );

	vec2 sampleUV = equirectUv( direction );

	vec4 texColor = texture2D( tEquirect, sampleUV );

	gl_FragColor = mapTexelToLinear( texColor );

	#include <tonemapping_fragment>
	#include <encodings_fragment>

}
`;var kc=`
varying vec3 vWorldDirection;

#include <common>

void main() {

	vWorldDirection = transformDirection( position, modelMatrix );

	#include <begin_vertex>
	#include <project_vertex>

}
`;var Wc=`
uniform vec3 diffuse;
uniform float opacity;

uniform float dashSize;
uniform float totalSize;

varying float vLineDistance;

#include <common>
#include <color_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	if ( mod( vLineDistance, totalSize ) > dashSize ) {

		discard;

	}

	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );

	#include <logdepthbuf_fragment>
	#include <color_fragment>

	outgoingLight = diffuseColor.rgb; // simple shader

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>

}
`;var Hc=`
uniform float scale;
attribute float lineDistance;

varying float vLineDistance;

#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	vLineDistance = scale * lineDistance;

	#include <color_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

}
`;var Xc=`
uniform vec3 diffuse;
uniform float opacity;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif

#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <uv2_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <specularmap_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );

	// accumulation (baked indirect lighting only)
	#ifdef USE_LIGHTMAP
	
		vec4 lightMapTexel= texture2D( lightMap, vUv2 );
		reflectedLight.indirectDiffuse += lightMapTexelToLinear( lightMapTexel ).rgb * lightMapIntensity;

	#else

		reflectedLight.indirectDiffuse += vec3( 1.0 );

	#endif

	// modulation
	#include <aomap_fragment>

	reflectedLight.indirectDiffuse *= diffuseColor.rgb;

	vec3 outgoingLight = reflectedLight.indirectDiffuse;

	#include <envmap_fragment>

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`;var qc=`
#include <common>
#include <uv_pars_vertex>
#include <uv2_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <uv2_vertex>
	#include <color_vertex>
	#include <skinbase_vertex>

	#ifdef USE_ENVMAP

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>

	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>

}
`;var Yc=`
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;

varying vec3 vLightFront;
varying vec3 vIndirectFront;

#ifdef DOUBLE_SIDED
	varying vec3 vLightBack;
	varying vec3 vIndirectBack;
#endif


#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <uv2_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <fog_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <specularmap_fragment>
	#include <emissivemap_fragment>

	// accumulation

	#ifdef DOUBLE_SIDED

		reflectedLight.indirectDiffuse += ( gl_FrontFacing ) ? vIndirectFront : vIndirectBack;

	#else

		reflectedLight.indirectDiffuse += vIndirectFront;

	#endif

	#include <lightmap_fragment>

	reflectedLight.indirectDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb );

	#ifdef DOUBLE_SIDED

		reflectedLight.directDiffuse = ( gl_FrontFacing ) ? vLightFront : vLightBack;

	#else

		reflectedLight.directDiffuse = vLightFront;

	#endif

	reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();

	// modulation

	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;

	#include <envmap_fragment>

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}
`;var jc=`
#define LAMBERT

varying vec3 vLightFront;
varying vec3 vIndirectFront;

#ifdef DOUBLE_SIDED
	varying vec3 vLightBack;
	varying vec3 vIndirectBack;
#endif

#include <common>
#include <uv_pars_vertex>
#include <uv2_pars_vertex>
#include <envmap_pars_vertex>
#include <bsdfs>
#include <lights_pars_begin>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <uv2_vertex>
	#include <color_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <lights_lambert_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}
`;var Zc=`
#define MATCAP

uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;

varying vec3 vViewPosition;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif

#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>

#include <fog_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>

	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5; // 0.495 to remove artifacts caused by undersized matcap disks

	#ifdef USE_MATCAP

		vec4 matcapColor = texture2D( matcap, uv );
		matcapColor = matcapTexelToLinear( matcapColor );

	#else

		vec4 matcapColor = vec4( 1.0 );

	#endif

	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`;var Jc=`
#define MATCAP

varying vec3 vViewPosition;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif

#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>

#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

	#ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED

		vNormal = normalize( transformedNormal );

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

	vViewPosition = - mvPosition.xyz;

}
`;var Kc=`
#define TOON

uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <uv2_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`;var Qc=`
#define TOON

varying vec3 vViewPosition;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif

#include <common>
#include <uv_pars_vertex>
#include <uv2_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <uv2_vertex>
	#include <color_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

#ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED

	vNormal = normalize( transformedNormal );

#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`;var $c=`
#define PHONG

uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <uv2_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;

	#include <envmap_fragment>

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`;var eh=`
#define PHONG

varying vec3 vViewPosition;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif

#include <common>
#include <uv_pars_vertex>
#include <uv2_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <uv2_vertex>
	#include <color_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

#ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED

	vNormal = normalize( transformedNormal );

#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`;var th=`
#define STANDARD

#ifdef PHYSICAL
	#define REFLECTIVITY
	#define CLEARCOAT
	#define TRANSMISSION
#endif

uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;

#ifdef TRANSMISSION
	uniform float transmission;
#endif

#ifdef REFLECTIVITY
	uniform float reflectivity;
#endif

#ifdef CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif

#ifdef USE_SHEEN
	uniform vec3 sheen;
#endif

varying vec3 vViewPosition;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

	#ifdef USE_TANGENT

		varying vec3 vTangent;
		varying vec3 vBitangent;

	#endif

#endif

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <uv2_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <transmissionmap_pars_fragment>
#include <bsdfs>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <lights_physical_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#ifdef TRANSMISSION
		float totalTransmission = transmission;
	#endif

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <transmissionmap_fragment>

	// accumulation
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;

	// this is a stub for the transmission model
	#ifdef TRANSMISSION
		diffuseColor.a *= mix( saturate( 1. - totalTransmission + linearToRelativeLuminance( reflectedLight.directSpecular + reflectedLight.indirectSpecular ) ), 1.0, metalness );
	#endif

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`;var nh=`
#define STANDARD

varying vec3 vViewPosition;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

	#ifdef USE_TANGENT

		varying vec3 vTangent;
		varying vec3 vBitangent;

	#endif

#endif

#include <common>
#include <uv_pars_vertex>
#include <uv2_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <uv2_vertex>
	#include <color_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

#ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED

	vNormal = normalize( transformedNormal );

	#ifdef USE_TANGENT

		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );

	#endif

#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`;var ih=`
#define NORMAL

uniform float opacity;

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( TANGENTSPACE_NORMALMAP )

	varying vec3 vViewPosition;

#endif

#ifndef FLAT_SHADED

	varying vec3 vNormal;

	#ifdef USE_TANGENT

		varying vec3 vTangent;
		varying vec3 vBitangent;

	#endif

#endif

#include <packing>
#include <uv_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>

	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );

}
`;var rh=`
#define NORMAL

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( TANGENTSPACE_NORMALMAP )

	varying vec3 vViewPosition;

#endif

#ifndef FLAT_SHADED

	varying vec3 vNormal;

	#ifdef USE_TANGENT

		varying vec3 vTangent;
		varying vec3 vBitangent;

	#endif

#endif

#include <common>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

#ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED

	vNormal = normalize( transformedNormal );

	#ifdef USE_TANGENT

		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );

	#endif

#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( TANGENTSPACE_NORMALMAP )

	vViewPosition = - mvPosition.xyz;

#endif

}
`;var oh=`
uniform vec3 diffuse;
uniform float opacity;

#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );

	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>

	outgoingLight = diffuseColor.rgb;

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>

}
`;var ah=`
uniform float size;
uniform float scale;

#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <color_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>

	gl_PointSize = size;

	#ifdef USE_SIZEATTENUATION

		bool isPerspective = isPerspectiveMatrix( projectionMatrix );

		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );

	#endif

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>

}
`;var sh=`
uniform vec3 color;
uniform float opacity;

#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>

void main() {

	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>

}
`;var lh=`
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>

void main() {

	#include <begin_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`;var ch=`
uniform vec3 diffuse;
uniform float opacity;

#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>

	outgoingLight = diffuseColor.rgb;

	gl_FragColor = vec4( outgoingLight, diffuseColor.a );

	#include <tonemapping_fragment>
	#include <encodings_fragment>
	#include <fog_fragment>

}
`;var hh=`
uniform float rotation;
uniform vec2 center;

#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>

	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );

	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );

	#ifndef USE_SIZEATTENUATION

		bool isPerspective = isPerspectiveMatrix( projectionMatrix );

		if ( isPerspective ) scale *= - mvPosition.z;

	#endif

	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;

	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;

	mvPosition.xy += rotatedPosition;

	gl_Position = projectionMatrix * mvPosition;

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

}
`;var ge={alphamap_fragment:Hs,alphamap_pars_fragment:Xs,alphatest_fragment:qs,aomap_fragment:Ys,aomap_pars_fragment:js,begin_vertex:Zs,beginnormal_vertex:Js,bsdfs:Ks,bumpmap_pars_fragment:Qs,clipping_planes_fragment:$s,clipping_planes_pars_fragment:el,clipping_planes_pars_vertex:tl,clipping_planes_vertex:nl,color_fragment:il,color_pars_fragment:rl,color_pars_vertex:ol,color_vertex:al,common:sl,cube_uv_reflection_fragment:ll,defaultnormal_vertex:cl,displacementmap_pars_vertex:hl,displacementmap_vertex:dl,emissivemap_fragment:fl,emissivemap_pars_fragment:ul,encodings_fragment:pl,encodings_pars_fragment:ml,envmap_fragment:gl,envmap_common_pars_fragment:vl,envmap_pars_fragment:xl,envmap_pars_vertex:_l,envmap_physical_pars_fragment:Cl,envmap_vertex:yl,fog_vertex:wl,fog_pars_vertex:Ml,fog_fragment:El,fog_pars_fragment:bl,gradientmap_pars_fragment:Tl,lightmap_fragment:Sl,lightmap_pars_fragment:Al,lights_lambert_vertex:Rl,lights_pars_begin:Ll,lights_toon_fragment:Il,lights_toon_pars_fragment:Dl,lights_phong_fragment:Pl,lights_phong_pars_fragment:Fl,lights_physical_fragment:Nl,lights_physical_pars_fragment:Ol,lights_fragment_begin:Ul,lights_fragment_maps:zl,lights_fragment_end:Bl,logdepthbuf_fragment:Vl,logdepthbuf_pars_fragment:Gl,logdepthbuf_pars_vertex:kl,logdepthbuf_vertex:Wl,map_fragment:Hl,map_pars_fragment:Xl,map_particle_fragment:ql,map_particle_pars_fragment:Yl,metalnessmap_fragment:jl,metalnessmap_pars_fragment:Zl,morphnormal_vertex:Jl,morphtarget_pars_vertex:Kl,morphtarget_vertex:Ql,normal_fragment_begin:$l,normal_fragment_maps:ec,normalmap_pars_fragment:tc,clearcoat_normal_fragment_begin:nc,clearcoat_normal_fragment_maps:ic,clearcoat_pars_fragment:rc,packing:oc,premultiplied_alpha_fragment:ac,project_vertex:sc,dithering_fragment:lc,dithering_pars_fragment:cc,roughnessmap_fragment:hc,roughnessmap_pars_fragment:dc,shadowmap_pars_fragment:fc,shadowmap_pars_vertex:uc,shadowmap_vertex:pc,shadowmask_pars_fragment:mc,skinbase_vertex:gc,skinning_pars_vertex:vc,skinning_vertex:xc,skinnormal_vertex:_c,specularmap_fragment:yc,specularmap_pars_fragment:wc,tonemapping_fragment:Mc,tonemapping_pars_fragment:Ec,transmissionmap_fragment:bc,transmissionmap_pars_fragment:Tc,uv_pars_fragment:Sc,uv_pars_vertex:Ac,uv_vertex:Rc,uv2_pars_fragment:Lc,uv2_pars_vertex:Cc,uv2_vertex:Ic,worldpos_vertex:Dc,background_frag:Pc,background_vert:Fc,cube_frag:Nc,cube_vert:Oc,depth_frag:Uc,depth_vert:zc,distanceRGBA_frag:Bc,distanceRGBA_vert:Vc,equirect_frag:Gc,equirect_vert:kc,linedashed_frag:Wc,linedashed_vert:Hc,meshbasic_frag:Xc,meshbasic_vert:qc,meshlambert_frag:Yc,meshlambert_vert:jc,meshmatcap_frag:Zc,meshmatcap_vert:Jc,meshtoon_frag:Kc,meshtoon_vert:Qc,meshphong_frag:$c,meshphong_vert:eh,meshphysical_frag:th,meshphysical_vert:nh,normal_frag:ih,normal_vert:rh,points_frag:oh,points_vert:ah,shadow_frag:sh,shadow_vert:lh,sprite_frag:ch,sprite_vert:hh};var K={common:{diffuse:{value:new me(15658734)},opacity:{value:1},map:{value:null},uvTransform:{value:new Ve},uv2Transform:{value:new Ve},alphaMap:{value:null}},specularmap:{specularMap:{value:null}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},refractionRatio:{value:.98},maxMipLevel:{value:0}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1}},emissivemap:{emissiveMap:{value:null}},bumpmap:{bumpMap:{value:null},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalScale:{value:new fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementScale:{value:1},displacementBias:{value:0}},roughnessmap:{roughnessMap:{value:null}},metalnessmap:{metalnessMap:{value:null}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new me(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotShadowMap:{value:[]},spotShadowMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new me(15658734)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},uvTransform:{value:new Ve}},sprite:{diffuse:{value:new me(15658734)},opacity:{value:1},center:{value:new fe(.5,.5)},rotation:{value:0},map:{value:null},alphaMap:{value:null},uvTransform:{value:new Ve}}};var _t={basic:{uniforms:Ze([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.fog]),vertexShader:ge.meshbasic_vert,fragmentShader:ge.meshbasic_frag},lambert:{uniforms:Ze([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.fog,K.lights,{emissive:{value:new me(0)}}]),vertexShader:ge.meshlambert_vert,fragmentShader:ge.meshlambert_frag},phong:{uniforms:Ze([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new me(0)},specular:{value:new me(1118481)},shininess:{value:30}}]),vertexShader:ge.meshphong_vert,fragmentShader:ge.meshphong_frag},standard:{uniforms:Ze([K.common,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.roughnessmap,K.metalnessmap,K.fog,K.lights,{emissive:{value:new me(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag},toon:{uniforms:Ze([K.common,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.gradientmap,K.fog,K.lights,{emissive:{value:new me(0)}}]),vertexShader:ge.meshtoon_vert,fragmentShader:ge.meshtoon_frag},matcap:{uniforms:Ze([K.common,K.bumpmap,K.normalmap,K.displacementmap,K.fog,{matcap:{value:null}}]),vertexShader:ge.meshmatcap_vert,fragmentShader:ge.meshmatcap_frag},points:{uniforms:Ze([K.points,K.fog]),vertexShader:ge.points_vert,fragmentShader:ge.points_frag},dashed:{uniforms:Ze([K.common,K.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ge.linedashed_vert,fragmentShader:ge.linedashed_frag},depth:{uniforms:Ze([K.common,K.displacementmap]),vertexShader:ge.depth_vert,fragmentShader:ge.depth_frag},normal:{uniforms:Ze([K.common,K.bumpmap,K.normalmap,K.displacementmap,{opacity:{value:1}}]),vertexShader:ge.normal_vert,fragmentShader:ge.normal_frag},sprite:{uniforms:Ze([K.sprite,K.fog]),vertexShader:ge.sprite_vert,fragmentShader:ge.sprite_frag},background:{uniforms:{uvTransform:{value:new Ve},t2D:{value:null}},vertexShader:ge.background_vert,fragmentShader:ge.background_frag},cube:{uniforms:Ze([K.envmap,{opacity:{value:1}}]),vertexShader:ge.cube_vert,fragmentShader:ge.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ge.equirect_vert,fragmentShader:ge.equirect_frag},distanceRGBA:{uniforms:Ze([K.common,K.displacementmap,{referencePosition:{value:new T},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ge.distanceRGBA_vert,fragmentShader:ge.distanceRGBA_frag},shadow:{uniforms:Ze([K.lights,K.fog,{color:{value:new me(0)},opacity:{value:1}}]),vertexShader:ge.shadow_vert,fragmentShader:ge.shadow_frag}};_t.physical={uniforms:Ze([_t.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatNormalScale:{value:new fe(1,1)},clearcoatNormalMap:{value:null},sheen:{value:new me(0)},transmission:{value:0},transmissionMap:{value:null}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag};function dh(i,e,t,n,r){let o=new me(0),a=0,s,l,h=null,f=0,d=null;function c(g,v,x,m){let u=v.isScene===!0?v.background:null;u&&u.isTexture&&(u=e.get(u));let D=i.xr,I=D.getSession&&D.getSession();I&&I.environmentBlendMode==="additive"&&(u=null),u===null?p(o,a):u&&u.isColor&&(p(u,1),m=!0),(i.autoClear||m)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),u&&(u.isCubeTexture||u.mapping===Nn)?(l===void 0&&(l=new dt(new Kn(1,1,1),new xt({name:"BackgroundCubeMaterial",uniforms:qt(_t.cube.uniforms),vertexShader:_t.cube.vertexShader,fragmentShader:_t.cube.fragmentShader,side:De,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(L,_,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=u,l.material.uniforms.flipEnvMap.value=u.isCubeTexture&&u._needsFlipEnvMap?-1:1,(h!==u||f!==u.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=u,f=u.version,d=i.toneMapping),g.unshift(l,l.geometry,l.material,0,0,null)):u&&u.isTexture&&(s===void 0&&(s=new dt(new pr(2,2),new xt({name:"BackgroundMaterial",uniforms:qt(_t.background.uniforms),vertexShader:_t.background.vertexShader,fragmentShader:_t.background.fragmentShader,side:wn,depthTest:!1,depthWrite:!1,fog:!1})),s.geometry.deleteAttribute("normal"),Object.defineProperty(s.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(s)),s.material.uniforms.t2D.value=u,u.matrixAutoUpdate===!0&&u.updateMatrix(),s.material.uniforms.uvTransform.value.copy(u.matrix),(h!==u||f!==u.version||d!==i.toneMapping)&&(s.material.needsUpdate=!0,h=u,f=u.version,d=i.toneMapping),g.unshift(s,s.geometry,s.material,0,0,null))}function p(g,v){t.buffers.color.setClear(g.r,g.g,g.b,v,r)}return{getClearColor:function(){return o},setClearColor:function(g,v=1){o.set(g),a=v,p(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(g){a=g,p(o,a)},render:c}}function fh(i,e,t,n){let r=i.getParameter(i.MAX_VERTEX_ATTRIBS),o=n.isWebGL2?null:e.get("OES_vertex_array_object"),a=n.isWebGL2||o!==null,s={},l=v(null),h=l;function f(S,F,N,A,W){let Z=!1;if(a){let j=g(A,N,F);h!==j&&(h=j,c(h.object)),Z=x(A,W),Z&&m(A,W)}else{let j=F.wireframe===!0;(h.geometry!==A.id||h.program!==N.id||h.wireframe!==j)&&(h.geometry=A.id,h.program=N.id,h.wireframe=j,Z=!0)}S.isInstancedMesh===!0&&(Z=!0),W!==null&&t.update(W,i.ELEMENT_ARRAY_BUFFER),Z&&(P(S,F,N,A),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function d(){return n.isWebGL2?i.createVertexArray():o.createVertexArrayOES()}function c(S){return n.isWebGL2?i.bindVertexArray(S):o.bindVertexArrayOES(S)}function p(S){return n.isWebGL2?i.deleteVertexArray(S):o.deleteVertexArrayOES(S)}function g(S,F,N){let A=N.wireframe===!0,W=s[S.id];W===void 0&&(W={},s[S.id]=W);let Z=W[F.id];Z===void 0&&(Z={},W[F.id]=Z);let j=Z[A];return j===void 0&&(j=v(d()),Z[A]=j),j}function v(S){let F=[],N=[],A=[];for(let W=0;W<r;W++)F[W]=0,N[W]=0,A[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:N,attributeDivisors:A,object:S,attributes:{},index:null}}function x(S,F){let N=h.attributes,A=S.attributes,W=0;for(let Z in A){let j=N[Z],te=A[Z];if(j===void 0||j.attribute!==te||j.data!==te.data)return!0;W++}return h.attributesNum!==W||h.index!==F}function m(S,F){let N={},A=S.attributes,W=0;for(let Z in A){let j=A[Z],te={};te.attribute=j,j.data&&(te.data=j.data),N[Z]=te,W++}h.attributes=N,h.attributesNum=W,h.index=F}function u(){let S=h.newAttributes;for(let F=0,N=S.length;F<N;F++)S[F]=0}function D(S){I(S,0)}function I(S,F){let N=h.newAttributes,A=h.enabledAttributes,W=h.attributeDivisors;N[S]=1,A[S]===0&&(i.enableVertexAttribArray(S),A[S]=1),W[S]!==F&&((n.isWebGL2?i:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](S,F),W[S]=F)}function L(){let S=h.newAttributes,F=h.enabledAttributes;for(let N=0,A=F.length;N<A;N++)F[N]!==S[N]&&(i.disableVertexAttribArray(N),F[N]=0)}function _(S,F,N,A,W,Z){n.isWebGL2===!0&&(N===i.INT||N===i.UNSIGNED_INT)?i.vertexAttribIPointer(S,F,N,W,Z):i.vertexAttribPointer(S,F,N,A,W,Z)}function P(S,F,N,A){if(n.isWebGL2===!1&&(S.isInstancedMesh||A.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;u();let W=A.attributes,Z=N.getAttributes(),j=F.defaultAttributeValues;for(let te in Z){let ne=Z[te];if(ne>=0){let se=W[te];if(se!==void 0){let le=se.normalized,C=se.itemSize,be=t.get(se);if(be===void 0)continue;let xe=be.buffer,ve=be.type,ae=be.bytesPerElement;if(se.isInterleavedBufferAttribute){let ye=se.data,Ee=ye.stride,Le=se.offset;ye&&ye.isInstancedInterleavedBuffer?(I(ne,ye.meshPerAttribute),A._maxInstanceCount===void 0&&(A._maxInstanceCount=ye.meshPerAttribute*ye.count)):D(ne),i.bindBuffer(i.ARRAY_BUFFER,xe),_(ne,C,ve,le,Ee*ae,Le*ae)}else se.isInstancedBufferAttribute?(I(ne,se.meshPerAttribute),A._maxInstanceCount===void 0&&(A._maxInstanceCount=se.meshPerAttribute*se.count)):D(ne),i.bindBuffer(i.ARRAY_BUFFER,xe),_(ne,C,ve,le,0,0)}else if(te==="instanceMatrix"){let le=t.get(S.instanceMatrix);if(le===void 0)continue;let C=le.buffer,be=le.type;I(ne+0,1),I(ne+1,1),I(ne+2,1),I(ne+3,1),i.bindBuffer(i.ARRAY_BUFFER,C),i.vertexAttribPointer(ne+0,4,be,!1,64,0),i.vertexAttribPointer(ne+1,4,be,!1,64,16),i.vertexAttribPointer(ne+2,4,be,!1,64,32),i.vertexAttribPointer(ne+3,4,be,!1,64,48)}else if(te==="instanceColor"){let le=t.get(S.instanceColor);if(le===void 0)continue;let C=le.buffer,be=le.type;I(ne,1),i.bindBuffer(i.ARRAY_BUFFER,C),i.vertexAttribPointer(ne,3,be,!1,12,0)}else if(j!==void 0){let le=j[te];if(le!==void 0)switch(le.length){case 2:i.vertexAttrib2fv(ne,le);break;case 3:i.vertexAttrib3fv(ne,le);break;case 4:i.vertexAttrib4fv(ne,le);break;default:i.vertexAttrib1fv(ne,le)}}}}L()}function z(){H();for(let S in s){let F=s[S];for(let N in F){let A=F[N];for(let W in A)p(A[W].object),delete A[W];delete F[N]}delete s[S]}}function O(S){if(s[S.id]===void 0)return;let F=s[S.id];for(let N in F){let A=F[N];for(let W in A)p(A[W].object),delete A[W];delete F[N]}delete s[S.id]}function B(S){for(let F in s){let N=s[F];if(N[S.id]===void 0)continue;let A=N[S.id];for(let W in A)p(A[W].object),delete A[W];delete N[S.id]}}function H(){G(),h!==l&&(h=l,c(h.object))}function G(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:f,reset:H,resetDefaultState:G,dispose:z,releaseStatesOfGeometry:O,releaseStatesOfProgram:B,initAttributes:u,enableAttribute:D,disableUnusedAttributes:L}}function uh(i,e,t,n){let r=n.isWebGL2,o;function a(h){o=h}function s(h,f){i.drawArrays(o,h,f),t.update(f,o,1)}function l(h,f,d){if(d===0)return;let c,p;if(r)c=i,p="drawArraysInstanced";else if(c=e.get("ANGLE_instanced_arrays"),p="drawArraysInstancedANGLE",c===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}c[p](o,h,f,d),t.update(f,o,d)}this.setMode=a,this.render=s,this.renderInstances=l}function ph(i,e,t){let n;function r(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");n=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function o(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext<"u"&&i instanceof WebGL2RenderingContext||typeof WebGL2ComputeRenderingContext<"u"&&i instanceof WebGL2ComputeRenderingContext,s=t.precision!==void 0?t.precision:"highp",l=o(s);l!==s&&(console.warn("THREE.WebGLRenderer:",s,"not supported, using",l,"instead."),s=l);let h=t.logarithmicDepthBuffer===!0,f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),d=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),c=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),m=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),u=d>0,D=a||e.has("OES_texture_float"),I=u&&D,L=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,getMaxAnisotropy:r,getMaxPrecision:o,precision:s,logarithmicDepthBuffer:h,maxTextures:f,maxVertexTextures:d,maxTextureSize:c,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:v,maxVaryings:x,maxFragmentUniforms:m,vertexTextures:u,floatFragmentTextures:D,floatVertexTextures:I,maxSamples:L}}function mh(i){let e=this,t=null,n=0,r=!1,o=!1,a=new at,s=new Ve,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,c,p){let g=d.length!==0||c||n!==0||r;return r=c,t=f(d,p,0),n=d.length,g},this.beginShadows=function(){o=!0,f(null)},this.endShadows=function(){o=!1,h()},this.setState=function(d,c,p){let g=d.clippingPlanes,v=d.clipIntersection,x=d.clipShadows,m=i.get(d);if(!r||g===null||g.length===0||o&&!x)o?f(null):h();else{let u=o?0:n,D=u*4,I=m.clippingState||null;l.value=I,I=f(g,c,D,p);for(let L=0;L!==D;++L)I[L]=t[L];m.clippingState=I,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=u}};function h(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function f(d,c,p,g){let v=d!==null?d.length:0,x=null;if(v!==0){if(x=l.value,g!==!0||x===null){let m=p+v*4,u=c.matrixWorldInverse;s.getNormalMatrix(u),(x===null||x.length<m)&&(x=new Float32Array(m));for(let D=0,I=p;D!==v;++D,I+=4)a.copy(d[D]).applyMatrix4(u,s),a.normal.toArray(x,I),x[I+3]=a.constant}l.value=x,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,x}}function gh(i){let e=new WeakMap;function t(a,s){return s===Br?a.mapping=Fn:s===Vr&&(a.mapping=ui),a}function n(a){if(a&&a.isTexture){let s=a.mapping;if(s===Br||s===Vr)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let h=i.getRenderTarget(),f=new Ei(l.height/2);return f.fromEquirectangularTexture(i,a),e.set(a,f),i.setRenderTarget(h),a.addEventListener("dispose",r),t(f.texture,a.mapping)}else return null}}return a}function r(a){let s=a.target;s.removeEventListener("dispose",r);let l=e.get(s);l!==void 0&&(e.delete(s),l.dispose())}function o(){e=new WeakMap}return{get:n,dispose:o}}function vh(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?t("EXT_color_buffer_float"):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float")},get:function(n){let r=t(n);return r===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function xh(i,e,t,n){let r={},o=new WeakMap;function a(d){let c=d.target;c.index!==null&&e.remove(c.index);for(let g in c.attributes)e.remove(c.attributes[g]);c.removeEventListener("dispose",a),delete r[c.id];let p=o.get(c);p&&(e.remove(p),o.delete(c)),n.releaseStatesOfGeometry(c),c.isInstancedBufferGeometry===!0&&delete c._maxInstanceCount,t.memory.geometries--}function s(d,c){return r[c.id]===!0||(c.addEventListener("dispose",a),r[c.id]=!0,t.memory.geometries++),c}function l(d){let c=d.attributes;for(let g in c)e.update(c[g],i.ARRAY_BUFFER);let p=d.morphAttributes;for(let g in p){let v=p[g];for(let x=0,m=v.length;x<m;x++)e.update(v[x],i.ARRAY_BUFFER)}}function h(d){let c=[],p=d.index,g=d.attributes.position,v=0;if(p!==null){let u=p.array;v=p.version;for(let D=0,I=u.length;D<I;D+=3){let L=u[D+0],_=u[D+1],P=u[D+2];c.push(L,_,_,P,P,L)}}else{let u=g.array;v=g.version;for(let D=0,I=u.length/3-1;D<I;D+=3){let L=D+0,_=D+1,P=D+2;c.push(L,_,_,P,P,L)}}let x=new(nr(c)>65535?jn:Yn)(c,1);x.version=v;let m=o.get(d);m&&e.remove(m),o.set(d,x)}function f(d){let c=o.get(d);if(c){let p=d.index;p!==null&&c.version<p.version&&h(d)}else h(d);return o.get(d)}return{get:s,update:l,getWireframeAttribute:f}}function _h(i,e,t,n){let r=n.isWebGL2,o;function a(c){o=c}let s,l;function h(c){s=c.type,l=c.bytesPerElement}function f(c,p){i.drawElements(o,p,s,c*l),t.update(p,o,1)}function d(c,p,g){if(g===0)return;let v,x;if(r)v=i,x="drawElementsInstanced";else if(v=e.get("ANGLE_instanced_arrays"),x="drawElementsInstancedANGLE",v===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}v[x](o,p,s,c*l,g),t.update(p,o,g)}this.setMode=a,this.setIndex=h,this.render=f,this.renderInstances=d}function yh(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,a,s){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=s*(o/3);break;case i.LINES:t.lines+=s*(o/2);break;case i.LINE_STRIP:t.lines+=s*(o-1);break;case i.LINE_LOOP:t.lines+=s*o;break;case i.POINTS:t.points+=s*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){t.frame++,t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:n}}function jd(i,e){return i[0]-e[0]}function Zd(i,e){return Math.abs(e[1])-Math.abs(i[1])}function wh(i){let e={},t=new Float32Array(8),n=[];for(let o=0;o<8;o++)n[o]=[o,0];function r(o,a,s,l){let h=o.morphTargetInfluences,f=h===void 0?0:h.length,d=e[a.id];if(d===void 0){d=[];for(let x=0;x<f;x++)d[x]=[x,0];e[a.id]=d}for(let x=0;x<f;x++){let m=d[x];m[0]=x,m[1]=h[x]}d.sort(Zd);for(let x=0;x<8;x++)x<f&&d[x][1]?(n[x][0]=d[x][0],n[x][1]=d[x][1]):(n[x][0]=Number.MAX_SAFE_INTEGER,n[x][1]=0);n.sort(jd);let c=s.morphTargets&&a.morphAttributes.position,p=s.morphNormals&&a.morphAttributes.normal,g=0;for(let x=0;x<8;x++){let m=n[x],u=m[0],D=m[1];u!==Number.MAX_SAFE_INTEGER&&D?(c&&a.getAttribute("morphTarget"+x)!==c[u]&&a.setAttribute("morphTarget"+x,c[u]),p&&a.getAttribute("morphNormal"+x)!==p[u]&&a.setAttribute("morphNormal"+x,p[u]),t[x]=D,g+=D):(c&&a.hasAttribute("morphTarget"+x)===!0&&a.deleteAttribute("morphTarget"+x),p&&a.hasAttribute("morphNormal"+x)===!0&&a.deleteAttribute("morphNormal"+x),t[x]=0)}let v=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",t)}return{update:r}}function Mh(i,e,t,n){let r=new WeakMap;function o(l){let h=n.render.frame,f=l.geometry,d=e.get(l,f);return r.get(d)!==h&&(e.update(d),r.set(d,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",s)===!1&&l.addEventListener("dispose",s),t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER)),d}function a(){r=new WeakMap}function s(l){let h=l.target;h.removeEventListener("dispose",s),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var bi=class extends We{constructor(e=null,t=1,n=1,r=1){super(null),this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ne,this.minFilter=Ne,this.wrapR=et,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.needsUpdate=!0}};bi.prototype.isDataTexture2DArray=!0;var Ti=class extends We{constructor(e=null,t=1,n=1,r=1){super(null),this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ne,this.minFilter=Ne,this.wrapR=et,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.needsUpdate=!0}};Ti.prototype.isDataTexture3D=!0;var Lh=new We,Jd=new bi,Kd=new Ti,Ch=new Cn,Eh=[],bh=[],Th=new Float32Array(16),Sh=new Float32Array(9),Ah=new Float32Array(4);function ti(i,e,t){let n=i[0];if(n<=0||n>0)return i;let r=e*t,o=Eh[r];if(o===void 0&&(o=new Float32Array(r),Eh[r]=o),e!==0){n.toArray(o,0);for(let a=1,s=0;a!==e;++a)s+=t,i[a].toArray(o,s)}return o}function nt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Qe(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ih(i,e){let t=bh[e];t===void 0&&(t=new Int32Array(e),bh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Qd(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function $d(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nt(t,e))return;i.uniform2fv(this.addr,e),Qe(t,e)}}function ef(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(nt(t,e))return;i.uniform3fv(this.addr,e),Qe(t,e)}}function tf(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nt(t,e))return;i.uniform4fv(this.addr,e),Qe(t,e)}}function nf(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(nt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Qe(t,e)}else{if(nt(t,n))return;Ah.set(n),i.uniformMatrix2fv(this.addr,!1,Ah),Qe(t,n)}}function rf(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(nt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Qe(t,e)}else{if(nt(t,n))return;Sh.set(n),i.uniformMatrix3fv(this.addr,!1,Sh),Qe(t,n)}}function of(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(nt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Qe(t,e)}else{if(nt(t,n))return;Th.set(n),i.uniformMatrix4fv(this.addr,!1,Th),Qe(t,n)}}function af(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function sf(i,e){let t=this.cache;nt(t,e)||(i.uniform2iv(this.addr,e),Qe(t,e))}function lf(i,e){let t=this.cache;nt(t,e)||(i.uniform3iv(this.addr,e),Qe(t,e))}function cf(i,e){let t=this.cache;nt(t,e)||(i.uniform4iv(this.addr,e),Qe(t,e))}function hf(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function df(i,e){let t=this.cache;nt(t,e)||(i.uniform2uiv(this.addr,e),Qe(t,e))}function ff(i,e){let t=this.cache;nt(t,e)||(i.uniform3uiv(this.addr,e),Qe(t,e))}function uf(i,e){let t=this.cache;nt(t,e)||(i.uniform4uiv(this.addr,e),Qe(t,e))}function pf(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.safeSetTexture2D(e||Lh,r)}function mf(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||Kd,r)}function gf(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.safeSetTextureCube(e||Ch,r)}function vf(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||Jd,r)}function xf(i){switch(i){case 5126:return Qd;case 35664:return $d;case 35665:return ef;case 35666:return tf;case 35674:return nf;case 35675:return rf;case 35676:return of;case 5124:case 35670:return af;case 35667:case 35671:return sf;case 35668:case 35672:return lf;case 35669:case 35673:return cf;case 5125:return hf;case 36294:return df;case 36295:return ff;case 36296:return uf;case 35678:case 36198:case 36298:case 36306:case 35682:return pf;case 35679:case 36299:case 36307:return mf;case 35680:case 36300:case 36308:case 36293:return gf;case 36289:case 36303:case 36311:case 36292:return vf}}function _f(i,e){i.uniform1fv(this.addr,e)}function yf(i,e){let t=ti(e,this.size,2);i.uniform2fv(this.addr,t)}function wf(i,e){let t=ti(e,this.size,3);i.uniform3fv(this.addr,t)}function Mf(i,e){let t=ti(e,this.size,4);i.uniform4fv(this.addr,t)}function Ef(i,e){let t=ti(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function bf(i,e){let t=ti(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Tf(i,e){let t=ti(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Sf(i,e){i.uniform1iv(this.addr,e)}function Af(i,e){i.uniform2iv(this.addr,e)}function Rf(i,e){i.uniform3iv(this.addr,e)}function Lf(i,e){i.uniform4iv(this.addr,e)}function Cf(i,e){i.uniform1uiv(this.addr,e)}function If(i,e){i.uniform2uiv(this.addr,e)}function Df(i,e){i.uniform3uiv(this.addr,e)}function Pf(i,e){i.uniform4uiv(this.addr,e)}function Ff(i,e,t){let n=e.length,r=Ih(t,n);i.uniform1iv(this.addr,r);for(let o=0;o!==n;++o)t.safeSetTexture2D(e[o]||Lh,r[o])}function Nf(i,e,t){let n=e.length,r=Ih(t,n);i.uniform1iv(this.addr,r);for(let o=0;o!==n;++o)t.safeSetTextureCube(e[o]||Ch,r[o])}function Of(i){switch(i){case 5126:return _f;case 35664:return yf;case 35665:return wf;case 35666:return Mf;case 35674:return Ef;case 35675:return bf;case 35676:return Tf;case 5124:case 35670:return Sf;case 35667:case 35671:return Af;case 35668:case 35672:return Rf;case 35669:case 35673:return Lf;case 5125:return Cf;case 36294:return If;case 36295:return Df;case 36296:return Pf;case 35678:case 36198:case 36298:case 36306:case 35682:return Ff;case 35680:case 36300:case 36308:case 36293:return Nf}}function Uf(i,e,t){this.id=i,this.addr=t,this.cache=[],this.setValue=xf(e.type)}function Dh(i,e,t){this.id=i,this.addr=t,this.cache=[],this.size=e.size,this.setValue=Of(e.type)}Dh.prototype.updateCache=function(i){let e=this.cache;i instanceof Float32Array&&e.length!==i.length&&(this.cache=new Float32Array(i.length)),Qe(e,i)};function Ph(i){this.id=i,this.seq=[],this.map={}}Ph.prototype.setValue=function(i,e,t){let n=this.seq;for(let r=0,o=n.length;r!==o;++r){let a=n[r];a.setValue(i,e[a.id],t)}};var So=/(\w+)(\])?(\[|\.)?/g;function Rh(i,e){i.seq.push(e),i.map[e.id]=e}function zf(i,e,t){let n=i.name,r=n.length;for(So.lastIndex=0;;){let o=So.exec(n),a=So.lastIndex,s=o[1],l=o[2]==="]",h=o[3];if(l&&(s=s|0),h===void 0||h==="["&&a+2===r){Rh(t,h===void 0?new Uf(s,i,e):new Dh(s,i,e));break}else{let d=t.map[s];d===void 0&&(d=new Ph(s),Rh(t,d)),t=d}}}function Ft(i,e){this.seq=[],this.map={};let t=i.getProgramParameter(e,i.ACTIVE_UNIFORMS);for(let n=0;n<t;++n){let r=i.getActiveUniform(e,n),o=i.getUniformLocation(e,r.name);zf(r,o,this)}}Ft.prototype.setValue=function(i,e,t,n){let r=this.map[e];r!==void 0&&r.setValue(i,t,n)};Ft.prototype.setOptional=function(i,e,t){let n=e[t];n!==void 0&&this.setValue(i,t,n)};Ft.upload=function(i,e,t,n){for(let r=0,o=e.length;r!==o;++r){let a=e[r],s=t[a.id];s.needsUpdate!==!1&&a.setValue(i,s.value,n)}};Ft.seqWithValue=function(i,e){let t=[];for(let n=0,r=i.length;n!==r;++n){let o=i[n];o.id in e&&t.push(o)}return t};function Ao(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Bf=0;function Vf(i){let e=i.split(`
`);for(let t=0;t<e.length;t++)e[t]=t+1+": "+e[t];return e.join(`
`)}function Bh(i){switch(i){case rn:return["Linear","( value )"];case fs:return["sRGB","( value )"];case ps:return["RGBE","( value )"];case gs:return["RGBM","( value, 7.0 )"];case vs:return["RGBM","( value, 16.0 )"];case xs:return["RGBD","( value, 256.0 )"];case us:return["Gamma","( value, float( GAMMA_FACTOR ) )"];case ms:return["LogLuv","( value )"];default:return console.warn("THREE.WebGLProgram: Unsupported encoding:",i),["Linear","( value )"]}}function Fh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=i.getShaderInfoLog(e).trim();if(n&&r==="")return"";let o=i.getShaderSource(e);return"THREE.WebGLShader: gl.getShaderInfoLog() "+t+`
`+r+Vf(o)}function Si(i,e){let t=Bh(e);return"vec4 "+i+"( vec4 value ) { return "+t[0]+"ToLinear"+t[1]+"; }"}function Gf(i,e){let t=Bh(e);return"vec4 "+i+"( vec4 value ) { return LinearTo"+t[0]+t[1]+"; }"}function kf(i,e){let t;switch(e){case ga:t="Linear";break;case va:t="Reinhard";break;case xa:t="OptimizedCineon";break;case _a:t="ACESFilmic";break;case ya:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function Wf(i){return[i.extensionDerivatives||i.envMapCubeUV||i.bumpMap||i.tangentSpaceNormalMap||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Ai).join(`
`)}function Hf(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Xf(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){let a=i.getActiveAttrib(e,r).name;t[a]=i.getAttribLocation(e,a)}return t}function Ai(i){return i!==""}function Nh(i,e){return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Oh(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var qf=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ro(i){return i.replace(qf,Yf)}function Yf(i,e){let t=ge[e];if(t===void 0)throw new Error("Can not resolve #include <"+e+">");return Ro(t)}var jf=/#pragma unroll_loop[\s]+?for \( int i \= (\d+)\; i < (\d+)\; i \+\+ \) \{([\s\S]+?)(?=\})\}/g,Zf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Uh(i){return i.replace(Zf,Vh).replace(jf,Jf)}function Jf(i,e,t,n){return console.warn("WebGLProgram: #pragma unroll_loop shader syntax is deprecated. Please use #pragma unroll_loop_start syntax instead."),Vh(i,e,t,n)}function Vh(i,e,t,n){let r="";for(let o=parseInt(e);o<parseInt(t);o++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return r}function zh(i){let e="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Kf(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===zi?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Yo?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===yn&&(e="SHADOWMAP_TYPE_VSM"),e}function Qf(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Fn:case ui:e="ENVMAP_TYPE_CUBE";break;case Nn:case pi:e="ENVMAP_TYPE_CUBE_UV";break}return e}function $f(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ui:case pi:e="ENVMAP_MODE_REFRACTION";break}return e}function eu(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Gi:e="ENVMAP_BLENDING_MULTIPLY";break;case pa:e="ENVMAP_BLENDING_MIX";break;case ma:e="ENVMAP_BLENDING_ADD";break}return e}function Gh(i,e,t,n){let r=i.getContext(),o=t.defines,a=t.vertexShader,s=t.fragmentShader,l=Kf(t),h=Qf(t),f=$f(t),d=eu(t),c=i.gammaFactor>0?i.gammaFactor:1,p=t.isWebGL2?"":Wf(t),g=Hf(o),v=r.createProgram(),x,m,u=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=[g].filter(Ai).join(`
`),x.length>0&&(x+=`
`),m=[p,g].filter(Ai).join(`
`),m.length>0&&(m+=`
`)):(x=[zh(t),"#define SHADER_NAME "+t.shaderName,g,t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.supportsVertexTextures?"#define VERTEX_TEXTURES":"","#define GAMMA_FACTOR "+c,"#define MAX_BONES "+t.maxBones,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMap&&t.objectSpaceNormalMap?"#define OBJECTSPACE_NORMALMAP":"",t.normalMap&&t.tangentSpaceNormalMap?"#define TANGENTSPACE_NORMALMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.displacementMap&&t.supportsVertexTextures?"#define USE_DISPLACEMENTMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.vertexTangents?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUvs?"#define USE_UV":"",t.uvsVertexOnly?"#define UVS_VERTEX_ONLY":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.useVertexTexture?"#define BONE_TEXTURE":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_MORPHTARGETS","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ai).join(`
`),m=[p,zh(t),"#define SHADER_NAME "+t.shaderName,g,t.alphaTest?"#define ALPHATEST "+t.alphaTest+(t.alphaTest%1?"":".0"):"","#define GAMMA_FACTOR "+c,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMap&&t.objectSpaceNormalMap?"#define OBJECTSPACE_NORMALMAP":"",t.normalMap&&t.tangentSpaceNormalMap?"#define TANGENTSPACE_NORMALMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.sheen?"#define USE_SHEEN":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.vertexTangents?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUvs?"#define USE_UV":"",t.uvsVertexOnly?"#define UVS_VERTEX_ONLY":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.physicallyCorrectLights?"#define PHYSICALLY_CORRECT_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"",(t.extensionShaderTextureLOD||t.envMap)&&t.rendererExtensionShaderTextureLod?"#define TEXTURE_LOD_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Kt?"#define TONE_MAPPING":"",t.toneMapping!==Kt?ge.tonemapping_pars_fragment:"",t.toneMapping!==Kt?kf("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",ge.encodings_pars_fragment,t.map?Si("mapTexelToLinear",t.mapEncoding):"",t.matcap?Si("matcapTexelToLinear",t.matcapEncoding):"",t.envMap?Si("envMapTexelToLinear",t.envMapEncoding):"",t.emissiveMap?Si("emissiveMapTexelToLinear",t.emissiveMapEncoding):"",t.lightMap?Si("lightMapTexelToLinear",t.lightMapEncoding):"",Gf("linearToOutputTexel",t.outputEncoding),t.depthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ai).join(`
`)),a=Ro(a),a=Nh(a,t),a=Oh(a,t),s=Ro(s),s=Nh(s,t),s=Oh(s,t),a=Uh(a),s=Uh(s),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(u=`#version 300 es
`,x=["#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",t.glslVersion===vi?"":"out highp vec4 pc_fragColor;",t.glslVersion===vi?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let D=u+x+a,I=u+m+s,L=Ao(r,r.VERTEX_SHADER,D),_=Ao(r,r.FRAGMENT_SHADER,I);if(r.attachShader(v,L),r.attachShader(v,_),t.index0AttributeName!==void 0?r.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(v,0,"position"),r.linkProgram(v),i.debug.checkShaderErrors){let O=r.getProgramInfoLog(v).trim(),B=r.getShaderInfoLog(L).trim(),H=r.getShaderInfoLog(_).trim(),G=!0,S=!0;if(r.getProgramParameter(v,r.LINK_STATUS)===!1){G=!1;let F=Fh(r,L,"vertex"),N=Fh(r,_,"fragment");console.error("THREE.WebGLProgram: shader error: ",r.getError(),"gl.VALIDATE_STATUS",r.getProgramParameter(v,r.VALIDATE_STATUS),"gl.getProgramInfoLog",O,F,N)}else O!==""?console.warn("THREE.WebGLProgram: gl.getProgramInfoLog()",O):(B===""||H==="")&&(S=!1);S&&(this.diagnostics={runnable:G,programLog:O,vertexShader:{log:B,prefix:x},fragmentShader:{log:H,prefix:m}})}r.deleteShader(L),r.deleteShader(_);let P;this.getUniforms=function(){return P===void 0&&(P=new Ft(r,v)),P};let z;return this.getAttributes=function(){return z===void 0&&(z=Xf(r,v)),z},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(v),this.program=void 0},this.name=t.shaderName,this.id=Bf++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=L,this.fragmentShader=_,this}function kh(i,e,t,n,r,o){let a=[],s=n.isWebGL2,l=n.logarithmicDepthBuffer,h=n.floatVertexTextures,f=n.maxVertexUniforms,d=n.vertexTextures,c=n.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"},g=["precision","isWebGL2","supportsVertexTextures","outputEncoding","instancing","instancingColor","map","mapEncoding","matcap","matcapEncoding","envMap","envMapMode","envMapEncoding","envMapCubeUV","lightMap","lightMapEncoding","aoMap","emissiveMap","emissiveMapEncoding","bumpMap","normalMap","objectSpaceNormalMap","tangentSpaceNormalMap","clearcoatMap","clearcoatRoughnessMap","clearcoatNormalMap","displacementMap","specularMap","roughnessMap","metalnessMap","gradientMap","alphaMap","combine","vertexColors","vertexAlphas","vertexTangents","vertexUvs","uvsVertexOnly","fog","useFog","fogExp2","flatShading","sizeAttenuation","logarithmicDepthBuffer","skinning","maxBones","useVertexTexture","morphTargets","morphNormals","premultipliedAlpha","numDirLights","numPointLights","numSpotLights","numHemiLights","numRectAreaLights","numDirLightShadows","numPointLightShadows","numSpotLightShadows","shadowMapEnabled","shadowMapType","toneMapping","physicallyCorrectLights","alphaTest","doubleSided","flipSided","numClippingPlanes","numClipIntersection","depthPacking","dithering","sheen","transmissionMap"];function v(_){let z=_.skeleton.bones;if(h)return 1024;{let B=Math.floor((f-20)/4),H=Math.min(B,z.length);return H<z.length?(console.warn("THREE.WebGLRenderer: Skeleton has "+z.length+" bones. This GPU supports "+H+"."),0):H}}function x(_){let P;return _&&_.isTexture?P=_.encoding:_&&_.isWebGLRenderTarget?(console.warn("THREE.WebGLPrograms.getTextureEncodingFromMap: don't use render targets as textures. Use their .texture property instead."),P=_.texture.encoding):P=rn,P}function m(_,P,z,O,B){let H=O.fog,G=_.isMeshStandardMaterial?O.environment:null,S=e.get(_.envMap||G),F=p[_.type],N=B.isSkinnedMesh?v(B):0;_.precision!==null&&(c=n.getMaxPrecision(_.precision),c!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",c,"instead."));let A,W;if(F){let te=_t[F];A=te.vertexShader,W=te.fragmentShader}else A=_.vertexShader,W=_.fragmentShader;let Z=i.getRenderTarget();return{isWebGL2:s,shaderID:F,shaderName:_.type,vertexShader:A,fragmentShader:W,defines:_.defines,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:c,instancing:B.isInstancedMesh===!0,instancingColor:B.isInstancedMesh===!0&&B.instanceColor!==null,supportsVertexTextures:d,outputEncoding:Z!==null?x(Z.texture):i.outputEncoding,map:!!_.map,mapEncoding:x(_.map),matcap:!!_.matcap,matcapEncoding:x(_.matcap),envMap:!!S,envMapMode:S&&S.mapping,envMapEncoding:x(S),envMapCubeUV:!!S&&(S.mapping===Nn||S.mapping===pi),lightMap:!!_.lightMap,lightMapEncoding:x(_.lightMap),aoMap:!!_.aoMap,emissiveMap:!!_.emissiveMap,emissiveMapEncoding:x(_.emissiveMap),bumpMap:!!_.bumpMap,normalMap:!!_.normalMap,objectSpaceNormalMap:_.normalMapType===Ms,tangentSpaceNormalMap:_.normalMapType===ws,clearcoatMap:!!_.clearcoatMap,clearcoatRoughnessMap:!!_.clearcoatRoughnessMap,clearcoatNormalMap:!!_.clearcoatNormalMap,displacementMap:!!_.displacementMap,roughnessMap:!!_.roughnessMap,metalnessMap:!!_.metalnessMap,specularMap:!!_.specularMap,alphaMap:!!_.alphaMap,gradientMap:!!_.gradientMap,sheen:!!_.sheen,transmissionMap:!!_.transmissionMap,combine:_.combine,vertexTangents:_.normalMap&&_.vertexTangents,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&B.geometry&&B.geometry.attributes.color&&B.geometry.attributes.color.itemSize===4,vertexUvs:!!_.map||!!_.bumpMap||!!_.normalMap||!!_.specularMap||!!_.alphaMap||!!_.emissiveMap||!!_.roughnessMap||!!_.metalnessMap||!!_.clearcoatMap||!!_.clearcoatRoughnessMap||!!_.clearcoatNormalMap||!!_.displacementMap||!!_.transmissionMap,uvsVertexOnly:!(_.map||_.bumpMap||_.normalMap||_.specularMap||_.alphaMap||_.emissiveMap||_.roughnessMap||_.metalnessMap||_.clearcoatNormalMap||_.transmissionMap)&&!!_.displacementMap,fog:!!H,useFog:_.fog,fogExp2:H&&H.isFogExp2,flatShading:!!_.flatShading,sizeAttenuation:_.sizeAttenuation,logarithmicDepthBuffer:l,skinning:_.skinning&&N>0,maxBones:N,useVertexTexture:h,morphTargets:_.morphTargets,morphNormals:_.morphNormals,numDirLights:P.directional.length,numPointLights:P.point.length,numSpotLights:P.spot.length,numRectAreaLights:P.rectArea.length,numHemiLights:P.hemi.length,numDirLightShadows:P.directionalShadowMap.length,numPointLightShadows:P.pointShadowMap.length,numSpotLightShadows:P.spotShadowMap.length,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&z.length>0,shadowMapType:i.shadowMap.type,toneMapping:_.toneMapped?i.toneMapping:Kt,physicallyCorrectLights:i.physicallyCorrectLights,premultipliedAlpha:_.premultipliedAlpha,alphaTest:_.alphaTest,doubleSided:_.side===Ct,flipSided:_.side===De,depthPacking:_.depthPacking!==void 0?_.depthPacking:!1,index0AttributeName:_.index0AttributeName,extensionDerivatives:_.extensions&&_.extensions.derivatives,extensionFragDepth:_.extensions&&_.extensions.fragDepth,extensionDrawBuffers:_.extensions&&_.extensions.drawBuffers,extensionShaderTextureLOD:_.extensions&&_.extensions.shaderTextureLOD,rendererExtensionFragDepth:s||t.has("EXT_frag_depth"),rendererExtensionDrawBuffers:s||t.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:s||t.has("EXT_shader_texture_lod"),customProgramCacheKey:_.customProgramCacheKey()}}function u(_){let P=[];if(_.shaderID?P.push(_.shaderID):(P.push(_.fragmentShader),P.push(_.vertexShader)),_.defines!==void 0)for(let z in _.defines)P.push(z),P.push(_.defines[z]);if(_.isRawShaderMaterial===!1){for(let z=0;z<g.length;z++)P.push(_[g[z]]);P.push(i.outputEncoding),P.push(i.gammaFactor)}return P.push(_.customProgramCacheKey),P.join()}function D(_){let P=p[_.type],z;if(P){let O=_t[P];z=Vs.clone(O.uniforms)}else z=_.uniforms;return z}function I(_,P){let z;for(let O=0,B=a.length;O<B;O++){let H=a[O];if(H.cacheKey===P){z=H,++z.usedTimes;break}}return z===void 0&&(z=new Gh(i,P,_,r),a.push(z)),z}function L(_){if(--_.usedTimes===0){let P=a.indexOf(_);a[P]=a[a.length-1],a.pop(),_.destroy()}}return{getParameters:m,getProgramCacheKey:u,getUniforms:D,acquireProgram:I,releaseProgram:L,programs:a}}function Wh(){let i=new WeakMap;function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function t(o){i.delete(o)}function n(o,a,s){i.get(o)[a]=s}function r(){i=new WeakMap}return{get:e,remove:t,update:n,dispose:r}}function tu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.program!==e.program?i.program.id-e.program.id:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function nu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Hh(i){let e=[],t=0,n=[],r=[],o={id:-1};function a(){t=0,n.length=0,r.length=0}function s(c,p,g,v,x,m){let u=e[t],D=i.get(g);return u===void 0?(u={id:c.id,object:c,geometry:p,material:g,program:D.program||o,groupOrder:v,renderOrder:c.renderOrder,z:x,group:m},e[t]=u):(u.id=c.id,u.object=c,u.geometry=p,u.material=g,u.program=D.program||o,u.groupOrder=v,u.renderOrder=c.renderOrder,u.z=x,u.group=m),t++,u}function l(c,p,g,v,x,m){let u=s(c,p,g,v,x,m);(g.transparent===!0?r:n).push(u)}function h(c,p,g,v,x,m){let u=s(c,p,g,v,x,m);(g.transparent===!0?r:n).unshift(u)}function f(c,p){n.length>1&&n.sort(c||tu),r.length>1&&r.sort(p||nu)}function d(){for(let c=t,p=e.length;c<p;c++){let g=e[c];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.program=null,g.group=null}}return{opaque:n,transparent:r,init:a,push:l,unshift:h,finish:d,sort:f}}function Xh(i){let e=new WeakMap;function t(r,o){let a;return e.has(r)===!1?(a=new Hh(i),e.set(r,[a])):o>=e.get(r).length?(a=new Hh(i),e.get(r).push(a)):a=e.get(r)[o],a}function n(){e=new WeakMap}return{get:t,dispose:n}}function iu(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new T,color:new me};break;case"SpotLight":t={position:new T,direction:new T,color:new me,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new T,color:new me,distance:0,decay:0};break;case"HemisphereLight":t={direction:new T,skyColor:new me,groundColor:new me};break;case"RectAreaLight":t={color:new me,position:new T,halfWidth:new T,halfHeight:new T};break}return i[e.id]=t,t}}}function ru(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var ou=0;function au(i,e){return(e.castShadow?1:0)-(i.castShadow?1:0)}function qh(i,e){let t=new iu,n=ru(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotShadow:[],spotShadowMap:[],spotShadowMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[]};for(let f=0;f<9;f++)r.probe.push(new T);let o=new T,a=new Ae,s=new Ae;function l(f){let d=0,c=0,p=0;for(let P=0;P<9;P++)r.probe[P].set(0,0,0);let g=0,v=0,x=0,m=0,u=0,D=0,I=0,L=0;f.sort(au);for(let P=0,z=f.length;P<z;P++){let O=f[P],B=O.color,H=O.intensity,G=O.distance,S=O.shadow&&O.shadow.map?O.shadow.map.texture:null;if(O.isAmbientLight)d+=B.r*H,c+=B.g*H,p+=B.b*H;else if(O.isLightProbe)for(let F=0;F<9;F++)r.probe[F].addScaledVector(O.sh.coefficients[F],H);else if(O.isDirectionalLight){let F=t.get(O);if(F.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let N=O.shadow,A=n.get(O);A.shadowBias=N.bias,A.shadowNormalBias=N.normalBias,A.shadowRadius=N.radius,A.shadowMapSize=N.mapSize,r.directionalShadow[g]=A,r.directionalShadowMap[g]=S,r.directionalShadowMatrix[g]=O.shadow.matrix,D++}r.directional[g]=F,g++}else if(O.isSpotLight){let F=t.get(O);if(F.position.setFromMatrixPosition(O.matrixWorld),F.color.copy(B).multiplyScalar(H),F.distance=G,F.coneCos=Math.cos(O.angle),F.penumbraCos=Math.cos(O.angle*(1-O.penumbra)),F.decay=O.decay,O.castShadow){let N=O.shadow,A=n.get(O);A.shadowBias=N.bias,A.shadowNormalBias=N.normalBias,A.shadowRadius=N.radius,A.shadowMapSize=N.mapSize,r.spotShadow[x]=A,r.spotShadowMap[x]=S,r.spotShadowMatrix[x]=O.shadow.matrix,L++}r.spot[x]=F,x++}else if(O.isRectAreaLight){let F=t.get(O);F.color.copy(B).multiplyScalar(H),F.halfWidth.set(O.width*.5,0,0),F.halfHeight.set(0,O.height*.5,0),r.rectArea[m]=F,m++}else if(O.isPointLight){let F=t.get(O);if(F.color.copy(O.color).multiplyScalar(O.intensity),F.distance=O.distance,F.decay=O.decay,O.castShadow){let N=O.shadow,A=n.get(O);A.shadowBias=N.bias,A.shadowNormalBias=N.normalBias,A.shadowRadius=N.radius,A.shadowMapSize=N.mapSize,A.shadowCameraNear=N.camera.near,A.shadowCameraFar=N.camera.far,r.pointShadow[v]=A,r.pointShadowMap[v]=S,r.pointShadowMatrix[v]=O.shadow.matrix,I++}r.point[v]=F,v++}else if(O.isHemisphereLight){let F=t.get(O);F.skyColor.copy(O.color).multiplyScalar(H),F.groundColor.copy(O.groundColor).multiplyScalar(H),r.hemi[u]=F,u++}}m>0&&(e.isWebGL2?(r.rectAreaLTC1=K.LTC_FLOAT_1,r.rectAreaLTC2=K.LTC_FLOAT_2):i.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=K.LTC_FLOAT_1,r.rectAreaLTC2=K.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(r.rectAreaLTC1=K.LTC_HALF_1,r.rectAreaLTC2=K.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),r.ambient[0]=d,r.ambient[1]=c,r.ambient[2]=p;let _=r.hash;(_.directionalLength!==g||_.pointLength!==v||_.spotLength!==x||_.rectAreaLength!==m||_.hemiLength!==u||_.numDirectionalShadows!==D||_.numPointShadows!==I||_.numSpotShadows!==L)&&(r.directional.length=g,r.spot.length=x,r.rectArea.length=m,r.point.length=v,r.hemi.length=u,r.directionalShadow.length=D,r.directionalShadowMap.length=D,r.pointShadow.length=I,r.pointShadowMap.length=I,r.spotShadow.length=L,r.spotShadowMap.length=L,r.directionalShadowMatrix.length=D,r.pointShadowMatrix.length=I,r.spotShadowMatrix.length=L,_.directionalLength=g,_.pointLength=v,_.spotLength=x,_.rectAreaLength=m,_.hemiLength=u,_.numDirectionalShadows=D,_.numPointShadows=I,_.numSpotShadows=L,r.version=ou++)}function h(f,d){let c=0,p=0,g=0,v=0,x=0,m=d.matrixWorldInverse;for(let u=0,D=f.length;u<D;u++){let I=f[u];if(I.isDirectionalLight){let L=r.directional[c];L.direction.setFromMatrixPosition(I.matrixWorld),o.setFromMatrixPosition(I.target.matrixWorld),L.direction.sub(o),L.direction.transformDirection(m),c++}else if(I.isSpotLight){let L=r.spot[g];L.position.setFromMatrixPosition(I.matrixWorld),L.position.applyMatrix4(m),L.direction.setFromMatrixPosition(I.matrixWorld),o.setFromMatrixPosition(I.target.matrixWorld),L.direction.sub(o),L.direction.transformDirection(m),g++}else if(I.isRectAreaLight){let L=r.rectArea[v];L.position.setFromMatrixPosition(I.matrixWorld),L.position.applyMatrix4(m),s.identity(),a.copy(I.matrixWorld),a.premultiply(m),s.extractRotation(a),L.halfWidth.set(I.width*.5,0,0),L.halfHeight.set(0,I.height*.5,0),L.halfWidth.applyMatrix4(s),L.halfHeight.applyMatrix4(s),v++}else if(I.isPointLight){let L=r.point[p];L.position.setFromMatrixPosition(I.matrixWorld),L.position.applyMatrix4(m),p++}else if(I.isHemisphereLight){let L=r.hemi[x];L.direction.setFromMatrixPosition(I.matrixWorld),L.direction.transformDirection(m),L.direction.normalize(),x++}}}return{setup:l,setupView:h,state:r}}function Yh(i,e){let t=new qh(i,e),n=[],r=[];function o(){n.length=0,r.length=0}function a(d){n.push(d)}function s(d){r.push(d)}function l(){t.setup(n)}function h(d){t.setupView(n,d)}return{init:o,state:{lightsArray:n,shadowsArray:r,lights:t},setupLights:l,setupLightsView:h,pushLight:a,pushShadow:s}}function jh(i,e){let t=new WeakMap;function n(o,a=0){let s;return t.has(o)===!1?(s=new Yh(i,e),t.set(o,[s])):a>=t.get(o).length?(s=new Yh(i,e),t.get(o).push(s)):s=t.get(o)[a],s}function r(){t=new WeakMap}return{get:n,dispose:r}}var Ri=class extends Tt{constructor(e){super(),this.type="MeshDepthMaterial",this.depthPacking=_s,this.skinning=!1,this.morphTargets=!1,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.skinning=e.skinning,this.morphTargets=e.morphTargets,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}};Ri.prototype.isMeshDepthMaterial=!0;var Li=class extends Tt{constructor(e){super(),this.type="MeshDistanceMaterial",this.referencePosition=new T,this.nearDistance=1,this.farDistance=1e3,this.skinning=!1,this.morphTargets=!1,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.fog=!1,this.setValues(e)}copy(e){return super.copy(e),this.referencePosition.copy(e.referencePosition),this.nearDistance=e.nearDistance,this.farDistance=e.farDistance,this.skinning=e.skinning,this.morphTargets=e.morphTargets,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};Li.prototype.isMeshDistanceMaterial=!0;var Zh=`
uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;

#include <packing>

void main() {

	float mean = 0.0;
	float squared_mean = 0.0;

	// This seems totally useless but it's a crazy work around for a Adreno compiler bug
	float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy ) / resolution ) );

	for ( float i = -1.0; i < 1.0 ; i += SAMPLE_RATE) {

		#ifdef HORIZONTAL_PASS

			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( i, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;

		#else

			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, i ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;

		#endif

	}

	mean = mean * HALF_SAMPLE_RATE;
	squared_mean = squared_mean * HALF_SAMPLE_RATE;

	float std_dev = sqrt( squared_mean - mean * mean );

	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );

}
`;var Jh=`
void main() {

	gl_Position = vec4( position, 1.0 );

}
`;function Kh(i,e,t){let n=new Pt,r=new fe,o=new fe,a=new Pe,s=[],l=[],h={},f=t.maxTextureSize,d={0:De,1:wn,2:Ct},c=new xt({defines:{SAMPLE_RATE:2/8,HALF_SAMPLE_RATE:1/8},uniforms:{shadow_pass:{value:null},resolution:{value:new fe},radius:{value:4}},vertexShader:Jh,fragmentShader:Zh}),p=c.clone();p.defines.HORIZONTAL_PASS=1;let g=new Ke;g.setAttribute("position",new He(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new dt(g,c),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zi,this.render=function(_,P,z){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||_.length===0)return;let O=i.getRenderTarget(),B=i.getActiveCubeFace(),H=i.getActiveMipmapLevel(),G=i.state;G.setBlending(It),G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);for(let S=0,F=_.length;S<F;S++){let N=_[S],A=N.shadow;if(A===void 0){console.warn("THREE.WebGLShadowMap:",N,"has no shadow.");continue}if(A.autoUpdate===!1&&A.needsUpdate===!1)continue;r.copy(A.mapSize);let W=A.getFrameExtents();if(r.multiply(W),o.copy(A.mapSize),(r.x>f||r.y>f)&&(r.x>f&&(o.x=Math.floor(f/W.x),r.x=o.x*W.x,A.mapSize.x=o.x),r.y>f&&(o.y=Math.floor(f/W.y),r.y=o.y*W.y,A.mapSize.y=o.y)),A.map===null&&!A.isPointLightShadow&&this.type===yn){let j={minFilter:Oe,magFilter:Oe,format:ke};A.map=new tt(r.x,r.y,j),A.map.texture.name=N.name+".shadowMap",A.mapPass=new tt(r.x,r.y,j),A.camera.updateProjectionMatrix()}if(A.map===null){let j={minFilter:Ne,magFilter:Ne,format:ke};A.map=new tt(r.x,r.y,j),A.map.texture.name=N.name+".shadowMap",A.camera.updateProjectionMatrix()}i.setRenderTarget(A.map),i.clear();let Z=A.getViewportCount();for(let j=0;j<Z;j++){let te=A.getViewport(j);a.set(o.x*te.x,o.y*te.y,o.x*te.z,o.y*te.w),G.viewport(a),A.updateMatrices(N,j),n=A.getFrustum(),L(P,z,A.camera,N,this.type)}!A.isPointLightShadow&&this.type===yn&&m(A,z),A.needsUpdate=!1}x.needsUpdate=!1,i.setRenderTarget(O,B,H)};function m(_,P){let z=e.update(v);c.uniforms.shadow_pass.value=_.map.texture,c.uniforms.resolution.value=_.mapSize,c.uniforms.radius.value=_.radius,i.setRenderTarget(_.mapPass),i.clear(),i.renderBufferDirect(P,null,z,c,v,null),p.uniforms.shadow_pass.value=_.mapPass.texture,p.uniforms.resolution.value=_.mapSize,p.uniforms.radius.value=_.radius,i.setRenderTarget(_.map),i.clear(),i.renderBufferDirect(P,null,z,p,v,null)}function u(_,P,z){let O=_<<0|P<<1|z<<2,B=s[O];return B===void 0&&(B=new Ri({depthPacking:ys,morphTargets:_,skinning:P}),s[O]=B),B}function D(_,P,z){let O=_<<0|P<<1|z<<2,B=l[O];return B===void 0&&(B=new Li({morphTargets:_,skinning:P}),l[O]=B),B}function I(_,P,z,O,B,H,G){let S=null,F=u,N=_.customDepthMaterial;if(O.isPointLight===!0&&(F=D,N=_.customDistanceMaterial),N===void 0){let A=!1;z.morphTargets===!0&&(A=P.morphAttributes&&P.morphAttributes.position&&P.morphAttributes.position.length>0);let W=!1;_.isSkinnedMesh===!0&&(z.skinning===!0?W=!0:console.warn("THREE.WebGLShadowMap: THREE.SkinnedMesh with material.skinning set to false:",_));let Z=_.isInstancedMesh===!0;S=F(A,W,Z)}else S=N;if(i.localClippingEnabled&&z.clipShadows===!0&&z.clippingPlanes.length!==0){let A=S.uuid,W=z.uuid,Z=h[A];Z===void 0&&(Z={},h[A]=Z);let j=Z[W];j===void 0&&(j=S.clone(),Z[W]=j),S=j}return S.visible=z.visible,S.wireframe=z.wireframe,G===yn?S.side=z.shadowSide!==null?z.shadowSide:z.side:S.side=z.shadowSide!==null?z.shadowSide:d[z.side],S.clipShadows=z.clipShadows,S.clippingPlanes=z.clippingPlanes,S.clipIntersection=z.clipIntersection,S.wireframeLinewidth=z.wireframeLinewidth,S.linewidth=z.linewidth,O.isPointLight===!0&&S.isMeshDistanceMaterial===!0&&(S.referencePosition.setFromMatrixPosition(O.matrixWorld),S.nearDistance=B,S.farDistance=H),S}function L(_,P,z,O,B){if(_.visible===!1)return;if(_.layers.test(P.layers)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&B===yn)&&(!_.frustumCulled||n.intersectsObject(_))){_.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,_.matrixWorld);let S=e.update(_),F=_.material;if(Array.isArray(F)){let N=S.groups;for(let A=0,W=N.length;A<W;A++){let Z=N[A],j=F[Z.materialIndex];if(j&&j.visible){let te=I(_,S,j,O,z.near,z.far,B);i.renderBufferDirect(z,null,S,te,_,Z)}}}else if(F.visible){let N=I(_,S,F,O,z.near,z.far,B);i.renderBufferDirect(z,null,S,N,_,null)}}let G=_.children;for(let S=0,F=G.length;S<F;S++)L(G[S],P,z,O,B)}}function Qh(i,e,t){let n=t.isWebGL2;function r(){let R=!1,J=new Pe,ee=null,oe=new Pe(0,0,0,0);return{setMask:function(X){ee!==X&&!R&&(i.colorMask(X,X,X,X),ee=X)},setLocked:function(X){R=X},setClear:function(X,ue,Ce,ze,gn){gn===!0&&(X*=ze,ue*=ze,Ce*=ze),J.set(X,ue,Ce,ze),oe.equals(J)===!1&&(i.clearColor(X,ue,Ce,ze),oe.copy(J))},reset:function(){R=!1,ee=null,oe.set(-1,0,0,0)}}}function o(){let R=!1,J=null,ee=null,oe=null;return{setTest:function(X){X?se(i.DEPTH_TEST):le(i.DEPTH_TEST)},setMask:function(X){J!==X&&!R&&(i.depthMask(X),J=X)},setFunc:function(X){if(ee!==X){if(X)switch(X){case sa:i.depthFunc(i.NEVER);break;case la:i.depthFunc(i.ALWAYS);break;case ca:i.depthFunc(i.LESS);break;case fi:i.depthFunc(i.LEQUAL);break;case ha:i.depthFunc(i.EQUAL);break;case da:i.depthFunc(i.GEQUAL);break;case fa:i.depthFunc(i.GREATER);break;case ua:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}else i.depthFunc(i.LEQUAL);ee=X}},setLocked:function(X){R=X},setClear:function(X){oe!==X&&(i.clearDepth(X),oe=X)},reset:function(){R=!1,J=null,ee=null,oe=null}}}function a(){let R=!1,J=null,ee=null,oe=null,X=null,ue=null,Ce=null,ze=null,gn=null;return{setTest:function(Fe){R||(Fe?se(i.STENCIL_TEST):le(i.STENCIL_TEST))},setMask:function(Fe){J!==Fe&&!R&&(i.stencilMask(Fe),J=Fe)},setFunc:function(Fe,Ut,yt){(ee!==Fe||oe!==Ut||X!==yt)&&(i.stencilFunc(Fe,Ut,yt),ee=Fe,oe=Ut,X=yt)},setOp:function(Fe,Ut,yt){(ue!==Fe||Ce!==Ut||ze!==yt)&&(i.stencilOp(Fe,Ut,yt),ue=Fe,Ce=Ut,ze=yt)},setLocked:function(Fe){R=Fe},setClear:function(Fe){gn!==Fe&&(i.clearStencil(Fe),gn=Fe)},reset:function(){R=!1,J=null,ee=null,oe=null,X=null,ue=null,Ce=null,ze=null,gn=null}}}let s=new r,l=new o,h=new a,f={},d=null,c={},p=null,g=!1,v=null,x=null,m=null,u=null,D=null,I=null,L=null,_=!1,P=null,z=null,O=null,B=null,H=null,G=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),S=!1,F=0,N=i.getParameter(i.VERSION);N.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(N)[1]),S=F>=1):N.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(N)[1]),S=F>=2);let A=null,W={},Z=new Pe(0,0,i.canvas.width,i.canvas.height),j=new Pe(0,0,i.canvas.width,i.canvas.height);function te(R,J,ee){let oe=new Uint8Array(4),X=i.createTexture();i.bindTexture(R,X),i.texParameteri(R,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(R,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ue=0;ue<ee;ue++)i.texImage2D(J+ue,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,oe);return X}let ne={};ne[i.TEXTURE_2D]=te(i.TEXTURE_2D,i.TEXTURE_2D,1),ne[i.TEXTURE_CUBE_MAP]=te(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),s.setClear(0,0,0,1),l.setClear(1),h.setClear(0),se(i.DEPTH_TEST),l.setFunc(fi),Le(!1),st(Pr),se(i.CULL_FACE),ye(It);function se(R){f[R]!==!0&&(i.enable(R),f[R]=!0)}function le(R){f[R]!==!1&&(i.disable(R),f[R]=!1)}function C(R){R!==d&&(i.bindFramebuffer(i.FRAMEBUFFER,R),d=R)}function be(R,J){J===null&&d!==null&&(J=d),c[R]!==J&&(i.bindFramebuffer(R,J),c[R]=J,n&&(R===i.DRAW_FRAMEBUFFER&&(c[i.FRAMEBUFFER]=J),R===i.FRAMEBUFFER&&(c[i.DRAW_FRAMEBUFFER]=J)))}function xe(R){return p!==R?(i.useProgram(R),p=R,!0):!1}let ve={[Jt]:i.FUNC_ADD,[Jo]:i.FUNC_SUBTRACT,[Ko]:i.FUNC_REVERSE_SUBTRACT};if(n)ve[Or]=i.MIN,ve[Ur]=i.MAX;else{let R=e.get("EXT_blend_minmax");R!==null&&(ve[Or]=R.MIN_EXT,ve[Ur]=R.MAX_EXT)}let ae={[Qo]:i.ZERO,[$o]:i.ONE,[ea]:i.SRC_COLOR,[Bi]:i.SRC_ALPHA,[aa]:i.SRC_ALPHA_SATURATE,[ra]:i.DST_COLOR,[na]:i.DST_ALPHA,[ta]:i.ONE_MINUS_SRC_COLOR,[Vi]:i.ONE_MINUS_SRC_ALPHA,[oa]:i.ONE_MINUS_DST_COLOR,[ia]:i.ONE_MINUS_DST_ALPHA};function ye(R,J,ee,oe,X,ue,Ce,ze){if(R===It){g===!0&&(le(i.BLEND),g=!1);return}if(g===!1&&(se(i.BLEND),g=!0),R!==Zo){if(R!==v||ze!==_){if((x!==Jt||D!==Jt)&&(i.blendEquation(i.FUNC_ADD),x=Jt,D=Jt),ze)switch(R){case Mn:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case di:i.blendFunc(i.ONE,i.ONE);break;case Fr:i.blendFuncSeparate(i.ZERO,i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ONE_MINUS_SRC_ALPHA);break;case Nr:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}else switch(R){case Mn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case di:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Fr:i.blendFunc(i.ZERO,i.ONE_MINUS_SRC_COLOR);break;case Nr:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}m=null,u=null,I=null,L=null,v=R,_=ze}return}X=X||J,ue=ue||ee,Ce=Ce||oe,(J!==x||X!==D)&&(i.blendEquationSeparate(ve[J],ve[X]),x=J,D=X),(ee!==m||oe!==u||ue!==I||Ce!==L)&&(i.blendFuncSeparate(ae[ee],ae[oe],ae[ue],ae[Ce]),m=ee,u=oe,I=ue,L=Ce),v=R,_=null}function Ee(R,J){R.side===Ct?le(i.CULL_FACE):se(i.CULL_FACE);let ee=R.side===De;J&&(ee=!ee),Le(ee),R.blending===Mn&&R.transparent===!1?ye(It):ye(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.premultipliedAlpha),l.setFunc(R.depthFunc),l.setTest(R.depthTest),l.setMask(R.depthWrite),s.setMask(R.colorWrite);let oe=R.stencilWrite;h.setTest(oe),oe&&(h.setMask(R.stencilWriteMask),h.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),h.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),Ot(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?se(i.SAMPLE_ALPHA_TO_COVERAGE):le(i.SAMPLE_ALPHA_TO_COVERAGE)}function Le(R){P!==R&&(R?i.frontFace(i.CW):i.frontFace(i.CCW),P=R)}function st(R){R!==Xo?(se(i.CULL_FACE),R!==z&&(R===Pr?i.cullFace(i.BACK):R===qo?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):le(i.CULL_FACE),z=R}function ut(R){R!==O&&(S&&i.lineWidth(R),O=R)}function Ot(R,J,ee){R?(se(i.POLYGON_OFFSET_FILL),(B!==J||H!==ee)&&(i.polygonOffset(J,ee),B=J,H=ee)):le(i.POLYGON_OFFSET_FILL)}function Rt(R){R?se(i.SCISSOR_TEST):le(i.SCISSOR_TEST)}function pt(R){R===void 0&&(R=i.TEXTURE0+G-1),A!==R&&(i.activeTexture(R),A=R)}function b(R,J){A===null&&pt();let ee=W[A];ee===void 0&&(ee={type:void 0,texture:void 0},W[A]=ee),(ee.type!==R||ee.texture!==J)&&(i.bindTexture(R,J||ne[R]),ee.type=R,ee.texture=J)}function E(){let R=W[A];R!==void 0&&R.type!==void 0&&(i.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function Y(){try{i.compressedTexImage2D.apply(i,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function q(){try{i.texImage2D.apply(i,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function ie(){try{i.texImage3D.apply(i,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function re(R){Z.equals(R)===!1&&(i.scissor(R.x,R.y,R.z,R.w),Z.copy(R))}function Se(R){j.equals(R)===!1&&(i.viewport(R.x,R.y,R.z,R.w),j.copy(R))}function _e(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},A=null,W={},d=null,c={},p=null,g=!1,v=null,x=null,m=null,u=null,D=null,I=null,L=null,_=!1,P=null,z=null,O=null,B=null,H=null,Z.set(0,0,i.canvas.width,i.canvas.height),j.set(0,0,i.canvas.width,i.canvas.height),s.reset(),l.reset(),h.reset()}return{buffers:{color:s,depth:l,stencil:h},enable:se,disable:le,bindFramebuffer:be,bindXRFramebuffer:C,useProgram:xe,setBlending:ye,setMaterial:Ee,setFlipSided:Le,setCullFace:st,setLineWidth:ut,setPolygonOffset:Ot,setScissorTest:Rt,activeTexture:pt,bindTexture:b,unbindTexture:E,compressedTexImage2D:Y,texImage2D:q,texImage3D:ie,scissor:re,viewport:Se,reset:_e}}function $h(i,e,t,n,r,o,a){let s=r.isWebGL2,l=r.maxTextures,h=r.maxCubemapSize,f=r.maxTextureSize,d=r.maxSamples,c=new WeakMap,p,g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(b,E){return g?new OffscreenCanvas(b,E):document.createElementNS("http://www.w3.org/1999/xhtml","canvas")}function x(b,E,Y,q){let ie=1;if((b.width>q||b.height>q)&&(ie=q/Math.max(b.width,b.height)),ie<1||E===!0)if(typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&b instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&b instanceof ImageBitmap){let re=E?As:Math.floor,Se=re(ie*b.width),_e=re(ie*b.height);p===void 0&&(p=v(Se,_e));let R=Y?v(Se,_e):p;return R.width=Se,R.height=_e,R.getContext("2d").drawImage(b,0,0,Se,_e),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+b.width+"x"+b.height+") to ("+Se+"x"+_e+")."),R}else return"data"in b&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+b.width+"x"+b.height+")."),b;return b}function m(b){return eo(b.width)&&eo(b.height)}function u(b){return s?!1:b.wrapS!==et||b.wrapT!==et||b.minFilter!==Ne&&b.minFilter!==Oe}function D(b,E){return b.generateMipmaps&&E&&b.minFilter!==Ne&&b.minFilter!==Oe}function I(b,E,Y,q){i.generateMipmap(b);let ie=n.get(E);ie.__maxMipLevel=Math.log2(Math.max(Y,q))}function L(b,E,Y){if(s===!1)return E;if(b!==null){if(i[b]!==void 0)return i[b];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+b+"'")}let q=E;return E===i.RED&&(Y===i.FLOAT&&(q=i.R32F),Y===i.HALF_FLOAT&&(q=i.R16F),Y===i.UNSIGNED_BYTE&&(q=i.R8)),E===i.RGB&&(Y===i.FLOAT&&(q=i.RGB32F),Y===i.HALF_FLOAT&&(q=i.RGB16F),Y===i.UNSIGNED_BYTE&&(q=i.RGB8)),E===i.RGBA&&(Y===i.FLOAT&&(q=i.RGBA32F),Y===i.HALF_FLOAT&&(q=i.RGBA16F),Y===i.UNSIGNED_BYTE&&(q=i.RGBA8)),(q===i.R16F||q===i.R32F||q===i.RGBA16F||q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),q}function _(b){return b===Ne||b===Gr||b===kr?i.NEAREST:i.LINEAR}function P(b){let E=b.target;E.removeEventListener("dispose",P),O(E),E.isVideoTexture&&c.delete(E),a.memory.textures--}function z(b){let E=b.target;E.removeEventListener("dispose",z),B(E),a.memory.textures--}function O(b){let E=n.get(b);E.__webglInit!==void 0&&(i.deleteTexture(E.__webglTexture),n.remove(b))}function B(b){let E=b.texture,Y=n.get(b),q=n.get(E);if(b){if(q.__webglTexture!==void 0&&i.deleteTexture(q.__webglTexture),b.depthTexture&&b.depthTexture.dispose(),b.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++)i.deleteFramebuffer(Y.__webglFramebuffer[ie]),Y.__webglDepthbuffer&&i.deleteRenderbuffer(Y.__webglDepthbuffer[ie]);else i.deleteFramebuffer(Y.__webglFramebuffer),Y.__webglDepthbuffer&&i.deleteRenderbuffer(Y.__webglDepthbuffer),Y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(Y.__webglMultisampledFramebuffer),Y.__webglColorRenderbuffer&&i.deleteRenderbuffer(Y.__webglColorRenderbuffer),Y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(Y.__webglDepthRenderbuffer);n.remove(E),n.remove(b)}}let H=0;function G(){H=0}function S(){let b=H;return b>=l&&console.warn("THREE.WebGLTextures: Trying to use "+b+" texture units while this GPU supports only "+l),H+=1,b}function F(b,E){let Y=n.get(b);if(b.isVideoTexture&&st(b),b.version>0&&Y.__version!==b.version){let q=b.image;if(q===void 0)console.warn("THREE.WebGLRenderer: Texture marked for update but image is undefined");else if(q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{se(Y,b,E);return}}t.activeTexture(i.TEXTURE0+E),t.bindTexture(i.TEXTURE_2D,Y.__webglTexture)}function N(b,E){let Y=n.get(b);if(b.version>0&&Y.__version!==b.version){se(Y,b,E);return}t.activeTexture(i.TEXTURE0+E),t.bindTexture(i.TEXTURE_2D_ARRAY,Y.__webglTexture)}function A(b,E){let Y=n.get(b);if(b.version>0&&Y.__version!==b.version){se(Y,b,E);return}t.activeTexture(i.TEXTURE0+E),t.bindTexture(i.TEXTURE_3D,Y.__webglTexture)}function W(b,E){let Y=n.get(b);if(b.version>0&&Y.__version!==b.version){le(Y,b,E);return}t.activeTexture(i.TEXTURE0+E),t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture)}let Z={[En]:i.REPEAT,[et]:i.CLAMP_TO_EDGE,[mi]:i.MIRRORED_REPEAT},j={[Ne]:i.NEAREST,[Gr]:i.NEAREST_MIPMAP_NEAREST,[kr]:i.NEAREST_MIPMAP_LINEAR,[Oe]:i.LINEAR,[wa]:i.LINEAR_MIPMAP_NEAREST,[Qt]:i.LINEAR_MIPMAP_LINEAR};function te(b,E,Y){if(Y?(i.texParameteri(b,i.TEXTURE_WRAP_S,Z[E.wrapS]),i.texParameteri(b,i.TEXTURE_WRAP_T,Z[E.wrapT]),(b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY)&&i.texParameteri(b,i.TEXTURE_WRAP_R,Z[E.wrapR]),i.texParameteri(b,i.TEXTURE_MAG_FILTER,j[E.magFilter]),i.texParameteri(b,i.TEXTURE_MIN_FILTER,j[E.minFilter])):(i.texParameteri(b,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(b,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY)&&i.texParameteri(b,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(E.wrapS!==et||E.wrapT!==et)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(b,i.TEXTURE_MAG_FILTER,_(E.magFilter)),i.texParameteri(b,i.TEXTURE_MIN_FILTER,_(E.minFilter)),E.minFilter!==Ne&&E.minFilter!==Oe&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),e.has("EXT_texture_filter_anisotropic")===!0){let q=e.get("EXT_texture_filter_anisotropic");if(E.type===wt&&e.has("OES_texture_float_linear")===!1||s===!1&&E.type===Bt&&e.has("OES_texture_half_float_linear")===!1)return;(E.anisotropy>1||n.get(E).__currentAnisotropy)&&(i.texParameterf(b,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,r.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy)}}function ne(b,E){b.__webglInit===void 0&&(b.__webglInit=!0,E.addEventListener("dispose",P),b.__webglTexture=i.createTexture(),a.memory.textures++)}function se(b,E,Y){let q=i.TEXTURE_2D;E.isDataTexture2DArray&&(q=i.TEXTURE_2D_ARRAY),E.isDataTexture3D&&(q=i.TEXTURE_3D),ne(b,E),t.activeTexture(i.TEXTURE0+Y),t.bindTexture(q,b.__webglTexture),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.NONE);let ie=u(E)&&m(E.image)===!1,re=x(E.image,ie,!1,f),Se=m(re)||s,_e=o.convert(E.format),R=o.convert(E.type),J=L(E.internalFormat,_e,R);te(q,E,Se);let ee,oe=E.mipmaps;if(E.isDepthTexture)J=i.DEPTH_COMPONENT,s?E.type===wt?J=i.DEPTH_COMPONENT32F:E.type===$t?J=i.DEPTH_COMPONENT24:E.type===en?J=i.DEPTH24_STENCIL8:J=i.DEPTH_COMPONENT16:E.type===wt&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),E.format===Vt&&J===i.DEPTH_COMPONENT&&E.type!==bn&&E.type!==$t&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),E.type=bn,R=o.convert(E.type)),E.format===nn&&J===i.DEPTH_COMPONENT&&(J=i.DEPTH_STENCIL,E.type!==en&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),E.type=en,R=o.convert(E.type))),t.texImage2D(i.TEXTURE_2D,0,J,re.width,re.height,0,_e,R,null);else if(E.isDataTexture)if(oe.length>0&&Se){for(let X=0,ue=oe.length;X<ue;X++)ee=oe[X],t.texImage2D(i.TEXTURE_2D,X,J,ee.width,ee.height,0,_e,R,ee.data);E.generateMipmaps=!1,b.__maxMipLevel=oe.length-1}else t.texImage2D(i.TEXTURE_2D,0,J,re.width,re.height,0,_e,R,re.data),b.__maxMipLevel=0;else if(E.isCompressedTexture){for(let X=0,ue=oe.length;X<ue;X++)ee=oe[X],E.format!==ke&&E.format!==tn?_e!==null?t.compressedTexImage2D(i.TEXTURE_2D,X,J,ee.width,ee.height,0,ee.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):t.texImage2D(i.TEXTURE_2D,X,J,ee.width,ee.height,0,_e,R,ee.data);b.__maxMipLevel=oe.length-1}else if(E.isDataTexture2DArray)t.texImage3D(i.TEXTURE_2D_ARRAY,0,J,re.width,re.height,re.depth,0,_e,R,re.data),b.__maxMipLevel=0;else if(E.isDataTexture3D)t.texImage3D(i.TEXTURE_3D,0,J,re.width,re.height,re.depth,0,_e,R,re.data),b.__maxMipLevel=0;else if(oe.length>0&&Se){for(let X=0,ue=oe.length;X<ue;X++)ee=oe[X],t.texImage2D(i.TEXTURE_2D,X,J,_e,R,ee);E.generateMipmaps=!1,b.__maxMipLevel=oe.length-1}else t.texImage2D(i.TEXTURE_2D,0,J,_e,R,re),b.__maxMipLevel=0;D(E,Se)&&I(q,E,re.width,re.height),b.__version=E.version,E.onUpdate&&E.onUpdate(E)}function le(b,E,Y){if(E.image.length!==6)return;ne(b,E),t.activeTexture(i.TEXTURE0+Y),t.bindTexture(i.TEXTURE_CUBE_MAP,b.__webglTexture),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.NONE);let q=E&&(E.isCompressedTexture||E.image[0].isCompressedTexture),ie=E.image[0]&&E.image[0].isDataTexture,re=[];for(let X=0;X<6;X++)!q&&!ie?re[X]=x(E.image[X],!1,!0,h):re[X]=ie?E.image[X].image:E.image[X];let Se=re[0],_e=m(Se)||s,R=o.convert(E.format),J=o.convert(E.type),ee=L(E.internalFormat,R,J);te(i.TEXTURE_CUBE_MAP,E,_e);let oe;if(q){for(let X=0;X<6;X++){oe=re[X].mipmaps;for(let ue=0;ue<oe.length;ue++){let Ce=oe[ue];E.format!==ke&&E.format!==tn?R!==null?t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ue,ee,Ce.width,Ce.height,0,Ce.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ue,ee,Ce.width,Ce.height,0,R,J,Ce.data)}}b.__maxMipLevel=oe.length-1}else{oe=E.mipmaps;for(let X=0;X<6;X++)if(ie){t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,ee,re[X].width,re[X].height,0,R,J,re[X].data);for(let ue=0;ue<oe.length;ue++){let ze=oe[ue].image[X].image;t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ue+1,ee,ze.width,ze.height,0,R,J,ze.data)}}else{t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,ee,R,J,re[X]);for(let ue=0;ue<oe.length;ue++){let Ce=oe[ue];t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ue+1,ee,R,J,Ce.image[X])}}b.__maxMipLevel=oe.length}D(E,_e)&&I(i.TEXTURE_CUBE_MAP,E,Se.width,Se.height),b.__version=E.version,E.onUpdate&&E.onUpdate(E)}function C(b,E,Y,q){let ie=E.texture,re=o.convert(ie.format),Se=o.convert(ie.type),_e=L(ie.internalFormat,re,Se);q===i.TEXTURE_3D||q===i.TEXTURE_2D_ARRAY?t.texImage3D(q,0,_e,E.width,E.height,E.depth,0,re,Se,null):t.texImage2D(q,0,_e,E.width,E.height,0,re,Se,null),t.bindFramebuffer(i.FRAMEBUFFER,b),i.framebufferTexture2D(i.FRAMEBUFFER,Y,q,n.get(ie).__webglTexture,0),t.bindFramebuffer(i.FRAMEBUFFER,null)}function be(b,E,Y){if(i.bindRenderbuffer(i.RENDERBUFFER,b),E.depthBuffer&&!E.stencilBuffer){let q=i.DEPTH_COMPONENT16;if(Y){let ie=E.depthTexture;ie&&ie.isDepthTexture&&(ie.type===wt?q=i.DEPTH_COMPONENT32F:ie.type===$t&&(q=i.DEPTH_COMPONENT24));let re=Le(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,re,q,E.width,E.height)}else i.renderbufferStorage(i.RENDERBUFFER,q,E.width,E.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,b)}else if(E.depthBuffer&&E.stencilBuffer){if(Y){let q=Le(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,q,i.DEPTH24_STENCIL8,E.width,E.height)}else i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,E.width,E.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,b)}else{let q=E.texture,ie=o.convert(q.format),re=o.convert(q.type),Se=L(q.internalFormat,ie,re);if(Y){let _e=Le(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,_e,Se,E.width,E.height)}else i.renderbufferStorage(i.RENDERBUFFER,Se,E.width,E.height)}i.bindRenderbuffer(i.RENDERBUFFER,null)}function xe(b,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,b),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(E.depthTexture).__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),F(E.depthTexture,0);let q=n.get(E.depthTexture).__webglTexture;if(E.depthTexture.format===Vt)i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,q,0);else if(E.depthTexture.format===nn)i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,q,0);else throw new Error("Unknown depthTexture format")}function ve(b){let E=n.get(b),Y=b.isWebGLCubeRenderTarget===!0;if(b.depthTexture){if(Y)throw new Error("target.depthTexture not supported in Cube render targets");xe(E.__webglFramebuffer,b)}else if(Y){E.__webglDepthbuffer=[];for(let q=0;q<6;q++)t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[q]),E.__webglDepthbuffer[q]=i.createRenderbuffer(),be(E.__webglDepthbuffer[q],b,!1)}else t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer=i.createRenderbuffer(),be(E.__webglDepthbuffer,b,!1);t.bindFramebuffer(i.FRAMEBUFFER,null)}function ae(b){let E=b.texture,Y=n.get(b),q=n.get(E);b.addEventListener("dispose",z),q.__webglTexture=i.createTexture(),q.__version=E.version,a.memory.textures++;let ie=b.isWebGLCubeRenderTarget===!0,re=b.isWebGLMultisampleRenderTarget===!0,Se=E.isDataTexture3D||E.isDataTexture2DArray,_e=m(b)||s;if(s&&E.format===tn&&(E.type===wt||E.type===Bt)&&(E.format=ke,console.warn("THREE.WebGLRenderer: Rendering to textures with RGB format is not supported. Using RGBA format instead.")),ie){Y.__webglFramebuffer=[];for(let R=0;R<6;R++)Y.__webglFramebuffer[R]=i.createFramebuffer()}else if(Y.__webglFramebuffer=i.createFramebuffer(),re)if(s){Y.__webglMultisampledFramebuffer=i.createFramebuffer(),Y.__webglColorRenderbuffer=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Y.__webglColorRenderbuffer);let R=o.convert(E.format),J=o.convert(E.type),ee=L(E.internalFormat,R,J),oe=Le(b);i.renderbufferStorageMultisample(i.RENDERBUFFER,oe,ee,b.width,b.height),t.bindFramebuffer(i.FRAMEBUFFER,Y.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Y.__webglColorRenderbuffer),i.bindRenderbuffer(i.RENDERBUFFER,null),b.depthBuffer&&(Y.__webglDepthRenderbuffer=i.createRenderbuffer(),be(Y.__webglDepthRenderbuffer,b,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}else console.warn("THREE.WebGLRenderer: WebGLMultisampleRenderTarget can only be used with WebGL2.");if(ie){t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),te(i.TEXTURE_CUBE_MAP,E,_e);for(let R=0;R<6;R++)C(Y.__webglFramebuffer[R],b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+R);D(E,_e)&&I(i.TEXTURE_CUBE_MAP,E,b.width,b.height),t.bindTexture(i.TEXTURE_CUBE_MAP,null)}else{let R=i.TEXTURE_2D;Se&&(s?R=E.isDataTexture3D?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.warn("THREE.DataTexture3D and THREE.DataTexture2DArray only supported with WebGL2.")),t.bindTexture(R,q.__webglTexture),te(R,E,_e),C(Y.__webglFramebuffer,b,i.COLOR_ATTACHMENT0,R),D(E,_e)&&I(i.TEXTURE_2D,E,b.width,b.height),t.bindTexture(i.TEXTURE_2D,null)}b.depthBuffer&&ve(b)}function ye(b){let E=b.texture,Y=m(b)||s;if(D(E,Y)){let q=b.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,ie=n.get(E).__webglTexture;t.bindTexture(q,ie),I(q,E,b.width,b.height),t.bindTexture(q,null)}}function Ee(b){if(b.isWebGLMultisampleRenderTarget)if(s){let E=b.width,Y=b.height,q=i.COLOR_BUFFER_BIT;b.depthBuffer&&(q|=i.DEPTH_BUFFER_BIT),b.stencilBuffer&&(q|=i.STENCIL_BUFFER_BIT);let ie=n.get(b);t.bindFramebuffer(i.READ_FRAMEBUFFER,ie.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ie.__webglFramebuffer),i.blitFramebuffer(0,0,E,Y,0,0,E,Y,q,i.NEAREST),t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ie.__webglMultisampledFramebuffer)}else console.warn("THREE.WebGLRenderer: WebGLMultisampleRenderTarget can only be used with WebGL2.")}function Le(b){return s&&b.isWebGLMultisampleRenderTarget?Math.min(d,b.samples):0}function st(b){let E=a.render.frame;c.get(b)!==E&&(c.set(b,E),b.update())}let ut=!1,Ot=!1;function Rt(b,E){b&&b.isWebGLRenderTarget&&(ut===!1&&(console.warn("THREE.WebGLTextures.safeSetTexture2D: don't use render targets as textures. Use their .texture property instead."),ut=!0),b=b.texture),F(b,E)}function pt(b,E){b&&b.isWebGLCubeRenderTarget&&(Ot===!1&&(console.warn("THREE.WebGLTextures.safeSetTextureCube: don't use cube render targets as textures. Use their .texture property instead."),Ot=!0),b=b.texture),W(b,E)}this.allocateTextureUnit=S,this.resetTextureUnits=G,this.setTexture2D=F,this.setTexture2DArray=N,this.setTexture3D=A,this.setTextureCube=W,this.setupRenderTarget=ae,this.updateRenderTargetMipmap=ye,this.updateMultisampleRenderTarget=Ee,this.safeSetTexture2D=Rt,this.safeSetTextureCube=pt}function ed(i,e,t){let n=t.isWebGL2;function r(o){let a;if(o===On)return i.UNSIGNED_BYTE;if(o===Ta)return i.UNSIGNED_SHORT_4_4_4_4;if(o===Sa)return i.UNSIGNED_SHORT_5_5_5_1;if(o===Aa)return i.UNSIGNED_SHORT_5_6_5;if(o===Ma)return i.BYTE;if(o===Ea)return i.SHORT;if(o===bn)return i.UNSIGNED_SHORT;if(o===ba)return i.INT;if(o===$t)return i.UNSIGNED_INT;if(o===wt)return i.FLOAT;if(o===Bt)return n?i.HALF_FLOAT:(a=e.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(o===Ra)return i.ALPHA;if(o===tn)return i.RGB;if(o===ke)return i.RGBA;if(o===La)return i.LUMINANCE;if(o===Ca)return i.LUMINANCE_ALPHA;if(o===Vt)return i.DEPTH_COMPONENT;if(o===nn)return i.DEPTH_STENCIL;if(o===Ia)return i.RED;if(o===Da)return i.RED_INTEGER;if(o===ki)return i.RG;if(o===Pa)return i.RG_INTEGER;if(o===Fa)return i.RGB_INTEGER;if(o===Na)return i.RGBA_INTEGER;if(o===Wr||o===Hr||o===Xr||o===qr)if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(o===Wr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(o===Hr)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(o===Xr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(o===qr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(o===Yr||o===jr||o===Zr||o===Jr)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(o===Yr)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(o===jr)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(o===Zr)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(o===Jr)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(o===Oa)return a=e.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if((o===Kr||o===Qr)&&(a=e.get("WEBGL_compressed_texture_etc"),a!==null)){if(o===Kr)return a.COMPRESSED_RGB8_ETC2;if(o===Qr)return a.COMPRESSED_RGBA8_ETC2_EAC}if(o===Ua||o===za||o===Ba||o===Va||o===Ga||o===ka||o===Wa||o===Ha||o===Xa||o===qa||o===Ya||o===ja||o===Za||o===Ja||o===Qa||o===$a||o===es||o===ts||o===ns||o===is||o===rs||o===os||o===as||o===ss||o===ls||o===cs||o===hs||o===ds)return a=e.get("WEBGL_compressed_texture_astc"),a!==null?o:null;if(o===Ka)return a=e.get("EXT_texture_compression_bptc"),a!==null?o:null;if(o===en)return n?i.UNSIGNED_INT_24_8:(a=e.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null)}return{convert:r}}var Ci=class extends qe{constructor(e=[]){super(),this.cameras=e}};Ci.prototype.isArrayCamera=!0;var un=class extends je{constructor(){super(),this.type="Group"}};un.prototype.isGroup=!0;var su={type:"move"},ni=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new un,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new un,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new T,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new T),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new un,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new T,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new T),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,o=null,a=null,s=this._targetRay,l=this._grip,h=this._hand;if(e&&t.session.visibilityState!=="visible-blurred")if(s!==null&&(r=t.getPose(e.targetRaySpace,n),r!==null&&(s.matrix.fromArray(r.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),r.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(r.linearVelocity)):s.hasLinearVelocity=!1,r.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(r.angularVelocity)):s.hasAngularVelocity=!1,this.dispatchEvent(su))),h&&e.hand){a=!0;for(let v of e.hand.values()){let x=t.getJointPose(v,n);if(h.joints[v.jointName]===void 0){let u=new un;u.matrixAutoUpdate=!1,u.visible=!1,h.joints[v.jointName]=u,h.add(u)}let m=h.joints[v.jointName];x!==null&&(m.matrix.fromArray(x.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.jointRadius=x.radius),m.visible=x!==null}let f=h.joints["index-finger-tip"],d=h.joints["thumb-tip"],c=f.position.distanceTo(d.position),p=.02,g=.005;h.inputState.pinching&&c>p+g?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!h.inputState.pinching&&c<=p-g&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(o=t.getPose(e.gripSpace,n),o!==null&&(l.matrix.fromArray(o.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),o.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(o.linearVelocity)):l.hasLinearVelocity=!1,o.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(o.angularVelocity)):l.hasAngularVelocity=!1));return s!==null&&(s.visible=r!==null),l!==null&&(l.visible=o!==null),h!==null&&(h.visible=a!==null),this}};var mr=class extends rt{constructor(e,t){super();let n=this,r=e.state,o=null,a=1,s=null,l="local-floor",h=null,f=[],d=new Map,c=new qe;c.layers.enable(1),c.viewport=new Pe;let p=new qe;p.layers.enable(2),p.viewport=new Pe;let g=[c,p],v=new Ci;v.layers.enable(1),v.layers.enable(2);let x=null,m=null;this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let S=f[G];return S===void 0&&(S=new ni,f[G]=S),S.getTargetRaySpace()},this.getControllerGrip=function(G){let S=f[G];return S===void 0&&(S=new ni,f[G]=S),S.getGripSpace()},this.getHand=function(G){let S=f[G];return S===void 0&&(S=new ni,f[G]=S),S.getHandSpace()};function u(G){let S=d.get(G.inputSource);S&&S.dispatchEvent({type:G.type,data:G.inputSource})}function D(){d.forEach(function(G,S){G.disconnect(S)}),d.clear(),x=null,m=null,r.bindXRFramebuffer(null),e.setRenderTarget(e.getRenderTarget()),H.stop(),n.isPresenting=!1,n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){a=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){l=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return s},this.getSession=function(){return o},this.setSession=async function(G){if(o=G,o!==null){o.addEventListener("select",u),o.addEventListener("selectstart",u),o.addEventListener("selectend",u),o.addEventListener("squeeze",u),o.addEventListener("squeezestart",u),o.addEventListener("squeezeend",u),o.addEventListener("end",D),o.addEventListener("inputsourceschange",I);let S=t.getContextAttributes();S.xrCompatible!==!0&&await t.makeXRCompatible();let F={antialias:S.antialias,alpha:S.alpha,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:a},N=new XRWebGLLayer(o,t,F);o.updateRenderState({baseLayer:N}),s=await o.requestReferenceSpace(l),H.setContext(o),H.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}};function I(G){let S=o.inputSources;for(let F=0;F<f.length;F++)d.set(S[F],f[F]);for(let F=0;F<G.removed.length;F++){let N=G.removed[F],A=d.get(N);A&&(A.dispatchEvent({type:"disconnected",data:N}),d.delete(N))}for(let F=0;F<G.added.length;F++){let N=G.added[F],A=d.get(N);A&&A.dispatchEvent({type:"connected",data:N})}}let L=new T,_=new T;function P(G,S,F){L.setFromMatrixPosition(S.matrixWorld),_.setFromMatrixPosition(F.matrixWorld);let N=L.distanceTo(_),A=S.projectionMatrix.elements,W=F.projectionMatrix.elements,Z=A[14]/(A[10]-1),j=A[14]/(A[10]+1),te=(A[9]+1)/A[5],ne=(A[9]-1)/A[5],se=(A[8]-1)/A[0],le=(W[8]+1)/W[0],C=Z*se,be=Z*le,xe=N/(-se+le),ve=xe*-se;S.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(ve),G.translateZ(xe),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert();let ae=Z+xe,ye=j+xe,Ee=C-ve,Le=be+(N-ve),st=te*j/ye*ae,ut=ne*j/ye*ae;G.projectionMatrix.makePerspective(Ee,Le,st,ut,ae,ye)}function z(G,S){S===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(S.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.getCamera=function(G){v.near=p.near=c.near=G.near,v.far=p.far=c.far=G.far,(x!==v.near||m!==v.far)&&(o.updateRenderState({depthNear:v.near,depthFar:v.far}),x=v.near,m=v.far);let S=G.parent,F=v.cameras;z(v,S);for(let A=0;A<F.length;A++)z(F[A],S);G.matrixWorld.copy(v.matrixWorld),G.matrix.copy(v.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale);let N=G.children;for(let A=0,W=N.length;A<W;A++)N[A].updateMatrixWorld(!0);return F.length===2?P(v,c,p):v.projectionMatrix.copy(c.projectionMatrix),v};let O=null;function B(G,S){if(h=S.getViewerPose(s),h!==null){let N=h.views,A=o.renderState.baseLayer;r.bindXRFramebuffer(A.framebuffer);let W=!1;N.length!==v.cameras.length&&(v.cameras.length=0,W=!0);for(let Z=0;Z<N.length;Z++){let j=N[Z],te=A.getViewport(j),ne=g[Z];ne.matrix.fromArray(j.transform.matrix),ne.projectionMatrix.fromArray(j.projectionMatrix),ne.viewport.set(te.x,te.y,te.width,te.height),Z===0&&v.matrix.copy(ne.matrix),W===!0&&v.cameras.push(ne)}}let F=o.inputSources;for(let N=0;N<f.length;N++){let A=f[N],W=F[N];A.update(W,S,s)}O&&O(G,S)}let H=new ur;H.setAnimationLoop(B),this.setAnimationLoop=function(G){O=G},this.dispose=function(){}}};function td(i){function e(m,u){m.fogColor.value.copy(u.color),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function t(m,u,D,I){u.isMeshBasicMaterial?n(m,u):u.isMeshLambertMaterial?(n(m,u),l(m,u)):u.isMeshToonMaterial?(n(m,u),f(m,u)):u.isMeshPhongMaterial?(n(m,u),h(m,u)):u.isMeshStandardMaterial?(n(m,u),u.isMeshPhysicalMaterial?c(m,u):d(m,u)):u.isMeshMatcapMaterial?(n(m,u),p(m,u)):u.isMeshDepthMaterial?(n(m,u),g(m,u)):u.isMeshDistanceMaterial?(n(m,u),v(m,u)):u.isMeshNormalMaterial?(n(m,u),x(m,u)):u.isLineBasicMaterial?(r(m,u),u.isLineDashedMaterial&&o(m,u)):u.isPointsMaterial?a(m,u,D,I):u.isSpriteMaterial?s(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function n(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map),u.alphaMap&&(m.alphaMap.value=u.alphaMap),u.specularMap&&(m.specularMap.value=u.specularMap);let D=i.get(u).envMap;if(D){m.envMap.value=D,m.flipEnvMap.value=D.isCubeTexture&&D._needsFlipEnvMap?-1:1,m.reflectivity.value=u.reflectivity,m.refractionRatio.value=u.refractionRatio;let _=i.get(D).__maxMipLevel;_!==void 0&&(m.maxMipLevel.value=_)}u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity);let I;u.map?I=u.map:u.specularMap?I=u.specularMap:u.displacementMap?I=u.displacementMap:u.normalMap?I=u.normalMap:u.bumpMap?I=u.bumpMap:u.roughnessMap?I=u.roughnessMap:u.metalnessMap?I=u.metalnessMap:u.alphaMap?I=u.alphaMap:u.emissiveMap?I=u.emissiveMap:u.clearcoatMap?I=u.clearcoatMap:u.clearcoatNormalMap?I=u.clearcoatNormalMap:u.clearcoatRoughnessMap&&(I=u.clearcoatRoughnessMap),I!==void 0&&(I.isWebGLRenderTarget&&(I=I.texture),I.matrixAutoUpdate===!0&&I.updateMatrix(),m.uvTransform.value.copy(I.matrix));let L;u.aoMap?L=u.aoMap:u.lightMap&&(L=u.lightMap),L!==void 0&&(L.isWebGLRenderTarget&&(L=L.texture),L.matrixAutoUpdate===!0&&L.updateMatrix(),m.uv2Transform.value.copy(L.matrix))}function r(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity}function o(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function a(m,u,D,I){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*D,m.scale.value=I*.5,u.map&&(m.map.value=u.map),u.alphaMap&&(m.alphaMap.value=u.alphaMap);let L;u.map?L=u.map:u.alphaMap&&(L=u.alphaMap),L!==void 0&&(L.matrixAutoUpdate===!0&&L.updateMatrix(),m.uvTransform.value.copy(L.matrix))}function s(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map),u.alphaMap&&(m.alphaMap.value=u.alphaMap);let D;u.map?D=u.map:u.alphaMap&&(D=u.alphaMap),D!==void 0&&(D.matrixAutoUpdate===!0&&D.updateMatrix(),m.uvTransform.value.copy(D.matrix))}function l(m,u){u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap)}function h(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap),u.bumpMap&&(m.bumpMap.value=u.bumpMap,m.bumpScale.value=u.bumpScale,u.side===De&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,m.normalScale.value.copy(u.normalScale),u.side===De&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias)}function f(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap),u.bumpMap&&(m.bumpMap.value=u.bumpMap,m.bumpScale.value=u.bumpScale,u.side===De&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,m.normalScale.value.copy(u.normalScale),u.side===De&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias)}function d(m,u){m.roughness.value=u.roughness,m.metalness.value=u.metalness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap),u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap),u.bumpMap&&(m.bumpMap.value=u.bumpMap,m.bumpScale.value=u.bumpScale,u.side===De&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,m.normalScale.value.copy(u.normalScale),u.side===De&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),i.get(u).envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function c(m,u){d(m,u),m.reflectivity.value=u.reflectivity,m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.sheen&&m.sheen.value.copy(u.sheen),u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap),u.clearcoatNormalMap&&(m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),m.clearcoatNormalMap.value=u.clearcoatNormalMap,u.side===De&&m.clearcoatNormalScale.value.negate()),m.transmission.value=u.transmission,u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap)}function p(m,u){u.matcap&&(m.matcap.value=u.matcap),u.bumpMap&&(m.bumpMap.value=u.bumpMap,m.bumpScale.value=u.bumpScale,u.side===De&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,m.normalScale.value.copy(u.normalScale),u.side===De&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias)}function g(m,u){u.displacementMap&&(m.displacementMap.value=u.displacementMap,m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias)}function v(m,u){u.displacementMap&&(m.displacementMap.value=u.displacementMap,m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),m.referencePosition.value.copy(u.referencePosition),m.nearDistance.value=u.nearDistance,m.farDistance.value=u.farDistance}function x(m,u){u.bumpMap&&(m.bumpMap.value=u.bumpMap,m.bumpScale.value=u.bumpScale,u.side===De&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,m.normalScale.value.copy(u.normalScale),u.side===De&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias)}return{refreshFogUniforms:e,refreshMaterialUniforms:t}}function lu(){let i=document.createElementNS("http://www.w3.org/1999/xhtml","canvas");return i.style.display="block",i}function Lo(i){i=i||{};let e=i.canvas!==void 0?i.canvas:lu(),t=i.context!==void 0?i.context:null,n=i.alpha!==void 0?i.alpha:!1,r=i.depth!==void 0?i.depth:!0,o=i.stencil!==void 0?i.stencil:!0,a=i.antialias!==void 0?i.antialias:!1,s=i.premultipliedAlpha!==void 0?i.premultipliedAlpha:!0,l=i.preserveDrawingBuffer!==void 0?i.preserveDrawingBuffer:!1,h=i.powerPreference!==void 0?i.powerPreference:"default",f=i.failIfMajorPerformanceCaveat!==void 0?i.failIfMajorPerformanceCaveat:!1,d=null,c=null,p=[],g=[];this.domElement=e,this.debug={checkShaderErrors:!0},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.gammaFactor=2,this.outputEncoding=rn,this.physicallyCorrectLights=!1,this.toneMapping=Kt,this.toneMappingExposure=1;let v=this,x=!1,m=0,u=0,D=null,I=-1,L=null,_=new Pe,P=new Pe,z=null,O=e.width,B=e.height,H=1,G=null,S=null,F=new Pe(0,0,O,B),N=new Pe(0,0,O,B),A=!1,W=new Pt,Z=!1,j=!1,te=new Ae,ne=new T,se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function le(){return D===null?H:1}let C=t;function be(y,V){for(let U=0;U<y.length;U++){let k=y[U],Q=e.getContext(k,V);if(Q!==null)return Q}return null}try{let y={alpha:n,depth:r,stencil:o,antialias:a,premultipliedAlpha:s,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if(e.addEventListener("webglcontextlost",ue,!1),e.addEventListener("webglcontextrestored",Ce,!1),C===null){let V=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&V.shift(),C=be(V,y),C===null)throw be(V)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}C.getShaderPrecisionFormat===void 0&&(C.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(y){throw console.error("THREE.WebGLRenderer: "+y.message),y}let xe,ve,ae,ye,Ee,Le,st,ut,Ot,Rt,pt,b,E,Y,q,ie,re,Se,_e,R,J,ee;function oe(){xe=new vh(C),ve=new ph(C,xe,i),xe.init(ve),J=new ed(C,xe,ve),ae=new Qh(C,xe,ve),ye=new yh(C),Ee=new Wh,Le=new $h(C,xe,ae,Ee,ve,J,ye),st=new gh(v),ut=new Ws(C,ve),ee=new fh(C,xe,ut,ve),Ot=new xh(C,ut,ye,ee),Rt=new Mh(C,Ot,ut,ye),Se=new wh(C),q=new mh(Ee),pt=new kh(v,st,xe,ve,ee,q),b=new td(Ee),E=new Xh(Ee),Y=new jh(xe,ve),re=new dh(v,st,ae,Rt,s),ie=new Kh(v,Rt,ve),_e=new uh(C,xe,ye,ve),R=new _h(C,xe,ye,ve),ye.programs=pt.programs,v.capabilities=ve,v.extensions=xe,v.properties=Ee,v.renderLists=E,v.shadowMap=ie,v.state=ae,v.info=ye}oe();let X=new mr(v,C);this.xr=X,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){let y=xe.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=xe.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(y){y!==void 0&&(H=y,this.setSize(O,B,!1))},this.getSize=function(y){return y===void 0&&(console.warn("WebGLRenderer: .getsize() now requires a Vector2 as an argument"),y=new fe),y.set(O,B)},this.setSize=function(y,V,U){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=y,B=V,e.width=Math.floor(y*H),e.height=Math.floor(V*H),U!==!1&&(e.style.width=y+"px",e.style.height=V+"px"),this.setViewport(0,0,y,V)},this.getDrawingBufferSize=function(y){return y===void 0&&(console.warn("WebGLRenderer: .getdrawingBufferSize() now requires a Vector2 as an argument"),y=new fe),y.set(O*H,B*H).floor()},this.setDrawingBufferSize=function(y,V,U){O=y,B=V,H=U,e.width=Math.floor(y*U),e.height=Math.floor(V*U),this.setViewport(0,0,y,V)},this.getCurrentViewport=function(y){return y===void 0&&(console.warn("WebGLRenderer: .getCurrentViewport() now requires a Vector4 as an argument"),y=new Pe),y.copy(_)},this.getViewport=function(y){return y.copy(F)},this.setViewport=function(y,V,U,k){y.isVector4?F.set(y.x,y.y,y.z,y.w):F.set(y,V,U,k),ae.viewport(_.copy(F).multiplyScalar(H).floor())},this.getScissor=function(y){return y.copy(N)},this.setScissor=function(y,V,U,k){y.isVector4?N.set(y.x,y.y,y.z,y.w):N.set(y,V,U,k),ae.scissor(P.copy(N).multiplyScalar(H).floor())},this.getScissorTest=function(){return A},this.setScissorTest=function(y){ae.setScissorTest(A=y)},this.setOpaqueSort=function(y){G=y},this.setTransparentSort=function(y){S=y},this.getClearColor=function(y){return y===void 0&&(console.warn("WebGLRenderer: .getClearColor() now requires a Color as an argument"),y=new me),y.copy(re.getClearColor())},this.setClearColor=function(){re.setClearColor.apply(re,arguments)},this.getClearAlpha=function(){return re.getClearAlpha()},this.setClearAlpha=function(){re.setClearAlpha.apply(re,arguments)},this.clear=function(y,V,U){let k=0;(y===void 0||y)&&(k|=C.COLOR_BUFFER_BIT),(V===void 0||V)&&(k|=C.DEPTH_BUFFER_BIT),(U===void 0||U)&&(k|=C.STENCIL_BUFFER_BIT),C.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ue,!1),e.removeEventListener("webglcontextrestored",Ce,!1),E.dispose(),Y.dispose(),Ee.dispose(),st.dispose(),Rt.dispose(),ee.dispose(),X.dispose(),X.removeEventListener("sessionstart",zo),X.removeEventListener("sessionend",Bo),vn.stop()};function ue(y){y.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),x=!0}function Ce(){console.log("THREE.WebGLRenderer: Context Restored."),x=!1;let y=ye.autoReset,V=ie.enabled,U=ie.autoUpdate,k=ie.needsUpdate,Q=ie.type;oe(),ye.autoReset=y,ie.enabled=V,ie.autoUpdate=U,ie.needsUpdate=k,ie.type=Q}function ze(y){let V=y.target;V.removeEventListener("dispose",ze),gn(V)}function gn(y){Fe(y),Ee.remove(y)}function Fe(y){let V=Ee.get(y).programs;V!==void 0&&V.forEach(function(U){pt.releaseProgram(U)})}function Ut(y,V){y.render(function(U){v.renderBufferImmediate(U,V)})}this.renderBufferImmediate=function(y,V){ee.initAttributes();let U=Ee.get(y);y.hasPositions&&!U.position&&(U.position=C.createBuffer()),y.hasNormals&&!U.normal&&(U.normal=C.createBuffer()),y.hasUvs&&!U.uv&&(U.uv=C.createBuffer()),y.hasColors&&!U.color&&(U.color=C.createBuffer());let k=V.getAttributes();y.hasPositions&&(C.bindBuffer(C.ARRAY_BUFFER,U.position),C.bufferData(C.ARRAY_BUFFER,y.positionArray,C.DYNAMIC_DRAW),ee.enableAttribute(k.position),C.vertexAttribPointer(k.position,3,C.FLOAT,!1,0,0)),y.hasNormals&&(C.bindBuffer(C.ARRAY_BUFFER,U.normal),C.bufferData(C.ARRAY_BUFFER,y.normalArray,C.DYNAMIC_DRAW),ee.enableAttribute(k.normal),C.vertexAttribPointer(k.normal,3,C.FLOAT,!1,0,0)),y.hasUvs&&(C.bindBuffer(C.ARRAY_BUFFER,U.uv),C.bufferData(C.ARRAY_BUFFER,y.uvArray,C.DYNAMIC_DRAW),ee.enableAttribute(k.uv),C.vertexAttribPointer(k.uv,2,C.FLOAT,!1,0,0)),y.hasColors&&(C.bindBuffer(C.ARRAY_BUFFER,U.color),C.bufferData(C.ARRAY_BUFFER,y.colorArray,C.DYNAMIC_DRAW),ee.enableAttribute(k.color),C.vertexAttribPointer(k.color,3,C.FLOAT,!1,0,0)),ee.disableUnusedAttributes(),C.drawArrays(C.TRIANGLES,0,y.count),y.count=0},this.renderBufferDirect=function(y,V,U,k,Q,we){V===null&&(V=se);let ce=Q.isMesh&&Q.matrixWorld.determinant()<0,pe=Ho(y,V,k,Q);ae.setMaterial(k,ce);let Re=U.index,de=U.attributes.position;if(Re===null){if(de===void 0||de.count===0)return}else if(Re.count===0)return;let Me=1;k.wireframe===!0&&(Re=Ot.getWireframeAttribute(U),Me=2),(k.morphTargets||k.morphNormals)&&Se.update(Q,U,k,pe),ee.setup(Q,k,pe,U,Re);let he,Te=_e;Re!==null&&(he=ut.get(Re),Te=R,Te.setIndex(he));let Lt=Re!==null?Re.count:de.count,$e=U.drawRange.start*Me,xn=U.drawRange.count*Me,Ge=we!==null?we.start*Me:0,_n=we!==null?we.count*Me:1/0,Be=Math.max($e,Ge),Dr=Math.min(Lt,$e+xn,Ge+_n)-1,it=Math.max(0,Dr-Be+1);if(it!==0){if(Q.isMesh)k.wireframe===!0?(ae.setLineWidth(k.wireframeLinewidth*le()),Te.setMode(C.LINES)):Te.setMode(C.TRIANGLES);else if(Q.isLine){let zt=k.linewidth;zt===void 0&&(zt=1),ae.setLineWidth(zt*le()),Q.isLineSegments?Te.setMode(C.LINES):Q.isLineLoop?Te.setMode(C.LINE_LOOP):Te.setMode(C.LINE_STRIP)}else Q.isPoints?Te.setMode(C.POINTS):Q.isSprite&&Te.setMode(C.TRIANGLES);if(Q.isInstancedMesh)Te.renderInstances(Be,it,Q.count);else if(U.isInstancedBufferGeometry){let zt=Math.min(U.instanceCount,U._maxInstanceCount);Te.renderInstances(Be,it,zt)}else Te.render(Be,it)}},this.compile=function(y,V){c=Y.get(y),c.init(),y.traverseVisible(function(U){U.isLight&&U.layers.test(V.layers)&&(c.pushLight(U),U.castShadow&&c.pushShadow(U))}),c.setupLights(),y.traverse(function(U){let k=U.material;if(k)if(Array.isArray(k))for(let Q=0;Q<k.length;Q++){let we=k[Q];Ir(we,y,U)}else Ir(k,y,U)})};let yt=null;function Ad(y){yt&&yt(y)}function zo(){vn.stop()}function Bo(){vn.start()}let vn=new ur;vn.setAnimationLoop(Ad),typeof window<"u"&&vn.setContext(window),this.setAnimationLoop=function(y){yt=y,X.setAnimationLoop(y),y===null?vn.stop():vn.start()},X.addEventListener("sessionstart",zo),X.addEventListener("sessionend",Bo),this.render=function(y,V){let U,k;if(arguments[2]!==void 0&&(console.warn("THREE.WebGLRenderer.render(): the renderTarget argument has been removed. Use .setRenderTarget() instead."),U=arguments[2]),arguments[3]!==void 0&&(console.warn("THREE.WebGLRenderer.render(): the forceClear argument has been removed. Use .clear() instead."),k=arguments[3]),V!==void 0&&V.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(x===!0)return;y.autoUpdate===!0&&y.updateMatrixWorld(),V.parent===null&&V.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(V=X.getCamera(V)),y.isScene===!0&&y.onBeforeRender(v,y,V,U||D),c=Y.get(y,g.length),c.init(),g.push(c),te.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),W.setFromProjectionMatrix(te),j=this.localClippingEnabled,Z=q.init(this.clippingPlanes,j,V),d=E.get(y,p.length),d.init(),p.push(d),Vo(y,V,0,v.sortObjects),d.finish(),v.sortObjects===!0&&d.sort(G,S),Z===!0&&q.beginShadows();let Q=c.state.shadowsArray;ie.render(Q,y,V),c.setupLights(),c.setupLightsView(V),Z===!0&&q.endShadows(),this.info.autoReset===!0&&this.info.reset(),U!==void 0&&this.setRenderTarget(U),re.render(d,y,V,k);let we=d.opaque,ce=d.transparent;we.length>0&&Go(we,y,V),ce.length>0&&Go(ce,y,V),D!==null&&(Le.updateRenderTargetMipmap(D),Le.updateMultisampleRenderTarget(D)),y.isScene===!0&&y.onAfterRender(v,y,V),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1),ee.resetDefaultState(),I=-1,L=null,g.pop(),g.length>0?c=g[g.length-1]:c=null,p.pop(),p.length>0?d=p[p.length-1]:d=null};function Vo(y,V,U,k){if(y.visible===!1)return;if(y.layers.test(V.layers)){if(y.isGroup)U=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(V);else if(y.isLight)c.pushLight(y),y.castShadow&&c.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||W.intersectsSprite(y)){k&&ne.setFromMatrixPosition(y.matrixWorld).applyMatrix4(te);let ce=Rt.update(y),pe=y.material;pe.visible&&d.push(y,ce,pe,U,ne.z,null)}}else if(y.isImmediateRenderObject)k&&ne.setFromMatrixPosition(y.matrixWorld).applyMatrix4(te),d.push(y,null,y.material,U,ne.z,null);else if((y.isMesh||y.isLine||y.isPoints)&&(y.isSkinnedMesh&&y.skeleton.frame!==ye.render.frame&&(y.skeleton.update(),y.skeleton.frame=ye.render.frame),!y.frustumCulled||W.intersectsObject(y))){k&&ne.setFromMatrixPosition(y.matrixWorld).applyMatrix4(te);let ce=Rt.update(y),pe=y.material;if(Array.isArray(pe)){let Re=ce.groups;for(let de=0,Me=Re.length;de<Me;de++){let he=Re[de],Te=pe[he.materialIndex];Te&&Te.visible&&d.push(y,ce,Te,U,ne.z,he)}}else pe.visible&&d.push(y,ce,pe,U,ne.z,null)}}let we=y.children;for(let ce=0,pe=we.length;ce<pe;ce++)Vo(we[ce],V,U,k)}function Go(y,V,U){let k=V.isScene===!0?V.overrideMaterial:null;for(let Q=0,we=y.length;Q<we;Q++){let ce=y[Q],pe=ce.object,Re=ce.geometry,de=k===null?ce.material:k,Me=ce.group;if(U.isArrayCamera){let he=U.cameras;for(let Te=0,Lt=he.length;Te<Lt;Te++){let $e=he[Te];pe.layers.test($e.layers)&&(ae.viewport(_.copy($e.viewport)),c.setupLightsView($e),ko(pe,V,$e,Re,de,Me))}}else ko(pe,V,U,Re,de,Me)}}function ko(y,V,U,k,Q,we){if(y.onBeforeRender(v,V,U,k,Q,we),y.modelViewMatrix.multiplyMatrices(U.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),y.isImmediateRenderObject){let ce=Ho(U,V,Q,y);ae.setMaterial(Q),ee.reset(),Ut(y,ce)}else v.renderBufferDirect(U,V,k,Q,y,we);y.onAfterRender(v,V,U,k,Q,we)}function Ir(y,V,U){V.isScene!==!0&&(V=se);let k=Ee.get(y),Q=c.state.lights,we=c.state.shadowsArray,ce=Q.state.version,pe=pt.getParameters(y,Q.state,we,V,U),Re=pt.getProgramCacheKey(pe),de=k.programs;k.environment=y.isMeshStandardMaterial?V.environment:null,k.fog=V.fog,k.envMap=st.get(y.envMap||k.environment),de===void 0&&(y.addEventListener("dispose",ze),de=new Map,k.programs=de);let Me=de.get(Re);if(Me!==void 0){if(k.currentProgram===Me&&k.lightsStateVersion===ce)return Wo(y,pe),Me}else pe.uniforms=pt.getUniforms(y),y.onBuild(pe,v),y.onBeforeCompile(pe,v),Me=pt.acquireProgram(pe,Re),de.set(Re,Me),k.uniforms=pe.uniforms;let he=k.uniforms;(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(he.clippingPlanes=q.uniform),Wo(y,pe),k.needsLights=Ld(y),k.lightsStateVersion=ce,k.needsLights&&(he.ambientLightColor.value=Q.state.ambient,he.lightProbe.value=Q.state.probe,he.directionalLights.value=Q.state.directional,he.directionalLightShadows.value=Q.state.directionalShadow,he.spotLights.value=Q.state.spot,he.spotLightShadows.value=Q.state.spotShadow,he.rectAreaLights.value=Q.state.rectArea,he.ltc_1.value=Q.state.rectAreaLTC1,he.ltc_2.value=Q.state.rectAreaLTC2,he.pointLights.value=Q.state.point,he.pointLightShadows.value=Q.state.pointShadow,he.hemisphereLights.value=Q.state.hemi,he.directionalShadowMap.value=Q.state.directionalShadowMap,he.directionalShadowMatrix.value=Q.state.directionalShadowMatrix,he.spotShadowMap.value=Q.state.spotShadowMap,he.spotShadowMatrix.value=Q.state.spotShadowMatrix,he.pointShadowMap.value=Q.state.pointShadowMap,he.pointShadowMatrix.value=Q.state.pointShadowMatrix);let Te=Me.getUniforms(),Lt=Ft.seqWithValue(Te.seq,he);return k.currentProgram=Me,k.uniformsList=Lt,Me}function Wo(y,V){let U=Ee.get(y);U.outputEncoding=V.outputEncoding,U.instancing=V.instancing,U.numClippingPlanes=V.numClippingPlanes,U.numIntersection=V.numClipIntersection,U.vertexAlphas=V.vertexAlphas}function Ho(y,V,U,k){V.isScene!==!0&&(V=se),Le.resetTextureUnits();let Q=V.fog,we=U.isMeshStandardMaterial?V.environment:null,ce=D===null?v.outputEncoding:D.texture.encoding,pe=st.get(U.envMap||we),Re=U.vertexColors===!0&&k.geometry&&k.geometry.attributes.color&&k.geometry.attributes.color.itemSize===4,de=Ee.get(U),Me=c.state.lights;if(Z===!0&&(j===!0||y!==L)){let Be=y===L&&U.id===I;q.setState(U,y,Be)}let he=!1;U.version===de.__version?(de.needsLights&&de.lightsStateVersion!==Me.state.version||de.outputEncoding!==ce||k.isInstancedMesh&&de.instancing===!1||!k.isInstancedMesh&&de.instancing===!0||de.envMap!==pe||U.fog&&de.fog!==Q||de.numClippingPlanes!==void 0&&(de.numClippingPlanes!==q.numPlanes||de.numIntersection!==q.numIntersection)||de.vertexAlphas!==Re)&&(he=!0):(he=!0,de.__version=U.version);let Te=de.currentProgram;he===!0&&(Te=Ir(U,V,k));let Lt=!1,$e=!1,xn=!1,Ge=Te.getUniforms(),_n=de.uniforms;if(ae.useProgram(Te.program)&&(Lt=!0,$e=!0,xn=!0),U.id!==I&&(I=U.id,$e=!0),Lt||L!==y){if(Ge.setValue(C,"projectionMatrix",y.projectionMatrix),ve.logarithmicDepthBuffer&&Ge.setValue(C,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),L!==y&&(L=y,$e=!0,xn=!0),U.isShaderMaterial||U.isMeshPhongMaterial||U.isMeshToonMaterial||U.isMeshStandardMaterial||U.envMap){let Be=Ge.map.cameraPosition;Be!==void 0&&Be.setValue(C,ne.setFromMatrixPosition(y.matrixWorld))}(U.isMeshPhongMaterial||U.isMeshToonMaterial||U.isMeshLambertMaterial||U.isMeshBasicMaterial||U.isMeshStandardMaterial||U.isShaderMaterial)&&Ge.setValue(C,"isOrthographic",y.isOrthographicCamera===!0),(U.isMeshPhongMaterial||U.isMeshToonMaterial||U.isMeshLambertMaterial||U.isMeshBasicMaterial||U.isMeshStandardMaterial||U.isShaderMaterial||U.isShadowMaterial||U.skinning)&&Ge.setValue(C,"viewMatrix",y.matrixWorldInverse)}if(U.skinning){Ge.setOptional(C,k,"bindMatrix"),Ge.setOptional(C,k,"bindMatrixInverse");let Be=k.skeleton;if(Be){let Dr=Be.bones;if(ve.floatVertexTextures){if(Be.boneTexture===null){let it=Math.sqrt(Dr.length*4);it=Ss(it),it=Math.max(it,4);let zt=new Float32Array(it*it*4);zt.set(Be.boneMatrices);let Cd=new Yt(zt,it,it,ke,wt);Be.boneMatrices=zt,Be.boneTexture=Cd,Be.boneTextureSize=it}Ge.setValue(C,"boneTexture",Be.boneTexture,Le),Ge.setValue(C,"boneTextureSize",Be.boneTextureSize)}else Ge.setOptional(C,Be,"boneMatrices")}}return($e||de.receiveShadow!==k.receiveShadow)&&(de.receiveShadow=k.receiveShadow,Ge.setValue(C,"receiveShadow",k.receiveShadow)),$e&&(Ge.setValue(C,"toneMappingExposure",v.toneMappingExposure),de.needsLights&&Rd(_n,xn),Q&&U.fog&&b.refreshFogUniforms(_n,Q),b.refreshMaterialUniforms(_n,U,H,B),Ft.upload(C,de.uniformsList,_n,Le)),U.isShaderMaterial&&U.uniformsNeedUpdate===!0&&(Ft.upload(C,de.uniformsList,_n,Le),U.uniformsNeedUpdate=!1),U.isSpriteMaterial&&Ge.setValue(C,"center",k.center),Ge.setValue(C,"modelViewMatrix",k.modelViewMatrix),Ge.setValue(C,"normalMatrix",k.normalMatrix),Ge.setValue(C,"modelMatrix",k.matrixWorld),Te}function Rd(y,V){y.ambientLightColor.needsUpdate=V,y.lightProbe.needsUpdate=V,y.directionalLights.needsUpdate=V,y.directionalLightShadows.needsUpdate=V,y.pointLights.needsUpdate=V,y.pointLightShadows.needsUpdate=V,y.spotLights.needsUpdate=V,y.spotLightShadows.needsUpdate=V,y.rectAreaLights.needsUpdate=V,y.hemisphereLights.needsUpdate=V}function Ld(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return m},this.getActiveMipmapLevel=function(){return u},this.getRenderTarget=function(){return D},this.setRenderTarget=function(y,V=0,U=0){D=y,m=V,u=U,y&&Ee.get(y).__webglFramebuffer===void 0&&Le.setupRenderTarget(y);let k=null,Q=!1,we=!1;if(y){let ce=y.texture;(ce.isDataTexture3D||ce.isDataTexture2DArray)&&(we=!0);let pe=Ee.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(k=pe[V],Q=!0):y.isWebGLMultisampleRenderTarget?k=Ee.get(y).__webglMultisampledFramebuffer:k=pe,_.copy(y.viewport),P.copy(y.scissor),z=y.scissorTest}else _.copy(F).multiplyScalar(H).floor(),P.copy(N).multiplyScalar(H).floor(),z=A;if(ae.bindFramebuffer(C.FRAMEBUFFER,k),ae.viewport(_),ae.scissor(P),ae.setScissorTest(z),Q){let ce=Ee.get(y.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+V,ce.__webglTexture,U)}else if(we){let ce=Ee.get(y.texture),pe=V||0;C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,ce.__webglTexture,U||0,pe)}},this.readRenderTargetPixels=function(y,V,U,k,Q,we,ce){if(!(y&&y.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let pe=Ee.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&ce!==void 0&&(pe=pe[ce]),pe){ae.bindFramebuffer(C.FRAMEBUFFER,pe);try{let Re=y.texture,de=Re.format,Me=Re.type;if(de!==ke&&J.convert(de)!==C.getParameter(C.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let he=Me===Bt&&(xe.has("EXT_color_buffer_half_float")||ve.isWebGL2&&xe.has("EXT_color_buffer_float"));if(Me!==On&&J.convert(Me)!==C.getParameter(C.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Me===wt&&(ve.isWebGL2||xe.has("OES_texture_float")||xe.has("WEBGL_color_buffer_float")))&&!he){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}C.checkFramebufferStatus(C.FRAMEBUFFER)===C.FRAMEBUFFER_COMPLETE?V>=0&&V<=y.width-k&&U>=0&&U<=y.height-Q&&C.readPixels(V,U,k,Q,J.convert(de),J.convert(Me),we):console.error("THREE.WebGLRenderer.readRenderTargetPixels: readPixels from renderTarget failed. Framebuffer not complete.")}finally{let Re=D!==null?Ee.get(D).__webglFramebuffer:null;ae.bindFramebuffer(C.FRAMEBUFFER,Re)}}},this.copyFramebufferToTexture=function(y,V,U=0){let k=Math.pow(2,-U),Q=Math.floor(V.image.width*k),we=Math.floor(V.image.height*k),ce=J.convert(V.format);Le.setTexture2D(V,0),C.copyTexImage2D(C.TEXTURE_2D,U,ce,y.x,y.y,Q,we,0),ae.unbindTexture()},this.copyTextureToTexture=function(y,V,U,k=0){let Q=V.image.width,we=V.image.height,ce=J.convert(U.format),pe=J.convert(U.type);Le.setTexture2D(U,0),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,U.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,U.unpackAlignment),V.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,k,y.x,y.y,Q,we,ce,pe,V.image.data):V.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,k,y.x,y.y,V.mipmaps[0].width,V.mipmaps[0].height,ce,V.mipmaps[0].data):C.texSubImage2D(C.TEXTURE_2D,k,y.x,y.y,ce,pe,V.image),k===0&&U.generateMipmaps&&C.generateMipmap(C.TEXTURE_2D),ae.unbindTexture()},this.copyTextureToTexture3D=function(y,V,U,k,Q=0){if(v.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let{width:we,height:ce,data:pe}=U.image,Re=J.convert(k.format),de=J.convert(k.type),Me;if(k.isDataTexture3D)Le.setTexture3D(k,0),Me=C.TEXTURE_3D;else if(k.isDataTexture2DArray)Le.setTexture2DArray(k,0),Me=C.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,k.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,k.unpackAlignment);let he=C.getParameter(C.UNPACK_ROW_LENGTH),Te=C.getParameter(C.UNPACK_IMAGE_HEIGHT),Lt=C.getParameter(C.UNPACK_SKIP_PIXELS),$e=C.getParameter(C.UNPACK_SKIP_ROWS),xn=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,we),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,ce),C.pixelStorei(C.UNPACK_SKIP_PIXELS,y.min.x),C.pixelStorei(C.UNPACK_SKIP_ROWS,y.min.y),C.pixelStorei(C.UNPACK_SKIP_IMAGES,y.min.z),C.texSubImage3D(Me,Q,V.x,V.y,V.z,y.max.x-y.min.x+1,y.max.y-y.min.y+1,y.max.z-y.min.z+1,Re,de,pe),C.pixelStorei(C.UNPACK_ROW_LENGTH,he),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Te),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Lt),C.pixelStorei(C.UNPACK_SKIP_ROWS,$e),C.pixelStorei(C.UNPACK_SKIP_IMAGES,xn),Q===0&&k.generateMipmaps&&C.generateMipmap(Me),ae.unbindTexture()},this.initTexture=function(y){Le.setTexture2D(y,0),ae.unbindTexture()},this.resetState=function(){m=0,u=0,D=null,ae.reset(),ee.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}var ii=class extends je{constructor(){super(),this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.overrideMaterial=null,this.autoUpdate=!0,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.autoUpdate=e.autoUpdate,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.background!==null&&(t.object.background=this.background.toJSON(e)),this.environment!==null&&(t.object.environment=this.environment.toJSON(e)),this.fog!==null&&(t.object.fog=this.fog.toJSON()),t}};ii.prototype.isScene=!0;var Ii=class i{constructor(e,t){this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=gi,this.updateRange={offset:0,count:-1},this.version=0,this.uuid=lt(),this.onUploadCallback=function(){}}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,o=this.stride;r<o;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=lt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new i(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=lt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.prototype.slice.call(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}};Ii.prototype.isInterleavedBuffer=!0;var Ue=new T,ri=class i{constructor(e,t,n,r){this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=r===!0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ue.x=this.getX(t),Ue.y=this.getY(t),Ue.z=this.getZ(t),Ue.applyMatrix4(e),this.setXYZ(t,Ue.x,Ue.y,Ue.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ue.x=this.getX(t),Ue.y=this.getY(t),Ue.z=this.getZ(t),Ue.applyNormalMatrix(e),this.setXYZ(t,Ue.x,Ue.y,Ue.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ue.x=this.getX(t),Ue.y=this.getY(t),Ue.z=this.getZ(t),Ue.transformDirection(e),this.setXYZ(t,Ue.x,Ue.y,Ue.z);return this}setX(e,t){return this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){return this.data.array[e*this.data.stride+this.offset]}getY(e){return this.data.array[e*this.data.stride+this.offset+1]}getZ(e){return this.data.array[e*this.data.stride+this.offset+2]}getW(e){return this.data.array[e*this.data.stride+this.offset+3]}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,o){return e=e*this.data.stride+this.offset,this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=o,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interlaved buffer attribute will deinterleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)t.push(this.data.array[r+o])}return new He(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interlaved buffer attribute will deinterleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)t.push(this.data.array[r+o])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};ri.prototype.isInterleavedBufferAttribute=!0;var oi=class extends We{constructor(e,t,n,r,o,a,s,l,h,f){if(f=f!==void 0?f:Vt,f!==Vt&&f!==nn)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&f===Vt&&(n=bn),n===void 0&&f===nn&&(n=en),super(null,r,o,a,s,l,f,n,h),this.image={width:e,height:t},this.magFilter=s!==void 0?s:Ne,this.minFilter=l!==void 0?l:Ne,this.flipY=!1,this.generateMipmaps=!1}};oi.prototype.isDepthTexture=!0;var ai=class extends xt{constructor(e){super(e),this.type="RawShaderMaterial"}};ai.prototype.isRawShaderMaterial=!0;var In=class extends Ln{constructor(e=-1,t=1,n=1,r=-1,o=.1,a=2e3){super(),this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=o,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,o,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=o,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,o=n-e,a=n+e,s=r+t,l=r-t;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=h*this.view.offsetX,a=o+h*this.view.width,s-=f*this.view.offsetY,l=s-f*this.view.height}this.projectionMatrix.makeOrthographic(o,a,s,l,this.near,this.far),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};In.prototype.isOrthographicCamera=!0;var si=class extends Ke{constructor(){super(),this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}clone(){return new this.constructor().copy(this)}toJSON(){let e=super.toJSON(this);return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};si.prototype.isInstancedBufferGeometry=!0;var li=class extends Ii{constructor(e,t,n=1){super(e,t),this.meshPerAttribute=n||1}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}};li.prototype.isInstancedInterleavedBuffer=!0;typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"128"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="128");var Co={};Dd(Co,{Mesh:()=>Di,poseTexture:()=>du,texture:()=>hu});function hu(i,e,t,{mip:n=!1,chain:r=!1,repeat:o=!1,rg:a=!1,anisotropy:s}={}){let l=new Yt(e,t,t,a?ki:ke);if(a&&(l.internalFormat="RG8"),r){let h=0;for(let f=t;f;f>>=1){let d=h+f*f*4;l.mipmaps.push({width:f,height:f,data:e.subarray(h,d)}),h=d}}return l.generateMipmaps=n,l.minFilter=n||r?Qt:Oe,l.magFilter=Oe,o&&(l.wrapS=l.wrapT=En),s&&(l.anisotropy=Math.min(4,i.getParameter(s.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),l.needsUpdate=!0,l}function du(i,e){let n=Math.ceil(e.length/976),r=244*n*4;if(r!==e.length){let a=new Uint16Array(r);a.set(e),e=a}let o=new Yt(e,244,n,ke,Bt);return o.magFilter=o.minFilter=Oe,o.needsUpdate=!0,o}var Di=class{attributes={};ranges=[];batches=new Map;constructor(e,t,n=0){this.stride=n;for(let[r,o]of[["position",3],["normal",3],["uv",2],["UV2",2],["COLOR",4]]){let a=t[r.toLowerCase()];a?.length&&(this.attributes[r]=new He(a,o,a instanceof Uint8Array))}if(t.indices?.[0]?.length){let r=new Uint16Array(t.indices.reduce((a,s)=>a+s.length,0)),o=0;for(let a of t.indices)this.ranges.push([o,a.length]),r.set(a,o),o+=a.length;this.index=new He(r,1)}}geometry(e){let t=this.stride?new si:new Ke;for(let[a,s]of Object.entries(this.attributes))t.setAttribute(a,s);if(this.index&&t.setIndex(this.index),!this.stride)return t;let n=new Float32Array(this.capacity||e),r=new li(n,this.stride).setUsage(bs),o=(a,s,l)=>t.setAttribute(a,new ri(r,s,l));return this.stride===16?(o("row0",4,0),o("row1",4,4),o("row2",4,8),o("INSTANCE_CUSTOM",4,12)):(o("place",4,0),o("yaw",2,4)),t}update(e,t,n,r){if(this.index&&e.setDrawRange(...this.ranges[r]),this.stride){let o=(e.attributes.place||e.attributes.row0).data,a=n*this.stride;if(a>o.array.length)throw Error("Instance stream too small");o.array.set(t.subarray(0,a)),o.updateRange.count=a,o.needsUpdate=!0,e.instanceCount=n}}};var nd=new TextDecoder;function ft(i,e){if(!i)throw new Error("Invalid forest data \xB7 "+e)}function id(i){let e=new DataView(i.buffer,i.byteOffset,i.byteLength),t=0;function n(r=Uint8Array,o=1){ft(t+4<=i.length,"missing block length");let a=e.getUint32(t,!0);t+=4,ft(a%(o*r.BYTES_PER_ELEMENT)===0&&t+a<=i.length,"block size");let s=i.subarray(t,t+=a);return s.byteOffset%r.BYTES_PER_ELEMENT?new r(Uint8Array.from(s).buffer):new r(s.buffer,s.byteOffset,a/r.BYTES_PER_ELEMENT)}return{take:n,floats:r=>n(Float32Array,r),json:()=>JSON.parse(nd.decode(n())),end:()=>ft(t===i.length,"trailing bytes")}}async function rd(i){let e=new Blob([i]).stream().pipeThrough(new DecompressionStream("deflate"));return new Uint8Array(await new Response(e).arrayBuffer())}async function fu(i,e){ft(nd.decode(i.subarray(0,4))==="PUF3","expected PUF3");let t=new DataView(i.buffer,i.byteOffset,i.length).getUint32(4,!0),n=await rd(i.subarray(8));ft(n.length===t,"decompressed length");let{take:r,floats:o,json:a,end:s}=id(n),l=a(),h=l.metrics.length;ft(l.id===e.id&&h===61&&l.ends.at(-1)===h-1,"recording metadata");function f(){let P=r();return ft(P.length===(256*256*4-1)/3*4,"foliage mip chain"),P}function d(){let P=r(Uint16Array,4*h);return ft(P.length>0,"empty pose texture"),P}function c(P=!1){let z=o(3),O=P?o(3):null,B=o(2),H=o(2);ft(z.length/3===B.length/2&&B.length===H.length&&(!O||O.length===z.length),"attribute lengths");let G=(P?[0]:l.ends).map(()=>r(Uint32Array,3));return{position:z,normal:O,uv:B,uv2:H,indices:G}}let p=f(),g=0,v=l.ends.map(P=>{let z=l.metrics.slice(g,P+1);return g=P,{height:Math.max(...z.map(O=>O.height)),spread:Math.max(...z.map(O=>O.spread))}}),x=[0,1,2].map(P=>({poses:d(),wood:c(),crown:P?c():null})),m=d(),u=f(),D=c(!0),I=l.needle?c(!0):D,L=c(!0),_=l.cells.map(P=>{let z=o(16),O=0,B=P.map(([H,G,S,F,N,A,W,Z])=>{let j=O;return O+=W,{x:H,y:G,z:S,xmax:H+F,ymax:G+N,zmax:S+A,start:j,count:W,radius:Z}});return ft(O*16===z.length,"shoot instance count"),{data:z,cells:B.sort((H,G)=>H.y-G.y)}});return s(),delete l.cells,{info:l,species:e,cluster:p,levels:x,intervals:v,shoots:m,silhouette:u,fine:D,light:I,projection:L,chunks:_,radius:Math.max(...v.map(P=>P.spread))}}function uu(i){let{take:e,floats:t,json:n,end:r}=id(i),o=n();ft(o.version===1,"scene version");let a=t(6),s=t(3),l=t(2),h=t(),f=t(),d=t(),c=e();ft(f.length===h.length**2&&d.length===f.length&&c.length===512*512*2,"terrain dimensions");let p=o.ranges.map(()=>({position:t(3),normal:t(3),color:e(Uint8Array,4),indices:[e(Uint32Array,3)]})),g=t(6),v=t(3),x=t(7);r();let m=0,u=o.patches.map(([D,I])=>{let L=g.subarray(m,m+=6*I),_=0,P=0,z=0;for(let B=0;B<L.length;B+=6)_+=L[B],P+=L[B+1],z+=L[B+2];_/=I,P/=I,z/=I;let O=0;for(let B=0;B<L.length;B+=6)O=Math.max(O,Math.hypot(L[B]-_,L[B+1]-P,L[B+2]-z)+L[B+3]*1.6);return{kind:D,data:L,count:I,x:_,y:P,z,radius:O}});return ft(m===g.length&&x.length===720*7,"world placements or camera route"),{...o,placements:a,rocks:s,path:l,axis:h,heights:f,distances:d,contacts:c,templates:p,patches:u,pollen:v,route:x}}function jt(i,e,t){let n=Math.floor(e),r=Math.min(60,n+1),o=i.info.metrics;return o[n][t]+(o[r][t]-o[n][t])*(e-n)}function gr(i,e){return i.info.ends.findIndex(t=>e<=t)}function od(i,e){return Math.min(Math.floor(e/i.info.sprigStep),i.chunks.length-1)}function ad(i,e){let t=4.92*e+i.radius*(.5+.5*e);return[t-3.35*e,t,17.1*e,22.5*e]}async function Io(i){let e=globalThis.PUU_EMBEDDED;if(e){let n=e[i];if(!n)throw Error("Missing recording "+i);let r=Uint8Array.fromBase64?Uint8Array.fromBase64(n):Uint8Array.from(atob(n),o=>o.charCodeAt(0));return delete e[i],r}let t=await fetch("./data/"+i);if(!t.ok)throw Error(`Could not load ${i} (HTTP ${t.status})`);return new Uint8Array(await t.arrayBuffer())}async function sd(i,e){let t=0;async function n(c){let p=await Io(c+".puu"),g=i[c]?await fu(p,i[c]):await rd(p);return e(++t/(Object.keys(i).length+4)),g}let[r,o,a,s,...l]=await Promise.all(["world","surface","bark","floor",...Object.keys(i)].map(n)),h=uu(r),f=h.species.map(c=>l.find(p=>p.info.id===i[c].id)),d=[];for(let c=0;c<h.placements.length;c+=6){let[p,g,v,x,m,u]=h.placements.subarray(c,c+6),D=f[u],I=Float32Array.of(p,g,v,x,x*Math.cos(m),x*Math.sin(m));d.push({x:p,y:g,z:v,yaw:m,scale:x,kind:u,record:D,transform:I,top:D.info.metrics.at(-1).height*x})}return{world:h,grain:o,bark:a,floor:s,records:f,placements:d}}function pu(i){let{axis:e,heights:t,distances:n}=i,r=e.length,o=r*r,a=new Float32Array(o*3),s=new Float32Array(o*3),l=new Float32Array(o*2),h=new Uint16Array((r-1)**2*6),f=0;for(let d=0;d<r;d++)for(let c=0;c<r;c++){let p=d*r+c,g=Math.max(0,c-1),v=Math.min(r-1,c+1),x=Math.max(0,d-1),m=Math.min(r-1,d+1),u=(t[d*r+g]-t[d*r+v])/(e[v]-e[g]),D=(t[x*r+c]-t[m*r+c])/(e[m]-e[x]),I=1/Math.hypot(u,1,D);a.set([e[c],t[p],e[d]],3*p),s.set([u*I,I,D*I],3*p),l[2*p]=n[p],c+1<r&&d+1<r&&(h.set([p,p+1,p+r,p+1,p+r+1,p+r],f),f+=6)}return{position:a,normal:s,uv:l,indices:[h]}}var mu={position:Float32Array.of(-550,0,-540,550,0,-540,-550,0,0,550,0,0),indices:[Uint16Array.of(0,1,2,1,3,2)]},gu={position:Float32Array.of(-.5,.5,0,.5,.5,0,-.5,-.5,0,.5,-.5,0),uv:Float32Array.of(0,0,1,0,0,1,1,1),indices:[Uint16Array.of(0,1,2,1,3,2)]};function vr(i){return Float32Array.from(i.match(/../g),e=>parseInt(e,16)/255)}function ci(i,e=6){return{data:new Float32Array(i*e),count:0}}function cd(i,e,{Mesh:t,poseTexture:n,texture:r}){let{world:o,records:a,placements:s}=e,l=i.getExtension("EXT_texture_filter_anisotropic"),h={mip:!0,repeat:!0},f={grain:r(i,e.grain,512,h),bark:r(i,e.bark,512,{...h,anisotropy:l}),floor:r(i,e.floor,512,{...h,anisotropy:l}),contacts:r(i,o.contacts,512,{rg:!0,mip:!0}),ground:new t(i,pu(o)),lake:new t(i,mu),pollen:new t(i,gu,6),motes:new Float32Array(o.pollen.length*2),templates:o.templates.map((d,c)=>({mesh:new t(i,d,6),main:ci(o.patches.reduce((p,g)=>p+(g.kind===c?g.count:0),0)),shadow:c===6?ci(o.rocks.length*3):null}))};for(let d=0;d<o.pollen.length;d+=3)f.motes.set(o.pollen.subarray(d,d+3),2*d);for(let d of a){let{species:c}=d,p=s.filter(x=>x.record===d).length,g=Math.max(...d.chunks.map(x=>x.data.length/16)),v=new t(i,d.fine,16);d.gpu={bark:vr(c.bark),leaf:vr(c.leaf),tips:vr(c.tips),twig:vr(c.twig),cluster:r(i,d.cluster,256,{chain:!0}),silhouette:r(i,d.silhouette,256,{chain:!0}),levels:d.levels.map(x=>({poses:n(i,x.poses),wood:new t(i,x.wood,6),crown:x.crown&&new t(i,x.crown,6),main:ci(p)})),shadow:ci(p),shoots:n(i,d.shoots),projection:new t(i,d.projection,16),fine:v,light:d.light===d.fine?v:new t(i,d.light,16),full:ci(g,16),reduced:ci(g,16)}}return f}function Pi(i,e,t,n,r,o){for(let a=0;a<6;a++){let s=i[a],l=s.normal;if(l.x*e+l.y*t+l.z*n+s.constant+(Math.abs(l.x)+Math.abs(l.z))*r+Math.abs(l.y)*o<0)return!1}return!0}function xr(i,e){i.data.set(e,6*i.count++)}function hd(i,e,t,n,r,o,a,s,l){let h=[];for(let d of i.records){d.interval=gr(d,o),d.chunk=d.chunks[od(d,o)],d.bands=ad(d,a),d.gpu.shadow.count=0;for(let c of d.gpu.levels)c.main.count=0}let f=!s.has("shadows")&&!l;for(let d of i.placements){if(l&&d!==l)continue;let{record:c,x:p,y:g,z:v,scale:x}=d,m=r.x-p,u=r.z-v,D=Math.max(0,r.y-g-d.top,g-r.y),I=Math.sqrt(m*m+D*D+u*u)/x,[L,_,P,z]=c.bands,{spread:O,height:B}=c.intervals[c.interval],H=g+(B+3)*.5*x,G=(B+5)*.5*x,S=(O+1.9)*x;if(I<z&&f&&Pi(n,p,H,v,S,G)&&xr(c.gpu.shadow,d.transform),!Pi(t,p,H,v,(O+3.6)*x,G))continue;let F=c.gpu.levels;I<_&&(xr(F[0].main,d.transform),h.push(d)),I>L&&I<z&&xr(F[1].main,d.transform),I>P&&xr(F[2].main,d.transform)}for(let d of e.templates)d.main.count=0;if(e.templates[6].shadow.count=0,s.has("plants")||l)return h;for(let{kind:d,x:c,y:p,z:g,radius:v,data:x,count:m}of i.world.patches){let u=e.templates[d],D=i.world.ranges[d]*(d===6?1:a),I=D+v,L=c-r.x,_=p-r.y,P=g-r.z;if(L*L+_*_+P*P>I*I||(d===6&&f&&Pi(n,c,p,g,v,v)&&(u.shadow.data.set(x,u.shadow.count*6),u.shadow.count+=m),!Pi(t,c,p,g,v,v)))continue;let z=u.main;for(let O=0;O<x.length;O+=6){let B=x[O]-r.x,H=x[O+1]-r.y,G=x[O+2]-r.z;if(B*B+H*H+G*G>=D*D)continue;let S=z.count++*6;for(let F=0;F<6;F++)z.data[S+F]=x[O+F]}}return h}var ld=Float32Array.from({length:65536},(i,e)=>{let t=e>>10&31,n=e&1023,r=t?(1+n/1024)*2**(t-15):n*2**-24;return e&32768?-r:r});function _r(i,e,t){let n=ld[i[e]];return n+(ld[i[e+4]]-n)*t}function dd(i,e,t,n,r,o){let{scale:a,transform:s,record:l}=i,{full:h,reduced:f}=l.gpu;h.count=f.count=0;let{data:d,cells:c}=l.chunk,p=e.x-i.x,g=e.z-i.z,v=s[4],x=s[5],m=(v*p-x*g)/(a*a),u=(e.y-i.y)/a,D=(x*p+v*g)/(a*a),I=3.92*r,L=I*.48,_=I+.025,P=Math.min(59,Math.floor(n)),z=n-P,O=l.shoots;for(let B of c){if(B.y>u+_)break;if(B.ymax<u-_)continue;let H=Math.max(0,B.x-m,m-B.xmax),G=Math.max(0,B.y-u,u-B.ymax),S=Math.max(0,B.z-D,D-B.zmax),F=H*H+G*G+S*S;if(F>_*_)continue;let N=16*(B.start+B.count);for(let A=B.start*16;A<N;A+=16){let W=F;if(!o){let ne=((d[A+12]+d[A+13]*2048)*61+P)*4,se=_r(O,ne+3,z);if(!se)continue;let le=_r(O,ne,z),C=_r(O,ne+1,z),be=_r(O,ne+2,z),xe=d[A]*le+d[A+1]*C+d[A+2]*be,ve=d[A+4]*le+d[A+5]*C+d[A+6]*be,ae=d[A+8]*le+d[A+9]*C+d[A+10]*be;W=(m-xe)**2+(u-ve)**2+(D-ae)**2;let ye=I*(.78+d[A+14]*.22)+.005;if(W>ye*ye)continue;let Ee=se*a*.95+.01;if(!Pi(t,i.x+v*xe+x*ae,i.y+a*ve,i.z-x*xe+v*ae,Ee,Ee))continue}let Z=l.info.needle&&W>(L+.025)**2?f:h,j=Z.count++*16;for(let te=0;te<16;te++)Z.data[j+te]=d[A+te]}}}var pn=["fast","balanced","high","ultra"],fd=[.7,1,1.27,1.58],vu=[589824,144e4,3686400,8294400],xu=[1,1,1.25,2];function ud(i,e,t,n=1/0){let r=Math.min(xu[t],Math.sqrt(vu[t]/(i*e)),n/i,n/e);return{width:Math.max(1,Math.round(i*r)),height:Math.max(1,Math.round(e*r)),shadow:Math.min(t>=2?4096:2048,n),samples:[0,0,2,4][t]}}var yr=class{auto=1;mode=-1;previous=-1;gpuMs=0;constructor(e="auto"){this.select(pn.indexOf(e))}select(e){e===0&&this.mode!==0&&(this.previous=this.mode),this.mode=e,this.tier=e<0?this.auto:e,this.reach=fd[this.tier],this.reset()}toggleFast(){this.select(this.mode===0?this.previous:0)}reset(){this.wall=[],this.gpu=[],this.elapsed=this.hold=this.votes=0,this.settle=1}sample(e,t){let n=t>0&&t<500;if(n&&(this.gpuMs=this.gpuMs?.9*this.gpuMs+.1*t:t),this.mode!==-1||e<=0||e>.5)return!1;this.hold=Math.max(0,this.hold-e);let r=fd[this.tier];if(this.reach!==r)return this.reach+=Math.sign(r-this.reach)*Math.min(.006,e*.2,Math.abs(r-this.reach)),!1;if(this.settle>0)return this.settle-=e,!1;if(this.wall.push(e*1e3),n&&this.gpu.push(t),this.elapsed+=e,this.elapsed<1||this.wall.length<8)return!1;let o=Dn(this.wall,.7),a=this.gpu.length*2>=this.wall.length,s=a?Dn(this.gpu,.7):o;this.wall.length=this.gpu.length=0,this.elapsed=0;let l=s>(this.tier===1?25:19.5)||o>30,h=o<19.5&&s<(a?9.5:17.5);return l&&this.tier>0?this.votes=Math.min(0,this.votes)-(s>36?2:1):h&&this.tier<3&&this.hold<=0?this.votes=Math.max(0,this.votes)+1:this.votes=0,Math.abs(this.votes)<2?!1:(this.tier+=Math.sign(this.votes),this.auto=this.tier,this.hold=this.votes<0?a?18:60:0,this.settle=.65,this.votes=0,!0)}};function Dn(i,e){return i.sort((t,n)=>t-n)[Math.floor(i.length*e)]}var wr=class{constructor(e){this.gl=e,this.ext=e.getExtension("EXT_disjoint_timer_query_webgl2"),this.queries=[]}start(){let{gl:e,ext:t,queries:n}=this;if(!t)return 0;let r=0;if(e.getParameter(t.GPU_DISJOINT_EXT)){for(let o of n)e.deleteQuery(o);n.length=0}for(;n.length&&e.getQueryParameter(n[0],e.QUERY_RESULT_AVAILABLE);){let o=n.shift();r=e.getQueryParameter(o,e.QUERY_RESULT)/1e6,e.deleteQuery(o)}return n.length<8&&(this.current=e.createQuery(),e.beginQuery(t.TIME_ELAPSED_EXT,this.current)),r}end(){this.current&&(this.gl.endQuery(this.ext.TIME_ELAPSED_EXT),this.queries.push(this.current),this.current=null)}};var mn=new T,_u=new Ae,yu=new T(-.45,.67,.59).normalize(),wu=new T(Math.sin(.65)*Math.cos(.74),Math.sin(.74),Math.cos(.65)*Math.cos(.74)),Mr=class{light=new In;portrait=new In;lightClip=new Ae;frustum=new Pt;shadowFrustum=new Pt;constructor(e,t,{omit:n=new Set,cellOnly:r=!1}={}){this.gl=e,this.forest=t,this.omit=n,this.cellOnly=r,this.sun=new T(...t.world.sun).normalize(),this.limit=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE));let o=l=>e.getInternalformatParameter(e.RENDERBUFFER,l,e.SAMPLES),a=o(e.DEPTH_COMPONENT24);this.samples=[...o(e.RGBA8)].filter(l=>a.includes(l));let s=e.getExtension("WEBGL_debug_renderer_info");this.adapter=s?e.getParameter(s.UNMASKED_RENDERER_WEBGL):e.getParameter(e.RENDERER)}check(e){let t=this.gl.getError();if(t)throw Error(`WebGL ${e} error 0x${t.toString(16)}`)}resolution(e,t,n){let r=ud(e,t,n,this.limit);this.tier=n,this.msaa=Math.max(0,...this.samples.filter(a=>a<=r.samples));let o=n?4:6;return r.raysX=Math.max(1,Math.floor(r.width/o)),r.raysY=Math.max(1,Math.floor(r.height/o)),r}sunlight(e,t){let{light:n,sun:r,shadow:o}=this;this.shadowFar=31*t;let a=Math.tan(e.fov*Math.PI/360),s=a*a*(1+e.aspect**2),l=(this.shadowFar+e.near)/2,h=Math.hypot(this.shadowFar*Math.sqrt(s),this.shadowFar-l)*o.width/(o.width-2),f=2*h/o.width;this.normalBias=.65*f,n.left=n.bottom=-h,n.right=n.top=h,n.near=0,n.far=2*h+20,n.updateProjectionMatrix(),e.getWorldDirection(mn).multiplyScalar(l).add(e.position),n.position.copy(r).multiplyScalar(h+20),n.lookAt(0,0,0),n.updateMatrixWorld(),mn.applyMatrix4(n.matrixWorldInverse);let d=2*f;mn.x=Math.round(mn.x/d)*d,mn.y=Math.round(mn.y/d)*d,mn.applyMatrix4(n.matrixWorld),n.position.add(mn),n.updateMatrixWorld(),this.lightClip.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this.shadowFrustum.setFromProjectionMatrix(this.lightClip)}begin(e,t,n,r,o,a){return this.stats={calls:0,triangles:0,shoots:0},this.age=t,this.time=n,this.camera=e,this.observer=o,this.reach=r,this.isolated=!!a,this.isolatedLight=wu,e.updateMatrixWorld(),this.frustum.setFromProjectionMatrix(_u.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)),this.sunlight(e,r),hd(this.forest,this.assets,this.frustum.planes,this.shadowFrustum.planes,o,t,r,this.omit,a)}inspect(e,t){if(e===this.lastTree&&this.lastAge===this.age)return;let{portrait:n,age:r}=this;this.lastTree=e,this.lastAge=r;let{width:o,height:a}=t,s=(e.record.info.metrics.at(-1).height+2)*e.scale*1.11;n.right=s*o/a/2,n.left=-n.right,n.top=s/2,n.bottom=-n.top,n.position.set(0,s*.43,16),n.updateProjectionMatrix(),n.updateMatrixWorld(),this.camera=n,this.observer=n.position,this.isolated=!0,this.isolatedLight=yu,this.portraitTransform=Float32Array.of(0,0,0,e.scale,e.transform[4],e.transform[5]),this.pixels||(this.pixels=new ImageData(o,a),this.bytes=new Uint8Array(this.pixels.data.buffer)),this.drawPortrait(e,o,a),t.getContext("2d").putImageData(this.pixels,0,0),t.parentElement.style.setProperty("--metres",500/s+"%")}};var Er=new T,Mu=new me(219/255,224/255,201/255),Eu=new me(1,0,.5);function Do(i,e,t=0){let n=t?zn:tt,r=new n(i,e,{depthTexture:new oi(i,e,$t)});return t&&(r.samples=t),r}function pd(i,e){for(let t in e)i[t]?i[t].value=e[t]:i[t]={value:e[t]};return i}var br=class extends Mr{engine="three";scene=new ii;frame=0;common={};constructor(e,t,n,r){super(e,t,r);let o=this.driver=new Lo({canvas:e.canvas,context:e,alpha:!1});o.sortObjects=o.autoClear=o.info.autoReset=!1,this.scene.autoUpdate=!1,this.assets=cd(e,t,Co);for(let{gpu:a}of t.records)a.projection.capacity=a.full.data.length;this.screen=new Di(e,{position:new Float32Array(9)}),this.shaders={};for(let[a,s]of Object.entries(n)){let[l,h]=s.map(c=>c.replace(/^#version 300 es\n/,"")),f=a==="shafts"||a==="light",d=a==="pollen";this.shaders[a]={name:a,vertexShader:l,fragmentShader:h,glslVersion:vi,side:Ct,depthTest:!f,depthWrite:!f&&!d,colorWrite:!a.endsWith("Depth"),transparent:d,blending:d?di:It}}this.check("upload")}resize(e,t,n){let{gl:r,driver:o}=this,a=this.resolution(e,t,n);if(o.setRenderTarget(null),o.setSize(e,t,!1),this.world?.dispose(),this.rays?.dispose(),this.world=Do(a.width,a.height,this.msaa),this.rays=new tt(a.raysX,a.raysY,{depthBuffer:!1}),this.shadow?.width!==a.shadow){this.shadow?.dispose(),this.shadow=Do(a.shadow,a.shadow);let s=this.shadow.depthTexture;s.magFilter=s.minFilter=Oe,o.setRenderTarget(this.shadow);let l=r.getParameter(r.TEXTURE_BINDING_2D);r.bindTexture(r.TEXTURE_2D,o.properties.get(s).__webglTexture),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_COMPARE_FUNC,r.LEQUAL),r.bindTexture(r.TEXTURE_2D,l),r.drawBuffers([r.NONE]),r.readBuffer(r.NONE),o.setRenderTarget(null)}this.check("resize")}pass(e,t,n=this.camera){this.passName=e,this.driver.setRenderTarget(t),this.scene.clear(),pd(this.common,{PROJECTION_MATRIX:n.projectionMatrix,VIEW_MATRIX:n.matrixWorldInverse,INV_VIEW_MATRIX:n.matrixWorld,CAMERA_POSITION_WORLD:this.camera.position,observer:this.observer,TIME:this.time,flush:this.age,sun_direction:this.sun,LIGHT:this.isolated?this.isolatedLight:this.sun,lightClip:this.lightClip,normalBias:this.normalBias,depthBias:56e-5*this.light.far,shadow_map:this.shadow.depthTexture,shadowTexel:1/this.shadow.width,shadowFar:this.isolated?-1:this.omit.has("shadows")?0:this.shadowFar})}add(e,t,n,r,o=1,a=0){if(!o)return;let s=this.passName+t,l=e.batches.get(s);l||(l={slots:[]},e.batches.set(s,l)),l.frame!==this.frame&&(l.frame=this.frame,l.next=0);let h=l.next++,f=l.slots[h];if(!f){let d=new ai({...this.shaders[t],uniforms:{...this.common}});d.defaultAttributeValues.normal=[0,1,0],f=new dt(e.geometry(r?.length),d),f.frustumCulled=f.matrixAutoUpdate=!1,f.matrixWorld.makeScale(-1,1,1),l.slots.push(f)}e.update(f.geometry,r,o,a),n&&pd(f.material.uniforms,n),this.scene.add(f)}trees(e,t){let n=t?[t.record]:this.forest.records;for(let r of["bark","crown"]){let o=r==="bark",a=r+(e?"Depth":"");for(let s of n){let{gpu:l,info:h,species:f}=s;for(let d=o?0:1;d<3;d++){if((e||t)&&d!==1)continue;let c=l.levels[d],p=e?l.shadow:c.main;!t&&!p.count||this.add(o?c.wood:c.crown,a,{poses:c.poses,level:t?-1:d,height_limit:h.metrics.at(-1).height,transitions:s.bands,grain:this.assets.bark,bark:l.bark,birch:h.id.startsWith("betula-"),pine:h.id==="pinus-sylvestris",rough_bark:f.relief,twig:l.cluster,conifer:h.needle,tint:l.leaf,density:f.sprayScale[d-1]},t?this.portraitTransform:p.data,t?1:p.count,t?gr(s,this.age):s.interval)}}}}sprigs(e){let{stats:t,observer:n,age:r,reach:o}=this,a=!this.omit.has("detail");for(let s of[!0,!1]){if(!s&&!a)break;for(let l of e){let{record:h,transform:f}=l,{gpu:d,info:c,species:p,chunk:g}=h;if(!s&&(dd(l,n,this.frustum.planes,r,o,this.cellOnly),!d.full.count&&!d.reduced.count))continue;let v={level:0,reach:a?3.92*o:.001,needle_reach:3.92*.48*o,grain:this.assets.bark,poses:d.shoots,plant:[l.x,l.y,l.z,l.scale],spin:[f[4],f[5]],height_limit:c.metrics.at(-1).height,transitions:h.bands,tint:d.leaf,tips:d.tips,wood:d.twig,conifer:c.needle,silhouette:d.silhouette,teeth:p.teeth,flutter:p.flutter};s?this.add(d.projection,"projection",v,g.data,g.data.length/16):(this.add(d.fine,"sprigs",v,d.full.data,d.full.count),this.add(d.light,"sprigs",v,d.reduced.data,d.reduced.count),t.shoots+=d.full.count+d.reduced.count)}}}understory(e){if(!this.omit.has("plants"))for(let t=e?6:0;t<7;t++){let{mesh:n,main:r,shadow:o}=this.assets.templates[t],a=e?o:r;a.count&&this.add(n,e?"graniteDepth":t<5?"herbs":"granite",{grain:this.assets.grain,pebble:t===5,reach:this.forest.world.ranges[t]*(t===6?1:this.reach)},a.data,a.count)}}compose(e){let{camera:t,world:n,rays:r,driver:o}=this,a={TEXTURE:n.texture,TEXTURE_PIXEL_SIZE:[1/n.width,1/n.height]};this.pass("rays",r),this.omit.has("shafts")||this.isolated||this.sun.dot(t.getWorldDirection(Er))<=.25?(o.setClearColor(0,0),o.clear(!0,!1,!1)):(Er.copy(t.position).add(this.sun).project(t),this.add(this.screen,"shafts",{...a,sun:[.5*(1+Er.x),.5*(1+Er.y)]}),o.render(this.scene,t)),this.pass("grade",null),this.add(this.screen,"light",{...a,shafts:r.texture,controls:e,smooth_edges:this.tier!==0}),o.render(this.scene,t)}render(e,t,n,r,{controls:o=!0,observer:a=e.position,only:s}={}){let{assets:l,driver:h,sun:f}=this,d=this.begin(e,t,n,r,a,s);this.frame++,h.info.reset();let c=h.info.render;return!s&&!this.omit.has("shadows")&&(this.pass("depth",this.shadow,this.light),h.clear(!1,!0,!1),this.trees(!0),this.understory(!0),h.render(this.scene,this.light)),this.stats.shadowCalls=c.calls,this.stats.shadowTriangles=c.triangles,this.pass("world",this.world),h.setClearColor(s?Mu:Eu,1),h.clear(!0,!0,!1),this.trees(!1),this.sprigs(d),s||(this.understory(!1),this.add(l.ground,"ground",{grain:l.grain,moss_floor:l.floor,contacts:l.contacts,sun_slope:[f.x/f.y,f.z/f.y]}),this.add(l.lake,"lake"),this.add(this.screen,"sky"),this.add(l.pollen,"pollen",null,l.motes,l.motes.length/6)),h.render(this.scene,e),this.compose(o),this.stats.calls=c.calls,this.stats.triangles=c.triangles,this.stats}drawPortrait(e,t,n){let r=this.driver;this.portraitTarget||=Do(t,n),this.pass("inspect",this.portraitTarget),r.setClearColor(0,0),r.clear(!0,!0,!1),this.trees(!1,e),r.render(this.scene,this.portrait),r.readRenderTargetPixels(this.portraitTarget,0,0,t,n,this.bytes),r.setRenderTarget(null)}};var hi=class{pending=[];constructor(e,t=2){this.gl=e,this.depth=t}available(e=this.depth){let{gl:t,pending:n}=this;for(;n.length>=e;){let r=t.clientWaitSync(n[0],0,0);if(r===t.TIMEOUT_EXPIRED)return!1;if(r===t.WAIT_FAILED)throw Error("GPU completion check failed");t.deleteSync(n.shift())}return!0}finishFrame(){let e=this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!e)throw Error("Could not track the rendered frame");this.pending.push(e),this.gl.flush()}};var Ni=(i,e,t)=>Math.min(t,Math.max(e,i)),Fi=(i,e,t)=>i+(e-i)*t,md=i=>i*i*(3-2*i);function gd(i,e,t,n,r){return e+.5*r*(t-i+r*(2*i-5*e+4*t-n+r*(3*(e-t)+n-i)))}var vd=2.05,xd=-.045,bu=1.63,Tr=class{age=36;playing=!1;reverse=!1;rate=1;seek(e){this.playing=!1,this.age=Ni(e,0,60)}step(e){this.seek(e>0?Math.floor(this.age+1):Math.ceil(this.age-1))}toggle(){this.playing=!this.playing,this.playing&&!this.reverse&&this.age>=60&&(this.age=0),this.playing&&this.reverse&&this.age<=0&&(this.age=60)}advance(e){!this.playing||e<=0||(this.age=Ni(this.age+e*this.rate*(this.reverse?-1:1),0,60),(this.age<=0||this.age>=60)&&(this.playing=!1))}},Po=class{constructor({path:e,length:t}){this.path=e,this.length=t,this.offsets=new Float64Array(e.length/2);let n=0;for(let r=2;r<e.length;r+=2)n+=Math.hypot(e[r]-e[r-2],e[r+1]-e[r-1]),this.offsets[r/2]=n;for(let r=1;r<this.offsets.length;r++)this.offsets[r]*=t/n}closest(e){let t=1/0,n=0,{path:r,offsets:o}=this;for(let a=0;a+2<r.length;a+=2){let s=r[a+2]-r[a],l=r[a+3]-r[a+1],h=e.x-r[a],f=e.y-r[a+1],d=Ni((h*s+f*l)/(s*s+l*l),0,1),c=(h-d*s)**2+(f-d*l)**2;c<t&&(t=c,n=Fi(o[a/2],o[a/2+1],d))}return n}sample(e,t){let{path:n,offsets:r,length:o}=this,a=e%o,s=0,l=r.length-1;for(;l-s>1;){let f=s+l>>1;a<r[f]?l=f:s=f}let h=(a-r[s])/(r[l]-r[s]);return t.set(Fi(n[2*s],n[2*l],h),Fi(n[2*s+1],n[2*l+1],h))}};function Ar(i,e,t=0,n=64){i.position.fromArray(e,t),i.rotation.set(e[t+3],e[t+4],e[t+5],"YXZ"),i.fov!==n&&(i.fov=n,i.updateProjectionMatrix()),i.updateMatrixWorld()}var Sr=class{feet=new fe;velocity=new fe;move=new fe;ahead=new fe;keys=new Set;stick=new fe;constructor(e){this.forest=e,this.camera=new qe(64,16/9,.05,480),this.trail=new Po(e.world),this.reset()}reset(){this.feet.set(0,9),this.velocity.set(0,0),this.camera.fov=64,this.camera.updateProjectionMatrix(),this.heading=this.lift=this.stride=this.gazeHold=this.distance=0,this.pitch=xd,this.framing=this.raised=this.guided=!1,this.previousAge=-1,this.position(0)}follow(){this.guided=!this.guided,this.guided&&(this.distance=this.trail.closest(this.feet),this.trail.sample(this.distance,this.feet),this.velocity.set(0,0),this.gazeHold=0)}view(){this.raised=!this.raised,this.framing=!0,this.gazeHold=0}look(e,t){this.framing=!1,this.heading-=e*.0032,this.pitch=Ni(this.pitch-t*.0032,-1.45,1.49),this.gazeHold=2.4}height(e,t){let{heights:n,axis:r}=this.forest.world,o=r.length,a=e/.625+(o-1)/2,s=t/.625+(o-1)/2,l=Math.floor(a),h=Math.floor(s),f=h*o+l,d=c=>gd(n[c-1],n[c],n[c+1],n[c+2],a-l);return gd(d(f-o),d(f),d(f+o),d(f+2*o),s-h)}separate(e,t,n){let r=this.feet.x-e,o=this.feet.y-t,a=r*r+o*o;a>=n*n||(a<1e-10?this.feet.set(e+n,t):this.feet.set(e+r*n/Math.sqrt(a),t+o*n/Math.sqrt(a)))}avoid(e){if(e>0)for(let n of this.forest.placements)(n.x-this.feet.x)**2+(n.z-this.feet.y)**2>1||this.separate(n.x,n.z,.26*Math.min(1,e)+jt(n.record,e,"radius")*n.scale*1.2);let{rocks:t}=this.forest.world;for(let n=0;n<t.length;n+=3)this.separate(t[n],t[n+1],t[n+2]+.15)}advance(e,t){let{keys:n,trail:r,feet:o,move:a,velocity:s}=this,l=n.has("ArrowRight")-n.has("ArrowLeft");l&&this.look(l*495*e,0),a.set(n.has("KeyD")-n.has("KeyA"),(n.has("KeyS")||n.has("ArrowDown"))-(n.has("KeyW")||n.has("ArrowUp"))),a.add(this.stick).clampLength(0,1),a.lengthSq()&&(this.guided=!1);let h=vd*(n.has("ShiftLeft")||n.has("ShiftRight")?2.1:1),f=o.x,d=o.y,c=1-Math.exp(-e*3.2);if(this.guided){if(this.distance=(this.distance+e*h)%r.length,r.sample(this.distance,o),this.gazeHold-=e,this.gazeHold<=0){r.sample(this.distance+4.2,this.ahead);let g=Math.atan2(o.x-this.ahead.x,o.y-this.ahead.y)-this.heading;this.heading+=Math.atan2(Math.sin(g),Math.cos(g))*c}}else{let g=Math.sin(this.heading),v=Math.cos(this.heading);if(a.set(v*a.x+g*a.y,-g*a.x+v*a.y).multiplyScalar(h),a.sub(s).clampLength(0,e*14),s.add(a),s.lengthSq()>1e-10){let x=this.ahead.copy(o).addScaledVector(s,e).clampLength(0,43);this.height(x.x,x.y)>.1?o.copy(x):this.height(x.x,o.y)>.1?o.x=x.x:this.height(o.x,x.y)>.1&&(o.y=x.y)}(o.x!==f||o.y!==d||this.previousAge!==t)&&this.avoid(t)}this.previousAge=t;let p=Math.hypot(o.x-f,o.y-d);if(this.stride+=p*4.2,this.lift=Ni(this.lift+(this.raised?1:-1)*e*.75,0,1),this.framing||this.guided&&this.gazeHold<=0){let g=this.raised?-.62:xd;this.pitch=Fi(this.pitch,g,c),this.framing=Math.abs(this.pitch-g)>.001}return this.position(Math.min(1,p/Math.max(e*vd,.001))),this.raised?0:p}position(e){let t=Math.sin(this.stride)*e*(1-this.lift),{x:n,y:r}=this.feet;this.camera.position.set(n,this.height(n,r)+bu+md(this.lift)*21+t*.021,r),this.camera.rotation.set(this.pitch,this.heading,t*.0025,"YXZ"),this.camera.updateMatrixWorld()}marker(e,t){let n=jt(e.record,t,"height")*e.scale,r=Fi(Math.min(1.46,.53*n),.85*n,md(this.lift));return new T(e.x,e.y+r,e.z).project(this.camera)}pick(e,t,n){if(!n)return null;let r=this.camera.position,o=new An(r,new T(e,t,.5).unproject(this.camera).sub(r).normalize()),a=new T,s=new T,l=new T,h=new T,f=68,d=null;for(let c of this.forest.placements){let{record:p,scale:g}=c,v=Math.max(.48,jt(p,n,"height")*g);a.set(c.x,c.y+(this.raised?v*.59:0),c.z),s.set(c.x,c.y+v,c.z);let x=o.distanceSqToSegment(a,s,l,h),m=r.distanceTo(l);if(m>=f||m<=0)continue;let u=Math.max(.23,jt(p,n,"radius")*g+.016*m)+.03*(h.y-c.y);this.raised&&(u=Math.max(u,jt(p,n,"spread")*g*.72)),x<=u*u&&(d=c,f=m)}return d}};function Tu(i,e){let t=new DataView(i.buffer,i.byteOffset,i.length),n=t.getUint32(0,!0),r=t.getUint32(4,!0),o=t.getUint32(8,!0),a=12;function s(h){let f=t.getUint32(a,!0);a+=4;let d=new Int16Array(i.buffer,i.byteOffset+a,f/2);a+=f;let c=e(h,d.length/h,n);for(let p=0;p<h;p++){let g=c.getChannelData(p);for(let v=0;v<g.length;v++)g[v]=d[h*v+p]/32768}return c}let l={wind:s(2),steps:Array.from({length:r},()=>s(1)),birds:Array.from({length:o},()=>s(1))};if(a!==i.length)throw Error("Invalid sound bank");return l}var Rr=class{seed=8841;stride=.39;nextBird=2.5;constructor(e){this.muted=e}async start(){if(!(this.muted||this.failed))try{this.context||(this.context=new AudioContext,this.loading=Io("sounds.puu").then(e=>Tu(e,(...t)=>this.context.createBuffer(...t)))),await this.context.resume(),this.bank=await this.loading,!this.wind&&!this.muted&&(this.wind=this.play(this.bank.wind,-20,1,!0))}catch(e){this.muted=this.failed=!0,console.warn("Forest sounds unavailable",e)}}toggle(){this.muted=!this.muted,this.muted?this.context?.suspend():this.start()}play(e,t,n,r=!1){let o=this.context.createBufferSource(),a=this.context.createGain();return o.buffer=e,o.loop=r,o.playbackRate.value=n,a.gain.value=10**(t/20),o.connect(a).connect(this.context.destination),o.start(),o}random(){return this.seed=Math.imul(this.seed,1664525)+1013904223>>>0,this.seed/4294967296}choose(e,t){let n=e[Math.floor(this.random()*e.length)];this.play(n,t-2+this.random()*3,.9+this.random()*.16)}advance(e,t){this.muted||!this.wind||(this.stride-=t,this.stride<=0&&(this.stride+=t>2.7*e?1.22:.87,this.choose(this.bank.steps,-18)),this.nextBird-=e,this.nextBird<=0&&(this.nextBird=6.5+this.random()*8.5,this.choose(this.bank.birds,-32)))}};var $=i=>document.getElementById(i),Oi=(i,e)=>i.setAttribute("aria-pressed",String(e)),At=(i,e)=>{i.hidden=!e},Je=(i,e)=>{i.textContent!==e&&(i.textContent=e)},_d=(i,e)=>i.querySelector("use").setAttribute("href","#"+e),Fo=i=>i[0].toUpperCase()+i.slice(1),Su=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight","ShiftLeft","ShiftRight"]),yd={KeyG:"guide",KeyV:"view",KeyR:"home",KeyH:"hide",KeyM:"sound",Space:"playback",KeyQ:"prev",KeyE:"next",Home:"reset",End:"last",F1:"help",F2:"fast",F3:"show-stats",F11:"full",Escape:"escape",Tab:"capture"};function Au(){let i=[];for(let e=0;e<4;e++)for(let t=0;t<=56;t++){let n=2*Math.PI*t/56,r=4+5*e+Math.sin(3*n+.67*e)*.93+.54*Math.cos(5*n);i.push((t?"L":"M")+(Math.cos(n)*r-2+e).toFixed(2)+" "+(Math.sin(n)*r*1.06).toFixed(2))}$("mark").innerHTML='<path d="'+i.join("")+'M4 -4L16 -14"/>'}var Lr=class{visible=!0;showStats=!1;selected=null;last={};ticks=[];constructor(e,t){this.app=e,Au();for(let n=0;n<=60;n+=10){let r=document.createElement("span");r.style.left=n/60*100+"%",r.textContent=n,document.querySelector(".ticks").appendChild(r),this.ticks.push(r)}this.engine="Three.js r128",document.title+=" \xB7 "+this.engine,$("adapter").textContent=this.engine+" \xB7 "+e.renderer.adapter,$("full").disabled=!document.fullscreenEnabled,t&&this.events()}get paused(){return $("settings").open}setQuality(e){let{quality:t,resize:n}=this.app;e==="fast"?t.toggleFast():t.select(e),n(),this.settings()}settings(){let{quality:e,renderer:t}=this.app,n=Fo(pn[e.tier]);for(let a of document.querySelectorAll("[data-mode]"))Oi(a,Number(a.dataset.mode)===e.mode);Oi($("show-stats"),this.showStats);let r=t.msaa?" \xB7 "+t.msaa+"\xD7 MSAA":"",o=e.mode===-1?"Auto is using "+n+" \xB7 ":"";Je($("current"),o+t.world.width+" \xD7 "+t.world.height+r+" \xB7 "+(e.reach*3.92).toFixed(2)+" m leaf detail"),Je($("full"),document.fullscreenElement?"Exit full screen":"Full screen")}menu(e){At($("speeds"),e),$("speed").setAttribute("aria-expanded",String(e))}select(e){let{walker:t,clock:n}=this.app;if(this.selected=e,At($("card"),!!e),At($("pin"),!!e),!e)return;let{info:r}=e.record;$("card").classList.toggle("left",t.marker(e,n.age).x>0),Je($("species"),r.label),Je($("latin"),r.scientificName+" \xB7 Seed "+r.seed);let o=(r.metrics.at(-1).height+2)*e.scale*1.11;$("scale").replaceChildren();for(let a=0;a<Math.floor(o*.91);a+=o>13?5:2){let s=document.createElement("span");s.style.top=93-100*a/o+"%",s.textContent=a+" m",$("scale").appendChild(s)}}action(e){let{walker:t,clock:n,sound:r}=this.app;switch(e!=="speed"&&e!=="escape"&&this.menu(!1),e){case"playback":n.toggle();break;case"prev":n.step(-1);break;case"next":n.step(1);break;case"reset":n.seek(0);break;case"last":n.seek(60);break;case"guide":t.follow();break;case"view":t.view();break;case"sound":r.toggle();break;case"home":t.reset(),this.select(null),$("settings").close();break;case"hide":case"restore":this.visible=!this.visible,At($("hud"),this.visible),At($("restore"),!this.visible&&matchMedia("(pointer:coarse)").matches);break;case"help":this.paused?$("settings").close():(document.exitPointerLock?.(),this.visible||this.action("restore"),this.settings(),this.release(),$("settings").showModal());break;case"resume":$("settings").close();break;case"clear":this.select(null);break;case"speed":this.menu($("speeds").hidden);break;case"reverse":n.reverse=!n.reverse;break;case"fast":this.setQuality("fast");break;case"show-stats":this.showStats=!this.showStats,At($("stats"),this.showStats),this.settings(),this.stats(!0);break;case"full":document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>this.settings());break;case"capture":document.pointerLockElement?document.exitPointerLock():$("scene").requestPointerLock?.()?.catch(()=>{});break;case"escape":this.paused?$("settings").close():$("speeds").hidden?document.pointerLockElement?document.exitPointerLock():this.visible?this.selected?this.select(null):this.action("help"):this.action("restore"):this.menu(!1);break}}release(){this.app.walker.keys.clear(),this.app.walker.stick.set(0,0),$("stick").firstElementChild.style.transform="",this.drag=null}events(){let{walker:e,clock:t,sound:n,quality:r}=this.app,o=$("scene"),a=!1,s=c=>{!n.context&&!n.muted&&!c.target.closest("#sound")&&n.start()};document.addEventListener("keydown",c=>{if(c.ctrlKey||c.metaKey||c.altKey)return;s(c);let p=c.code,g=c.target.closest("button,input");if(p==="Tab"&&(!a||g||this.paused||c.shiftKey||!o.requestPointerLock)){a=!1;return}if(!(p==="Space"&&g)&&!(c.target===$("age")&&["ArrowRight","ArrowLeft","ArrowUp","ArrowDown","Home","End"].includes(p))&&!(this.paused&&!["Escape","F1","F2","F11"].includes(p))){if(Su.has(p))e.keys.add(p);else if(yd[p])(!c.repeat||p==="KeyQ"||p==="KeyE")&&this.action(yd[p]);else return;c.preventDefault()}}),document.addEventListener("keyup",c=>e.keys.delete(c.code)),document.addEventListener("pointerdown",c=>{s(c),!$("speeds").hidden&&!c.target.closest(".rates")&&this.menu(!1)}),document.addEventListener("click",c=>{let p=c.target.closest("button");p&&(p.dataset.mode?this.setQuality(Number(p.dataset.mode)):p.dataset.rate?(t.rate=Number(p.dataset.rate),this.menu(!1)):this.action(p.id||"resume"),c.detail&&p.blur())}),$("settings").addEventListener("click",c=>{let p=$("settings").getBoundingClientRect();c.target===$("settings")&&(c.clientX<p.left||c.clientX>p.right||c.clientY<p.top||c.clientY>p.bottom)&&$("settings").close()}),$("settings").addEventListener("close",()=>{r.reset(),o.focus()}),document.addEventListener("fullscreenchange",()=>this.settings()),window.addEventListener("blur",()=>{this.release(),this.menu(!1),document.exitPointerLock?.()}),o.addEventListener("contextmenu",c=>c.preventDefault()),o.addEventListener("pointerdown",c=>{if(!this.paused){if(a=!0,c.button===2){this.action("capture");return}if(c.button===0){if(document.pointerLockElement){this.select(e.pick(0,0,t.age));return}o.setPointerCapture(c.pointerId),this.drag={id:c.pointerId,x:c.clientX,y:c.clientY,prevX:c.clientX,prevY:c.clientY,moved:!1}}}}),document.addEventListener("pointerlockchange",()=>{this.drag=null,At($("reticle"),!!document.pointerLockElement)}),o.addEventListener("pointermove",c=>{if(document.pointerLockElement){e.look(c.movementX,c.movementY);return}let p=this.drag;p?.id===c.pointerId&&(Math.hypot(c.clientX-p.x,c.clientY-p.y)>3&&(p.moved=!0),p.moved&&e.look(c.clientX-p.prevX,c.clientY-p.prevY),p.prevX=c.clientX,p.prevY=c.clientY)}),o.addEventListener("pointerup",c=>{let p=this.drag;p?.id===c.pointerId&&(p.moved||this.select(e.pick(2*p.x/innerWidth-1,1-2*p.y/innerHeight,t.age)),this.drag=null)}),o.addEventListener("pointercancel",()=>{this.drag=null});let l=$("age"),h=c=>{let p=l.getBoundingClientRect(),g=Math.max(0,Math.min(1,(c.clientX-p.left-9)/(p.width-18)));Je($("bubble"),(g*60).toFixed(1)),$("bubble").style.left=g*100+"%",At($("bubble"),!0)};l.addEventListener("pointermove",h),l.addEventListener("pointerdown",h),l.addEventListener("pointerleave",()=>At($("bubble"),!1)),l.addEventListener("pointerup",()=>{l.blur(),At($("bubble"),!1)}),l.addEventListener("input",()=>t.seek(l.valueAsNumber)),document.querySelector(".timeline").addEventListener("wheel",c=>{c.preventDefault(),t.step(c.deltaY>0?-1:1)},{passive:!1});let f=$("stick"),d=c=>{if(!f.hasPointerCapture(c.pointerId))return;let p=f.getBoundingClientRect();e.stick.set(c.clientX-p.left-p.width/2,c.clientY-p.top-p.height/2).divideScalar(30).clampLength(0,1),f.firstElementChild.style.transform=`translate(${e.stick.x*26}px, ${e.stick.y*26}px)`};f.addEventListener("pointerdown",c=>{f.setPointerCapture(c.pointerId),d(c)}),f.addEventListener("pointermove",d),f.addEventListener("lostpointercapture",()=>{e.stick.set(0,0),f.firstElementChild.style.transform=""})}stats(e=!1){let{renderer:t,quality:n,fps:r}=this.app;if(!this.showStats||!e&&performance.now()-this.lastStats<400)return;this.lastStats=performance.now();let o=(n.mode===-1?"Auto \xB7 ":"")+Fo(pn[n.tier]);Je($("resolution"),`${o} \xB7 ${t.world.width} \xD7 ${t.world.height} \xB7 ${t.forest.placements.length} trees`);let a=n.gpuMs?` \xB7 ${n.gpuMs.toFixed(1)} ms GPU`:"";Je($("timing"),`${Math.round(r||0)} fps${a} \xB7 ${t.stats?.calls||0} draws`),$("stats").classList.toggle("left",!!this.selected&&!$("card").classList.contains("left"))}inspect(){let{renderer:e,walker:t,clock:{age:n}}=this.app,r=this.selected,o=t.marker(r,n);At($("pin"),Math.max(Math.abs(o.x),Math.abs(o.y),Math.abs(o.z))<=1),$("pin").style.left=(o.x+1)*50+"%",$("pin").style.top=(1-o.y)*50+"%",!(r===this.last.tree&&n===this.last.treeAge)&&(this.last.tree=r,this.last.treeAge=n,Je($("height"),(r.scale*jt(r.record,n,"height")).toFixed(1)+" m"),Je($("diameter"),(r.scale*200*jt(r.record,n,"radius")).toFixed(1)+" cm"),Je($("shoots"),String(r.record.info.metrics[Math.floor(n)].shoots)),e.inspect(r,$("tree")))}refresh(){if(!this.visible)return;let{walker:e,clock:t,sound:n}=this.app,{age:r,playing:o,reverse:a,rate:s}=t,{last:l}=this;if(r!==l.age&&(Je($("flush"),String(Math.floor(r)).padStart(2,"0")),$("age").value=r,$("age").parentElement.style.setProperty("--progress",100*r/60+"%"),Math.floor(r/10)!==Math.floor(l.age/10)&&this.ticks.forEach((h,f)=>h.classList.toggle("past",10*f<=r)),l.age=r),o!==l.playing||a!==l.reverse||s!==l.rate){let h=$("playback");_d(h,o?"pause":"play"),h.querySelector("svg").style.transform=a&&!o?"scaleX(-1)":"";let f=o?"Pause growth":"Play growth";h.setAttribute("aria-label",f),h.title=f+" (Space)",Je($("speed").querySelector("span"),(a?"\u2212":"")+s+"\xD7");for(let d of document.querySelectorAll("[data-rate]"))Oi(d,Number(d.dataset.rate)===s);Oi($("reverse"),a),Object.assign(l,{playing:o,reverse:a,rate:s})}if(e.guided!==l.guided||e.raised!==l.raised){for(let[h,f,d]of[["guide",e.guided,e.guided?"Stop walking":"Follow trail"],["view",e.raised,e.raised?"Ground view":"Canopy view"]]){let c=$(h);Oi(c,f),Je(c.querySelector("span"),d),c.setAttribute("aria-label",d),c.title=d+(h==="guide"?" (G)":" (V)")}l.guided=e.guided,l.raised=e.raised}if(n.muted!==l.muted||n.failed!==l.failed){_d($("sound"),n.muted?"quiet":"volume");let h=n.failed?"Sound unavailable":n.muted?"Enable sound":"Mute sound";$("sound").title=h+" (M)",$("sound").setAttribute("aria-label",h),$("sound").disabled=!!n.failed,l.muted=n.muted,l.failed=n.failed}this.selected&&this.inspect(),this.stats()}result(e){Je($("result-details"),`${this.engine} \xB7 ${Fo(e.quality)} \xB7 ${e.render.join(" \xD7 ")} \xB7 ${e.frames} frames`),$("download").download="puu-"+e.engine+"-"+e.quality+".json",Je($("fps"),e.fps.toFixed(1)),Je($("median"),e.median.toFixed(2)+" ms"),Je($("p95"),e.p95.toFixed(2)+" ms"),$("download").href=URL.createObjectURL(new Blob([JSON.stringify(e)],{type:"application/json"})),$("result").showModal()}};var Pn=720,wd=45,Ru=()=>new Promise(requestAnimationFrame);function Lu(i){let e=[...i].sort((n,r)=>n-r);return{fps:1e3/(e.reduce((n,r)=>n+r,0)/e.length),median:Dn(e,.5),p95:Dn(e,.95),p99:Dn(e,.99),over33:e.filter(n=>n>1e3/30).length}}async function Md(i){let{walker:e,renderer:t,clock:n,quality:r,hud:o}=i,{world:a,placements:s}=t.forest,{gl:l,tier:h}=t,f=new URLSearchParams(location.search),d=Number(f.get("queue")),c=new hi(l,[1,2,3].includes(d)?d:void 0),p=async F=>{do await Ru();while(!c.available(F))},g=a.length/(2.05*Pn),v=[],x=[],m=[],u=document.hidden,D=!1,I=()=>{document.hidden&&(u=!0)},L=()=>{D=!0};document.addEventListener("visibilitychange",I),window.addEventListener("resize",L);let _={calls:0,triangles:0,shoots:0,shadowCalls:0,shadowTriangles:0},P=[l.drawingBufferWidth,l.drawingBufferHeight],z=()=>{let F=t.render(e.camera,n.age,performance.now()/1e3,r.reach);return t.omit.has("hud")||o.refresh(),c.finishFrame(),F},O;e.reset(),f.has("inspect")&&o.select(s[0]);for(let F=0;F<wd;F++)await p(),z(),F||(window.forestReady=O=performance.now());e.follow(),n.seek(0),n.toggle(),await p(1);let H=performance.now();for(let F=0;F<Pn;F++){let N=performance.now();n.advance(60/Pn),e.advance(g,n.age),Ar(e.camera,a.route,F*7),n.age=a.route[F*7+6],F===Pn-1&&(n.playing=!1);let A=z();x.push(performance.now()-N);for(let Z of Object.keys(_))_[Z]+=A[Z];m.push([A.triangles,A.calls,A.shoots]),await p(F===Pn-1?1:c.depth);let W=performance.now();v.push(W-H),H=W}if(document.removeEventListener("visibilitychange",I),window.removeEventListener("resize",L),t.check("benchmark"),u||D||l.isContextLost()||P[0]!==l.drawingBufferWidth||P[1]!==l.drawingBufferHeight)throw Error("Benchmark interrupted by a hidden tab, resize or lost graphics context.");let G=Object.fromEntries(Object.entries(_).map(([F,N])=>[F,N/Pn])),S={engine:t.engine,adapter:t.adapter,quality:pn[h],trees:s.length,window:P,render:[t.world.width,t.world.height],msaa:t.msaa,inspect:!!o.selected,queue:c.depth,desynchronized:!!l.getContextAttributes().desynchronized,shadow:t.shadow.width,omit:[...t.omit],cellOnly:t.cellOnly,warmup:wd,frames:Pn,readyMs:O,...Lu(v),...G,submitMedianMs:Dn([...x],.5),samples:v,submitted:x,counts:m};return console.log(`Puu Forest Walk \xB7 WebGL 2 \xB7 ${S.quality} \xB7 ${S.frames} frames`),console.log(`Mean ${S.fps.toFixed(1)} fps, median ${S.median.toFixed(2)} ms, p95 ${S.p95.toFixed(2)} ms, p99 ${S.p99.toFixed(2)} ms`),S}var Cr={"trail-0":[0,7.391590118408203,9,-.04500000178813934,0,0,0,64],"trail-5":[0,7.391590118408203,9,-.04500000178813934,0,0,5,64],"trail-14":[0,7.391590118408203,9,-.04500000178813934,0,0,14,64],"trail-36":[0,7.391590118408203,9,-.04500000178813934,0,0,36,64],"trail-60":[0,7.391590118408203,9,-.04500000178813934,0,0,60,64],canopy:[0,28.391590118408203,9,-.6200000047683716,0,0,36,64],shore:[9.399999618530273,3.0399999618530273,-26,-.09000000357627869,.15000000596046448,0,23.5,64],birch:[-1.94973886013031,7.424763202667236,8.616165161132812,-.11189012229442596,0,0,13,40],pine:[2.803474187850952,7.189085960388184,7.4773077964782715,-.11189018189907074,0,0,9,40],spruce:[-4.42692756652832,5.520082950592041,2.9207353591918945,-.11189018189907074,0,0,16,40],rowan:[-2.4755733013153076,5.057783603668213,-3.6771202087402344,-.11189018189907074,0,0,27,40]};var Nt=new URLSearchParams(location.search),Zt=Nt.has("bench"),Ui=Nt.has("capture"),No=document.querySelector("#loading"),Ed=document.querySelector("#scene"),bd=document.querySelector("#load-text"),Oo=document.querySelector("#progress"),Td=document.querySelector("#retry");Td.onclick=()=>location.reload();var Sd=!1;function Uo(i){Sd=!0,console.error(i),No.hidden=!1,No.dataset.error="true",Oo.hidden=!0,bd.textContent=i.message||String(i),Td.hidden=!1,window.forest?.sound.context?.suspend()}function Iu(i){let{renderer:e,walker:t,hud:n,sound:r,quality:o,clock:a}=i,s=new wr(e.gl),l=new hi(e.gl),h=0,f=0,d=0,c=performance.now(),p=!1;window.addEventListener("resize",()=>{p=!0}),document.addEventListener("visibilitychange",()=>{h=0,o.reset(),document.hidden?(r.context?.suspend(),n.release()):r.muted||r.context?.resume()});function g(){if(!Sd)try{if(!document.hidden&&l.available()){let v=performance.now(),x=h?(v-h)/1e3:0;h=v,f+=Math.min(x,.25);let m=o.mode===-1||n.showStats,u=m?s.start():0;if((p||!n.paused&&o.sample(x,u))&&(i.resize(),p&&o.reset(),n.paused&&n.settings(),p=!1),!n.paused){a.advance(Math.min(x,.25));let D=Math.min(x,.075);r.advance(D,t.advance(D,a.age))}e.render(t.camera,a.age,f,o.reach,{controls:n.visible}),m&&s.end(),d++,v-c>500&&(i.fps=d*1e3/(v-c),d=0,c=v),n.refresh(),l.finishFrame()}requestAnimationFrame(g)}catch(v){Uo(v)}}g()}async function Du(){if(location.protocol==="file:"&&!globalThis.PUU_EMBEDDED)throw Error("Open this folder through a local HTTP server. The forest recordings are loaded over HTTP.");if(!window.DecompressionStream)throw Error("Use a browser with DecompressionStream support to open the forest recordings.");let i=Ed.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,powerPreference:"high-performance",desynchronized:Zt&&Nt.has("desync")});if(!i)throw Error("Forest Walk needs WebGL 2. Check that hardware acceleration is enabled in your browser.");Ed.addEventListener("webglcontextlost",d=>{d.preventDefault(),Uo(Error("The graphics context was lost. Reload to return to the trailhead."))});let e=await sd(w,d=>{Oo.value=d*.87});bd.textContent="Preparing the trail",await new Promise(requestAnimationFrame);let t=new br(i,e,M,{omit:new Set((Nt.get("omit")||"").split(",").filter(Boolean)),cellOnly:Nt.has("cellOnly")}),n=new Sr(e),r=Nt.get("quality"),o=new yr(pn.includes(r)?r:Zt||Ui?"balanced":"auto"),a=new Tr,s=new Rr(Zt||Ui||Nt.has("mute"));function l(){let d=window.devicePixelRatio||1,c=Math.max(16,Math.round(innerWidth*d)),p=Math.max(16,Math.round(innerHeight*d));t.resize(c,p,o.tier),n.camera.aspect=c/p,n.camera.updateProjectionMatrix()}l();let h={walker:n,renderer:t,quality:o,clock:a,sound:s,resize:l},f=h.hud=new Lr(h,!Zt&&!Ui);if(!Zt&&Nt.has("tour")&&(a.seek(0),a.toggle(),n.follow()),!Zt&&!Ui&&Nt.has("stats")&&f.action("show-stats"),Ui){h.shots=Cr,h.shoot=c=>{let p=Cr[c];Ar(n.camera,p,0,p[7]),a.seek(p[6]);let g=t.render(n.camera,a.age,3.25,o.reach,{controls:!1});return t.check(c),g};let d=Nt.get("capture");h.shoot(Object.hasOwn(Cr,d)?d:"trail-36")}else document.querySelector("#hud").hidden=Zt&&t.omit.has("hud"),f.refresh(),Zt||Iu(h);Oo.value=1,No.hidden=!0,h.readyMs=performance.now(),window.forest=h,Zt&&(document.querySelector(".brand span").textContent="Benchmark",document.querySelector("#hud").inert=!0,document.querySelector("#result").addEventListener("cancel",d=>d.preventDefault()),h.result=await Md(h),f.result(h.result))}Du().catch(Uo);})();
