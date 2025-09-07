'use client';

import React, {useEffect, useRef, forwardRef} from "react";
// @ts-expect-error - ogl library doesn't have TypeScript definitions
import {Renderer, Program, Mesh, Triangle} from "ogl";
import {cn} from "@/lib/common/shared/utils";

export interface NorthernLightsProps extends React.HTMLAttributes<HTMLDivElement> {
    colorStops?: [number, number, number][];
    amplitude?: number;
    blend?: number;
    enableAnimation?: boolean;
}

const vertexShader = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `#version 300 es
precision highp float;

uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
uniform float uBlend;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v){
  const vec4 C = vec4(
      0.211324865405187, 0.366025403784439,
      -0.577350269189626, 0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0)
  );

  vec3 m = max(
      0.5 - vec3(
          dot(x0, x0),
          dot(x12.xy, x12.xy),
          dot(x12.zw, x12.zw)
      ), 
      0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);

  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec3 colorRamp(vec3 colors[3], float factor) {
  factor = clamp(factor, 0.0, 1.0);
  
  if (factor <= 0.5) {
    return mix(colors[0], colors[1], factor * 2.0);
  } else {
    return mix(colors[1], colors[2], (factor - 0.5) * 2.0);
  }
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 pos = uv;
  pos.y = 1.0 - pos.y; // Flip Y coordinate
  
  float time = uTime * 0.1;
  
  // Create multiple layers of noise for aurora effect
  float noise1 = snoise(vec2(pos.x * 2.0, pos.y * 1.5 + time)) * 0.5;
  float noise2 = snoise(vec2(pos.x * 3.0, pos.y * 2.0 + time * 0.7)) * 0.3;
  float noise3 = snoise(vec2(pos.x * 1.5, pos.y * 0.8 + time * 1.3)) * 0.2;
  
  float combinedNoise = (noise1 + noise2 + noise3) * uAmplitude;
  
  // Create vertical gradient that's stronger at the top
  float verticalGradient = 1.0 - smoothstep(0.2, 0.8, pos.y);
  
  // Create wave-like patterns
  float wave = sin(pos.x * 6.28318 + time + combinedNoise) * 0.5 + 0.5;
  float intensity = wave * verticalGradient * (combinedNoise + 1.0) * 0.5;
  
  // Apply color ramp
  vec3 color = colorRamp(uColorStops, intensity);
  
  // Add some shimmer effect
  float shimmer = sin(pos.x * 20.0 + time * 2.0) * 0.1 + 0.9;
  color *= shimmer;
  
  // Create alpha based on intensity
  float alpha = intensity * uBlend;
  
  fragColor = vec4(color, alpha);
}
`;

export const NorthernLights = forwardRef<HTMLDivElement, NorthernLightsProps>(
    ({
         className,
         colorStops = [
             [0.2, 0.8, 0.4],
             [0.4, 0.6, 0.9],
             [0.8, 0.3, 0.9]
         ],
         amplitude = 1.0,
         blend = 0.8,
         enableAnimation = true,
         ...props
     }, ref) => {
        const canvasRef = useRef<HTMLCanvasElement>(null);
        const rendererRef = useRef<unknown>(null);
        const programRef = useRef<unknown>(null);
        const meshRef = useRef<unknown>(null);
        const animationRef = useRef<number>();

        useEffect(() => {
            if (!canvasRef.current) return;

            try {
                const canvas = canvasRef.current;
                const renderer = new Renderer({
                    canvas,
                    alpha: true,
                    premultipliedAlpha: false,
                });
                rendererRef.current = renderer;

                const geometry = new Triangle(renderer.gl);
                const program = new Program(renderer.gl, {
                    vertex: vertexShader,
                    fragment: fragmentShader,
                    uniforms: {
                        uTime: {value: 0},
                        uResolution: {value: [canvas.width, canvas.height]},
                        uColorStops: {value: colorStops},
                        uAmplitude: {value: amplitude},
                        uBlend: {value: blend},
                    },
                });
                programRef.current = program;

                const mesh = new Mesh(renderer.gl, {geometry, program});
                meshRef.current = mesh;

                const resize = () => {
                    const {clientWidth, clientHeight} = canvas.parentElement || canvas;
                    renderer.setSize(clientWidth, clientHeight);
                    program.uniforms.uResolution.value = [clientWidth, clientHeight];
                };

                const animate = (time: number) => {
                    if (enableAnimation) {
                        program.uniforms.uTime.value = time * 0.001;
                    }
                    renderer.render({scene: mesh});
                    animationRef.current = requestAnimationFrame(animate);
                };

                resize();
                animate(0);

                window.addEventListener('resize', resize);

                return () => {
                    window.removeEventListener('resize', resize);
                    if (animationRef.current) {
                        cancelAnimationFrame(animationRef.current);
                    }
                };
            } catch (error) {
                console.error('NorthernLights initialization error:', error);
            }
        }, [colorStops, amplitude, blend, enableAnimation]);

        return (
            <div
                ref={ref}
                className={cn(
                    "absolute inset-0 h-full w-full overflow-hidden",
                    className
                )}
                {...props}
            >
                <canvas
                    ref={canvasRef}
                    className="absolute inset-0 h-full w-full"
                    style={{width: '100%', height: '100%'}}
                />
            </div>
        );
    }
);

NorthernLights.displayName = "NorthernLights";