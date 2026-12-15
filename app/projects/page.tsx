import { getProjects, projectMeta } from '@/lib/content';
import Bookshelf from '@/components/Bookshelf';

export const metadata = {
  title: '作品集 — 王友林',
  alternates: { canonical:'/projects' },
  description: '翻阅王友林在 Kimi 参与的产品与增长项目，以及多智能体仿真、知识图谱、浏览器扩展等个人和研究作品。',
};

export default function ProjectsPage() {
  return <Bookshelf projects={getProjects().map(projectMeta)} />;
}
