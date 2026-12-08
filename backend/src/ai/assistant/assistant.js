// Travel Assistant as a LangGraph state graph:
//
//   START -> agent --(tool calls?)--> tools --> agent ...
//                 \--(plain answer)--> finish -> END
//
// The graph only wires the steps together. The model is still our LlmClient port (Gemini lives in
// gemini.js, nothing from LangChain touches the model), the tools are still the read-only
// Assistant Tools, and the step budget is still enforced here, so every test runs with fakes.
// Each node also writes a small trace entry, which the UI shows as "how I got this answer".
import { Annotation, END, START, StateGraph } from '@langchain/langgraph';

const SYSTEM = [
  'You are the Travel Assistant of a solo travel companion app.',
  'Answer questions about Travel Plans using the tools; never invent plans, dates or people.',
  'If the tools return nothing useful, say so plainly.',
].join(' ');

export const STEP_LIMIT_REPLY =
  'Sorry, I could not finish looking that up. Please try a more specific question.';

// What the model sees of a tool: everything except the function that runs it.
const declare = ({ name, description, parameters }) => ({ name, description, parameters });

// The model chooses the tool name and arguments, so both are untrusted. A failure becomes an
// error result the model can react to; its message is generic so no stack or internals leak.
async function runTool(tools, { name, args }) {
  const tool = tools.find((t) => t.name === name);
  if (!tool) return { error: `unknown tool "${name}"` };
  try {
    return await tool.run(args ?? {});
  } catch {
    return { error: 'the tool failed' };
  }
}

// A short, safe description of a tool result for the trace (no raw data).
function summarise(result) {
  if (result?.error) return `error: ${result.error}`;
  if (Array.isArray(result?.plans)) return `${result.plans.length} plan(s) found`;
  if (result?.plan) return 'plan details read';
  return 'done';
}

const State = Annotation.Root({
  conversation: Annotation({ reducer: (_old, next) => next, default: () => [] }),
  pendingCalls: Annotation({ reducer: (_old, next) => next, default: () => [] }),
  reply: Annotation({ reducer: (_old, next) => next, default: () => null }),
  modelCalls: Annotation({ reducer: (_old, next) => next, default: () => 0 }),
  trace: Annotation({ reducer: (old, added) => [...old, ...added], default: () => [] }),
});

export function buildAssistantGraph({ llm, tools, maxSteps }) {
  const declarations = tools.map(declare);

  // Node 1: ask the model. It answers, or asks for tools.
  async function agent(state) {
    if (state.modelCalls >= maxSteps) {
      return {
        reply: STEP_LIMIT_REPLY,
        pendingCalls: [],
        trace: [{ node: 'limit', detail: `stopped after ${maxSteps} model calls` }],
      };
    }
    const answer = await llm.generate({
      system: SYSTEM,
      messages: [...state.conversation],
      tools: declarations,
    });
    const modelCalls = state.modelCalls + 1;
    if (answer.toolCalls.length === 0) {
      return {
        modelCalls,
        reply: answer.text,
        pendingCalls: [],
        trace: [{ node: 'agent', detail: 'wrote the answer' }],
      };
    }
    return {
      modelCalls,
      pendingCalls: answer.toolCalls,
      trace: [
        { node: 'agent', detail: `asked for ${answer.toolCalls.map((c) => c.name).join(', ')}` },
      ],
    };
  }

  // Node 2: run the requested tools and hand the results back to the model.
  async function toolNode(state) {
    const added = [];
    const trace = [];
    for (const call of state.pendingCalls) {
      const result = await runTool(tools, call);
      const { thoughtSignature } = call; // opaque; the model needs it back with its own call
      added.push({
        role: 'tool',
        name: call.name,
        args: call.args,
        result,
        ...(thoughtSignature && { thoughtSignature }),
      });
      trace.push({
        node: 'tool',
        name: call.name,
        args: call.args ?? {},
        detail: summarise(result),
      });
    }
    return { conversation: [...state.conversation, ...added], pendingCalls: [], trace };
  }

  // After the model: more tools, or we have a reply (an answer or the step limit).
  const route = (state) =>
    state.reply === null && state.pendingCalls.length > 0 ? 'tools' : 'finish';

  return new StateGraph(State)
    .addNode('agent', agent)
    .addNode('tools', toolNode)
    .addNode('finish', () => ({}))
    .addEdge(START, 'agent')
    .addConditionalEdges('agent', route, { tools: 'tools', finish: 'finish' })
    .addEdge('tools', 'agent')
    .addEdge('finish', END)
    .compile();
}

// Returns { reply, steps, trace }. steps = how many times the model was called.
export async function runAssistant({ llm, tools, messages, maxSteps = 5 }) {
  const graph = buildAssistantGraph({ llm, tools, maxSteps });
  // Every agent/tools round is two graph steps, so leave room beyond the model budget.
  const final = await graph.invoke(
    { conversation: [...messages] },
    { recursionLimit: maxSteps * 2 + 5 },
  );
  const steps = final.reply === STEP_LIMIT_REPLY ? maxSteps : final.modelCalls;
  return { reply: final.reply, steps, trace: final.trace };
}
