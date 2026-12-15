import { beacon, bridge, bridgeY, islet, lanterns, onPier, pier, pierY, radius, riverWidth, riverX, sites, trees, type Point } from './island';

const post=sites.find(site=>site.id==='about')!;
const mailbox={
  x:post.x+post.scale*(1.177*Math.cos(post.angle)+.777*Math.sin(post.angle)),
  z:post.z+post.scale*(-1.177*Math.sin(post.angle)+.777*Math.cos(post.angle)),
  radius:.56, height:1.35,
};

export const sightBlocks = [
  ...sites, mailbox, beacon,
  ...trees.map(([x,z,s]) => ({ x, z, radius: .16 + .125 * s, height: s * 1.9 })),
];
export const obstacles = [
  ...sightBlocks,
  ...lanterns.map(([x,z]) => ({ x, z, radius: .27, height: 1.65 })),
];

export function standable(x: number, z: number, inset=0) {
  const offset=Math.abs(z-pier.z);
  if (onPier(x,z)) return offset<=pier.width-.19-inset;
  if (x>pier.start-.06 && x<pier.end+.06 && offset<pier.width+.17 && offset>pier.width-.19-inset) return false;
  if (x*x + z*z > (radius - .38-inset) ** 2 && (x-islet.x)**2+(z-islet.z)**2 > (islet.radius-.27-inset)**2) return false;
  if (Math.abs(z) < bridge.width - .19-inset && Math.abs(x) <= bridge.length) return true;
  if (Math.abs(x - riverX(z)) < riverWidth(z) + .24+inset) return false;
  if (Math.abs(z) < bridge.width + .16+inset && Math.abs(x) < bridge.length - .05+inset) return false;
  return !obstacles.some(o => (x-o.x)**2 + (z-o.z)**2 < (o.radius+inset)**2);
}

export function terrainY(x: number, z: number) {
  if (x>=pier.start && x<=pier.end && Math.abs(z-pier.z)<=pier.width) return pierY(x);
  if ((x-islet.x)**2+(z-islet.z)**2<=islet.radius**2) return islet.y;
  return Math.abs(z)<=bridge.width ? bridgeY(x) : 0;
}

function clear(a: Point, b: Point) {
  const distance=Math.hypot(b.x-a.x,b.z-a.z);
  const steps = Math.ceil(distance / .06);
  const inset=standable(a.x,a.z,.04) && standable(b.x,b.z,.04) ? .04 : 0;
  for (let i = 1; i <= steps; i++) {
    if (!standable(a.x + (b.x - a.x) * i / steps, a.z + (b.z - a.z) * i / steps,inset)) return false;
  }
  return true;
}

const scale = 4;
const width = Math.ceil((radius+islet.x+islet.radius)*scale)+1;
const height = radius*2*scale+1;
const index = (p: Point) => Math.round((p.z + radius) * scale) * width + Math.round((p.x + radius) * scale);
const point = (cell: number) => ({ x: cell % width / scale - radius, z: Math.floor(cell / width) / scale - radius });
let grid: Uint8Array | undefined;

export function planWalk(start: Point, destination: Point): Point[] {
  if (!standable(destination.x, destination.z)) return [];
  if (clear(start, destination)) return [destination];
  const cells = grid ??= Uint8Array.from({ length: width * height }, (_, i) => {
    const { x, z } = point(i);
    return Number(standable(x,z,.04));
  });
  const first = index(start), last = index(destination);
  const parents = new Int32Array(cells.length).fill(-1);
  const queue = [first];
  parents[first] = first;
  for (let i = 0; i < queue.length && parents[last] === -1; i++) {
    const cell = queue[i];
    for (const delta of [-1, 1, -width, width, -width-1, -width+1, width-1, width+1]) {
      const next = cell + delta;
      if (parents[next] !== -1 || (!cells[next] && next !== last)) continue;
      if ((cell === first || next === last || Math.abs(delta) > width-2) &&
          !clear(cell === first ? start : point(cell), next === last ? destination : point(next))) continue;
      parents[next] = cell;
      queue.push(next);
    }
  }
  if (parents[last] === -1) return [];
  const path = [destination];
  for (let i = last; i !== first; i = parents[i]) {
    const prev = parents[i] === first ? start : point(parents[i]);
    if (!clear(prev, path[path.length-1])) path.push(point(i));
  }
  return path.reverse();
}
