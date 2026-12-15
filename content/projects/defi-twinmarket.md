---
title: DeFi-TwinMarket — 本科毕业论文
description: 当一条谣言进入市场，价格会怎样变化？我用十个去中心化金融板块的合成指数，在仿真市场中研究这个问题。
tags:
  - 多智能体
  - DeFi
  - 学术研究
featured: true
title_en: 'DeFi-TwinMarket — Undergraduate Thesis'
description_en: 'What happens to prices when a rumor reaches a market? I studied shocks in a simulation spanning ten decentralized finance sectors.'
order: 2
spine: DeFi-TwinMarket
spine_en: DeFi-TwinMarket
cover_tone: apricot
related: poly
tags_en: [Multi-agent systems, DeFi, Research]
body_en: |
  ## Research question

  My undergraduate thesis adapted TwinMarket, a multi-agent market simulation framework published at NeurIPS 2025, to decentralized finance.

  ## Method

  - Constructed synthetic indices for ten DeFi sectors.
  - Replaced the order book with a constant-product automated market maker.
  - Calibrated parameters using DeFiLlama and Dune on-chain data.
  - Designed ablation and rumor-shock experiments to study market microstructure.
  - Tested simulated markets for stylized facts.

  Poly is the product developed from this research.
---

## 研究概述

本科毕业论文，基于 NeurIPS 2025 发表的 TwinMarket 多智能体市场仿真框架，针对 DeFi 场景做了分叉研究。

## 主要工作

- 构建 **10 个 DeFi 板块**的合成指数，覆盖主流赛道
- 使用 **AMM 恒定乘积**模型替代传统订单簿进行撮合
- 基于 **DeFiLlama / Dune** 真实链上数据校准仿真参数
- 设计**消融实验**与**谣言冲击实验**，验证市场微观结构的影响
- 对仿真结果进行 **stylized facts**（典型化事实）统计检验

Poly 平台即此研究的产品化成果。
