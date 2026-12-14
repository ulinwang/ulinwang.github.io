import { getAbout, markdownToHtml } from '@/lib/content';
import About from '@/components/About';

export const metadata = { title: '联系我 — 王友林', description: '王友林的邮箱与社交主页。' };

export default async function AboutPage() {
  const about = getAbout();
  return <About {...about} body={await markdownToHtml(about.body)} bodyEn={await markdownToHtml(about.bodyEn)} />;
}
