'use client';

/* eslint-disable react/no-unknown-property */
import * as THREE from 'three';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture, Environment, Lightformer } from '@react-three/drei';
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import { BREATH_SECONDS } from '@/content/site';

extend({ MeshLineGeometry, MeshLineMaterial });

// Preload assets via public URL strings as specified in instructions
useGLTF.preload('/lanyard/card.glb');

const BLANK_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// Woven strap texture with the name printed along it. The lanyard is two of these side by side.
function makeStrapPattern({ top, mid, bottom, text, stripe, weave }: {
  top: string; mid: string; bottom: string; text: string; stripe: string; weave: string;
}) {
  if (typeof document === 'undefined') return BLANK_PIXEL;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return BLANK_PIXEL;

  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, top);
  grad.addColorStop(0.5, mid);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 64);

  // Fine woven ribbing
  ctx.strokeStyle = 'rgba(248, 240, 229, 0.10)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 64; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  ctx.strokeStyle = weave;
  for (let x = 0; x < 1024; x += 5) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 64);
    ctx.stroke();
  }

  // Edge pinstripes
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 1, 1024, 2);
  ctx.fillRect(0, 61, 1024, 2);

  ctx.font = '600 22px sans-serif';
  ctx.fillStyle = text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textString = 'ARVIN F. BAÑES   ·   ';
  const patternWidth = 340;
  for (let x = patternWidth / 2; x < 1024 + patternWidth; x += patternWidth) {
    ctx.fillText(textString, x, 33);
  }

  return canvas.toDataURL();
}

const RED_STRAP = makeStrapPattern({
  top: '#C62B34', mid: '#A11D27', bottom: '#7A121B',
  text: '#F8F0E5', stripe: 'rgba(248, 240, 229, 0.5)', weave: 'rgba(60, 6, 12, 0.4)',
});
// ponytail: hand-tuned. How far each ribbon sits off the strap's centre line, in world units:
// half a ribbon's drawn width plus a hairline gap. Raise it if the ribbons overlap.
const RIBBON_OFFSET = 0.06;
// ponytail: hand-tuned. How much each ribbon spreads per unit of strap length above the clip,
// so the pair opens into a V like a lanyard worn round the neck. 0 hangs them side by side.
const V_SPREAD = 0.25;
// Cream text is hard to read on gold, so the gold ribbon prints in navy.
const GOLD_STRAP = makeStrapPattern({
  top: '#E0B84A', mid: '#C9A227', bottom: '#9C7A18',
  text: '#0B1F4D', stripe: 'rgba(11, 31, 77, 0.35)', weave: 'rgba(90, 64, 10, 0.3)',
});

// ponytail: hand-tuned; raise if the idle sway is invisible, lower if the card swings.
const SWAY_FORCE = 0.2;
// Yaw steering: spin speed (rad/s) per radian of error, and how fast the spin eases toward it.
const TURN_RATE = 3;
const TURN_EASE = 6;

const FRONT_UV_RECT = { x: 0, y: 0, w: 0.5, h: 0.755 };
const BACK_UV_RECT = { x: 0.5, y: 0, w: 0.5, h: 0.757 };

interface LanyardProps {
  position?: [number, number, number];
  gravity?: [number, number, number];
  fov?: number;
  transparent?: boolean;
  frontImage?: string | null;
  backImage?: string | null;
  imageFit?: 'cover' | 'contain';
  lanyardColor?: string;
  lanyardWidth?: number;
  lanyardImage?: string | null;
  quality?: 'full' | 'balanced';
  onReady?: () => void;
  /** 0 = front faces the viewer, 1 = turned 180°. Written by the hero's scroll dive. */
  turnRef?: React.MutableRefObject<number>;
  /** Drawn on the card back when there is no backImage. */
  backLines?: string[];
}

function BalancedFrameDriver({ active }: { active: boolean }) {
  const advance = useThree((state) => state.advance);
  const syntheticTimeRef = useRef(0);

  useEffect(() => {
    if (!active) return;

    let frameId = 0;
    let lastFrameTime = 0;
    const frameInterval = 1000 / 30;
    const renderFrame = (time: number) => {
      const elapsed = time - lastFrameTime;
      if (elapsed >= frameInterval) {
        lastFrameTime = time - (elapsed % frameInterval);
        syntheticTimeRef.current += frameInterval / 1000;
        advance(syntheticTimeRef.current, true);
      }
      frameId = requestAnimationFrame(renderFrame);
    };

    frameId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(frameId);
  }, [active, advance]);

  return null;
}

