import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import '@/components/landing.css';
import '@/components/world.css';
import '@/components/airmail.css';
import '@/components/activities.css';
import '@/components/books.css';
import '@/components/project.css';
import '@/components/editorial.css';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import UiPrefsProvider from '@/components/UiPrefs';
import IslandEntrance from '@/components/IslandEntrance';
import GaPageView from '@/components/GaPageView';
import { getAbout, getIsland } from '@/lib/content';
import { origin } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: '王友林 UlinWang — AI 产品经理与全栈开发者',
  description: '在友林岛探索王友林的个人作品、工作与教育经历，以及关于智能体、知识图谱和产品设计的笔记。',
};

const prefsScript = `(function(){try{var l=localStorage.getItem('ui-lang'),t=localStorage.getItem('ui-theme'),d=document.documentElement;if(l==='en'){d.dataset.lang=l;d.lang=l}if(t==='dark')d.dataset.theme=t}catch{}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { github, email, xhs } = getAbout();
  const island = getIsland();
  return (
    <html lang="zh-CN" data-theme="light" data-lang="zh" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/noto-sans-sc-display.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: prefsScript }} />
      </head>
      <body>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-9QE68891YP" strategy="afterInteractive" />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-9QE68891YP', { anonymize_ip: true });`}
        </Script>
        <UiPrefsProvider>
          <GaPageView />
          <CustomCursor />
          <Navbar island={island} />
          <IslandEntrance>{children}</IslandEntrance>
          <Footer github={github} email={email} xhs={xhs} />
        </UiPrefsProvider>
      </body>
    </html>
  );
}
