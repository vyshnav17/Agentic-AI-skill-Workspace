// Directional Motion-Blur Whip Pass (3-9f smear transitions between beats).
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform, Vector2 } from "three";

const frag = /* glsl */ `
uniform vec2 whipDir;    // normalized direction of camera whip in UV space
uniform float whipAmt;   // blur radius in px @ 1080x1920 (0 = bypassed)

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (whipAmt < 0.25) {
    outputColor = inputColor;
    return;
  }
  float s = resolution.y / 1920.0;
  vec2 stepUv = whipDir * whipAmt * s * texelSize;
  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  const int SAMPLES = 13;
  for (int i = -6; i <= 6; i++) {
    float t = float(i) / 6.0;
    float w = 1.0 - 0.55 * abs(t);
    vec2 suv = clamp(uv + stepUv * t, vec2(0.001), vec2(0.999));
    acc += texture2D(inputBuffer, suv).rgb * w;
    wsum += w;
  }
  outputColor = vec4(acc / wsum, inputColor.a);
}`;

export class WhipBlurEffect extends Effect {
  constructor() {
    super("WhipBlurEffect", frag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform>([
        ["whipDir", new Uniform(new Vector2(1, 0))],
        ["whipAmt", new Uniform(0)],
      ]),
    });
  }
  setWhip(dx: number, dy: number, pxAmount: number) {
    const v = this.uniforms.get("whipDir")!.value as Vector2;
    const len = Math.hypot(dx, dy) || 1;
    v.set(dx / len, dy / len);
    this.uniforms.get("whipAmt")!.value = pxAmount;
  }
}
