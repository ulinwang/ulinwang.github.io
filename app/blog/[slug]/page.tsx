import { notFound } from 'next/navigation';
import { getPosts, getProject, markdownToHtml } from '@/lib/content';
import { JournalEntry } from '@/components/Journal';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getPosts().find(p => p.slug===slug);
  return post ? { title:`${post.title} — 王友林`, description:post.description } : {};
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const posts = getPosts();
  const index = posts.findIndex(p => p.slug===slug);
  if (index<0) notFound();
  const post=posts[index];
  const next=posts.length>1 ? posts[(index+1)%posts.length] : null;
  const { body,bodyEn,...meta } = post;
  const project = getProject(post.related);
  return <JournalEntry post={meta} html={{zh:await markdownToHtml(body),en:await markdownToHtml(bodyEn)}}
    next={next ? { slug:next.slug, title:next.title, titleEn:next.titleEn } : undefined}
    book={project ? { zh:project.spine, en:project.spineEn } : undefined} />;
}
