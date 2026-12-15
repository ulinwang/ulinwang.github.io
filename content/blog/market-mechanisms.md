---
title: 从毕业论文到 Poly，撮合机制变了什么？
title_en: From the thesis to Poly, what changed in matching?
date: '2026-12-14'
published: true
related: poly
interactive: market
description: 两套市场仿真，两种价格形成方式。沿着一笔订单看自动做市商和限价订单簿的区别。
description_en: Two simulations and two ways to form a price. Follow an order through a liquidity pool and a limit order book.
body_en: |
  A buyer wants to trade. Who takes the other side? That question separates the two simulations in this project.

  ## A pool sets the price

  The undergraduate thesis adapted TwinMarket to ten DeFi sectors. Each simulated trade interacts with a constant-product automated market maker. In a simplified pool without fees, the two balances follow `x × y = k`.

  As one balance falls, the other rises. A large order moves the price more than a small one in the same pool. Liquidity is a property of the pool's reserves.

  ## An order waits for a match

  Poly brings the research into a prediction market simulator. A Python order book matches buyers and sellers. A limit order that cannot cross the best available price can wait on the book. A larger order may consume several price levels.

  The dashboard shows prices alongside agent behavior. To interpret a sudden price change, it helps to check both the orders agents submitted and the liquidity available at the time.
---

一个买家打算成交，谁来接下这笔交易？沿着这个问题，可以看清本科论文和产品化项目 Poly 之间的一处变化。

## 在池子里交换

毕业论文把 TwinMarket 用在十个 DeFi 板块上。仿真中的交易对手是一个按恒定乘积定价的自动做市商。忽略手续费，池中两种资产的储备量满足 `x × y = k`。

买走一种资产，池里剩下的数量变少，另一种资产的数量随之增加。同样的池子里，大额交易比小额交易更容易推高成交均价。这里的流动性取决于池子的储备。

## 在订单簿上等待

Poly 把这项研究做成了预测市场仿真平台。撮合引擎用 Python 实现，买卖双方提交订单。如果买方愿意出的最高价低于当前最低卖价，限价单可以留在簿上等待。订单量足够大时，一次交易也可能吃掉好几档报价。

实时看板把价格与智能体的行为放在一起。解释一次价格跳动时，可以先看智能体发出了什么订单，再看当时有多少挂单能接住它。
