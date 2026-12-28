import { useLayoutEffect, useRef, useState } from 'react';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import { site } from '@/data/site.js';
import { skillGroups } from '@/data/skills.js';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { useTheme } from '@/hooks/useTheme.js';
import { gsap } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';
import { createSkillScene } from '@/sections/skills/createSkillScene.js';

const TILT = 0.32;
const REST_ANGLE = 0.45;
/** How far the cube turns towards the locked cluster, in radians. */
const TURN = 0.18;
const DRAG_SPEED = 0.006;
/** Padding between the points and the detection frame, and above a label, in px. */
const FRAME_PADDING = 12;
const LABEL_GAP = 8;

/** The scene's colours, from the CSS variables of the current theme. */
function readColors() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name) => styles.getPropertyValue(name).trim();
  return { accent: read('--accent'), point: read('--text-muted'), line: read('--border-strong') };
}

function isUpper(id) {
  return skillGroups.find((group) => group.id === id).position[1] > 0;
}

/**
 * Puts each cluster's label under it, and the detection frame around the locked one. While a
 * lower cluster is locked, its tag needs the space between the two rows, so the labels of the
 * upper row move above their clusters (as in StaticSkillSpace).
 */
function placeOverlay(overlay, boxes, lockedId) {
  Object.entries(boxes).forEach(([id, box]) => {
    const label = overlay.querySelector(`[data-cluster-label="${id}"]`);
    if (label) {
      const x = (box.left + box.right) / 2;
      const above = isUpper(id) && !isUpper(lockedId);
      label.style.transform = above
        ? `translate(${x}px, ${box.top - LABEL_GAP}px) translate(-50%, -100%)`
        : `translate(${x}px, ${box.bottom + LABEL_GAP}px) translateX(-50%)`;
      label.style.visibility = id === lockedId ? 'hidden' : 'visible';
    }
  });
  const box = boxes[lockedId];
  const { style } = overlay.querySelector('[data-cluster-frame]');
  style.transform = `translate(${box.left - FRAME_PADDING}px, ${box.top - FRAME_PADDING}px)`;
  style.width = `${box.right - box.left + FRAME_PADDING * 2}px`;
  style.height = `${box.bottom - box.top + FRAME_PADDING * 2}px`;
  style.visibility = 'visible';

  // Near the right edge the tag slides left, so it is never cut off.
  const frame = overlay.querySelector('[data-cluster-frame] .detect-frame');
  const tag = frame.querySelector('.detect-frame__tag');
  const overflow = box.left - FRAME_PADDING + tag.offsetWidth + LABEL_GAP - overlay.clientWidth;
  frame.style.setProperty('--df-tag-inset', `${-Math.max(0, overflow)}px`);
}

/**
 * 3D "skill space": one point cluster per skill group inside a wireframe cube. The locked
 * group is accent-coloured and framed. Dragging with a mouse turns the cube. Decorative
 * (aria-hidden): the skill cards beside it hold all the information. Lazy-loaded by Skills.jsx.
 *
 * @param {object} props
 * @param {string} props.lockedId     Id of the highlighted group in skills.js.
 * @param {() => void} [props.onReady] The first frame is drawn: the static picture can go.
 * @param {() => void} [props.onFail]  WebGL is unavailable: show the static fallback instead.
 *   Keep both callbacks stable; a new one creates the scene again.
 */
