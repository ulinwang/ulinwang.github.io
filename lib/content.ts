import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
import sharp from 'sharp';
import { sites, type Island, type IslandCopy } from './island';

const root = path.join(process.cwd(), 'content');

function read(folder: string, file: string) {
  return matter(fs.readFileSync(path.join(root, folder, file), 'utf8'));
}

function collection<T>(folder: string, map: (data: Record<string, unknown>, body: string, slug: string) => T) {
  const dir = path.join(root, folder);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(file => file.endsWith('.md')).map(file => {
    const { data, content } = read(folder, file);
    return map(data, content, file.slice(0, -3));
  });
}

function text(value: unknown, fallback = '') {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function strings(value: unknown) {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

function bilingual(data: Record<string, unknown>, body: string, slug: string) {
  const title = text(data.title,slug);
  const description = text(data.description);
  return {
    slug, title, titleEn: text(data.title_en,title), description,
    descriptionEn: text(data.description_en,description), body, bodyEn: text(data.body_en,body),
  };
}

export function getIsland(): Island {
  const { data } = read('site', 'world.md');
  function copy(suffix: string) {
    const keys = ['name', 'role', 'location', 'enter', 'title', ...sites.map(s => s.id)];
    return Object.fromEntries(keys.map(k => [k, data[k + suffix] || data[k] || k])) as IslandCopy;
  }
  return { zh: copy(''), en: copy('_en') };
}

export function getIntro() {
  const { data, content } = read('site','intro.md');
  const file = text(data.resume).trim();
  const local = /^\/uploads\/[^?#%\\]+\.pdf$/i.test(file) && !file.split('/').includes('..');
  const resume = local && fs.existsSync(path.join(process.cwd(),'public',file)) ? file : '';
  return { body: content, bodyEn: text(data.body_en, content), resume };
}

export function getAbout() {
  const { data, content } = read('site','about.md');
  return {
    github: text(data.github, 'https://github.com/ulinwang'), email: text(data.email,'ulinwang@163.com'),
    xhs: text(data.xhs), body: content, bodyEn: text(data.body_en, content),
  };
}
export type SiteAbout = ReturnType<typeof getAbout>;

function ordered(a: { order: number }, b: { order: number }) { return a.order - b.order; }

function entry(data: Record<string, unknown>, body: string) {
  return { body, bodyEn:text(data.body_en,body), period:text(data.period), order:Number(data.order ?? 99) };
}

export function getExperience() {
  return collection('experience',(data,body,slug) => ({
    ...entry(data,body), company:text(data.company,slug), companyEn:text(data.company_en,text(data.company,slug)),
    role:text(data.role), roleEn:text(data.role_en,text(data.role)),
  })).sort(ordered);
}

export function getEducation() {
  return collection('education',(data,body,slug) => ({
    ...entry(data,body), school:text(data.school,slug), schoolEn:text(data.school_en,text(data.school,slug)),
    degree:text(data.degree), degreeEn:text(data.degree_en,text(data.degree)),
  })).sort(ordered);
}

export function getProjects() {
  return collection('projects',(data,body,slug) => {
    const fields = bilingual(data,body,slug);
    const tags = strings(data.tags), en = strings(data.tags_en);
    const spine = text(data.spine,fields.title.split(' — ')[0]);
    const images = Array.from(body.matchAll(/!\[[^\]]*\]\((\/uploads\/[^)]+)\)/g),m => m[1]);
    return {
      ...fields, spine, spineEn:text(data.spine_en,fields.titleEn.split(' — ')[0]),
      cover:text(data.cover), tone:text(data.cover_tone,'ink'), related:text(data.related),
      preview:text(data.cover) || images[0] || '',
      spread:data.cover ? images.filter(src => src!==data.cover).slice(0,2) : [],
      series:text(data.series).trim(),
      tags, tagsEn: en.length ? en : tags, featured: data.featured===true,
      order:Number(data.order ?? 99), link:text(data.link),
    };
  }).sort(ordered);
}
export type Project = ReturnType<typeof getProjects>[number];
export type ProjectMeta = Omit<Project, 'body' | 'bodyEn'>;
export function projectMeta({ body: _body, bodyEn: _en, ...meta }: Project): ProjectMeta { return meta; }

export function getProject(slug: string) {
  return getProjects().find(p => p.slug===slug);
}

export function getPosts() {
  return collection('blog',(data,body,slug) => ({
    ...bilingual(data,body,slug), published: data.published===true,
    date: data.date instanceof Date ? data.date.toISOString().slice(0,10) : text(data.date),
    related: text(data.related), cover: text(data.cover), interactive:text(data.interactive),
  })).filter(post => post.published).sort((a,b) => b.date.localeCompare(a.date));
}
export type Post = ReturnType<typeof getPosts>[number];

export async function markdownToHtml(markdown: string) {
  return String(await remark().use(html).process(markdown));
}

export async function projectSheets(markdown: string) {
  const processor = remark().use(html);
  const tree = processor.parse(markdown);
  const sheets: typeof tree[] = [];
  for (const block of tree.children) {
    const image = block.type==='paragraph' && block.children.some(child => child.type==='image');
    const last = sheets.at(-1);
    const prev = last?.children.at(-1);
    const afterImage = prev?.type==='paragraph' && prev.children.some(child => child.type==='image');
    if (!last || image || afterImage || (block.type==='heading' && block.depth<=2)) {
      sheets.push({ type:'root', children:[block] });
    } else last.children.push(block);
  }
  return Promise.all(sheets.map(async sheet => {
    const block = sheet.children[0];
    const image = block.type==='paragraph' && block.children.length===1 && block.children[0];
    if (image && image.type==='image' && /^\/uploads\/[^?#%\\]+$/i.test(image.url) && !image.url.split('/').includes('..')) {
      const file = path.join(process.cwd(),'public',image.url);
      const size = await sharp(file).metadata().catch(() => null);
      if (size?.width && size.height) {
        const { width, height } = size.autoOrient ?? size;
        return { html:'', photo:{ src:image.url, caption:image.alt || '', width, height } };
      }
    }
    return { html:String(processor.stringify(sheet)), photo:null };
  }));
}
