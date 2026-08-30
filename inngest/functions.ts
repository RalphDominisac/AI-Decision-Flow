import { inngest } from "./client";
import OpenAI from "openai";

interface WorkflowNode {
  id: string;
  data: {
    prompt: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface WorkflowEdge {
  source: string;
  target: string;
  sourceHandle?: string | null;
  [key: string]: unknown;
}

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "AI Decision Flow",
  },
});

export const processAiWorkflow = inngest.createFunction(
  {
    id: "process-ai-workflow",
    triggers: [{ event: "flow/workflow.started" }],
  },
  async ({ event, step }) => {
    const nodes = event.data.nodes as WorkflowNode[];
    const edges = event.data.edges as WorkflowEdge[];
    const startNodeId = event.data.startNodeId as string;

    let currentNodeId: string | null = startNodeId;
    const executionPath: Array<{ nodeId: string; decision: string }> = [];

    while (currentNodeId) {
      const currentNode = nodes.find(
        (n: WorkflowNode) => n.id === currentNodeId,
      );
      if (!currentNode) break;

      // 1. Explicitly annotate the async callback return type to resolve TS7022 on decision
      const decision: string = await step.run(
        `evaluate-${currentNodeId}`,
        async (): Promise<string> => {
          const response = await openai.chat.completions.create({
            model: "openrouter/free",
            messages: [
              {
                role: "system",
                content:
                  "You are a decision node in an automated workflow. Analyze the prompt and respond strictly with EXACTLY 'YES' or 'NO'. No extra words or punctuation.",
              },
              { role: "user", content: currentNode.data.prompt },
            ],
            temperature: 0,
          });

          const rawResult = response.choices[0].message.content
            ?.trim()
            .toUpperCase();
          return rawResult?.includes("YES") ? "YES" : "NO";
        },
      );

      executionPath.push({ nodeId: currentNodeId, decision });

      // 2. Explicitly type matchingEdge to resolve TS7022
      const matchingEdge: WorkflowEdge | undefined = edges.find(
        (e: WorkflowEdge) =>
          e.source === currentNodeId && e.sourceHandle === decision,
      );

      currentNodeId = matchingEdge ? matchingEdge.target : null;
    }

    return { success: true, path: executionPath };
  },
);