export default function Lanyard({
  position = [0, 0, 20],
  gravity = [0, -40, 0],
  fov = 20,
  transparent = true,
  frontImage = null,
  backImage = null,
  imageFit = 'cover',
  lanyardColor = '#ffffff',
  lanyardWidth = 0.75,
  lanyardImage = null,
  quality = 'full',
  onReady,
  turnRef,
  backLines,
}: LanyardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inViewportRef = useRef(true);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const syncActiveState = () => {
      setIsActive(inViewportRef.current && !document.hidden);
    };

    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          ([entry]) => {
            inViewportRef.current = entry.isIntersecting;
            syncActiveState();
          },
          { rootMargin: '160px 0px', threshold: 0.01 }
        )
      : null;

    observer?.observe(container);
    document.addEventListener('visibilitychange', syncActiveState);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncActiveState);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative z-0 w-full h-full min-h-[400px] flex justify-center items-center select-none"
      style={{ touchAction: quality === 'balanced' ? 'pan-y' : 'none' }}
    >
      <Canvas
        // A set rotation stops r3f aiming the camera at the origin, so an offset position
        // slides the view instead of turning it (the phone hero shifts it this way).
        camera={{ position, fov, rotation: [0, 0, 0] }}
        fallback={null}
        // Phones are 2-3x density: rendering at 1x without antialiasing made the
        // card's thin edges stair-step. Balanced mode still caps the frame rate.
        dpr={[1, 2]}
        frameloop={quality === 'balanced' ? 'never' : (isActive ? 'always' : 'never')}
        gl={{
          alpha: transparent,
          antialias: true,
          powerPreference: 'high-performance',
        }}
        performance={{ min: quality === 'balanced' ? 0.65 : 0.5, debounce: 250 }}
        style={{ touchAction: quality === 'balanced' ? 'pan-y' : 'none' }}
        onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1)}
      >
        {quality === 'balanced' && <BalancedFrameDriver active={isActive} />}
        <ambientLight intensity={Math.PI} />
        <Physics gravity={gravity} timeStep={quality === 'balanced' ? 1 / 30 : 1 / 60}>
          <Band
            frontImage={frontImage}
            backImage={backImage}
            imageFit={imageFit}
            lanyardColor={lanyardColor}
            lanyardWidth={lanyardWidth}
            lanyardImage={lanyardImage}
            quality={quality}
            onReady={onReady}
            turnRef={turnRef}
            backLines={backLines}
          />
        </Physics>
        <Environment blur={0.75} resolution={quality === 'balanced' ? 64 : 256}>
          <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}

