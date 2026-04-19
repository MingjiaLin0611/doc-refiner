import { Command } from "@langchain/langgraph";
import type { HumanReviewPayload } from "../domain/state.ts";

export type CliOptions = {
  stream: boolean;
  debugBreakpoints: boolean;
  threadId: string;
  documentId: string;
};

export function parseCliArgs(argv: string[]): CliOptions {
  const getArgValue = (flag: string) => {
    const index = argv.indexOf(flag);
    return index >= 0 ? argv[index + 1] : undefined;
  };

  return {
    stream: argv.includes("--stream"),
    debugBreakpoints: argv.includes("--debug-breakpoints"),
    threadId: getArgValue("--thread") ?? "demo-thread-001",
    documentId: getArgValue("--doc") ?? "mobile-payroll"
  };
}

export async function askQuestion(question: string): Promise<string> {
  process.stdout.write(question);
  process.stdin.resume();
  process.stdin.setEncoding("utf8");

  return await new Promise((resolve) => {
    process.stdin.once("data", (data) => {
      resolve(data.toString().trim());
    });
  });
}

export function formatHumanResponse(rawAction: string, feedback: string): HumanReviewPayload {
  const normalized = rawAction.toLowerCase();
  return {
    action: normalized === "approve" ? "approve" : "revise",
    feedback
  };
}

export function getAutoHumanReviewResponse(): HumanReviewPayload | null {
  const action = process.env.AUTO_HUMAN_REVIEW_ACTION;
  if (!action) {
    return null;
  }

  return {
    action: action.toLowerCase() === "approve" ? "approve" : "revise",
    feedback: process.env.AUTO_HUMAN_REVIEW_FEEDBACK ?? ""
  };
}

export function toResumeCommand(payload: HumanReviewPayload) {
  return new Command({
    resume: payload
  });
}

export function printDivider(title: string) {
  console.log(`\n===== ${title} =====`);
}
