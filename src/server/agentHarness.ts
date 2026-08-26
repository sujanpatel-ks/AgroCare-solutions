import type { AgroCareContext } from "./context";
import { buildAgroCareContext } from "./context";
import { createToolRegistry, type ToolRuntime } from "./tools";
import { createTrace, traceComplete, traceToolEnd, traceToolStart } from "./trace";
import { validateToolResult, type SafetyDecision } from "./safety";

export type AgroCareAgentRequest = { userId: string; toolName: string; input?: Record<string, unknown>; context?: Partial<AgroCareContext> };
export type AgroCareAgentResult = { status: "success" | "escalation" | "fallback"; result?: unknown; toolsUsed: string[]; safety?: SafetyDecision; traceId: string; requestId: string; intent?: string };

function inferChatIntent(message: unknown) {
  const text = typeof message === "string" ? message.toLowerCase() : "";
  if (/price|mandi|sell|rate|दाम|भाव|ದರ|ಬೆಲೆ/.test(text)) return "market";
  if (/weather|rain|wind|spray|मौसम|बारिश|मಳೆ|ಹವಾಮಾನ/.test(text)) return "weather";
  if (/termite|aphid|itk|traditional|दीमक|माहू|ಗೆದ್ದಲು|ಕೀಟ/.test(text)) return "itk";
  if (/diagnos|disease|leaf|crop problem|रोग|फसल|ರೋಗ|ಬೆಳೆ/.test(text)) return "diagnosis";
  return "general";
}

export async function runAgroCareAgent(request: AgroCareAgentRequest, runtime: ToolRuntime = {}): Promise<AgroCareAgentResult> {
  const intent = request.toolName === "chat" ? inferChatIntent(request.input?.message) : request.toolName;
  const context = buildAgroCareContext({ userId: request.userId, ...request.context, taskIntent: intent });
  const trace = createTrace(context.userId, context.taskIntent); const tool = createToolRegistry(runtime).get(request.toolName);
  if (!tool) { traceComplete(trace, "fallback"); return { status: "fallback", toolsUsed: [], traceId: trace.traceId, requestId: trace.requestId, intent }; }
  const startedAt = traceToolStart(trace, tool.name);
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => reject(new Error("Tool timeout")), tool.timeoutMs);
    });
    const result = await Promise.race([tool.execute({ ...(request.input || {}), intent }, context), timeout]);
    traceToolEnd(trace, tool.name, startedAt, true); const safety = validateToolResult(tool.name, result);
    const status = safety.action === "ESCALATE" ? "escalation" : "success"; traceComplete(trace, status);
    return { status, result, toolsUsed: trace.toolsUsed, safety, traceId: trace.traceId, requestId: trace.requestId, intent };
  } catch { traceToolEnd(trace, tool.name, startedAt, false); traceComplete(trace, "fallback"); return { status: "fallback", toolsUsed: trace.toolsUsed, traceId: trace.traceId, requestId: trace.requestId, intent };
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
  }
}
