---
title: Poly — LLM 多智能体预测市场仿真平台
description: 把本科论文做成预测市场仿真平台。在实时看板上，沿着一次价格跳动，回看不同智能体提交的订单。
tags:
  - LLM Agent
  - 仿真
  - Python
  - React
  - Docker
link: https://github.com/ulinwang/Poly
featured: true
title_en: 'Poly — LLM Multi-Agent Prediction Market Simulation'
description_en: 'I turned my thesis into a prediction market simulator. The live dashboard pairs price movements with the decisions agents make.'
order: 1
spine: Poly
spine_en: Poly
cover_tone: mint
related: defi-twinmarket
tags_en: [LLM agents, Simulation, Python, React, Docker]
body_en: |
  ## Who takes the other side?

  In my thesis a liquidity pool priced each trade. In Poly, agents submit orders to a central limit order book. The price a buyer pays now depends on which sellers are waiting and how much they offer.

  ## From an order to a price

  A Python engine matches orders. The Fastify and React 19 dashboard shows prices alongside the actions of individual agents. LiteLLM connects eight model providers, including OpenAI, Kimi and DeepSeek.

  ## Checking the simulation

  I used on-chain Polymarket transactions to calibrate agent behavior. I evaluate the simulation at two scales, looking at how individuals trade and which statistical patterns emerge across the market.

  The project lives in a single repository with Docker deployment and continuous integration.
---

## 谁接下这笔交易？

本科论文里，每笔交易都由流动性池定价。到了 Poly，智能体向中央限价订单簿提交订单。买家最终付多少钱，要看当时有哪些卖家在等，又各自愿意卖出多少。

## 从订单到价格

我用 Python 实现撮合引擎，用 Fastify 和 React 19 搭建实时看板，把行情和智能体的行为放在一起。通过 LiteLLM，平台接入了 OpenAI、Kimi、DeepSeek 等八家模型提供商。

## 怎么判断仿真是否可信？

我用 Polymarket 的链上交易数据校准智能体行为参数。评估时分两层看，先看单个智能体如何交易，再检验整个市场能否呈现真实交易中常见的统计规律。

项目代码集中在一个仓库，支持 Docker 部署和持续集成。
