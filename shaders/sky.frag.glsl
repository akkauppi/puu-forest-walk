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


in vec2 UV;
uniform sampler2D TEXTURE;
uniform vec2 TEXTURE_PIXEL_SIZE;
out vec4 outputColor;


uniform bool city_horizon;
uniform bool plain_horizon;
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
	// Fixed blue-grey backdrop for the plain bench. Leave contrast for snow.
	if (plain_horizon) color *= vec3(0.61, 0.72, 0.84);
	float theta = atan(d.x, -d.z);
	for (int i = 0; i < 3; i++) {
		if (city_horizon) break;
		float offset = float(i) * 0.193;
		float hill = ridge(theta, float(i));
		float spires = texture(grain, vec2(theta * 50.0 / TAU, offset)).r;
		if (plain_horizon) hill *= 0.13;
		float line = 1.0 - smoothstep(hill, hill + 0.002, d.y - spires * 0.021);
		color = mix(color, mix(vec3(0.81, 0.84, 0.79), vec3(0.32, 0.43, 0.45), 0.46 * float(i)), line);
	}
	COLOR = mix(HAZE, color, smoothstep(-0.04, 0.0, d.y));

  
    vec3 haze = vec3(0.33716, 0.38133, 0.35153);
    float forwardLight = pow(max(0.0, dot(normalize(EYEDIR), sun_direction)), 8.0);
    haze += 0.439823 * forwardLight * linearColor(vec3(1., 0.937255, 0.862745));
    outputColor = vec4(displayColor(mix(linearColor(COLOR), haze, 0.05)), 1.0);
}
