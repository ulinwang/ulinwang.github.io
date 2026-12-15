export const sites = [
  { id: 'projects', x: -4.85, z: -5.55, height: 4.95, angle: .33, radius: 2.12, scale: 1.35 },
  { id: 'intro', x: 4.95, z: -5.15, height: 5.12, angle: -.48, radius: 1.94, scale: 1.29 },
  { id: 'blog', x: -6.45, z: 5.25, height: 3.26, angle: 2.53, radius: 2.2, scale: 1.39 },
  { id: 'about', x: 5.5, z: 5.35, height: 4.57, angle: -2.43, radius: 1.92, scale: 1.32 },
] as const;

export type SiteId = typeof sites[number]['id'];
export type IslandCopy = Record<SiteId | 'title' | 'enter' | 'role' | 'location' | 'name', string>;
export type Island = { zh: IslandCopy; en: IslandCopy };
export type Point = { x: number; z: number };

export const radius = 12;
export const islet = { x:17.65, z:0, radius:3.32, y:.28 };
export const beacon = { x:islet.x+.56, z:islet.z-.42, radius:1.26, height:5.82 };
export const pier = { start:11.04, end:15.02, z:.54, width:.96 };
export const lookout = { x:pier.end+.62, z:pier.z+.45 };
export const mapCenter = (islet.x+islet.radius-radius)/2;
export const mapRadius = mapCenter+radius+1.65;
export const onPier = (x: number, z: number) => x>=pier.start && x<=pier.end && Math.abs(z-pier.z)<=pier.width-.19;
export function pierY(x: number) {
  const t=Math.max(0,Math.min(1,(x-pier.start)/(pier.end-pier.start)));
  return islet.y*t+.16*Math.sin(Math.PI*t);
}
export const river = { bend:.72, frequency:.46, width:1.39, variation:.15, ripples:1.12 };
export const riverX = (z: number) => river.bend * Math.sin(z * river.frequency);
export const riverWidth = (z: number) => river.width + river.variation * Math.cos(z * river.ripples);
export const bridge = { length: 2.68, width: .95 };
export const bridgeY = (x: number) => .64 * Math.max(0, 1 - (x / bridge.length) ** 2);
export const spawn = { x: -2.65, z: 2.5, yaw: .285, pitch: .05, distance: 3.42 };

export const paths = [
  [[-4.85,-5.55],[-3.78,-2.85],[-3.26,-1.72],[-3.06,0],[-2.65,2.5],[-2.15,4.25],[-2.28,6.17],[-3.18,8.25]],
  [[4.95,-5.15],[3.51,-2.65],[2.85,-1.35],[3.08,0],[3.57,1.9],[3.48,3.54],[3,5.8],[2.44,8.35]],
  [[-6.45,5.25],[-4.01,3.55],[-2.65,2.5]],
  [[5.5,5.35],[4.26,3.98],[3.48,3.54]],
  [[-3.06,0],[-5.14,.31],[-6.53,-.14],[-8.88,-.08]],
  [[3.08,0],[5.25,.08],[7.11,1.08],[9.22,.54],[pier.start+.2,pier.z]],
  [[-3.06,0],[3.08,0]],
] as const;

export const trees = [
  [-7.75,-4.85,2.74],[-8.54,-2.25,2.32],[-6.24,-1.54,2.98],[-8.96,1.67,2.68],
  [-7.51,3.1,1.74],[-8.14,5.62,2.62],[-6.26,8.17,2.35],[-4.61,9.38,2.82],
  [-2.62,-7.22,2.47],[-4.47,-9.53,2.32],[-1.34,-10.46,2.3],[-6.86,-7.76,2.49],
  [2.64,-7.49,2.37],[5.94,-8.22,2.8],[7.92,-5.57,2.86],[8.14,-2.31,2.63],
  [5.95,-1.44,2.14],[9.45,2.58,2.45],[7.75,4.45,2.26],[7.09,7.47,2.65],
  [3.83,8.59,2.36],[1.83,10.5,2.63],[1.27,-10.27,2.55],[-9.92,-.99,1.7],
  [-9.59,4.06,1.62],[9.7,-4.2,1.94],[9.82,-.9,1.78],[-2.09,10.2,2.19],
] as const;
export const isBlossom = (index: number) => [0, 2, 5, 7, 9, 12, 14, 16, 18, 20, 22, 25, 27].includes(index);
export const lanterns = [
  [-2.74,-1.05],[-2.74,1.05],[2.74,-1.05],[2.74,1.05],[-4.53,-2.84],[-2.4,-3.66],
  [2.21,-3.91],[4.83,-2.53],[-5.78,1.94],[-1.51,6.65],[2.43,4.48],[4.66,2.43],
  [6.87,.27],[-7.23,.52],[-3.96,7.71],[3.25,7.8],
] as const;
