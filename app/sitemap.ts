import type { MetadataRoute } from 'next';
import { getPosts, getProjects } from '@/lib/content';
import { sites } from '@/lib/island';
import { origin } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getProjects();
  const series = new Set(projects.map(p=>p.series.toLowerCase()).filter(Boolean));
  return [
    '/', '/world', ...sites.map(s=>`/${s.id}`),
    ...projects.map(p=>`/projects/${encodeURIComponent(p.slug)}`),
    ...Array.from(series,s=>`/projects/series/${encodeURIComponent(s)}`),
    ...getPosts().map(p=>`/blog/${encodeURIComponent(p.slug)}`),
  ].map(path=>({ url:origin+path }));
}
