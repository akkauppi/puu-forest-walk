import { CanvasTexture, DataTexture, DoubleSide, GLSL3, RawShaderMaterial } from 'three';
import { width, height, north, west, scale } from './grid.js';

const vertexShader = `
precision highp float;
uniform mat4 projectionMatrix, modelViewMatrix, modelMatrix, lightClip;
in vec3 position;
in vec2 uv;
out vec2 st;
out vec3 world, shade;
void main() {
  vec4 p = vec4(position, 1.);
  world = (modelMatrix * p).xyz;
  shade = .5 + .5 * (lightClip * vec4(world, 1.)).xyz;
  st = uv;
  gl_Position = projectionMatrix * modelViewMatrix * p;
}`;

const fragmentShader = `
precision highp float;
precision highp sampler2DShadow;
in vec2 st;
in vec3 world, shade;
uniform sampler2D atlas, surfaces, grain, contacts;
uniform sampler2DShadow shadow_map;
uniform float shadowFar, lift;
uniform vec4 season;
uniform vec3 cameraPosition;
out vec4 color;
void main() {
  vec3 c = texture(atlas, st).rgb;
  vec3 n = normalize(cross(dFdx(world), dFdy(world)));
  float d = length(cameraPosition - world);
  vec2 uv = (world.xz - vec2(${west}., ${north}.)) / vec2(${width / scale}., ${height / scale}.);
  float fleck = texture(grain, world.xz * .092).r - .5;
  float pale = dot(c, vec3(.24,.62,.14));
  float up = smoothstep(.32, .9, n.y);
  float road = 0., melt = max(0., n.z);
  float detail = 0.;
  float contact = texture(contacts, uv).a;
  vec4 data = floor(texture(surfaces, uv) * 255. + .5);
  if (all(greaterThanEqual(uv,vec2(0))) && all(lessThan(uv,vec2(1))) &&
      abs(world.y - .01 * (data.b + 256. * data.a)) < 1.15 && n.y > 0.) {
    road = step(8., data.r);
    float id = data.r - 8. * road;
    if (id == 1.) {
      vec3 grass = mix(vec3(.39,.55,.215), vec3(.61,.55,.28), season.w * .71);
      grass = mix(grass, vec3(.50,.40,.26), season.z);
      c = mix(c, grass * (.56 + .99 * pale + .24 * fleck), .82 * up);
      melt = 0.;
    } else if (id > 0.) {
      float pavement = id == 4. ? .40 : id == 3. ? .55 : .63;
      // Only lift dark samples near a 2017 canopy and close to grade.
      float shadow = (1. - smoothstep(.32, .94, pale / pavement)) *
        smoothstep(.05, .72, data.g / 255.);
      c += max(vec3(0.), vec3(pavement * .92 + fleck * .05) - c) * shadow * up * lift;
      melt = max(melt, id == 4. ? 1. : .62);
    }
    detail = contact * up;
  }
  float cover = mix(season.x, season.y, clamp(melt * 1.45, 0., 1.));
  float snow = up * clamp(cover + .75 * fleck * cover * (1. - cover), 0., 1.) *
    smoothstep(.25, 1.0, world.y);
  vec3 cap = vec3(.79,.85,.93) + .11 * fleck + .18 * (pale - .4) + .045 * n.z;
  c = mix(c, mix(cap, vec3(.57,.55,.51), road), snow * mix(.97, .24, road));
  float shadow = (1. - texture(shadow_map, shade)) * (1. - smoothstep(.76 * shadowFar, shadowFar, d));
  c *= (1. - .32 * shadow) * (1. - .36 * detail);
  color = vec4(mix(c, vec3(.64,.72,.79), 1. - exp(-.00072 * d)), 1.);
}`;

export function paving(renderer, map) {
  const surfaces = new DataTexture(map, width, height);
  surfaces.needsUpdate = true;
  const canvas = document.createElement('canvas');
  canvas.width = width / scale;
  canvas.height = height / scale;
  const ctx = canvas.getContext('2d');
  const contacts = new CanvasTexture(canvas);
  contacts.flipY = false;
  const shared = { surfaces: { value: surfaces }, grain: { value: renderer.assets.grain },
    contacts: { value: contacts }, season: { value: [0, 0, 0, 0] }, lift: { value: 0.78 } };

  // Low-frequency shade for crowns beyond the directional shadow map.
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 64;
  const brush = stamp.getContext('2d');
  const blur = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
  blur.addColorStop(0, '#000');
  blur.addColorStop(.55, '#000b');
  blur.addColorStop(1, '#0000');
  brush.fillStyle = blur;
  brush.fillRect(0, 0, 64, 64);
  return {
    shared,
    update(state, trees) {
      shared.season.value = [state.ground, state.paving, state.brown, state.dry];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const { x, z, h, r, leaves } of trees) {
        if (!h) continue;
        ctx.globalAlpha = .17 + .78 * leaves;
        ctx.drawImage(stamp, x - west + .39 * h - r, z - north - .31 * h - r, 2 * r, 2 * r);
        ctx.globalAlpha = .8 * Math.min(1, h / 4);
        ctx.drawImage(stamp, x - west - 1.5, z - north - 1.5, 3, 3);
      }
      contacts.needsUpdate = true;
    },
    apply(root) {
      root.traverse(node => {
        if (!node.isMesh || node.material.isRawShaderMaterial) return;
        const atlas = node.material.map;
        node.material.dispose();
        node.material = new RawShaderMaterial({ vertexShader, fragmentShader, glslVersion: GLSL3,
          side: DoubleSide, uniforms: { ...renderer.common, ...shared, atlas: { value: atlas } } });
        node.material.map = atlas;
      });
    }
  };
}
