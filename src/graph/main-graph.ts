import { Command, END, MemorySaver, START, StateGraph, interrupt } from "@langchain/langgraph";
import { getMockDocument, type MockDocumentId } from "../data/mock-documents.ts";
import {
  DemoState,
  type DemoGraphState,
  type HumanReviewPayload,
  type QualityReviewPacket
} from "../domain/state.ts";
import type { LlmClient } from "../llm/client.ts";
import { qualityReviewPrompt, specDraftPrompt } from "../prompts/templates.ts";
import { createExtractionSubgraph } from "./extraction-subgraph.ts";

export function createDemoGraph(llm: LlmClient, options?: { debugBreakpoints?: boolean }) {
  const extractionSubgraph = createExtractionSubgraph(llm);

  const builder = new StateGraph(DemoState)
    .addNode("load_document", async (state: DemoGraphState) => {
      const document = getMockDocument((state.documentId as MockDocumentId | undefined) ?? "mobile-payroll");

      return {
        documentId: document.id,
        documentTitle: document.title,
        documentContent: document.content,
        executionLog: [`load_document completed: ${document.id}`]
      };
    })
    .addNode("extract_requirement_packet", extractionSubgraph)
    .addNode("draft_spec", async (state: DemoGraphState) => {
      const humanFeedback = state.humanFeedback ? `\n\n人审反馈：\n${state.humanFeedback}` : "";
      const draft = await llm.complete([
        { role: "system", content: specDraftPrompt },
        {
          role: "user",
          content: [
            `目标受众：${state.audience}`,
            `原始文档标题：${state.documentTitle}`,
            `需求提取结果：${JSON.stringify(state.extractionPacket, null, 2)}`,
            `排期洞察：${JSON.stringify(state.scheduleInsight, null, 2)}`,
            humanFeedback
          ].join("\n\n")
        }
      ]);

      return {
        engineeringSpecDraft: draft,
        executionLog: [`draft_spec completed (retry=${state.retryCount ?? 0})`]
      };
    })
    .addNode("quality_review", async (state: DemoGraphState) => {
      const qualityReview = await llm.completeJson<QualityReviewPacket>([
        { role: "system", content: qualityReviewPrompt },
        {
          role: "user",
          content: [
            `原始文档：\n${state.documentContent}`,
            `\n提取结果：\n${JSON.stringify(state.extractionPacket, null, 2)}`,
            `\n排期洞察：\n${JSON.stringify(state.scheduleInsight, null, 2)}`,
            `\n说明书草稿：\n${state.engineeringSpecDraft}`
          ].join("\n")
        }
      ]);

      return {
        qualityReview,
        executionLog: [`quality_review completed with score=${qualityReview.score}`]
      };
    })
    .addNode("revise_or_escalate", async (state: DemoGraphState) => {
      const review = state.qualityReview;
      if (!review) {
        throw new Error("Missing qualityReview before revise_or_escalate.");
      }

      if (review.verdict === "pass" && review.score >= 90) {
        return new Command({
          goto: "finalize_spec",
          update: {
            executionLog: ["router decided: finalize_spec"]
          }
        });
      }

      if (review.verdict === "revise" && (state.retryCount ?? 0) < (state.maxRetries ?? 2)) {
        const revisionFeedback = [
          "请根据以下审查意见重写说明书：",
          ...review.reasons,
          ...review.missingItems.map((item) => `缺失项：${item}`),
          ...review.suggestedEdits.map((item) => `建议：${item}`)
        ].join("\n");

        return new Command({
          goto: "draft_spec",
          update: {
            retryCount: (state.retryCount ?? 0) + 1,
            humanFeedback: revisionFeedback,
            executionLog: [`router decided: retry draft_spec (${(state.retryCount ?? 0) + 1})`]
          }
        });
      }

      return new Command({
        goto: "human_review",
        update: {
          executionLog: ["router decided: human_review"]
        }
      });
    }, { ends: ["draft_spec", "finalize_spec", "human_review"] })
    .addNode("human_review", async (state: DemoGraphState) => {
      const response = interrupt<Record<string, unknown>, HumanReviewPayload>({
        step: "human_review",
        title: "工程实现说明书需要人工判断",
        qualityReview: state.qualityReview,
        currentDraft: state.engineeringSpecDraft,
        guidance: [
          "approve：接受当前草稿，直接进入最终稿",
          "revise：提供反馈，回到 draft_spec 继续重写"
        ]
      });

      if (response.action === "approve") {
        return new Command({
          goto: "finalize_spec",
          update: {
            humanFeedback: response.feedback ?? "",
            executionLog: ["human_review approved the draft"]
          }
        });
      }

      return new Command({
        goto: "draft_spec",
        update: {
          retryCount: (state.retryCount ?? 0) + 1,
          humanFeedback: response.feedback ?? "请按人工审核意见继续补全说明书。",
          executionLog: ["human_review requested another revision"]
        }
      });
    }, { ends: ["draft_spec", "finalize_spec"] })
    .addNode("finalize_spec", async (state: DemoGraphState) => {
      const banner = [
        `> 生成时间：${new Date().toISOString()}`,
        `> 文档来源：${state.documentTitle}`,
        `> 重试次数：${state.retryCount ?? 0}`,
        ""
      ].join("\n");

      return {
        finalEngineeringSpec: `${banner}${state.engineeringSpecDraft}`.trim(),
        executionLog: ["finalize_spec completed"]
      };
    })
    .addEdge(START, "load_document")
    .addEdge("load_document", "extract_requirement_packet")
    .addEdge("extract_requirement_packet", "draft_spec")
    .addEdge("draft_spec", "quality_review")
    .addEdge("quality_review", "revise_or_escalate")
    .addEdge("finalize_spec", END);

  const graph = builder.compile({
    name: "frontend_requirement_demo",
    checkpointer: new MemorySaver(),
    interruptBefore: options?.debugBreakpoints ? ["draft_spec", "quality_review"] : []
  });

  return graph;
}
