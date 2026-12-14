import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { KEYBOARD_ROWS, RGB_PALETTES } from '../data/keyboardLayout';
import type { Language, RgbMode, RgbPaletteId, ThemeMode } from '../types';

interface MechanicalKeyboard3DProps {
  language: Language;
  theme: ThemeMode;
  pressedCodes: Set<string>;
  errorCode: string | null;
  targetMainCode: string | null;
  targetShiftCode: string | null;
  rgbMode: RgbMode;
  rgbPalette: RgbPaletteId;
  rgbBrightness: number;
}

type CameraPreset = 'ergonomic' | 'top' | 'side';

const PRESET_POSITIONS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  ergonomic: { pos: [0, 7.6, 8.2], target: [0, 0.3, 0.2] },
  top: { pos: [0, 11.4, 1.4], target: [0, 0.2, 0] },
  side: { pos: [7.8, 4.6, 5.8], target: [0, 0.3, 0] },
};

function createKeycapTexture(
  primary: string,
  secondary: string | undefined,
  isModifier: boolean,
  isDark: boolean,
  isHoming: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isModifier
      ? isDark
        ? '#1a202e'
        : '#d5dbe5'
      : isDark
        ? '#242b3d'
        : '#f8fafc';
    ctx.fillRect(0, 0, 128, 128);

    // Subtle keycap dish rim
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 112, 112);

    ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
    ctx.textBaseline = 'top';
    ctx.font = isModifier
      ? '600 22px "JetBrains Mono", monospace'
      : '700 34px "JetBrains Mono", monospace';
    ctx.fillText(primary, 18, 18);

    if (secondary) {
      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText(secondary, 18, 76);
    }

    if (isHoming) {
      ctx.fillStyle = isDark ? '#cbd5e1' : '#475569';
      ctx.fillRect(46, 102, 36, 5);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export const MechanicalKeyboard3D: React.FC<MechanicalKeyboard3DProps> = ({
  language,
  theme,
  pressedCodes,
  errorCode,
  targetMainCode,
  targetShiftCode,
  rgbMode,
  rgbPalette,
  rgbBrightness,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('ergonomic');
  const [webglError, setWebglError] = useState(false);

  // Live refs so React UI updates never tear down the WebGL context
  const liveStateRef = useRef({
    pressedCodes,
    errorCode,
    targetMainCode,
    targetShiftCode,
    rgbMode,
    rgbPalette,
    rgbBrightness,
    theme,
    language,
    preset: cameraPreset,
  });

  liveStateRef.current = {
    pressedCodes,
    errorCode,
    targetMainCode,
    targetShiftCode,
    rgbMode,
    rgbPalette,
    rgbBrightness,
    theme,
    language,
    preset: cameraPreset,
  };

  const presetDirtyRef = useRef(false);
  const keyMeshMapRef = useRef<
    Map<
      string,
      {
        mesh: THREE.Mesh;
        ledMat: THREE.MeshStandardMaterial;
        topMat: THREE.MeshStandardMaterial;
        baseY: number;
        colIndex: number;
        isModifier: boolean;
        primary: string;
        secondary?: string;
        isHoming: boolean;
      }
    >
  >(new Map());

  const rebuildTexturesRef = useRef<((lang: Language, t: ThemeMode, maxAniso: number) => void) | null>(null);

  useEffect(() => {
    presetDirtyRef.current = true;
  }, [cameraPreset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 360;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const bgHex = liveStateRef.current.theme === 'dark' ? 0x0b0f17 : 0xe9edf3;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.022);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(...PRESET_POSITIONS.ergonomic.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...PRESET_POSITIONS.ergonomic.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 6.5;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minPolarAngle = 0.12;
    controls.addEventListener('start', () => {
      presetDirtyRef.current = false;
    });

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1db, 1.85);
    keyLight.position.set(6, 12, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
    rimLight.position.set(-7, 5, -7);
    scene.add(rimLight);

    // Contact grounding shadow plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 25, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0,0,0,0.48)');
      grad.addColorStop(0.6, 'rgba(0,0,0,0.18)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const contactTex = new THREE.CanvasTexture(shadowCanvas);
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(16.8, 7.2),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      }),
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.02;
    scene.add(contactPlane);

    // Composite 65% Mechanical Keyboard Group
    const keyboardGroup = new THREE.Group();
    keyboardGroup.rotation.x = 0.085; // 5-degree ergonomic typing angle
    keyboardGroup.position.y = 0.48;
    scene.add(keyboardGroup);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x222938,
      metalness: 0.82,
      roughness: 0.28,
    });
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x10141d,
      metalness: 0.45,
      roughness: 0.65,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a459,
      metalness: 0.92,
      roughness: 0.2,
    });

    // 1. Base CNC aluminum body
    const baseBody = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.56, 5.1), chassisMat);
    baseBody.position.y = 0.0;
    baseBody.castShadow = true;
    baseBody.receiveShadow = true;
    keyboardGroup.add(baseBody);

    // 2. Brass rear accent weight strip
    const brassAccent = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.14, 0.18), brassMat);
    brassAccent.position.set(0, 0.24, -2.52);
    keyboardGroup.add(brassAccent);

    // 3. Recessed switch plate
    const switchPlate = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.08, 4.55), plateMat);
    switchPlate.position.y = 0.28;
    switchPlate.receiveShadow = true;
    keyboardGroup.add(switchPlate);

    // 4. Outer bezel rails (left, right, front, back)
    const railSideGeo = new THREE.BoxGeometry(0.32, 0.26, 5.1);
    const leftRail = new THREE.Mesh(railSideGeo, chassisMat);
    leftRail.position.set(-6.74, 0.34, 0);
    const rightRail = new THREE.Mesh(railSideGeo, chassisMat);
    rightRail.position.set(6.74, 0.34, 0);
    const railFBGeo = new THREE.BoxGeometry(13.8, 0.26, 0.28);
    const frontRail = new THREE.Mesh(railFBGeo, chassisMat);
    frontRail.position.set(0, 0.34, 2.41);
    const backRail = new THREE.Mesh(railFBGeo, chassisMat);
    backRail.position.set(0, 0.34, -2.41);
    keyboardGroup.add(leftRail, rightRail, frontRail, backRail);

    // 5. Keycaps + per-key LED pads
    const unitSize = 0.85;
    const gap = 0.06;
    const rowSpacing = 0.88;
    const startZ = -1.76;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      contactTex,
      chassisMat,
      plateMat,
      brassMat,
    ];

    const keyMap = new Map<
      string,
      {
        mesh: THREE.Mesh;
        ledMat: THREE.MeshStandardMaterial;
        topMat: THREE.MeshStandardMaterial;
        baseY: number;
        colIndex: number;
        isModifier: boolean;
        primary: string;
        secondary?: string;
        isHoming: boolean;
      }
    >();

    KEYBOARD_ROWS.forEach((row, rIdx) => {
      const totalUnits = row.reduce((acc, k) => acc + k.widthU, 0);
      const totalWidth = totalUnits * unitSize + (row.length - 1) * gap;
      let cursorX = -totalWidth / 2;
      const z = startZ + rIdx * rowSpacing;

      row.forEach((kDef, cIdx) => {
        const w = kDef.widthU * unitSize + (kDef.widthU - 1) * gap;
        const d = 0.78;
        const h = 0.34;
        const centerX = cursorX + w / 2;
        cursorX += w + gap;

        const keyGeo = new THREE.BoxGeometry(w, h, d);
        disposables.push(keyGeo);

        const sideMat = new THREE.MeshStandardMaterial({
          color: kDef.isModifier ? 0x181e2b : 0x202737,
          roughness: 0.48,
          metalness: 0.08,
        });
        const topTex = createKeycapTexture(
          kDef.label,
          kDef.shiftLabel,
          Boolean(kDef.isModifier),
          liveStateRef.current.theme === 'dark',
          kDef.code === 'KeyF' || kDef.code === 'KeyJ',
        );
        topTex.anisotropy = maxAniso;
        const topMat = new THREE.MeshStandardMaterial({
          map: topTex,
          roughness: 0.42,
          metalness: 0.05,
        });
        disposables.push(sideMat, topMat, topTex);

        // BoxGeometry material order: +x, -x, +y (top), -y, +z, -z
        const keyMesh = new THREE.Mesh(keyGeo, [
          sideMat,
          sideMat,
          topMat,
          sideMat,
          sideMat,
          sideMat,
        ]);
        const baseY = 0.52;
        keyMesh.position.set(centerX, baseY, z);
        keyMesh.castShadow = true;
        keyMesh.receiveShadow = true;
        keyboardGroup.add(keyMesh);

        // Per-key LED diffuser pad beneath keycap
        const ledGeo = new THREE.PlaneGeometry(w * 0.78, d * 0.78);
        const ledMat = new THREE.MeshStandardMaterial({
          color: 0x111827,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.4,
          roughness: 0.3,
        });
        const ledMesh = new THREE.Mesh(ledGeo, ledMat);
        ledMesh.rotation.x = -Math.PI / 2;
        ledMesh.position.set(centerX, 0.33, z);
        keyboardGroup.add(ledMesh);
        disposables.push(ledGeo, ledMat);

        keyMap.set(kDef.code, {
          mesh: keyMesh,
          ledMat,
          topMat,
          baseY,
          colIndex: cIdx,
          isModifier: Boolean(kDef.isModifier),
          primary: kDef.label,
          secondary: kDef.shiftLabel,
          isHoming: kDef.code === 'KeyF' || kDef.code === 'KeyJ',
        });
      });
    });

    keyMeshMapRef.current = keyMap;

    rebuildTexturesRef.current = (lang: Language, currentTheme: ThemeMode, aniso: number) => {
      const dark = currentTheme === 'dark';
      chassisMat.color.setHex(dark ? 0x222938 : 0xcbd5e1);
      plateMat.color.setHex(dark ? 0x10141d : 0x94a3b8);
      const nextBg = dark ? 0x0b0f17 : 0xe9edf3;
      scene.background = new THREE.Color(nextBg);
      scene.fog = new THREE.FogExp2(nextBg, 0.022);

      KEYBOARD_ROWS.forEach((row) => {
        row.forEach((kDef) => {
          const item = keyMap.get(kDef.code);
          if (!item) return;
          const primary = lang === 'ru' && kDef.ruLabel ? kDef.ruLabel : kDef.label;
          const secondary =
            lang === 'ru'
              ? kDef.ruShiftLabel ?? (kDef.ruLabel && !kDef.isModifier ? kDef.label : undefined)
              : kDef.shiftLabel;
          const nextTex = createKeycapTexture(
            primary,
            secondary,
            Boolean(kDef.isModifier),
            dark,
            kDef.code === 'KeyF' || kDef.code === 'KeyJ',
          );
          nextTex.anisotropy = aniso;
          const oldTex = item.topMat.map;
          item.topMat.map = nextTex;
          item.topMat.needsUpdate = true;
          oldTex?.dispose();
          disposables.push(nextTex);
        });
      });
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    const _targetPos = new THREE.Vector3();
    const _targetLook = new THREE.Vector3();
    const _colorA = new THREE.Color();
    const _colorB = new THREE.Color();
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function animate() {
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = liveStateRef.current;
      const palette = RGB_PALETTES[s.rgbPalette];
      const bright = Math.max(0.1, s.rgbBrightness / 100);

      // Smooth camera preset transitions
      if (presetDirtyRef.current) {
        const p = PRESET_POSITIONS[s.preset];
        _targetPos.set(...p.pos);
        _targetLook.set(...p.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 6, dt);
        if (camera.position.distanceTo(_targetPos) < 0.03) {
          presetDirtyRef.current = false;
        }
      }
      controls.update();

      // Update keycaps travel & RGB LEDs
      _colorA.set(palette.primary);
      _colorB.set(palette.secondary);

      keyMap.forEach((item, code) => {
        const isPressed = s.pressedCodes.has(code);
        const isErr = s.errorCode === code;
        const isTarget = s.targetMainCode === code || s.targetShiftCode === code;

        const targetY = isPressed ? item.baseY - 0.14 : item.baseY;
        item.mesh.position.y = THREE.MathUtils.damp(item.mesh.position.y, targetY, 28, dt);

        if (isErr) {
          item.ledMat.emissive.setHex(0xef4444);
          item.ledMat.emissiveIntensity = 2.4;
          item.topMat.emissive.setHex(0xef4444);
          item.topMat.emissiveIntensity = 0.25;
        } else if (isTarget) {
          item.ledMat.emissive.copy(_colorA);
          item.ledMat.emissiveIntensity = 1.9 + 0.5 * Math.sin(elapsed * 5);
          item.topMat.emissive.copy(_colorA);
          item.topMat.emissiveIntensity = 0.18;
        } else {
          item.topMat.emissiveIntensity = THREE.MathUtils.damp(item.topMat.emissiveIntensity, 0, 12, dt);

          if (s.rgbMode === 'off') {
            item.ledMat.emissiveIntensity = 0;
          } else if (s.rgbMode === 'reactive') {
            const goal = isPressed ? 2.4 * bright : 0.08 * bright;
            item.ledMat.emissive.copy(_colorA);
            item.ledMat.emissiveIntensity = THREE.MathUtils.damp(
              item.ledMat.emissiveIntensity,
              goal,
              isPressed ? 30 : 8,
              dt,
            );
          } else if (s.rgbMode === 'static') {
            item.ledMat.emissive.copy(_colorA);
            item.ledMat.emissiveIntensity = 0.85 * bright;
          } else if (s.rgbMode === 'breathing') {
            const breath = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(elapsed * 2.2));
            item.ledMat.emissive.copy(_colorA);
            item.ledMat.emissiveIntensity = 1.15 * bright * breath;
          } else {
            // wave
            if (s.rgbPalette === 'spectrum') {
              const hue = ((elapsed * 0.22 + item.colIndex * 0.055) % 1 + 1) % 1;
              item.ledMat.emissive.setHSL(hue, 0.85, 0.52);
              item.ledMat.emissiveIntensity = 1.1 * bright;
            } else {
              const wave = 0.5 + 0.5 * Math.sin(elapsed * 3.0 - item.colIndex * 0.42);
              item.ledMat.emissive.copy(_colorA).lerp(_colorB, wave);
              item.ledMat.emissiveIntensity = (0.45 + 0.85 * wave) * bright;
            }
          }
        }
      });

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        frameId = requestAnimationFrame(animate);
      }
    }

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    rebuildTexturesRef.current?.(language, theme, 4);
  }, [language, theme]);

  if (webglError) {
    return (
      <div className="flex h-[320px] items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-sm text-slate-600 dark:text-slate-300">
        3D WebGL konteksti vaqtincha mavjud emas. 2D mexanik klaviaturadan foydalanishingiz mumkin.
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-[980px] overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-800 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.3)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)]">
      <div ref={containerRef} className="h-[290px] sm:h-[360px] w-full cursor-grab active:cursor-grabbing" />

      {/* Bottom Camera Control Bar (no backdrop-blur over WebGL) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 bg-slate-100/95 dark:bg-[#111622] px-3 py-2 text-xs">
        <span className="text-slate-600 dark:text-slate-400">
          3D Sahna · Sichqoncha bilan aylantiring
        </span>
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'ergonomic', label: 'Standart' },
              { id: 'top', label: 'Yuqoridan' },
              { id: 'side', label: 'Yon burchak' },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setCameraPreset(preset.id)}
              className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors cursor-pointer ${
                cameraPreset === preset.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
