import { Annotation } from "@langchain/langgraph";

export type ExtractedRequirementPacket = {
  projectName: string;
  businessBackground: string;
  goals: string[];
  scopeIn: string[];
  scopeOut: string[];
  dependencies: string[];
  risks: string[];
  schedule: Array<{
    milestone: string;
    date: string;
  }>;
  acceptanceCriteria: string[];
  ambiguities: string[];
};

export type ScheduleInsightPacket = {
  engineeringMilestones: string[];
  criticalPath: string[];
  blockedBy: string[];
  releaseRiskLevel: "low" | "medium" | "high";
  notes: string[];
};

export type QualityReviewPacket = {
  score: number;
  verdict: "pass" | "revise" | "human_review";
  reasons: string[];
  missingItems: string[];
  suggestedEdits: string[];
};

export type HumanReviewPayload = {
  action: "approve" | "revise";
  feedback?: string;
};

const concatStrings = (left: string[], right: string[] | string) =>
  left.concat(Array.isArray(right) ? right : [right]);

export const DemoState = Annotation.Root({
  documentId: Annotation<string>(),
  documentTitle: Annotation<string>(),
  documentContent: Annotation<string>(),
  audience: Annotation<string>({
    default: () => "frontend-engineers"
  }),
  retryCount: Annotation<number>({
    default: () => 0
  }),
  maxRetries: Annotation<number>({
    default: () => 2
  }),
  executionLog: Annotation<string[]>({
    reducer: concatStrings,
    default: () => []
  }),
  extractionPacket: Annotation<ExtractedRequirementPacket | null>({
    default: () => null
  }),
  scheduleInsight: Annotation<ScheduleInsightPacket | null>({
    default: () => null
  }),
  engineeringSpecDraft: Annotation<string>({
    default: () => ""
  }),
  finalEngineeringSpec: Annotation<string>({
    default: () => ""
  }),
  qualityReview: Annotation<QualityReviewPacket | null>({
    default: () => null
  }),
  humanFeedback: Annotation<string>({
    default: () => ""
  })
});

export type DemoGraphState = typeof DemoState.State;

export const ExtractionState = Annotation.Root({
  documentTitle: Annotation<string>(),
  documentContent: Annotation<string>(),
  extractionPacket: Annotation<ExtractedRequirementPacket | null>({
    default: () => null
  }),
  scheduleInsight: Annotation<ScheduleInsightPacket | null>({
    default: () => null
  }),
  executionLog: Annotation<string[]>({
    reducer: concatStrings,
    default: () => []
  })
});

export type ExtractionGraphState = typeof ExtractionState.State;
