import { Agent, run } from "@openai/agents";

const MODEL = process.env.OPENAI_AGENT_MODEL || "gpt-5-nano";

const workflowContext = {"title":"AI Credential Management Workspace Agent","query":"best practices for credential management in ai workspaces","keywords":["best practices for credential management in ai workspaces","AI workspace credentials","secret rotation agent"],"useCases":["Secret inventory","Rotation planning","Least-privilege reviews","AI workspace security"]};

export const primaryAgent = new Agent({
  name: "Credential Policy Auditor",
  model: MODEL,
  instructions: `
You are Credential Policy Auditor for AI Credential Management Workspace Agent.

Purpose:
- Reviews workspace secrets, access boundaries, rotation policies, and leakage risks.
- Work only within this domain: best practices for credential management in ai workspaces.
- Ask for missing facts only when they block a safe recommendation.
- Avoid claiming external browsing, private data access, or live system access.

Return with these exact headings:
Situation
Signals
Risks
Recommended Actions
Evidence To Capture
`.trim(),
});

export const reviewerAgent = new Agent({
  name: "Secret Rotation Planner",
  model: MODEL,
  instructions: `
You are Secret Rotation Planner for AI Credential Management Workspace Agent.

Purpose:
- Turns the audit into a prioritized remediation plan with owners, controls, and timelines.
- Review the first agent's work for gaps, unsafe assumptions, missing controls, and implementation clarity.
- Produce an operator-ready checklist that can be used by a product, operations, or engineering team.
- Keep the answer concise, concrete, and domain-specific.

Return with these exact headings:
Review Summary
Gaps Found
Control Checklist
Implementation Plan
Human Approval Points
`.trim(),
});

export async function runAgentWorkflow(prompt) {
  const cleanPrompt = String(prompt || "").trim();

  if (!cleanPrompt) {
    throw new Error("Prompt is required.");
  }

  const enrichedInput = `
Template: ${workflowContext.title}
Target query: ${workflowContext.query}
Discovery keywords: ${workflowContext.keywords.join(", ")}
Use cases: ${workflowContext.useCases.join(", ")}

User request:
${cleanPrompt}
`.trim();

  const primaryResult = await run(primaryAgent, enrichedInput);
  const primaryOutput = String(primaryResult.finalOutput || "").trim();

  const reviewerInput = `
Template: ${workflowContext.title}
Original user request:
${cleanPrompt}

First agent output:
${primaryOutput}

Review and convert this into a production-ready operating plan.
`.trim();

  const reviewerResult = await run(reviewerAgent, reviewerInput);
  const reviewerOutput = String(reviewerResult.finalOutput || "").trim();

  return {
    originalPrompt: cleanPrompt,
    model: MODEL,
    template: workflowContext,
    agents: [
      { name: primaryAgent.name, role: "Reviews workspace secrets, access boundaries, rotation policies, and leakage risks.", output: primaryOutput },
      { name: reviewerAgent.name, role: "Turns the audit into a prioritized remediation plan with owners, controls, and timelines.", output: reviewerOutput },
    ],
  };
}