function SkillSpace({ lockedId, onReady, onFail }) {
  const reducedMotion = useReducedMotion();
  const { theme } = useTheme();
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const lockedRef = useRef(lockedId);
  const snappedId = useRef(lockedId);
  // Starts at the angle StaticSkillSpace is drawn at, so nothing jumps when this replaces it.
  const rotation = useRef({ x: TILT, y: REST_ANGLE + TURN });
  const drag = useRef(null);
  // The scene once its shaders are built. Until then nothing is drawn and the canvas is empty.
  const [preparedScene, setPreparedScene] = useState(null);

  // Create the scene once.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    let disposed = false;
    let scene;
    try {
      scene = createSkillScene(canvas, skillGroups, (boxes) =>
        placeOverlay(root, boxes, lockedRef.current),
      );
    } catch {
      onFail?.();
      return undefined;
    }
    sceneRef.current = scene;
    scene.setRotation(rotation.current.x, rotation.current.y);
    scene.setLook(lockedRef.current, readColors);
    scene.prepare().then(() => {
      if (!disposed) setPreparedScene(scene);
    });

    // The browser can take the context back (common on phones); the canvas is then empty.
    const handleContextLost = () => onFail?.();
    canvas.addEventListener('webglcontextlost', handleContextLost);
    return () => {
      disposed = true;
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      scene.dispose();
      sceneRef.current = null;
    };
  }, [onFail]);

  // Draw the first frame; resize with the panel. A layout effect, so the frame is drawn and the
  // static picture removed before the browser paints: never both, never neither.
  useLayoutEffect(() => {
    if (!preparedScene) return undefined;
    const root = rootRef.current;
    const { width, height } = root.getBoundingClientRect();
    preparedScene.setSize(width, height);
    onReady?.();
    const observer = new ResizeObserver(([entry]) => {
      preparedScene.setSize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [preparedScene, onReady]);

  // Colours come from the CSS variables, so they are read again when the theme changes.
  useLayoutEffect(() => {
    lockedRef.current = lockedId;
    sceneRef.current?.setLook(lockedId, readColors);
  }, [lockedId, theme]);

  // New lock: snap the brackets and turn slightly towards the cluster.
  useLayoutEffect(() => {
    const group = skillGroups.find((item) => item.id === lockedId);
    const target = { x: TILT, y: REST_ANGLE + Math.sign(group.position[0]) * TURN };
    const apply = () => sceneRef.current?.setRotation(rotation.current.x, rotation.current.y);
    const isNewLock = snappedId.current !== lockedId;
    snappedId.current = lockedId;

    if (reducedMotion) {
      Object.assign(rotation.current, target);
      apply();
      return undefined;
    }
    const turn = gsap.to(rotation.current, {
      ...target,
      duration: DUR.slow,
      ease: EASE.standard,
      onUpdate: apply,
    });
    const snap =
      isNewLock &&
      gsap.fromTo(
        rootRef.current.querySelector('[data-cluster-frame] .detect-frame__brackets'),
        { opacity: 0, scale: 1.15 },
        {
          opacity: 1,
          scale: 1,
          duration: DUR.fast,
          ease: EASE.snap,
          clearProps: 'opacity,transform',
        },
      );
    return () => {
      turn.kill();
      if (snap) snap.progress(1);
    };
  }, [lockedId, reducedMotion]);

  function handlePointerDown(event) {
    // Touch keeps scrolling the page; the right button opens the context menu.
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    gsap.killTweensOf(rotation.current);
    drag.current = { x: event.clientX, y: rotation.current.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!drag.current) return;
    rotation.current.y = drag.current.y + (event.clientX - drag.current.x) * DRAG_SPEED;
    sceneRef.current?.setRotation(rotation.current.x, rotation.current.y);
  }

  function handlePointerUp() {
    drag.current = null;
  }

  const locked = skillGroups.find((group) => group.id === lockedId);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="absolute inset-0 cursor-grab overflow-hidden rounded-lg select-none active:cursor-grabbing"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <canvas ref={canvasRef} className="block size-full" />
      {skillGroups.map((group) => (
        <span
          key={group.id}
          data-cluster-label={group.id}
          className="pointer-events-none invisible absolute top-0 left-0 text-detect-tag font-normal whitespace-nowrap text-text-secondary sm:text-mono-s"
        >
          {group.title.toLowerCase()}
        </span>
      ))}
      <div data-cluster-frame="" className="pointer-events-none invisible absolute top-0 left-0">
        <DetectionFrame
          variant="block"
          tag={locked.title.toLowerCase()}
          confidence={site.skills.confidence}
          className="size-full"
        />
      </div>
    </div>
  );
}

export default SkillSpace;
