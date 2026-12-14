import { getPosts } from '@/lib/content';
import { Journal } from '@/components/Journal';

export const metadata = { title: '博客 — 王友林', description: '技术、研究与产品笔记。' };

export default function BlogPage() {
  const posts = getPosts().map(({ body: _body, bodyEn: _bodyEn, ...post }) => post);
  return <Journal posts={posts} />;
}
