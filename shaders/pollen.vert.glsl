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
}
