// Son işleme: HDR çizim -> bloom -> filmik ton eşleme, renk derecelendirme, vinyet, tane, CCTV efekti.
import * as THREE from 'three';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const BRIGHT = `precision highp float; varying vec2 vUv; uniform sampler2D tex; uniform float thr;
void main(){ vec3 c = texture2D(tex, vUv).rgb; float l = max(max(c.r,c.g),c.b); float k = clamp((l - thr) / max(l, 1e-4), 0.0, 1.0); gl_FragColor = vec4(c * k, 1.0); }`;
const BLUR = `precision highp float; varying vec2 vUv; uniform sampler2D tex; uniform vec2 dir;
void main(){ vec3 s = texture2D(tex, vUv).rgb * 0.227027; s += texture2D(tex, vUv + dir*1.3846).rgb*0.316216; s += texture2D(tex, vUv - dir*1.3846).rgb*0.316216; s += texture2D(tex, vUv + dir*3.2308).rgb*0.070270; s += texture2D(tex, vUv - dir*3.2308).rgb*0.070270; gl_FragColor = vec4(s,1.0); }`;
const FINAL = `precision highp float; varying vec2 vUv; uniform sampler2D tScene, tBloomA, tBloomB; uniform float exposure, bloomI, vignette, grain, time, fade, flash, sat, useBloom, cctv, contrast; uniform vec3 lift, gamma, gain; uniform vec2 res;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
vec3 aces(vec3 x){ const float a=2.51,b=0.03,c=2.43,d=0.59,e=0.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.0,1.0); }
void main(){
  vec2 uv = vUv; vec3 c = texture2D(tScene, uv).rgb;
  if (useBloom > 0.5) c += (texture2D(tBloomA, uv).rgb * 0.55 + texture2D(tBloomB, uv).rgb * 0.9) * bloomI;
  c *= exposure; c = aces(c); c = pow(c, vec3(1.0/2.2));
  // renk derecelendirme (lift / gamma / gain) + doygunluk
  c = c * gain + lift * (1.0 - c); c = pow(max(c, 0.0), 1.0 / gamma);
  c = clamp((c - 0.5) * contrast + 0.5 - 0.015, 0.0, 1.0); float l = dot(c, vec3(0.299,0.587,0.114)); c = mix(vec3(l), c, sat);
  if (cctv > 0.5) { float g = dot(c, vec3(0.3,0.59,0.11)); c = vec3(g) * vec3(0.78, 1.0, 0.86); c = (c - 0.5) * 1.18 + 0.5; float sl = 0.9 + 0.1 * sin(uv.y * res.y * 1.2); c *= sl; c += (hash(uv * res + time) - 0.5) * 0.10; c *= 0.82; }
  vec2 q = uv - 0.5; float v = 1.0 - dot(q, q) * vignette * 2.2; c *= clamp(v, 0.0, 1.0);
  c += (hash(uv * res + fract(time) * 17.0) - 0.5) * grain;
  c = mix(c, vec3(1.0), flash); c = mix(c, vec3(0.0), fade);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export class Compositor {
  constructor(renderer, W, H) {
    this.r = renderer; this.W = W; this.H = H;
    const opt = (w, h, samples = 0, type = THREE.HalfFloatType) => new THREE.WebGLRenderTarget(w, h, { type, format: THREE.RGBAFormat, samples, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: samples > 0 });
    this.rt = opt(W, H, (window.__msaa ?? 4));
    this.rtSplit = [opt(W, H >> 1, 4), opt(W, H >> 1, 4)];
    this.a1 = opt(W >> 2, H >> 2); this.a2 = opt(W >> 2, H >> 2); this.b1 = opt(W >> 3, H >> 3); this.b2 = opt(W >> 3, H >> 3);
    this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const mk = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    this.mBright = mk(BRIGHT, { tex: { value: null }, thr: { value: 0.9 } });
    this.mBlur = mk(BLUR, { tex: { value: null }, dir: { value: new THREE.Vector2() } });
    this.mFinal = mk(FINAL, { tScene: { value: null }, tBloomA: { value: null }, tBloomB: { value: null }, exposure: { value: 1 }, bloomI: { value: 0.3 }, vignette: { value: 0.35 }, grain: { value: 0.03 }, time: { value: 0 }, fade: { value: 0 }, flash: { value: 0 }, sat: { value: 1 }, useBloom: { value: 1 }, cctv: { value: 0 }, contrast: { value: 1.12 }, lift: { value: new THREE.Vector3() }, gamma: { value: new THREE.Vector3(1, 1, 1) }, gain: { value: new THREE.Vector3(1, 1, 1) }, res: { value: new THREE.Vector2(W, H) } });
  }
  pass(mat, target, vp) { this.quad.material = mat; this.r.setRenderTarget(target); if (vp) { this.r.setViewport(vp[0], vp[1], vp[2], vp[3]); this.r.setScissor(vp[0], vp[1], vp[2], vp[3]); this.r.setScissorTest(true); } this.r.render(this.sc, this.cam); if (vp) { this.r.setScissorTest(false); } }
  bloom(src, thr) {
    this.mBright.uniforms.tex.value = src.texture; this.mBright.uniforms.thr.value = thr; this.pass(this.mBright, this.a1);
    for (let i = 0; i < 2; i++) { this.mBlur.uniforms.tex.value = this.a1.texture; this.mBlur.uniforms.dir.value.set(1 / (this.W / 4), 0); this.pass(this.mBlur, this.a2); this.mBlur.uniforms.tex.value = this.a2.texture; this.mBlur.uniforms.dir.value.set(0, 1 / (this.H / 4)); this.pass(this.mBlur, this.a1); }
    this.mBright.uniforms.tex.value = this.a1.texture; this.mBright.uniforms.thr.value = 0.0; this.pass(this.mBright, this.b1);
    for (let i = 0; i < 2; i++) { this.mBlur.uniforms.tex.value = this.b1.texture; this.mBlur.uniforms.dir.value.set(1.5 / (this.W / 8), 0); this.pass(this.mBlur, this.b2); this.mBlur.uniforms.tex.value = this.b2.texture; this.mBlur.uniforms.dir.value.set(0, 1.5 / (this.H / 8)); this.pass(this.mBlur, this.b1); }
  }
  setFinal(o) {
    const u = this.mFinal.uniforms; const g = o.grade ?? {};
    u.exposure.value = o.exposure ?? 1; u.bloomI.value = o.bloom ?? 0.3; u.vignette.value = o.vignette ?? 0.35; u.grain.value = o.grain ?? 0.03; u.time.value = o.t ?? 0; u.fade.value = o.fade ?? 0; u.flash.value = o.flash ?? 0; u.sat.value = g.sat ?? 1.05; u.contrast.value = g.contrast ?? 1.12;
    u.lift.value.fromArray(g.lift ?? [0.0, 0.01, 0.02]); u.gamma.value.fromArray(g.gamma ?? [1, 1, 1]); u.gain.value.fromArray(g.gain ?? [1.02, 1.0, 0.97]); u.cctv.value = o.cctv ? 1 : 0;
  }
  render(scene, cam, o) {
    const r = this.r; r.setRenderTarget(this.rt); r.setClearColor(0x000000, 1); r.clear(); r.render(scene, cam);
    this.bloom(this.rt, o.bloomThr ?? 1.0);
    this.setFinal(o); const u = this.mFinal.uniforms; u.tScene.value = this.rt.texture; u.tBloomA.value = this.a1.texture; u.tBloomB.value = this.b1.texture; u.useBloom.value = 1; u.res.value.set(this.W, this.H);
    this.pass(this.mFinal, null, [0, 0, this.W, this.H]);
  }
  renderSplit(scene, cam, i, o) {
    const r = this.r; r.setRenderTarget(this.rtSplit[i]); r.setClearColor(0x000000, 1); r.clear(); r.render(scene, cam); this._splitO = o;
    if (i === 0) { this.r.setRenderTarget(null); this.r.setClearColor(0x000000, 1); this.r.clear(); }
    this.setFinal(o); const u = this.mFinal.uniforms; u.tScene.value = this.rtSplit[i].texture; u.useBloom.value = 0; u.res.value.set(this.W, this.H / 2);
    const gap = 6, h = (this.H >> 1) - gap; const y = i === 0 ? (this.H >> 1) + gap : 0; this.pass(this.mFinal, null, [0, y, this.W, h]);
  }
  finishSplit() {}
}
