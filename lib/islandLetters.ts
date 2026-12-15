import type { ProjectMeta } from './content';

const stops = [
  { slug:'kimi-claw', x:-3.72, z:.06, ink:'#fa7553', mark:'sprout', zh:'木桥西边的种子信', en:'Seeds by the west end of the bridge' },
  { slug:'stdkg', x:5.58, z:.13, ink:'#54b6ee', mark:'graph', zh:'东岸小径的星图', en:'A constellation on the east trail' },
  { slug:'cultural-heritage-kg', x:2.97, z:6.67, ink:'#46c8a1', mark:'cloud', zh:'邮局南边的云纹', en:'Cloud curls south of the post office' },
  { slug:'kimusic', x:-2.57, z:6.94, ink:'#ffb839', mark:'music', zh:'咖啡馆旁的旋律', en:'A melody by the café' },
] as const;

export type Letter = typeof stops[number] & Pick<ProjectMeta,'title' | 'titleEn' | 'description' | 'descriptionEn' | 'spine' | 'spineEn'>;
export function islandLetters(projects: ProjectMeta[]): Letter[] {
  return stops.flatMap(stop => {
    const project=projects.find(p=>p.slug===stop.slug);
    if (!project) return [];
    const {title,titleEn,description,descriptionEn,spine,spineEn}=project;
    return [{...stop,title,titleEn,description,descriptionEn,spine,spineEn}];
  });
}

const key='island-airmail-v1';
export function readLetters(letters: Letter[]): string[] {
  try {
    const data: unknown=JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(data)) return Array.from(new Set(data.filter((id): id is string=>letters.some(l=>l.slug===id))));
  } catch {}
  return [];
}
export function keepLetters(found: string[]) {
  try { localStorage.setItem(key,JSON.stringify(found)); } catch {}
}
