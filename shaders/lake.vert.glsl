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
}
