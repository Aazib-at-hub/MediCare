import { useEffect, useRef, useState } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_scroll;

  // Compact 2D value/gradient noise for serene clinical light currents
  vec2 hash(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(dot(hash(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
          dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
      mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
          dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (u_mouse - 0.5) * vec2(aspect, 1.0);

    // Subtle pointer lens displacement for the clinical grid
    vec2 toMouse = p - mouse;
    float mDist = length(toMouse);
    float mInfluence = exp(-mDist * mDist * 5.2);
    vec2 warped = p + toMouse * mInfluence * 0.045;

    // Slow fluid field drifting gently with time and scroll
    float t = u_time * 0.16;
    vec2 flowUv = vec2(warped.x * 1.15, warped.y * 1.15 + u_scroll * 0.25);
    float n1 = fbm(flowUv + vec2(t * 0.45, -t * 0.25));
    float n2 = fbm(flowUv * 1.4 - vec2(t * 0.3, n1 * 0.65));

    // Bias soft light field gently toward the right visual column
    float rightBias = smoothstep(-0.35, 0.95, p.x);
    float field = smoothstep(-0.32, 0.62, n2 * 0.85 + rightBias * 0.28);

    // Single accent palette: Pure White -> Whisper Mint -> Ultra-delicate Deep Emerald
    vec3 pureWhite = vec3(1.0, 1.0, 1.0);
    vec3 mintTint = vec3(0.925, 0.992, 0.961);    // #ECFDF5
    vec3 emeraldTint = vec3(0.024, 0.373, 0.275); // #065F46

    vec3 col = mix(pureWhite, mintTint, field * 0.92);
    float emeraldGlow = smoothstep(0.45, 0.95, n1 * 0.5 + 0.5) * (0.04 + rightBias * 0.055);
    col = mix(col, emeraldTint, emeraldGlow + mInfluence * 0.03);

    // Subtle precision architectural grid hairline overlay (pure WebGL1, no extension needed)
    vec2 gridCoord = (warped + vec2(0.0, u_scroll * 0.08)) * 10.5;
    vec2 gridDist = abs(fract(gridCoord - 0.5) - 0.5);
    float pixelWidth = 10.5 / max(min(u_resolution.x, u_resolution.y), 1.0);
    float lineWidth = max(pixelWidth * 1.15, 0.012);
    float gx = 1.0 - smoothstep(0.0, lineWidth, gridDist.x);
    float gy = 1.0 - smoothstep(0.0, lineWidth, gridDist.y);
    float gridLine = max(gx, gy);
    // Keep grid barely perceptible and clearer on the right/pointer area
    float gridMask = smoothstep(0.85, 0.05, uv.y) * (0.28 + rightBias * 0.42 + mInfluence * 0.6);
    col = mix(col, emeraldTint, gridLine * 0.05 * gridMask);

    // Graceful bottom fade to pure white so hero merges seamlessly into next band
    float bottomFade = smoothstep(0.0, 0.24, uv.y);
    float topSoft = smoothstep(1.0, 0.9, uv.y);
    col = mix(pureWhite, col, bottomFade * mix(0.82, 1.0, topSoft));

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Lightweight native WebGL1 hero light-field shader tuned to MediCare Pharmacy's
 * clinical white & deep emerald identity. Gracefully falls back to CSS gradient
 * when WebGL is unavailable, and respects prefers-reduced-motion.
 */
export function WebGLHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });

    if (!gl) {
      setFallback(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setFallback(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setFallback(true);
      return;
    }

    gl.useProgram(program);

    // Full-screen triangle
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uScroll = gl.getUniformLocation(program, 'u_scroll');

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 1;
    let height = 1;
    const mouse = { x: 0.72, y: 0.52, tx: 0.72, ty: 0.52 };
    let scrollNorm = 0;
    let visible = true;
    let tabVisible = document.visibilityState === 'visible';
    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(Math.round(rect.width * dpr), 1);
      height = Math.max(Math.round(rect.height * dpr), 1);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const renderFrame = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, (now - startTime) * 0.001);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uScroll, scrollNorm);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      if (!visible || !tabVisible || reducedMotion) {
        rafId = 0;
        return;
      }
      renderFrame(now);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!rafId && visible && tabVisible && !reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    resize();
    renderFrame(performance.now());
    startLoop();

    const onResize = () => {
      resize();
      if (reducedMotion || !rafId) renderFrame(performance.now());
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1 - (e.clientY - rect.top) / rect.height;
      mouse.tx = Math.max(0, Math.min(1, nx));
      mouse.ty = Math.max(0, Math.min(1, ny));
    };

    const onScroll = () => {
      const rect = canvas.getBoundingClientRect();
      const h = Math.max(rect.height, 1);
      scrollNorm = Math.max(-1, Math.min(1, -rect.top / h));
      if (reducedMotion) renderFrame(performance.now());
    };

    const onVisibility = () => {
      tabVisible = document.visibilityState === 'visible';
      if (tabVisible) {
        startLoop();
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(60% 65% at 78% 42%, rgba(209, 250, 229, 0.55) 0%, rgba(236, 253, 245, 0.3) 45%, rgba(255, 255, 255, 1) 100%)',
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
