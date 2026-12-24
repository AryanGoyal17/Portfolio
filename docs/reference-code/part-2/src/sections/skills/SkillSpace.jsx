import { useEffect, useRef, useState } from 'react';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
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

function readColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Puts each cluster's label under it, and the detection frame around the locked one. */
function placeOverlay(overlay, boxes, lockedId) {
  Object.entries(boxes).forEach(([id, box]) => {
    const label = overlay.querySelector(`[data-cluster-label="${id}"]`);
    if (label) {
      const x = (box.left + box.right) / 2;
      label.style.transform = `translate(${x}px, ${box.bottom + LABEL_GAP}px) translateX(-50%)`;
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
 * @param {() => void} [props.onFail]  WebGL is unavailable: show the static fallback instead.
 */
function SkillSpace({ lockedId, onFail }) {
  const reducedMotion = useReducedMotion();
  const { theme } = useTheme();
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const lockedRef = useRef(lockedId);
  const rotation = useRef({ x: TILT, y: REST_ANGLE });
  const drag = useRef(null);
  const [ready, setReady] = useState(false);

  // Create the scene once; resize with the panel.
  useEffect(() => {
    const root = rootRef.current;
    let scene;
    try {
      scene = createSkillScene(canvasRef.current, skillGroups, (boxes) =>
        placeOverlay(root, boxes, lockedRef.current),
      );
    } catch {
      onFail?.();
      return undefined;
    }
    sceneRef.current = scene;
    scene.setRotation(rotation.current.x, rotation.current.y);
    const observer = new ResizeObserver(([entry]) => {
      scene.setSize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(root);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the canvas exists only now
    setReady(true);
    return () => {
      observer.disconnect();
      scene.dispose();
      sceneRef.current = null;
    };
  }, [onFail]);

  // Colours come from the CSS variables, so they are read again when the theme changes.
  useEffect(() => {
    lockedRef.current = lockedId;
    sceneRef.current?.setLook(lockedId, {
      accent: readColor('--accent'),
      point: readColor('--text-muted'),
      line: readColor('--border-strong'),
    });
  }, [lockedId, theme, ready]);

  // New lock: snap the brackets and turn slightly towards the cluster.
  useEffect(() => {
    const group = skillGroups.find((item) => item.id === lockedId);
    const target = { x: TILT, y: REST_ANGLE + Math.sign(group.position[0]) * TURN };
    const apply = () => sceneRef.current?.setRotation(rotation.current.x, rotation.current.y);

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
    const snap = gsap.fromTo(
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
      snap.progress(1);
    };
  }, [lockedId, reducedMotion, ready]);

  function handlePointerDown(event) {
    if (event.pointerType !== 'mouse') return; // Touch keeps scrolling the page.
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
          className="text-mono-s text-text-secondary pointer-events-none invisible absolute top-0 left-0 whitespace-nowrap"
        >
          {group.title.toLowerCase()}
        </span>
      ))}
      <div data-cluster-frame="" className="pointer-events-none invisible absolute top-0 left-0">
        <DetectionFrame
          variant="block"
          tag={locked.title.toLowerCase()}
          confidence={0.97}
          className="size-full"
        />
      </div>
    </div>
  );
}

export default SkillSpace;
