import { Command } from "@langchain/langgraph";
import { createLlmClient } from "./llm/client.ts";
import { createDemoGraph } from "./graph/main-graph.ts";
import {
  askQuestion,
  formatHumanResponse,
  getAutoHumanReviewResponse,
  parseCliArgs,
  printDivider,
  toResumeCommand
} from "./utils/cli.ts";

function isInterruptResult(value: unknown): value is { __interrupt__: unknown[] } {
  if (!(typeof value === "object" && value !== null && "__interrupt__" in value)) {
    return false;
  }

  const interrupts = (value as { __interrupt__?: unknown }).__interrupt__;
  return Array.isArray(interrupts) && interrupts.length > 0;
}

async function run() {
  const options = parseCliArgs(process.argv.slice(2));
  const llm = createLlmClient();
  const graph = createDemoGraph(llm, {
    debugBreakpoints: options.debugBreakpoints
  });

  const config = {
    configurable: {
      thread_id: options.threadId
    }
  };

  const input = {
    documentId: options.documentId
  };

  printDivider("Demo Config");
  console.log(JSON.stringify({
    threadId: options.threadId,
    documentId: options.documentId,
    stream: options.stream,
    debugBreakpoints: options.debugBreakpoints,
    provider: process.env.DEMO_PROVIDER ?? "openai",
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini"
  }, null, 2));

  const execute = async (payload: typeof input | Command | null) => {
    if (!options.stream) {
      return graph.invoke(payload, config);
    }

    let lastEvent: unknown = null;
    printDivider("Streaming Graph");

    for await (const event of await graph.stream(payload, {
      ...config,
      streamMode: "updates"
    })) {
      lastEvent = event;
      console.log(JSON.stringify(event, null, 2));
    }

    return lastEvent;
  };

  let result = await execute(input);
  let checkpoint = await graph.getState(config);

  while (
    options.debugBreakpoints &&
    !isInterruptResult(result) &&
    !checkpoint.values.finalEngineeringSpec &&
    Array.isArray(checkpoint.next) &&
    checkpoint.next.length > 0
  ) {
    printDivider("Static Breakpoint");
    console.log(JSON.stringify({
      next: checkpoint.next,
      retryCount: checkpoint.values.retryCount ?? 0,
      hasDraft: Boolean(checkpoint.values.engineeringSpecDraft)
    }, null, 2));

    result = await execute(null);
    checkpoint = await graph.getState(config);
  }

  while (isInterruptResult(result) && result.__interrupt__.length > 0) {
    printDivider("Human Review Needed");
    console.log(JSON.stringify(result.__interrupt__, null, 2));

    const autoResponse = getAutoHumanReviewResponse();
    const humanResponse = autoResponse ?? formatHumanResponse(
      await askQuestion("Choose action (approve/revise): "),
      await askQuestion("Optional feedback: ")
    );
    const resumeCommand = toResumeCommand(humanResponse);

    result = await execute(resumeCommand as Command);
    checkpoint = await graph.getState(config);
  }

  checkpoint = await graph.getState(config);

  printDivider("Final State Summary");
  console.log(JSON.stringify({
    retryCount: checkpoint.values.retryCount,
    qualityReview: checkpoint.values.qualityReview,
    logCount: checkpoint.values.executionLog?.length ?? 0
  }, null, 2));

  printDivider("Engineering Spec");
  console.log(checkpoint.values.finalEngineeringSpec ?? checkpoint.values.engineeringSpecDraft);
}

run().catch((error) => {
  console.error("\nDemo execution failed.");
  console.error(error);
  process.exitCode = 1;
});
