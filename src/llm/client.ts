export type LlmMessage = {
  role: "system" | "user";
  content: string;
};

export interface LlmClient {
  complete(messages: LlmMessage[]): Promise<string>;
  completeJson<T>(messages: LlmMessage[]): Promise<T>;
}

type OpenAiPayload = {
  model: string;
  messages: LlmMessage[];
  temperature?: number;
  response_format?: {
    type: "json_object";
  };
};

function extractJsonBlock(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  return raw.trim();
}

class OpenAiCompatibleClient implements LlmClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY ?? "";
    this.baseUrl = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";
    this.model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";

    if (!this.apiKey) {
      throw new Error("Missing OPENAI_API_KEY. Set it or switch DEMO_PROVIDER=stub.");
    }
  }

  async complete(messages: LlmMessage[]): Promise<string> {
    const payload: OpenAiPayload = {
      model: this.model,
      messages,
      temperature: 0.2
    };

    const result = await this.request(payload);
    return result;
  }

  async completeJson<T>(messages: LlmMessage[]): Promise<T> {
    const payload: OpenAiPayload = {
      model: this.model,
      messages,
      temperature: 0,
      response_format: {
        type: "json_object"
      }
    };

    const raw = await this.request(payload);
    return JSON.parse(extractJsonBlock(raw)) as T;
  }

  private async request(payload: OpenAiPayload): Promise<string> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`LLM request failed: ${response.status} ${response.statusText}\n${text}`);
    }

    const data = await response.json() as {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
    };

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("LLM response did not contain message content.");
    }

    return content;
  }
}

class StubClient implements LlmClient {
  async complete(messages: LlmMessage[]): Promise<string> {
    const userInput = messages[messages.length - 1]?.content ?? "";
    const systemInput = messages[0]?.content ?? "";

    if (systemInput.includes("工程实现说明书")) {
      return [
        "# 工程实现说明书",
        "",
        "## 需求背景",
        "移动薪酬项目希望缩短员工查看工资详情的路径，并补足发薪提醒能力。",
        "",
        "## 本次目标",
        "- 首页新增本月工资快捷入口",
        "- 工资详情页支持发薪说明展示",
        "- 发薪日前一天发送 App 内提醒",
        "- 未实名认证用户先完成认证引导",
        "",
        "## 范围边界",
        "- 不改动薪资计算逻辑",
        "- 复用消息中心",
        "- 仅支持 App H5 容器",
        "",
        "## 功能拆解",
        "1. 首页工资卡片入口",
        "2. 工资详情页说明折叠区",
        "3. 实名校验拦截逻辑",
        "4. 发薪提醒触发链路",
        "",
        "## 依赖与风险",
        "- 依赖账户中心实名认证字段",
        "- 依赖消息中心模板接口",
        "- HR 公告长度未明确",
        "",
        "## 建议实现步骤",
        "1. 确认 UI 与认证态交互",
        "2. 接入消息模板接口",
        "3. 完成详情页与首页改造",
        "4. 联调与回归",
        "",
        "## 验收标准",
        "- 首页可直达工资详情",
        "- 未实名认证用户不能直接查看详情",
        "- 提醒消息能按期发送",
        "",
        "## 排期提醒",
        "- 4/16 前端开发完成",
        "- 4/18 前完成联调",
        "- 4/25 灰度发布"
      ].join("\n");
    }

    return "Stub text response";
  }

  async completeJson<T>(messages: LlmMessage[]): Promise<T> {
    const userInput = messages[messages.length - 1]?.content ?? "";
    const systemInput = messages[0]?.content ?? "";

    if (systemInput.includes("发版风险等级")) {
      return {
        engineeringMilestones: [
          "4/08 前完成需求澄清",
          "4/16 前完成前端开发",
          "4/18 前完成联调",
          "4/25 灰度"
        ],
        criticalPath: [
          "实名认证字段接入",
          "消息中心模板投递接口联调"
        ],
        blockedBy: [
          "UI 设计稿交付",
          "消息中心接口开放"
        ],
        releaseRiskLevel: "medium",
        notes: [
          "老版本容器兼容性需要提前验证",
          "HR 公告长度要在开发前锁定"
        ]
      } as T;
    }

    if (systemInput.includes("需求排期文档")) {
      return {
        projectName: "移动薪酬项目",
        businessBackground: "员工难以快速找到工资详情入口，HR 希望补齐发薪提醒。",
        goals: [
          "提供首页快捷入口",
          "补充发薪说明展示",
          "补充 App 内提醒",
          "接入实名认证前置校验"
        ],
        scopeIn: [
          "首页工资卡片",
          "详情页折叠区",
          "提醒消息接入",
          "实名认证拦截"
        ],
        scopeOut: [
          "薪资计算逻辑改造",
          "短信提醒",
          "Web 端适配"
        ],
        dependencies: [
          "账户中心实名认证字段",
          "消息中心模板投递接口",
          "UI 设计稿"
        ],
        risks: [
          "消息中心接口延期",
          "公告长度不明确",
          "折叠区动画兼容性风险"
        ],
        schedule: [
          { milestone: "需求澄清", date: "4/08" },
          { milestone: "方案联调", date: "4/12" },
          { milestone: "前端开发完成", date: "4/16" },
          { milestone: "联调完成", date: "4/18" },
          { milestone: "测试回归", date: "4/22" },
          { milestone: "灰度", date: "4/25" }
        ],
        acceptanceCriteria: [
          "首页可直达工资详情",
          "未实名用户被引导认证",
          "提醒消息按期送达",
          "公告展示稳定"
        ],
        ambiguities: [
          "HR 公告最大长度未定义",
          "老容器动画兼容性需要确认"
        ]
      } as T;
    }

    if (systemInput.includes("工程方案 reviewer")) {
      return {
        score: 82,
        verdict: "revise",
        reasons: [
          "说明书已具备主要结构，但待确认项可以更具体。"
        ],
        missingItems: [
          "缺少接口异常兜底说明"
        ],
        suggestedEdits: [
          "补充依赖失败时的降级策略",
          "在待确认项中写明 HR 公告字段约束"
        ]
      } as T;
    }

    throw new Error(`Stub client could not route the JSON request.\nSystem:\n${systemInput}\nUser:\n${userInput}`);
  }
}

export function createLlmClient(): LlmClient {
  const provider = process.env.DEMO_PROVIDER ?? "openai";
  if (provider === "stub") {
    return new StubClient();
  }
  return new OpenAiCompatibleClient();
}
