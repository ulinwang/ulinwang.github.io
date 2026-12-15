---
title: 基于大语言模型的文献推荐策略研究
description: 让智能体通过几轮对话了解研究兴趣，再推荐相关论文。研究比较了不同提示词和样本构造策略。
tags:
  - LLM 微调
  - 推荐系统
featured: false
title_en: 'LLM-Based Literature Recommendation Strategies'
description_en: 'A conversational agent learns about a research interest before suggesting papers. We compared prompts and sampling strategies.'
order: 6
spine: 文献推荐策略
spine_en: Paper Discovery
cover_tone: leaf
tags_en: [LLM fine-tuning, Recommender systems]
body_en: |
  ## Research project

  This national undergraduate innovation project received a final rating of Good.

  ## Recommendation experiments

  - Fine-tuned Qwen2.5-14B with LLaMA-Factory.
  - Developed prompt templates and positive and negative sampling strategies on citeulike-a.
  - Iterated on precision, recall and F1.
  - Built an agent that recommends papers based on a multi-turn discussion of research interests.
---

## 项目简介

国家级大学生创新训练项目，以「良好」等级结项。

## 研究内容

- 使用 **LLaMA-Factory** 微调 **Qwen2.5-14B**
- 基于 **citeulike-a** 数据集设计 Prompt 模板与正负样本构造策略
- 以 **Precision / Recall / F1** 为核心指标迭代优化推荐效果
- 实现 **Agent 对话式推荐**：多轮交互中理解用户研究兴趣并推荐文献
