import { BufferAttribute, BufferGeometry, GLSL3, Points, RawShaderMaterial } from 'three';

// One draw per active effect. Snow wraps around the eye, leaves drift
// from a fixed set of anchors per deciduous crown. Fade both ends of a fall.
const vertexShader = `
precision highp float;
uniform mat4 projectionMatrix, viewMatrix;
uniform vec3 cameraPosition;
uniform float time, scale, rate;
uniform bool snow;
in vec3 position;
in float crown;
out vec4 tint;
float hash(float n) { return fract(sin(n * 1.73) * 3171.41); }
void main() {
  float i = float(gl_VertexID + 1);
  float seed = hash(i);
  float t = time * (.75 + hash(i + 11.) * .5);
  vec3 p;
  float opacity;
  if (snow) {
    vec3 stream = vec3(seed, hash(i + 13.), hash(i + 25.)) * 36.;
    stream += vec3(.32, -1.6, .17) * t;
    vec3 rel = mod(stream - cameraPosition + 18., 36.) - 18.;
    p = cameraPosition + rel;
    opacity = 1. - smoothstep(14., 18., length(rel));
  } else {
    float fall = fract(seed + t * .14);
    p = position;
    p.y += (1. - fall) * crown;
    p.xz += vec2(2., .36) * fall;
    opacity = smoothstep(0., .14, fall) * (1. - smoothstep(.91, 1., fall));
  }
  p.xz += vec2(sin(t * 2. + i), cos(t * 1.68 + i)) * (snow ? .15 : .54);
  vec4 eye = viewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * eye;
  float size = scale * (snow ? .032 : .126) / max(.3, -eye.z);
  gl_PointSize = clamp(size, 1., 18.);
  tint = vec4(snow ? vec3(.99) : mix(vec3(.96,.65,.16), vec3(.62,.27,.09), seed),
    opacity * rate * min(1., size) * smoothstep(.22, 1.4, -eye.z));
}`;
const fragmentShader = `
precision highp float;
uniform bool snow;
in vec4 tint;
out vec4 color;
void main(){
  vec2 p = gl_PointCoord - .5;
  if (!snow) p.y *= 1.65;
  color = vec4(tint.rgb, tint.a * (1. - smoothstep(.28, .5, length(p))));
}`;

export function particles(trees) {
  const count = 2700;
  const geometry = new BufferGeometry();
  const anchors = new BufferAttribute(new Float32Array(Math.max(count, trees.length * 5) * 3), 3);
  geometry.setAttribute('position', anchors);
  const heights = new BufferAttribute(new Float32Array(anchors.count), 1);
  geometry.setAttribute('crown', heights);
  const uniforms = { scale: {}, time: {}, snow: {}, rate: {} };
  const points = new Points(geometry, new RawShaderMaterial({ vertexShader, fragmentShader, uniforms,
    glslVersion: GLSL3, transparent: true, depthWrite: false }));
  points.frustumCulled = false;
  return (renderer, snow, rate) => {
    if (!rate) return;
    uniforms.time.value = renderer.time;
    uniforms.scale.value = renderer.world.height;
    uniforms.snow.value = snow;
    uniforms.rate.value = rate;
    let n = 0;
    if (!snow) {
      for (const p of trees) {
        if (p.record.season.season_tree[2] || !p.h) continue;
        for (let j = 0; j < 5; j++) {
          const a = p.id + j * 2.4;
          heights.setX(n, p.h * .73);
          anchors.setXYZ(n++, p.x + Math.cos(a) * p.r * .8, p.y, p.z + Math.sin(a) * p.r * .8);
        }
      }
      heights.needsUpdate = anchors.needsUpdate = true;
    }
    geometry.setDrawRange(0, snow ? count : n);
    renderer.scene.add(points);
  };
}
