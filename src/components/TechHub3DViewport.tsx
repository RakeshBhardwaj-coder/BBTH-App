import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Layers, Pause, Play, RotateCcw } from 'lucide-react';
import {
  buildStudioScene,
  type StudioSceneVariant,
} from '../three/buildStudioScenes';
import { ResilientImage } from './ResilientImage';

interface TechHub3DViewportProps {
  variant: StudioSceneVariant;
  fallbackSrc: string;
  fallbackAlt: string;
  label: string;
  className?: string;
}

const _targetVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function TechHub3DViewport({
  variant,
  fallbackSrc,
  fallbackAlt,
  label,
  className = '',
}: TechHub3DViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<'3d' | 'photo'>('3d');
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [exploded, setExploded] = useState(false);

  const autoRotateRef = useRef(autoRotate);
  const explodedRef = useRef(exploded);
  const resetCameraFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAutoRotate(false);
    }
  }, []);

  useEffect(() => {
    if (mode !== '3d') return;
    const mountEl = mountRef.current;
    const wrapperEl = containerRef.current;
    if (!mountEl || !wrapperEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialW = Math.max(mountEl.clientWidth, 320);
    const initialH = Math.max(mountEl.clientHeight, 260);
    renderer.setSize(initialW, initialH);
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const bgColor = variant === 'gamezone' ? 0x090d16 : 0x0f172a;
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, initialW / initialH, 0.1, 80);

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.9);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const built = buildStudioScene(variant, maxAnisotropy, isSoftwareGl);
    scene.add(built.root);

    camera.position.copy(built.defaultCameraPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(built.defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    let resettingCamera = false;
    resetCameraFnRef.current = () => {
      resettingCamera = true;
    };

    const handleControlStart = () => {
      resettingCamera = false;
    };
    controls.addEventListener('start', handleControlStart);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 100);
        const h = Math.max(Math.floor(entry.contentRect.height), 100);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(mountEl);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(wrapperEl);

    let frameId = 0;
    let disposed = false;
    let explodeAlpha = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.elapsedTime;

      if (isVisible) {
        // Gentle idle turntable rotation
        if (autoRotateRef.current && !isSoftwareGl) {
          built.root.rotation.y += delta * 0.22;
        }

        // Spin PC fans & energy rings
        for (let i = 0; i < built.fans.length; i++) {
          built.fans[i].rotation.z += delta * 3.8;
        }

        // Gentle floating elements (GameZone island & crystal)
        for (let i = 0; i < built.floaters.length; i++) {
          const item = built.floaters[i];
          item.object.position.y =
            item.baseY + Math.sin(elapsed * item.speed) * item.amp;
        }

        // Smooth exponential damping for Explode View
        const targetExplode = explodedRef.current ? 1 : 0;
        explodeAlpha = THREE.MathUtils.damp(explodeAlpha, targetExplode, 6, delta);
        for (let i = 0; i < built.explodeTargets.length; i++) {
          const target = built.explodeTargets[i];
          _targetVec
            .copy(target.basePos)
            .addScaledVector(target.offset, explodeAlpha);
          target.object.position.copy(_targetVec);
        }

        // Smooth camera reset damping
        if (resettingCamera) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            built.defaultCameraPos.x,
            6,
            delta
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            built.defaultCameraPos.y,
            6,
            delta
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            built.defaultCameraPos.z,
            6,
            delta
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            built.defaultTarget.x,
            6,
            delta
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            built.defaultTarget.y,
            6,
            delta
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            built.defaultTarget.z,
            6,
            delta
          );
          built.root.rotation.y = THREE.MathUtils.damp(
            built.root.rotation.y,
            0,
            6,
            delta
          );
          if (camera.position.distanceTo(built.defaultCameraPos) < 0.03) {
            resettingCamera = false;
          }
        }

        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      built.disposables.geometries.forEach((g) => g.dispose());
      built.disposables.materials.forEach((m) => m.dispose());
      built.disposables.textures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
    };
  }, [mode, variant]);

  if (webglUnavailable || mode === 'photo') {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-slate-900 ${className}`}>
        <ResilientImage
          src={fallbackSrc}
          alt={fallbackAlt}
          className="w-full h-full object-cover"
        />
        {!webglUnavailable && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/90 border border-slate-700 text-xs text-slate-100">
            <span className="font-mono text-slate-300 whitespace-nowrap">{label}</span>
            <button
              type="button"
              onClick={() => setMode('3d')}
              className="px-2.5 py-1 rounded bg-blue-700 hover:bg-blue-600 text-white font-semibold whitespace-nowrap transition-colors"
            >
              Switch to 3D
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden bg-slate-950 select-none ${className}`}
    >
      {/* Dedicated isolated WebGL mount node */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D view of ${label}`}
      />

      {/* Minimal top-left label */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-800 text-[11px] font-mono text-slate-300">
        3D Interactive · Drag to Orbit · Scroll to Zoom
      </div>

      {/* Compact solid bottom dock (no backdrop-blur over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-slate-800 text-xs text-slate-200 max-w-[94%] overflow-x-auto">
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:bg-slate-800 text-slate-100 font-medium whitespace-nowrap shrink-0 transition-colors"
          title={autoRotate ? 'Pause rotation' : 'Resume rotation'}
        >
          {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{autoRotate ? 'Pause' : 'Orbit'}</span>
        </button>

        <button
          type="button"
          onClick={() => setExploded((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded font-medium whitespace-nowrap shrink-0 transition-colors ${
            exploded
              ? 'bg-blue-700 text-white'
              : 'hover:bg-slate-800 text-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{exploded ? 'Assemble' : 'Explode'}</span>
        </button>

        <button
          type="button"
          onClick={() => resetCameraFnRef.current?.()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:bg-slate-800 text-slate-100 font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>

        <span className="h-4 w-px bg-slate-800 shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setMode('photo')}
          className="px-2.5 py-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          Photo
        </button>
      </div>
    </div>
  );
}
