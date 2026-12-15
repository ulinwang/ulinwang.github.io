---
title: SIS Nova — 港中深选课助手 Chrome 扩展
description: 在港中深的选课页面里比较课程、同步购物车，直接从一张周课表看出哪些课撞了时间。
tags:
  - 浏览器扩展
  - TypeScript
  - 产品化
featured: true
title_en: 'SIS Nova — CUHKSZ Course Helper Chrome Extension'
description_en: 'Compare courses, sync the official cart and spot timetable clashes without leaving the university portal.'
order: 3
spine: SIS Nova
spine_en: SIS Nova
cover_tone: ocean
tags_en: [Browser extension, TypeScript, Product]
body_en: |
  ## Course planning

  SIS Nova is a Chrome extension for course selection at The Chinese University of Hong Kong, Shenzhen.

  ## In the student portal

  - A Shadow DOM isolates the workbench styles from the university portal.
  - Compare courses, sync the official cart and check timetable conflicts on a weekly calendar.

  ## Release

  Version 1.0.0 uses Manifest V3, WXT and TypeScript. The release includes a privacy policy and SHA256 integrity checks.
---

## 两门想选的课能一起上吗？

在香港中文大学（深圳）的选课系统里，学生需要同时核对课程信息、购物车和上课时间。我把这三件事放到了同一个 Chrome 扩展里。

## 嵌入学校的选课页

同学可以检索和比较多门课，再与官方购物车同步。周课表会自动标出时间冲突。扩展通过 Shadow DOM 隔离样式，保留学校原有页面的排版。

## 发布

扩展基于 Manifest V3、WXT 和 TypeScript 开发。已发布的 1.0.0 版附有隐私政策和 SHA256 完整性校验。
