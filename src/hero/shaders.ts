export const VERT = /* glsl */ `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() { v_uv = a_pos * .5 + .5; gl_Position = vec4(a_pos, 0., 1.); }
`;

/**
 * One full-screen pass over the film. On top of the footage it adds, per beat:
 *  title   — "natsu" placed IN the sky: keyed against blue, so clouds and the roof pass in front of it
 *  flare   — a sun flare that follows the cursor
 *  ring    — a pulse of light from the wind chime when it rings
 *  wash    — the traffic light's colour flooding the frame
 *  smear   — speed blur in the train's band, stronger when you scroll fast
 *  flash   — an anime-style white flash on each hard cut
 *  speed   — speed lines at the edges while he rides
 *  heat    — heat shimmer over the road
 *  leak    — warm light leaks at golden hour
 *  finish  — painted-anime bloom, vignette, grain, and a hand-off colour at the very end
 */
export const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_frame;
uniform sampler2D u_text;
uniform vec2  u_res;
uniform vec2  u_videoRes;
uniform float u_time;
uniform float u_centerX;
uniform float u_push;
uniform float u_title;
uniform float u_titleY;
uniform vec4  u_wash;     // rgb, amount
uniform float u_smear;
uniform vec2  u_band;     // train band y0, y1 (video uv)
uniform float u_flash;
uniform vec4  u_ring;     // x, y (video uv), progress 0..1, amount
uniform vec3  u_flare;    // x, y (screen uv), amount
uniform float u_speed;
uniform float u_heat;
uniform float u_leak;
uniform vec4  u_end;      // rgb, amount
out vec4 o;

float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }

vec2 toVideo(vec2 uv) {
  float sa = u_res.x / u_res.y, va = u_videoRes.x / u_videoRes.y;
  vec2 v = uv;
  if (sa > va) v.y = (uv.y - .5) * (va / sa) + .5; else v.x = (uv.x - .5) * (sa / va) + u_centerX;
  return vec2(.5) + (v - .5) / u_push;
}
vec2 toScreen(vec2 v) {
  float sa = u_res.x / u_res.y, va = u_videoRes.x / u_videoRes.y;
  v = vec2(.5) + (v - .5) * u_push;
  vec2 uv = v;
  if (sa > va) uv.y = (v.y - .5) / (va / sa) + .5; else uv.x = (v.x - u_centerX) / (sa / va) + .5;
  return uv;
}

void main() {
  vec2 uv = vec2(v_uv.x, 1. - v_uv.y);  // y down
  float aspect = u_res.x / u_res.y;
  vec2 c = (uv - .5) * vec2(aspect, 1.);
  float r = length(c);
  vec2 vuv = toVideo(uv);

  // heat shimmer over the road (lower part of the frame)
  float heatMask = smoothstep(.55, .95, vuv.y) * u_heat;
  vuv.x += (noise(vec2(vuv.y * 60., u_time * 2.2)) - .5) * .006 * heatMask;
  vuv.y += (noise(vec2(vuv.x * 40., u_time * 1.7 + 4.)) - .5) * .004 * heatMask;

  // speed smear inside the train's band
  vec3 col;
  float inBand = smoothstep(u_band.x - .02, u_band.x + .03, vuv.y) * (1. - smoothstep(u_band.y - .03, u_band.y + .02, vuv.y));
  float sm = u_smear * inBand;
  if (sm > .001) {
    vec3 acc = vec3(0.);
    for (int i = 0; i < 9; i++) {
      float k = (float(i) / 8. - .5) * .045 * sm;
      acc += texture(u_frame, vuv + vec2(k, 0.)).rgb;
    }
    col = acc / 9.;
  } else {
    col = texture(u_frame, vuv).rgb;
  }

  // painted-anime bloom: blurred highlights added back
  vec3 glow = textureLod(u_frame, vuv, 4.5).rgb;
  float lum = dot(glow, vec3(.3, .59, .11));
  col += glow * smoothstep(.55, 1., lum) * .32;

  // "natsu" in the sky — only where the pixel is blue sky, so clouds / roof sit in front of it
  if (u_title > .001) {
    vec2 tuv = uv + vec2(0., u_titleY);
    float t = texture(u_text, tuv).r;
    float sh = texture(u_text, tuv - vec2(.004, .01)).r;
    vec3 px = texture(u_frame, vuv).rgb;
    float sky = clamp((px.b - max(px.r, px.g * .92)) * 3.2 - .05, 0., 1.) * smoothstep(.3, .55, px.b);
    col = mix(col, col * vec3(.72, .8, .95), sh * sky * u_title * .45);   // soft shadow on the sky
    col = mix(col, vec3(1., .995, .97), t * sky * u_title);
  }

  // the chime rings: an expanding ring of light
  if (u_ring.w > .001) {
    vec2 cs = toScreen(u_ring.xy);
    float d = length((uv - cs) * vec2(aspect, 1.));
    float rad = u_ring.z * .9;
    float band = exp(-pow((d - rad) / (.012 + u_ring.z * .05), 2.));
    col += vec3(1., .97, .9) * band * u_ring.w * (1. - u_ring.z) * .8;
    col += vec3(1., .95, .85) * exp(-d * d / .002) * u_ring.w * (1. - u_ring.z) * .6;
  }

  // sun flare following the cursor
  if (u_flare.z > .001) {
    vec2 f = (uv - u_flare.xy) * vec2(aspect, 1.);
    float d = length(f);
    col += vec3(1., .93, .8) * (exp(-d * d * 60.) * .55 + exp(-d * d * 5.) * .12) * u_flare.z;
    vec2 ghostDir = (vec2(.5) - u_flare.xy) * vec2(aspect, 1.);
    for (int i = 1; i <= 3; i++) {
      vec2 g = u_flare.xy * vec2(aspect, 1.) + ghostDir * (float(i) * .55);
      float gd = length(uv * vec2(aspect, 1.) - g);
      float gr = .02 + float(i) * .018;
      col += vec3(.7, .85, 1.) * smoothstep(gr, gr * .6, gd) * .06 * u_flare.z;
    }
  }

  // traffic light colour washing over everything
  col = mix(col, col * (.55 + u_wash.rgb * .75) + u_wash.rgb * .12, u_wash.w);

  // speed lines at the edges
  if (u_speed > .001) {
    float a = atan(c.y, c.x);
    float lines = smoothstep(.75, 1., noise(vec2(a * 70., u_time * 6.))) * smoothstep(.45, .95, r);
    col = mix(col, vec3(1.), lines * u_speed * .55);
  }

  // golden-hour light leaks
  if (u_leak > .001) {
    vec2 lp = vec2(.15 + sin(u_time * .3) * .1, .1);
    float l1 = exp(-length((uv - lp) * vec2(aspect, 1.)) * 2.2);
    float l2 = exp(-length((uv - vec2(.95, .85 + cos(u_time * .25) * .08)) * vec2(aspect, 1.)) * 2.8);
    col += (vec3(1., .55, .25) * l1 + vec3(1., .35, .3) * l2) * u_leak * .45;
  }

  // anime cut flash
  col = mix(col, vec3(1., .99, .96), u_flash);

  // finish
  col *= mix(.78, 1., smoothstep(1.15, .35, r));                       // vignette
  col += (hash(gl_FragCoord.xy + fract(u_time) * 91.) - .5) * .035;    // grain
  col = mix(col, u_end.rgb, u_end.w);                                  // hand-off colour
  o = vec4(col, 1.);
}
`;
