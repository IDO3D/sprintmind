const express = require("express");
const crypto = require("crypto");
const { analyzeSprint } = require("./claude");
const { getIssues, getMergeRequests, updateIssue, createMilestoneNote, getProjectMembers } = require("./gitlab");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.GITLAB_WEBHOOK_SECRET;

// ─── Webhook Signature Verification ───────────────────────────────────────────
function verifySignature(req) {
  const token = req.headers["x-gitlab-token"];
  if (!WEBHOOK_SECRET) return true; // skip in dev
  return token === WEBHOOK_SECRET;
}

// ─── Main Webhook Handler ─────────────────────────────────────────────────────
app.post("/webhook", async (req, res) => {
  if (!verifySignature(req)) {
    console.warn("⚠️  Unauthorized webhook request");
    return res.status(401).json({ error: "Unauthorized" });
  }

  const event = req.headers["x-gitlab-event"];
  const payload = req.body;

  console.log(`📥 Received GitLab event: ${event}`);

  // Only handle Milestone Hook events
  if (event !== "Milestone Hook") {
    return res.status(200).json({ message: "Event ignored" });
  }

  // Only trigger on milestone creation
  if (payload.object_attributes?.action !== "create") {
    return res.status(200).json({ message: "Not a create event, ignored" });
  }

  const milestone = payload.object_attributes;
  const projectId = payload.project?.id;

  if (!projectId || !milestone?.id) {
    return res.status(400).json({ error: "Missing project or milestone data" });
  }

  console.log(`🚀 New milestone created: "${milestone.title}" (ID: ${milestone.id})`);

  // Respond immediately to GitLab — don't make them wait
  res.status(200).json({ message: "SprintMind agent triggered", milestone: milestone.title });

  // Run the agent asynchronously
  runSprintMindAgent(projectId, milestone).catch((err) => {
    console.error("❌ SprintMind agent failed:", err.message);
  });
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", agent: "SprintMind", version: "1.0.0" });
});

// ─── Core Agent Logic ─────────────────────────────────────────────────────────
async function runSprintMindAgent(projectId, milestone) {
  console.log("🤖 SprintMind agent starting...");

  // 1. Fetch all open, unassigned issues
  const issues = await getIssues(projectId);
  console.log(`📋 Found ${issues.length} open issues`);

  if (issues.length === 0) {
    console.log("ℹ️  No open issues found, nothing to plan.");
    return;
  }

  // 2. Fetch recent MRs to understand contributor expertise
  const mergeRequests = await getMergeRequests(projectId);

  // 3. Fetch team members
  const members = await getProjectMembers(projectId);

  // 4. Build configuration from environment variables
  const config = {
    teamVelocity: parseInt(process.env.SPRINTMIND_VELOCITY || "40"),
    teamSize: parseInt(process.env.SPRINTMIND_TEAM_SIZE || "4"),
    sprintDurationDays: parseInt(process.env.SPRINTMIND_DURATION || "14"),
    autoAssign: process.env.SPRINTMIND_AUTO_ASSIGN !== "false",
    priorityLabels: (process.env.SPRINTMIND_PRIORITY_LABELS || "priority::high,critical").split(","),
  };

  console.log("⚙️  Config:", config);

  // 5. Call Claude to analyze and plan the sprint
  const sprintPlan = await analyzeSprint({
    milestone,
    issues,
    mergeRequests,
    members,
    config,
  });

  console.log(`✅ Sprint plan generated with ${sprintPlan.plannedIssues.length} issues planned`);

  // 6. Apply story point labels and assign issues to milestone
  for (const planned of sprintPlan.plannedIssues) {
    const updateData = {
      labels: [...(planned.existingLabels || []), `sp::${planned.storyPoints}`].join(","),
      milestone_id: milestone.id,
      weight: planned.storyPoints,
    };

    if (config.autoAssign && planned.suggestedAssigneeId) {
      updateData.assignee_ids = [planned.suggestedAssigneeId];
    }

    await updateIssue(projectId, planned.iid, updateData);
    console.log(`  ✏️  Updated issue #${planned.iid}: ${planned.title} → ${planned.storyPoints}sp`);
  }

  // 7. Post sprint plan summary as a milestone note
  const summaryComment = formatSprintPlanComment(sprintPlan, milestone, config);
  await createMilestoneNote(projectId, milestone.id, summaryComment);

  console.log("🎉 SprintMind agent completed successfully!");
}

// ─── Format Sprint Plan as GitLab Markdown Comment ───────────────────────────
function formatSprintPlanComment(sprintPlan, milestone, config) {
  const totalPoints = sprintPlan.plannedIssues.reduce((sum, i) => sum + i.storyPoints, 0);
  const utilizationPct = Math.round((totalPoints / config.teamVelocity) * 100);

  const groupedByTheme = sprintPlan.plannedIssues.reduce((acc, issue) => {
    const theme = issue.theme || "General";
    if (!acc[theme]) acc[theme] = [];
    acc[theme].push(issue);
    return acc;
  }, {});

  let comment = `## 🤖 SprintMind — Sprint Plan\n\n`;
  comment += `> Auto-generated by SprintMind AI Agent on ${new Date().toLocaleDateString()}\n\n`;
  comment += `### 📊 Sprint Summary\n`;
  comment += `| Metric | Value |\n|---|---|\n`;
  comment += `| Milestone | **${milestone.title}** |\n`;
  comment += `| Issues Planned | ${sprintPlan.plannedIssues.length} |\n`;
  comment += `| Story Points | ${totalPoints} / ${config.teamVelocity} (${utilizationPct}% capacity) |\n`;
  comment += `| Team Size | ${config.teamSize} devs |\n`;
  comment += `| Sprint Duration | ${config.sprintDurationDays} days |\n\n`;

  comment += `### 📋 Issues by Theme\n\n`;
  for (const [theme, issues] of Object.entries(groupedByTheme)) {
    const themePoints = issues.reduce((sum, i) => sum + i.storyPoints, 0);
    comment += `#### ${theme} _(${themePoints} pts)_\n`;
    for (const issue of issues) {
      const assignee = issue.suggestedAssigneeName ? ` → @${issue.suggestedAssigneeName}` : "";
      const blocker = issue.isBlocker ? " 🚧 **BLOCKER**" : "";
      comment += `- [ ] #${issue.iid} **${issue.title}** \`sp::${issue.storyPoints}\`${assignee}${blocker}\n`;
    }
    comment += "\n";
  }

  if (sprintPlan.backloggedIssues?.length > 0) {
    comment += `### 📦 Backlogged (over capacity)\n`;
    for (const issue of sprintPlan.backloggedIssues) {
      comment += `- #${issue.iid} ${issue.title}\n`;
    }
    comment += "\n";
  }

  if (sprintPlan.blockers?.length > 0) {
    comment += `### 🚧 Blockers & Dependencies\n`;
    for (const blocker of sprintPlan.blockers) {
      comment += `- #${blocker.iid}: ${blocker.reason}\n`;
    }
    comment += "\n";
  }

  comment += `### 💡 Agent Recommendations\n`;
  comment += sprintPlan.recommendations?.map((r) => `- ${r}`).join("\n") || "_None_";
  comment += `\n\n---\n_Powered by [SprintMind](https://gitlab.com/gitlab-ai-hackathon) · GitLab Duo Agent Platform + Claude_`;

  return comment;
}

app.listen(PORT, () => {
  console.log(`🚀 SprintMind webhook server running on port ${PORT}`);
});

module.exports = app;
