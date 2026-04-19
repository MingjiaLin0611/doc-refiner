import { END, START, StateGraph } from "@langchain/langgraph";
import type { LlmClient } from "../llm/client.ts";
import { extractionPrompt, scheduleInsightPrompt } from "../prompts/templates.ts";
import { ExtractionState, type ExtractedRequirementPacket, type ExtractionGraphState, type ScheduleInsightPacket } from "../domain/state.ts";

export function createExtractionSubgraph(llm: LlmClient) {
  const graph = new StateGraph(ExtractionState)
    .addNode("extract_requirements", async (state: ExtractionGraphState) => {
      const extractionPacket = await llm.completeJson<ExtractedRequirementPacket>([
        { role: "system", content: extractionPrompt },
        {
          role: "user",
          content: `文档标题：${state.documentTitle}\n\n文档正文：\n${state.documentContent}`
        }
      ]);

      return {
        extractionPacket,
        executionLog: ["subgraph.extract_requirements completed"]
      };
    })
    .addNode("analyze_schedule", async (state: ExtractionGraphState) => {
      const scheduleInsight = await llm.completeJson<ScheduleInsightPacket>([
        { role: "system", content: scheduleInsightPrompt },
        {
          role: "user",
          content: `文档标题：${state.documentTitle}\n\n文档正文：\n${state.documentContent}`
        }
      ]);

      return {
        scheduleInsight,
        executionLog: ["subgraph.analyze_schedule completed"]
      };
    })
    .addNode("merge_packets", async (state: ExtractionGraphState) => {
      return {
        extractionPacket: state.extractionPacket,
        scheduleInsight: state.scheduleInsight,
        executionLog: ["subgraph.merge_packets completed"]
      };
    })
    .addEdge(START, "extract_requirements")
    .addEdge(START, "analyze_schedule")
    .addEdge(["extract_requirements", "analyze_schedule"], "merge_packets")
    .addEdge("merge_packets", END);

  return graph.compile({ name: "requirement_extraction_subgraph" });
}
