import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import { site } from '@/data/site.js';
import { skillGroups } from '@/data/skills.js';
import { createCluster } from '@/sections/skills/clusters.js';

// Same cube, camera, seeds and dot sizes as the live 3D scene, so the live scene can take this
// panel's place without anything appearing to move.
const CUBE = [2.8, 2, 2.2];
const ROTATION = { x: 0.32, y: 0.63 };
const FOV = 42;
const DISTANCE = 5.7;
const DOT = { size: 0.066, lockedSize: 0.08 };

/** Drawing area. It is scaled to fit inside the panel, whatever the panel's shape. */
const VIEW = { width: 483, height: 420 };
const FOCAL_LENGTH = VIEW.height / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
/** Rendered width of the drawing area, in container units of the panel. */
const STAGE_WIDTH = `min(100cqw, ${(VIEW.width / VIEW.height) * 100}cqh)`;

/** Padding between the points and the detection frame, and above a label, in px. */
const FRAME_PADDING = 12;
const LABEL_GAP = 8;
/** Side padding of the detection tag (both sides together), in px. */
const TAG_PADDING = 10;

/** Turns a point with the cube, then projects it onto the drawing area. */
function project([x, y, z]) {
  const { x: tilt, y: turn } = ROTATION;
  const turnedX = x * Math.cos(turn) + z * Math.sin(turn);
  const turnedZ = z * Math.cos(turn) - x * Math.sin(turn);
  const tiltedY = y * Math.cos(tilt) - turnedZ * Math.sin(tilt);
  const depth = DISTANCE - (y * Math.sin(tilt) + turnedZ * Math.cos(tilt));
  return {
    x: VIEW.width / 2 + (FOCAL_LENGTH * turnedX) / depth,
    y: VIEW.height / 2 - (FOCAL_LENGTH * tiltedY) / depth,
    depth,
  };
}

/** SVG path of the cube's 12 edges. Each corner index holds one bit per axis. */
function createCubePath() {
  const corners = Array.from({ length: 8 }, (_, corner) =>
    project(CUBE.map((length, axis) => (corner & (1 << axis) ? length / 2 : -length / 2))),
  );
  const edges = corners.flatMap((from, corner) =>
    [1, 2, 4]
      .filter((axisBit) => !(corner & axisBit))
      .map((axisBit) => [from, corners[corner | axisBit]]),
  );
  return edges
    .map(
      ([from, to]) =>
        `M${from.x.toFixed(1)} ${from.y.toFixed(1)}L${to.x.toFixed(1)} ${to.y.toFixed(1)}`,
    )
    .join('');
}

/** One SVG path holding a cluster's dots as circles; nearer dots are larger. */
function createDotsPath(points, size) {
  return points
    .map(({ x, y, depth }) => {
      const r = ((size / 2) * (VIEW.height / 2)) / depth;
      const d = (r * 2).toFixed(2);
      const arc = `a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0`;
      return `M${(x - r).toFixed(1)} ${y.toFixed(1)}${arc} ${d} 0${arc} -${d} 0`;
    })
    .join('');
}

/** Everything drawn for one group. `box` holds the cluster's edges as fractions of the view. */
function createStaticCluster(group, index) {
  const positions = createCluster(group.position, 101 + index * 17);
  const points = Array.from({ length: positions.length / 3 }, (_, i) =>
    project(positions.subarray(i * 3, i * 3 + 3)),
  );
  const xs = points.map((point) => point.x / VIEW.width);
  const ys = points.map((point) => point.y / VIEW.height);
  return {
    id: group.id,
    label: group.title.toLowerCase(),
    upper: group.position[1] > 0,
    dots: createDotsPath(points, DOT.size),
    lockedDots: createDotsPath(points, DOT.lockedSize),
    box: {
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...ys),
      bottom: Math.max(...ys),
    },
  };
}

// Computed once, when the module loads: nothing here depends on props or on the panel's size.
const cubePath = createCubePath();
const clusters = skillGroups.map(createStaticCluster);

const percent = (fraction) => `${(fraction * 100).toFixed(2)}%`;

/**
 * Labels sit under their cluster. While a lower cluster is locked, its tag needs the space
 * between the two rows, so the labels of the upper row move above their clusters.
 */
function getLabelStyle({ upper, box }, locked) {
  const left = percent((box.left + box.right) / 2);
  return upper && !locked.upper
    ? { left, bottom: `calc(${percent(1 - box.top)} + ${LABEL_GAP}px)` }
    : { left, top: `calc(${percent(box.bottom)} + ${LABEL_GAP}px)` };
}

function getFrameStyle({ left, right, top, bottom }) {
  return {
    left: `calc(${percent(left)} - ${FRAME_PADDING}px)`,
    top: `calc(${percent(top)} - ${FRAME_PADDING}px)`,
    width: `calc(${percent(right - left)} + ${FRAME_PADDING * 2}px)`,
    height: `calc(${percent(bottom - top)} + ${FRAME_PADDING * 2}px)`,
  };
}

/**
 * Near the panel's right edge the tag slides left, so it is never cut off. The value is the
 * room between the frame's left edge and the panel's right edge, minus the tag's width (its
 * font is monospaced, so that is one `ch` per character) and a small gap; 0 when it all fits.
 */
function getTagInset({ left }, tagLength) {
  const fixed = TAG_PADDING + LABEL_GAP - FRAME_PADDING;
  const room = `50cqw + ${STAGE_WIDTH} * ${(0.5 - left).toFixed(4)}`;
  return `min(0px, ${room} - ${tagLength}ch - ${fixed}px)`;
}

/**
 * Still picture of the skill space: the four point clusters in their wireframe cube, with the
 * locked one in accent colour and framed. Shown until the 3D scene is ready, and for good if it
 * can't run. Fills its positioned parent. Decorative (aria-hidden): the skill cards beside it
 * hold all the information.
 *
 * @param {object} props
 * @param {string} props.lockedId Id of the highlighted group in skills.js.
 */
function StaticSkillSpace({ lockedId }) {
  const { confidence } = site.skills;
  const locked = clusters.find((cluster) => cluster.id === lockedId);
  const tagLength = `${locked.label} ${confidence.toFixed(2)}`.length;

  return (
    <div aria-hidden="true" className="absolute inset-0 [container-type:size]">
      <div
        className="absolute top-1/2 left-1/2 -translate-1/2"
        style={{ width: STAGE_WIDTH, aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
      >
        <svg
          viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
          className="absolute inset-0 size-full overflow-visible"
        >
          <path
            d={cubePath}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-border-strong"
          />
          {clusters.map(({ id, dots, lockedDots }) =>
            id === lockedId ? (
              <path key={id} d={lockedDots} className="fill-accent" />
            ) : (
              <path key={id} d={dots} className="fill-text-muted opacity-60" />
            ),
          )}
        </svg>

        {/* 11px below sm, so neighbouring labels stay clear of each other on a phone. */}
        {clusters
          .filter((cluster) => cluster !== locked)
          .map((cluster) => (
            <span
              key={cluster.id}
              data-cluster-label={cluster.id}
              className="absolute -translate-x-1/2 text-detect-tag font-normal whitespace-nowrap text-text-secondary sm:text-mono-s"
              style={getLabelStyle(cluster, locked)}
            >
              {cluster.label}
            </span>
          ))}

        <DetectionFrame
          as="div"
          variant="block"
          tag={locked.label}
          confidence={confidence}
          tagInset={getTagInset(locked.box, tagLength)}
          className="absolute"
          style={getFrameStyle(locked.box)}
        />
      </div>
    </div>
  );
}

export default StaticSkillSpace;