function Band({
  frontImage = null,
  backImage = null,
  imageFit = 'cover',
  lanyardColor = '#ffffff',
  lanyardWidth = 2,
  lanyardImage = null,
  quality = 'full',
  onReady,
  turnRef,
  backLines,
}: {
  frontImage?: string | null;
  backImage?: string | null;
  imageFit?: 'cover' | 'contain';
  lanyardColor?: string;
  lanyardWidth?: number;
  lanyardImage?: string | null;
  quality?: 'full' | 'balanced';
  onReady?: () => void;
  turnRef?: React.MutableRefObject<number>;
  backLines?: string[];
}) {
  const redBandRef = useRef<THREE.Mesh>(null!);
  const goldBandRef = useRef<THREE.Mesh>(null!);
  const fixedRef = useRef<any>(null!);
  const j1 = useRef<any>(null!);
  const j2 = useRef<any>(null!);
  const j3 = useRef<any>(null!);
  const cardRef = useRef<any>(null!);

  const vec = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const ang = new THREE.Vector3();
  const dir = new THREE.Vector3();

  const segmentProps = { type: 'dynamic', canSleep: true, colliders: false, angularDamping: 2, linearDamping: 2 } as const;

  const { nodes, materials } = useGLTF('/lanyard/card.glb') as any;
  const [redStrap, goldStrap] = useTexture([lanyardImage || RED_STRAP, lanyardImage || GOLD_STRAP]);

  const frontTex = useTexture(frontImage || BLANK_PIXEL);
  const backTex = useTexture(backImage || BLANK_PIXEL);

  const cardTexture = useMemo(() => {
    const baseMap = materials.base?.map;
    if (!frontImage && !backImage && !backLines) return baseMap;

    const canvas = document.createElement('canvas');
    const sourceWidth = baseMap?.image?.width || 1024;
    const sourceHeight = baseMap?.image?.height || 1024;
    const frontTextureImage = frontTex?.image as { width?: number; height?: number } | undefined;
    const backTextureImage = backTex?.image as { width?: number; height?: number } | undefined;
    const photoMaxDimension = Math.max(
      frontTextureImage?.width || 0,
      frontTextureImage?.height || 0,
      backTextureImage?.width || 0,
      backTextureImage?.height || 0
    );
    const maxTextureSize = quality === 'balanced'
      ? 1024
      : Math.max(sourceWidth, sourceHeight, photoMaxDimension);
    const textureScale = Math.min(1, maxTextureSize / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * textureScale));
    const height = Math.max(1, Math.round(sourceHeight * textureScale));
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return baseMap;

    if (baseMap?.image) {
      ctx.drawImage(baseMap.image, 0, 0, width, height);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }

    if (frontImage && frontTex?.image) {
      const rect = {
        x: FRONT_UV_RECT.x * width,
        y: FRONT_UV_RECT.y * height,
        w: FRONT_UV_RECT.w * width,
        h: FRONT_UV_RECT.h * height,
      };
      drawSkeuomorphicCard(ctx, frontTex.image, rect, imageFit);
    }

    if (backImage && backTex?.image) {
      const rect = {
        x: BACK_UV_RECT.x * width,
        y: BACK_UV_RECT.y * height,
        w: BACK_UV_RECT.w * width,
        h: BACK_UV_RECT.h * height,
      };
      drawSkeuomorphicCard(ctx, backTex.image, rect, imageFit);
    } else if (backLines?.length) {
      drawCardBack(ctx, {
        x: BACK_UV_RECT.x * width,
        y: BACK_UV_RECT.y * height,
        w: BACK_UV_RECT.w * width,
        h: BACK_UV_RECT.h * height,
      }, backLines);
    }

    const tex = new THREE.CanvasTexture(canvas);
    // The portrait is drawn into a 2D canvas in sRGB. Marking the texture
    // accordingly prevents WebGL from washing out skin tones and highlights.
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = quality === 'balanced' ? 4 : 16;
    if (quality === 'balanced') {
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
    }
    tex.flipY = false;
    return tex;
  }, [materials.base?.map, frontImage, frontTex?.image, backImage, backTex?.image, backLines, imageFit, quality]);

  useEffect(() => {
    const baseMap = materials.base?.map;
    return () => {
      if (cardTexture && cardTexture !== baseMap) cardTexture.dispose();
    };
  }, [cardTexture, materials.base?.map]);

  useEffect(() => {
    onReady?.();
  }, [cardTexture, onReady]);

  const [curve] = useState(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3()
  ]));

  const [dragged, setDragged] = useState<THREE.Vector3 | false>(false);
  const [hovered, setHovered] = useState(false);

  // The top length sets where the card comes to rest: its top edge level with the hero name.
  useRopeJoint(fixedRef, j1, [[0, 0, 0], [0, 0, 0], 5.05]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1.35]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1.35]);
  useSphericalJoint(j3, cardRef, [[0, 0, 0], [0, 2.25, 0]]);

  // A release anywhere ends the drag: the card's own pointerup only fires while the
  // pointer is still over it, and a missed one leaves the card held and unable to turn.
  useEffect(() => {
    if (!dragged) return;
    const release = () => setDragged(false);
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    return () => {
      removeEventListener('pointerup', release);
      removeEventListener('pointercancel', release);
    };
  }, [dragged]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'grab';
      return () => { document.body.style.cursor = 'auto'; };
    }
  }, [hovered]);

  // Page-wide cursor position, so the card can turn toward the cursor anywhere on the page.
  const lookRef = useRef(0);
  const swayTime = useRef(0);
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') lookRef.current = (e.clientX / window.innerWidth) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      cardRef.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z
      });
    }

    if (fixedRef.current && j1.current && j2.current && j3.current && cardRef.current) {
      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.translation());
      curve.points[2].copy(j1.current.translation());
      curve.points[3].copy(fixedRef.current.translation());

      // Two ribbons, red on the left and gold on the right, pushed sideways off the strap's
      // centre line: together at the clip, opening into a V the further up the strap they go.
      // The curve starts at j3 (the clip), so the running length measures height above it.
      const points = curve.getPoints(quality === 'balanced' ? 16 : 32);
      let run = 0;
      const offsets = points.map((p, i) => RIBBON_OFFSET + V_SPREAD * (run += i ? p.distanceTo(points[i - 1]) : 0));
      [redBandRef, goldBandRef].forEach((ref, side) => {
        const geometry = ref.current?.geometry as any;
        if (!geometry) return;
        const sign = side === 0 ? 1 : -1;
        geometry.setPoints(points.map((p, i) => {
          curve.getTangent(i / (points.length - 1), tangent);
          // The in-plane normal of the strap; the camera looks down z, so "sideways" is x/y.
          const offset = offsets[i] * sign;
          return new THREE.Vector3(p.x - tangent.y * offset, p.y + tangent.x * offset, p.z);
        }));
      });

      // Idle sway on the shared breath, as if in a soft breeze.
      swayTime.current += delta;
      if (!dragged) {
        cardRef.current.resetForces(true);
        cardRef.current.addForce({ x: Math.sin((swayTime.current * 2 * Math.PI) / BREATH_SECONDS) * SWAY_FORCE, y: 0, z: 0 }, true);
      }

      // Steer the card's yaw toward a target: a little toward the cursor, plus a half
      // turn as the scroll dive progresses. The error is wrapped to ±π so 180° is stable.
      // The spin eases toward a speed set by the error, timed by delta, so it settles the
      // same way at 30, 60 or 120 fps; wakeUp keeps a resting card from ignoring it.
      ang.copy(cardRef.current.angvel());
      const q = cardRef.current.rotation();
      const yaw = 2 * Math.atan2(q.y, q.w);
      const look = lookRef.current * 0.35;
      const turn = (turnRef?.current ?? 0) * Math.PI;
      const error = Math.atan2(Math.sin(yaw - turn - look), Math.cos(yaw - turn - look));
      const spin = ang.y + (-error * TURN_RATE - ang.y) * (1 - Math.exp(-delta * TURN_EASE));
      cardRef.current.setAngvel({ x: ang.x, y: spin, z: ang.z }, true);
    }
  });

  redStrap.wrapS = redStrap.wrapT = goldStrap.wrapS = goldStrap.wrapT = THREE.RepeatWrapping;

  return (
    <>
      <group position={[0, 9.5, 0]}>
        <RigidBody ref={fixedRef} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          ref={cardRef}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
          enabledRotations={[true, true, true]}
        >
          <CuboidCollider args={[1.15, 1.55, 0.01]} />
          <group
            scale={3.2}
            position={[0, -1.35, -0.05]}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
            onPointerDown={(e) => {
              e.stopPropagation();
              const target = (e.nativeEvent?.target || e.target) as HTMLElement;
              if (target && typeof target.setPointerCapture === 'function') {
                try {
                  target.setPointerCapture(e.pointerId);
                } catch (_) {}
              }
              setDragged(new THREE.Vector3().copy(e.point).sub(cardRef.current.translation()));
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              const target = (e.nativeEvent?.target || e.target) as HTMLElement;
              if (target && typeof target.releasePointerCapture === 'function') {
                try {
                  target.releasePointerCapture(e.pointerId);
                } catch (_) {}
              }
              setDragged(false);
            }}
            onPointerCancel={() => setDragged(false)}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshBasicMaterial
                map={cardTexture || materials.base.map}
                map-anisotropy={quality === 'balanced' ? 4 : 16}
                toneMapped={false}
              />
            </mesh>
            {/* Single Compact Silver Hardware Clip Connector */}
            <mesh geometry={nodes.clip.geometry} position={[0, -0.08, 0]}>
              <meshStandardMaterial metalness={0.95} roughness={0.12} color="#e2e8f0" />
            </mesh>
            <mesh geometry={nodes.clamp.geometry}>
              <meshStandardMaterial metalness={0.95} roughness={0.12} color="#cbd5e1" />
            </mesh>
          </group>
        </RigidBody>
      </group>

      <mesh ref={redBandRef}>
        {/* @ts-ignore */}
        <meshLineGeometry />
        {/* @ts-ignore */}
        <meshLineMaterial
          color={lanyardColor}
          depthTest={true}
          resolution={[1000, 1000]}
          useMap={1}
          map={redStrap}
          repeat={[-3, 1]}
          lineWidth={lanyardWidth}
        />
      </mesh>
      <mesh ref={goldBandRef}>
        {/* @ts-ignore */}
        <meshLineGeometry />
        {/* @ts-ignore */}
        <meshLineMaterial
          color={lanyardColor}
          depthTest={true}
          resolution={[1000, 1000]}
          useMap={1}
          map={goldStrap}
          repeat={[-3, 1]}
          lineWidth={lanyardWidth}
        />
      </mesh>
    </>
  );
}

