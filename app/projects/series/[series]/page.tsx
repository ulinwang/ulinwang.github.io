import { notFound } from 'next/navigation';
import Bookshelf from '@/components/Bookshelf';
import { getProjects, projectMeta } from '@/lib/content';

type Props = { params: Promise<{ series: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  const names = getProjects().map(p => p.series.toLowerCase()).filter(Boolean);
  return [...new Set(names)].map(series => ({ series }));
}

export async function generateMetadata({ params }: Props) {
  const { series } = await params;
  const group = getProjects().filter(p => p.series.toLowerCase()===series);
  if (!group.length) return {};
  return { title:`${group[0].series} 作品集 — 王友林`, description:group.map(p => p.title).join('、'), alternates:{ canonical:`/projects/series/${encodeURIComponent(series)}` } };
}

export default async function SeriesPage({ params }: Props) {
  const { series } = await params;
  const projects = getProjects().map(projectMeta);
  const group = projects.find(p => p.series.toLowerCase()===series);
  if (!group) notFound();
  return <Bookshelf projects={projects} series={group.series} />;
}
