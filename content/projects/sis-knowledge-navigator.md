---
title: 学海灵枢 — 能力图谱教育导航系统
description: 从招聘信息里提取岗位要求，学生可以沿着能力图谱探索技能之间的关系，再向智能体提问。
tags:
  - 知识图谱
  - Neo4j
  - LangChain
featured: false
title_en: 'Xuehai Lingshu — Competency-Graph Education Navigator'
description_en: 'Students can follow connections between skills extracted from real job descriptions and ask questions about the graph.'
order: 4
spine: 学海灵枢
spine_en: Xuehai Lingshu
cover_tone: sky
tags_en: [Knowledge graph, Neo4j, LangChain]
body_en: |
  ## Learning paths

  I led the project to build a competency-based education navigator for students.

  ## From vacancies to skills

  - Collected job descriptions with Scrapy and extracted skills using language models.
  - Built a competency graph with 71 nodes and 79 relationships in Neo4j.
  - Used two LangChain agents for questions and answers.
  - Made the graph explorable with Gradio and D3.js.
---

## 项目简介

「学海灵枢」是一个面向学生的能力图谱教育导航系统，担任项目负责人。

## 技术方案

- **数据采集**：Scrapy 爬取真实招聘数据
- **技能解析**：大模型从岗位描述中抽取技能要求
- **能力图谱**：构建 71 节点、79 关系的能力图谱（Neo4j）
- **智能问答**：LangChain 双 Agent 架构
- **可视化**：Gradio + D3.js 交互式图谱探索界面
