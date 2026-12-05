import { FRAG, VERT } from "./shaders";

export type NatsuState = {
  push: number;
  centerX: number;
  title: number;
  titleY: number;
  wash: [number, number, number, number];
  smear: number;
  band: [number, number];
  flash: number;
  ring: [number, number, number, number];
  flare: [number, number, number];
  speed: number;
  heat: number;
  leak: number;
  end: [number, number, number, number];
};

const UNIFORMS = [
  "u_frame", "u_text", "u_res", "u_videoRes", "u_time", "u_centerX", "u_push", "u_title", "u_titleY", "u_wash",
  "u_smear", "u_band", "u_flash", "u_ring", "u_flare", "u_speed", "u_heat", "u_leak", "u_end",
];

/** Thin WebGL2 wrapper: one program, two textures (film frame + title mask). */
export class NatsuRenderer {
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tFrame: WebGLTexture;
  private tText: WebGLTexture;
  private frameKey: unknown = null;
  private videoRes = { w: 1280, h: 720 };
  private start = performance.now();

  static supported() {
    try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
  }

  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL2 not available");
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader error");
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(p, 0, "a_pos");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link error");
    this.prog = p;
    for (const n of UNIFORMS) this.u[n] = gl.getUniformLocation(p, n);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.tFrame = this.makeTex(true);
    this.tText = this.makeTex(false);
  }

  private makeTex(mips: boolean) {
    const gl = this.gl, t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([80, 140, 210, 255]));
    return t;
  }

  setFrame(src: TexImageSource & { width: number; height: number }) {
    if (src === this.frameKey) return;
    this.frameKey = src;
    this.videoRes = { w: src.width, h: src.height };
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tFrame);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  setText(src: HTMLCanvasElement) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tText);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  }

  resize(dpr: number) {
    const w = Math.round(this.canvas.clientWidth * dpr), h = Math.round(this.canvas.clientHeight * dpr);
    if (w > 0 && h > 0 && (this.canvas.width !== w || this.canvas.height !== h)) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  render(s: NatsuState) {
    const gl = this.gl, u = this.u;
    gl.useProgram(this.prog);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tFrame); gl.uniform1i(u.u_frame, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tText); gl.uniform1i(u.u_text, 1);
    gl.uniform2f(u.u_res, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.u_videoRes, this.videoRes.w, this.videoRes.h);
    gl.uniform1f(u.u_time, (performance.now() - this.start) / 1000);
    gl.uniform1f(u.u_centerX, s.centerX);
    gl.uniform1f(u.u_push, s.push);
    gl.uniform1f(u.u_title, s.title);
    gl.uniform1f(u.u_titleY, s.titleY);
    gl.uniform4f(u.u_wash, ...s.wash);
    gl.uniform1f(u.u_smear, s.smear);
    gl.uniform2f(u.u_band, ...s.band);
    gl.uniform1f(u.u_flash, s.flash);
    gl.uniform4f(u.u_ring, ...s.ring);
    gl.uniform3f(u.u_flare, ...s.flare);
    gl.uniform1f(u.u_speed, s.speed);
    gl.uniform1f(u.u_heat, s.heat);
    gl.uniform1f(u.u_leak, s.leak);
    gl.uniform4f(u.u_end, ...s.end);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    const gl = this.gl;
    gl.deleteTexture(this.tFrame);
    gl.deleteTexture(this.tText);
    gl.deleteProgram(this.prog);
  }
}
