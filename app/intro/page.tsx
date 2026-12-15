import type { Metadata } from 'next';
import { getEducation, getExperience, getIntro, markdownToHtml } from '@/lib/content';
import Intro from '@/components/Intro';
import Timeline from '@/components/Timeline';

export const metadata: Metadata = {
  title: '个人简介 — 王友林',
  description: '南京大学信管本科，香港中文大学（深圳）硕士在读，Kimi、东方财富 AI 产品实习经历。',
};

export default async function IntroPage() {
  const intro = getIntro();
  const experience = await Promise.all(getExperience().map(async item => ({
    title: item.company, titleEn: item.companyEn, subtitle: item.role, subtitleEn: item.roleEn,
    period: item.period, zh: await markdownToHtml(item.body), en: await markdownToHtml(item.bodyEn),
  })));
  const education = await Promise.all(getEducation().map(async item => ({
    title: item.school, titleEn: item.schoolEn, subtitle: item.degree, subtitleEn: item.degreeEn,
    period: item.period, zh: await markdownToHtml(item.body), en: await markdownToHtml(item.bodyEn),
  })));
  return <main id="main" tabIndex={-1} className="profile">
    <Intro htmlZh={await markdownToHtml(intro.body)} htmlEn={await markdownToHtml(intro.bodyEn)} resume={intro.resume} />
    <Timeline section="experience" entries={experience} />
    <Timeline section="education" entries={education} />
  </main>;
}