function drawSubImage(
  ctx: CanvasRenderingContext2D,
  img: any,
  rect: { x: number; y: number; w: number; h: number },
  fit: 'cover' | 'contain'
) {
  const imgW = img.width || img.naturalWidth;
  const imgH = img.height || img.naturalHeight;
  if (!imgW || !imgH) return;

  const imgAspect = imgW / imgH;
  const rectAspect = rect.w / rect.h;

  let sx = 0;
  let sy = 0;
  let sw = imgW;
  let sh = imgH;

  if (fit === 'cover') {
    if (imgAspect > rectAspect) {
      sw = imgH * rectAspect;
      sx = (imgW - sw) / 2;
    } else {
      sh = imgW / rectAspect;
      sy = Math.max(0, (imgH - sh) * 0.15);
    }
  }

  ctx.drawImage(img, sx, sy, sw, sh, rect.x, rect.y, rect.w, rect.h);
}

function cssFont(variable: string, fallback: string) {
  const family = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return family || fallback;
}

function drawSkeuomorphicCard(
  ctx: CanvasRenderingContext2D,
  img: any,
  rect: { x: number; y: number; w: number; h: number },
  fit: 'cover' | 'contain'
) {
  // Card body: warm white PVC with a barely visible gloss.
  const cardGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  cardGrad.addColorStop(0, '#FFFDF9');
  cardGrad.addColorStop(1, '#F4ECE0');
  ctx.fillStyle = cardGrad;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  const borderSide = 32;
  const borderTop = 76;
  const borderBottom = 92;
  const photoRect = {
    x: rect.x + borderSide,
    y: rect.y + borderTop,
    w: rect.w - borderSide * 2,
    h: rect.h - borderTop - borderBottom,
  };

  ctx.fillStyle = '#082052';
  ctx.fillRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
  drawSubImage(ctx, img, photoRect, fit);

  // Soft light sheen across the laminated photo
  const sheenGrad = ctx.createLinearGradient(photoRect.x, photoRect.y, photoRect.x + photoRect.w * 0.85, photoRect.y + photoRect.h * 0.85);
  sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
  sheenGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
  sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);

  ctx.strokeStyle = 'rgba(8, 32, 82, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);

  const sans = cssFont('--font-sans', 'sans-serif');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#082052';
  ctx.font = `600 13px ${sans}`;
  ctx.fillText('ARVIN F. BAÑES', photoRect.x + 2, rect.y + rect.h - 60);
  ctx.font = `500 9px ${sans}`;
  ctx.fillStyle = 'rgba(8, 32, 82, 0.62)';
  ctx.fillText('AI-POWERED WEB & MOBILE APPS', photoRect.x + 2, rect.y + rect.h - 42);
  ctx.fillText('ILOILO, PH', photoRect.x + 2, rect.y + rect.h - 28);

  drawSlotAndEdge(ctx, rect, 'rgba(8, 32, 82, 0.15)');
}

