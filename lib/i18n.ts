export type Lang = 'zh' | 'en';
export type Theme = 'dark' | 'light';

export const ui = {
  zh: {
    nav: { world: '探索', projects: '作品集', intro: '个人简介', blog: '博客', about: '联系我' },
    home: '回到首页', light: '浅色模式', dark: '深色模式', back: '回到小岛',
    experience: '工作经历', education: '教育经历', open: '打开画布', reset: '复位',
    plus: '放大', minus: '缩小', next: '下一页', prev: '上一页', read: '阅读模式', canvas: '画布模式',
    map: '小岛地图', rotate: '拖动环顾', drag: '拖动或双指滑动平移 · 捏合或按住 Ctrl 滚动缩放',
    choose: '点击地标进入页面，点击空地前往该位置。', shelf: '返回书架', source: '项目链接',
  },
  en: {
    nav: { world: 'Explore', projects: 'Projects', intro: 'Profile', blog: 'Blog', about: 'Contact' },
    home: 'Home', light: 'Light mode', dark: 'Dark mode', back: 'Back to the island',
    experience: 'Experience', education: 'Education', open: 'Open canvas', reset: 'Reset',
    plus: 'Zoom in', minus: 'Zoom out', next: 'Next page', prev: 'Previous page', read: 'Read', canvas: 'Canvas',
    map: 'Island map', rotate: 'Drag to look', drag: 'Drag or scroll to pan · Pinch or Ctrl + scroll to zoom',
    choose: 'Open a landmark or choose a spot to walk there.', shelf: 'Back to the shelf', source: 'Project link',
  },
};
export type UiDict = typeof ui.zh;
