---
title: StdKG — 标准知识图谱与 RAG 问答
description: 把标准条文之间的联系整理成知识图谱，读者可以用自己的话提问。图谱包含约 2.2 万个节点和 5.7 万条关系。
tags:
  - 知识图谱
  - RAG
  - Neo4j
featured: false
title_en: 'StdKG — Standards Knowledge Graph & RAG QA'
description_en: 'A standards-domain knowledge graph of ~22k nodes / 57k edges in Neo4j, with a Gradio RAG interface and an authored survey on standards knowledge graphs.'
order: 5
spine: StdKG
spine_en: StdKG
cover_tone: butter
tags_en: [Knowledge graph, RAG, Neo4j]
body_en: |
  ## Finding a clause

  StdKG connects standards in a knowledge graph and supports retrieval-augmented questions and answers.

  ## Deliverables

  - A Neo4j graph with approximately 22,000 nodes and 57,000 relationships.
  - A Gradio interface for asking natural-language questions about standards.
  - A written survey of knowledge graphs in the standards domain.
---

## 从问题找到条文

查标准时，手头常常只有一个具体问题。StdKG 用 Gradio 做了一个问答界面，读者写下问题，系统检索相关条文，再据此生成回答。

## 条文背后的图谱

我用 Neo4j 存储标准领域的知识图谱，整理出约 **2.2 万个节点**与 **5.7 万条关系**。围绕这一方向，我还撰写了《标准知识图谱综述》。
