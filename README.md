# LangGraph Frontend Multi-Agent Demo

这是一个面向前端团队学习的 TypeScript LangGraph Demo。

它演示了如何把“当月项目新增需求排期文档”转换为“给工程师看的工程实现说明书”，并覆盖 LangGraph 常见基础能力：

- `StateGraph`
- `START / END`
- 普通边与条件边
- 子图 `subgraph`
- 并行节点汇合
- `checkpointer`
- `interrupt` 人工审核
- `invoke` 与 `stream`
- 重试回环

## 业务流程

1. 加载 mock 排期文档
2. 进入需求提取子图
3. 并行提取需求要点与排期洞察
4. 汇总成结构化需求包
5. 生成工程实现说明书
6. 质量审查
7. 根据结果决定：
   - 直接完成
   - 回环重写
   - 转人工审核

## 运行方式

### 1. 真实 LLM 模式

先准备环境变量：

```powershell
$env:OPENAI_API_KEY="your_key"
$env:OPENAI_MODEL="gpt-4.1-mini"
$env:DEMO_PROVIDER="openai"
```

再启动：

```powershell
node src/cli.ts --stream
```

### 2. Stub 模式

这个模式方便先验证图结构，不依赖外部模型服务：

```powershell
$env:DEMO_PROVIDER="stub"
node src/cli.ts --stream
```

## 常用参数

- `--stream`：流式展示节点进度
- `--debug-breakpoints`：在 `draft_spec` 和 `quality_review` 前暂停，便于观察状态
- `--thread demo-001`：指定线程 ID，便于恢复同一执行
- `--doc mobile-payroll`：切换 mock 文档

## 目录结构

```text
src/
  cli.ts
  graph/
    main-graph.ts
    extraction-subgraph.ts
  llm/
    client.ts
  prompts/
    templates.ts
  data/
    mock-documents.ts
  domain/
    state.ts
  utils/
    cli.ts
```

## 学习建议

推荐按这个顺序看：

1. `src/domain/state.ts`
2. `src/graph/extraction-subgraph.ts`
3. `src/graph/main-graph.ts`
4. `src/cli.ts`

这样最容易看懂状态、节点职责、分支回环和人工中断之间的关系。
