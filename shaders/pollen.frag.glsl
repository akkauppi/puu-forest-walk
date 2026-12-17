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
}
