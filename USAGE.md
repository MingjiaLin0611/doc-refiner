# 使用教程

这份教程面向第一次启动这个 LangGraph Demo 的同学。

项目目录：

`C:\Users\林\Documents\Codex\2026-04-19-langgraph-demo-langgraph`

## 1. 这个 Demo 是什么

它会模拟一个真实工作流：

1. 读取“项目当月新增需求排期文档”
2. 提取需求要点和排期信息
3. 生成一份给工程师看的工程实现说明书
4. 自动做质量审查
5. 不通过时回环重写
6. 到关键点时触发人工审核

它适合学习这些 LangGraph 能力：

- `StateGraph`
- 子图 `subgraph`
- 条件路由
- 循环重试
- `MemorySaver` checkpoint
- `interrupt` 人工中断
- `stream` 流式执行

## 2. 进入项目目录

```powershell
cd C:\Users\林\Documents\Codex\2026-04-19-langgraph-demo-langgraph
```

## 3. 最快验证是否可运行

这是最推荐的第一次启动方式，不依赖真实模型服务：

```powershell
$env:DEMO_PROVIDER="stub"
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
node src/cli.ts --stream
```

你会看到：

- 每个节点的流式输出
- 提取后的结构化结果
- 生成的工程实现说明书
- 自动通过人工审核后的最终稿

## 4. 启动真实模型版本

如果你想让它真正调用模型，需要先设置环境变量。

### OpenAI 官方接口

```powershell
$env:OPENAI_API_KEY="你的 key"
$env:OPENAI_MODEL="gpt-4.1-mini"
$env:OPENAI_BASE_URL="https://api.openai.com/v1"
$env:DEMO_PROVIDER="openai"
node src/cli.ts --stream
```

### 兼容 OpenAI 协议的其他服务

只要接口兼容 `chat/completions`，也可以这样切：

```powershell
$env:OPENAI_API_KEY="你的 key"
$env:OPENAI_MODEL="服务支持的模型名"
$env:OPENAI_BASE_URL="你的兼容服务地址"
$env:DEMO_PROVIDER="openai"
node src/cli.ts --stream
```

## 5. 常用启动方式

### 普通运行

```powershell
node src/cli.ts
```

### 流式查看每个节点

```powershell
node src/cli.ts --stream
```

### 打开静态断点，观察图在关键节点前暂停

```powershell
node src/cli.ts --stream --debug-breakpoints
```

## 6. 切换 mock 文档

当前内置了两个 mock 文档：

- `mobile-payroll`
- `growth-dashboard`

切换方式：

```powershell
node src/cli.ts --doc growth-dashboard --stream
```

## 7. 人工审核怎么用

当质量审查认为结果还不够稳时，图会进入人工审核节点。

你会在命令行看到：

- 当前草稿
- 审查意见
- 可选动作 `approve` 或 `revise`

然后手动输入：

```text
Choose action (approve/revise): approve
Optional feedback:
```

如果你只是想自动跑通整条链路，可以提前设置：

```powershell
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
```

## 8. 我建议你的学习顺序

先读这几个文件：

1. `src/domain/state.ts`
2. `src/graph/extraction-subgraph.ts`
3. `src/graph/main-graph.ts`
4. `src/cli.ts`

理解顺序：

1. 先看状态里有哪些字段
2. 再看子图怎样并行提取信息
3. 再看主图怎样回环、审查和人工中断
4. 最后看 CLI 怎样启动、恢复和打印状态

## 9. 已验证的命令

我已经在本机验证过下面两条：

```powershell
$env:DEMO_PROVIDER="stub"
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
node src/cli.ts
```

```powershell
$env:DEMO_PROVIDER="stub"
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
node src/cli.ts --debug-breakpoints
```

## 10. 现在最适合你的启动命令

如果你只是要先把“这个智能体跑起来”，直接用这一组：

```powershell
cd C:\Users\林\Documents\Codex\2026-04-19-langgraph-demo-langgraph
$env:DEMO_PROVIDER="stub"
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
node src/cli.ts --stream
```
