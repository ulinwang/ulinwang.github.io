import { notFound } from 'next/navigation';
import { getProject, getProjects, projectMeta, projectSheets } from '@/lib/content';
import ProjectDetail from '@/components/ProjectDetail';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjects().map(p => ({ slug:p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const project = getProject((await params).slug);
  return project ? { title:`${project.title} — 王友林`, description:project.description } : {};
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const related = project.related && getProject(project.related);
  return <ProjectDetail key={project.slug} project={projectMeta(project)}
    related={related ? projectMeta(related) : undefined}
    sheets={{ zh:await projectSheets(project.body), en:await projectSheets(project.bodyEn) }} />;
}
