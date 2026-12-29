"use client";

import { useEffect, useRef } from "react";
import { backgroundConfig } from "@/lib/background/config";
import {
  createFragmentShaderSource,
  vertexShaderSource,
} from "@/lib/background/shaders";
import { useAmbientMouse } from "@/lib/use-ambient-mouse";

interface GLSetup {
  buffer: WebGLBuffer | null;
  fragmentShader: WebGLShader | null;
  program: WebGLProgram;
  uMouse: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  vertexShader: WebGLShader | null;
}

/** Kompilasi shader dengan log error yang jelas. */
function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(
      "[studio-background] shader compile error:",
      gl.getShaderInfoLog(shader)
    );
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Siapkan program + quad layar penuh untuk context WebGL. */
function setupContext(
  gl: WebGLRenderingContext,
  fragmentSource: string
): GLSetup | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!(vertexShader && fragmentShader)) {
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    return null;
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(
      "[studio-background] program link error:",
      gl.getProgramInfoLog(program)
    );
    return null;
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );
  const positionLocation = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
  return {
    program,
    buffer,
    vertexShader,
    fragmentShader,
    uResolution: gl.getUniformLocation(program, "uResolution"),
    uTime: gl.getUniformLocation(program, "uTime"),
    uMouse: gl.getUniformLocation(program, "uMouse"),
  };
}

/**
 * Background studio sinematik full-viewport berbasis WebGL fragment shader
 * (satu canvas, satu loop rAF):
 * - Kabut FBM domain-warp yang dibatasi mask elips TENGAH layar — memudar
 *   lembut ke segala arah dari pusat (di belakang teks, bukan di depannya).
 * - Motes debu dengan drift acak, vignette gradasi pinggir-ke-tengah,
 *   dan film grain.
 * Resolusi render adaptif agar ringan di mobile. Jika WebGL tidak tersedia,
 * fallback berupa gradien CSS di body (globals.css).
 */
export function StudioBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useAmbientMouse();

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!(canvas && gl)) {
      return; // fallback: gradien CSS body tetap terlihat
    }

    const setup = setupContext(gl, createFragmentShaderSource());
    if (!setup) {
      return;
    }

    // biome-ignore lint/correctness/useHookAtTopLevel: gl.useProgram adalah API WebGL, bukan React hook
    gl.useProgram(setup.program);

    const resize = () => {
      const cssWidth = window.innerWidth;
      const cssHeight = window.innerHeight;
      const scale =
        cssWidth < backgroundConfig.render.mobileBreakpoint
          ? backgroundConfig.render.mobileScale
          : Math.min(
              window.devicePixelRatio || 1,
              backgroundConfig.render.maxScaleDesktop
            );
      canvas.width = Math.round(cssWidth * scale);
      canvas.height = Math.round(cssHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    let raf = 0;
    const render = (timeMs: number) => {
      gl.uniform2f(setup.uResolution, canvas.width, canvas.height);
      gl.uniform1f(setup.uTime, timeMs / 1000);
      // uMouse dinormalisasi 0..1; sumbu Y dibalik karena GL bottom-up.
      gl.uniform2f(
        setup.uMouse,
        mouse.current.x / window.innerWidth,
        1 - mouse.current.y / window.innerHeight
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(render);
    };

    resize();
    raf = requestAnimationFrame(render);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      gl.deleteProgram(setup.program);
      gl.deleteBuffer(setup.buffer);
      if (setup.vertexShader) {
        gl.deleteShader(setup.vertexShader);
      }
      if (setup.fragmentShader) {
        gl.deleteShader(setup.fragmentShader);
      }
    };
  }, [mouse]);

  return (
    <canvas className="fixed inset-0 z-0 block h-full w-full" ref={canvasRef} />
  );
}
