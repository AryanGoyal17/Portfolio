// Plain three.js scene for the skill space (no React). Imports only what it uses, so the
// lazy chunk stays about half the size of a React Three Fiber version.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { createCluster } from '@/sections/skills/clusters.js';

const BOX = [2.8, 2, 2.2];
const FOV = 42;
/** Camera distance; on narrow panels it moves back so the cube always fits the width. */
const DISTANCE = 5.7;
const FIT_ASPECT = 1.15;
const MAX_PIXEL_RATIO = 2;
const DOT = { size: 0.07, lockedSize: 0.085, opacity: 0.6 };

/** Round dot sprite, so points are circles instead of squares. */
function createDotTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.beginPath();
  context.arc(32, 32, 30, 0, Math.PI * 2);
  context.fill();
  return new CanvasTexture(canvas);
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ id: string, position: number[] }[]} groups
 * @param {(boxes: Record<string, {left: number, top: number, right: number, bottom: number}>) => void} onRender
 *   Called after every render with each cluster's bounds in CSS px, to place the DOM labels.
 * Throws if WebGL is unavailable; the caller then keeps the static fallback.
 */
export function createSkillScene(canvas, groups, onRender) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 20);
  const cube = new Group();
  scene.add(cube);

  const solid = new BoxGeometry(...BOX);
  const boxGeometry = new EdgesGeometry(solid);
  solid.dispose();
  const lineMaterial = new LineBasicMaterial();
  cube.add(new LineSegments(boxGeometry, lineMaterial));

  const dot = createDotTexture();
  const clusters = groups.map((group, index) => {
    const positions = createCluster(group.position, 101 + index * 17);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    const material = new PointsMaterial({ map: dot, transparent: true, depthWrite: false });
    cube.add(new Points(geometry, material));
    return { id: group.id, positions, geometry, material };
  });

  const size = { width: 0, height: 0 };
  const point = new Vector3();
  let frame = 0;
  let nextLook = null;

  function boundsOf(positions) {
    const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    for (let i = 0; i < positions.length; i += 3) {
      point.fromArray(positions, i).applyMatrix4(cube.matrixWorld).project(camera);
      const x = ((point.x + 1) / 2) * size.width;
      const y = ((1 - point.y) / 2) * size.height;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
    return box;
  }

  function applyLook({ lockedId, readColors }) {
    const colors = readColors();
    lineMaterial.color = new Color(colors.line);
    clusters.forEach(({ id, material }) => {
      const locked = id === lockedId;
      material.color = new Color(locked ? colors.accent : colors.point);
      material.opacity = locked ? 1 : DOT.opacity;
      material.size = locked ? DOT.lockedSize : DOT.size;
    });
  }

  function draw() {
    frame = 0;
    if (!size.width) return; // Not measured yet: setSize draws the first frame.
    if (nextLook) applyLook(nextLook);
    nextLook = null;
    renderer.render(scene, camera);
    onRender(Object.fromEntries(clusters.map(({ id, positions }) => [id, boundsOf(positions)])));
  }

  /** Draws at most once per frame, and only when something changed: there is no idle loop. */
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  return {
    /**
     * Builds the shaders in the background; wait for it before the first setSize. Drawing
     * without them makes the browser build them at once, which freezes scrolling on the page.
     * @returns {Promise<unknown>}
     */
    prepare: () => renderer.compileAsync(scene, camera),
    setRotation(x, y) {
      if (cube.rotation.x === x && cube.rotation.y === y) return;
      cube.rotation.set(x, y, 0);
      requestDraw();
    },
    /** Draws at once: resizing empties the canvas, which would show as a flash until then. */
    setSize(width, height) {
      if (!width || !height || (width === size.width && height === size.height)) return;
      Object.assign(size, { width, height });
      camera.aspect = width / height;
      camera.position.z = DISTANCE * Math.max(1, FIT_ASPECT / camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      cancelAnimationFrame(frame);
      draw();
    },
    /**
     * Colours are read when the frame is drawn, not here: on a theme switch, effects that call
     * this run before the new theme is on the page.
     * @param {string} lockedId
     * @param {() => {accent: string, point: string, line: string}} readColors
     */
    setLook(lockedId, readColors) {
      nextLook = { lockedId, readColors };
      requestDraw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      clusters.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
      boxGeometry.dispose();
      lineMaterial.dispose();
      dot.dispose();
      renderer.dispose();
    },
  };
}
