const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Sends sprint data to Claude and returns a structured sprint plan.
 * @param {Object} params - { milestone, issues, mergeRequests, members, config }
 * @returns {Object} sprintPlan
 */
async function analyzeSprint({ milestone, issues, mergeRequests, members, config }) {
  console.log("🧠 Calling Claude to analyze sprint...");

  // Build contributor expertise map from recent MRs
  const contributorExpertise = buildExpertiseMap(mergeRequests, members);

  const systemPrompt = `You are SprintMind, an expert agile coach embedded in GitLab as an AI agent.
Your job is to create optimal sprint plans based on issue data.

RULES:
- Use Fibonacci story points: 1, 2, 3, 5, 8, 13
- Never exceed the team's velocity in total story points for planned issues
- Identify blockers (issues that depend on others or have "blocked" in description)
- Group issues by theme based on title, labels, and description
- Suggest assignees based on contributor expertise areas
- Backlog issues that won't fit in the sprint
- Be concise and practical in recommendations

RESPOND ONLY WITH VALID JSON. No markdown, no explanation, just the JSON object.`;

  const userPrompt = `Analyze these GitLab issues and create a sprint plan.

MILESTONE: ${JSON.stringify({ title: milestone.title, description: milestone.description, due_date: milestone.due_date })}

TEAM CONFIG:
- Velocity: ${config.teamVelocity} story points per sprint
- Team size: ${config.teamSize} developers  
- Sprint duration: ${config.sprintDurationDays} days
- Priority labels to prioritize: ${config.priorityLabels.join(", ")}

CONTRIBUTOR EXPERTISE (from recent MRs):
${JSON.stringify(contributorExpertise, null, 2)}

OPEN ISSUES (${issues.length} total):
${JSON.stringify(
  issues.map((i) => ({
    iid: i.iid,
    title: i.title,
    description: i.description?.slice(0, 300),
    labels: i.labels,
    weight: i.weight,
    author: i.author?.username,
  })),
  null,
  2
)}

Return a JSON object with this exact structure:
{
  "plannedIssues": [
    {
      "iid": number,
      "title": string,
      "storyPoints": number,
      "theme": string,
      "isBlocker": boolean,
      "suggestedAssigneeId": number | null,
      "suggestedAssigneeName": string | null,
      "existingLabels": string[],
      "reasoning": string
    }
  ],
  "backloggedIssues": [
    {
      "iid": number,
      "title": string,
      "reason": string
    }
  ],
  "blockers": [
    {
      "iid": number,
      "reason": string
    }
  ],
  "recommendations": string[]
}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4000,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const rawText = response.content[0]?.text || "{}";

  try {
    // Strip any accidental markdown fences
    const clean = rawText.replace(/```json|```/g, "").trim();
    const plan = JSON.parse(clean);
    console.log(`✅ Claude returned sprint plan: ${plan.plannedIssues?.length} planned, ${plan.backloggedIssues?.length} backlogged`);
    return plan;
  } catch (err) {
    console.error("❌ Failed to parse Claude response:", rawText);
    throw new Error("Claude returned invalid JSON");
  }
}

/**
 * Builds a contributor expertise map from recent merged MRs.
 * Maps usernames to the file paths / components they've worked on.
 */
function buildExpertiseMap(mergeRequests, members) {
  const expertise = {};

  for (const mr of mergeRequests) {
    const author = mr.author?.username;
    if (!author) continue;

    if (!expertise[author]) {
      expertise[author] = {
        id: mr.author.id,
        username: author,
        areas: [],
        mrCount: 0,
      };
    }

    expertise[author].mrCount++;

    // Extract components from MR title/labels
    if (mr.labels?.length > 0) {
      expertise[author].areas.push(...mr.labels);
    }

    // Heuristic: extract component from MR title patterns like "feat(auth): ..."
    const scopeMatch = mr.title?.match(/\(([^)]+)\)/);
    if (scopeMatch) {
      expertise[author].areas.push(scopeMatch[1]);
    }
  }

  // Deduplicate areas
  for (const user of Object.values(expertise)) {
    user.areas = [...new Set(user.areas)].slice(0, 10);
  }

  return expertise;
}

module.exports = { analyzeSprint };
