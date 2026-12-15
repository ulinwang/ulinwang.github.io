import { notFound } from 'next/navigation';
import { getPosts, getProject, getProjects, projectMeta, projectSheets } from '@/lib/content';
import ProjectDetail from '@/components/ProjectDetail';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map(p => ({ slug:p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const project = getProject((await params).slug);
  return project ? {
    title:`${project.title} — 王友林`, description:project.description,
    alternates:{ canonical:`/projects/${project.slug}` },
    openGraph:{ title:project.title, description:project.description, images:[project.preview || '/opengraph-image.png'] },
  } : {};
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const related = project.related && getProject(project.related);
  const note=getPosts().find(post=>post.related===project.slug);
  return <ProjectDetail key={project.slug} project={projectMeta(project)}
    note={note && { slug:note.slug, zh:note.title, en:note.titleEn }}
    related={related ? projectMeta(related) : undefined}
    sheets={{ zh:await projectSheets(project.body), en:await projectSheets(project.bodyEn) }} />;
}