/** Navy card back with wrapped display text in cream. */
function drawCardBack(
  ctx: CanvasRenderingContext2D,
  rect: { x: number; y: number; w: number; h: number },
  lines: string[]
) {
  ctx.fillStyle = '#082052';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  const cx = rect.x + rect.w / 2;
  const maxWidth = rect.w - 96;
  const fontSize = Math.round(rect.w / 13);
  ctx.font = `${fontSize}px ${cssFont('--font-display', 'Impact, sans-serif')}`;
  ctx.fillStyle = '#F8F0E5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const wrapped: string[] = [];
  for (const line of lines) {
    let current = '';
    for (const word of line.split(' ')) {
      const next = current ? `${current} ${word}` : word;
      if (current && ctx.measureText(next).width > maxWidth) {
        wrapped.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) wrapped.push(current);
  }

  const lineHeight = fontSize * 1.2;
  const top = rect.y + rect.h / 2 - ((wrapped.length - 1) * lineHeight) / 2 + 24;
  wrapped.forEach((text, i) => ctx.fillText(text, cx, top + i * lineHeight));

  drawSlotAndEdge(ctx, rect, 'rgba(248, 240, 229, 0.25)');
}

function drawSlotAndEdge(ctx: CanvasRenderingContext2D, rect: { x: number; y: number; w: number; h: number }, edge: string) {
  const slotW = 54;
  const slotH = 12;
  const slotX = rect.x + (rect.w - slotW) / 2;
  const slotY = rect.y + 18;
  ctx.fillStyle = '#05163A';
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(slotX, slotY, slotW, slotH, 6);
  } else {
    ctx.rect(slotX, slotY, slotW, slotH);
  }
  ctx.fill();

  ctx.strokeStyle = edge;
  ctx.lineWidth = 4;
  ctx.strokeRect(rect.x + 4, rect.y + 4, rect.w - 8, rect.h - 8);
}
