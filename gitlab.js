const GITLAB_URL = process.env.GITLAB_URL || "https://gitlab.com";
const GITLAB_TOKEN = process.env.GITLAB_TOKEN;

if (!GITLAB_TOKEN) {
  console.warn("⚠️  GITLAB_TOKEN not set — GitLab API calls will fail");
}

const headers = {
  "PRIVATE-TOKEN": GITLAB_TOKEN,
  "Content-Type": "application/json",
};

async function apiRequest(path, options = {}) {
  const url = `${GITLAB_URL}/api/v4${path}`;
  const res = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitLab API error ${res.status} on ${path}: ${body}`);
  }

  return res.json();
}

// ─── Paginated fetch helper ───────────────────────────────────────────────────
async function fetchAllPages(path, params = {}) {
  const results = [];
  let page = 1;

  while (true) {
    const query = new URLSearchParams({ ...params, page, per_page: 100 }).toString();
    const data = await apiRequest(`${path}?${query}`);

    if (!Array.isArray(data) || data.length === 0) break;
    results.push(...data);
    if (data.length < 100) break;
    page++;
  }

  return results;
}

// ─── Issues ───────────────────────────────────────────────────────────────────
async function getIssues(projectId) {
  return fetchAllPages(`/projects/${projectId}/issues`, {
    state: "opened",
    scope: "all",
  });
}

// ─── Merge Requests ───────────────────────────────────────────────────────────
async function getMergeRequests(projectId) {
  return fetchAllPages(`/projects/${projectId}/merge_requests`, {
    state: "merged",
  });
}

// ─── Project Members ──────────────────────────────────────────────────────────
async function getProjectMembers(projectId) {
  return fetchAllPages(`/projects/${projectId}/members/all`);
}

// ─── Update Issue ─────────────────────────────────────────────────────────────
async function updateIssue(projectId, issueIid, data) {
  return apiRequest(`/projects/${projectId}/issues/${issueIid}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// ─── Create Milestone Note ────────────────────────────────────────────────────
async function createMilestoneNote(projectId, milestoneId, body) {
  // GitLab doesn't support milestone notes directly via API,
  // so we create a project-level note referencing the milestone
  return apiRequest(`/projects/${projectId}/milestones/${milestoneId}/issues`, {
    method: "GET",
  }).then(async (issues) => {
    // Post to the first issue in the milestone, or create a dedicated issue
    if (issues.length > 0) {
      return apiRequest(`/projects/${projectId}/issues/${issues[0].iid}/notes`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
    }
    // Fallback: create a new issue as the sprint plan document
    return apiRequest(`/projects/${projectId}/issues`, {
      method: "POST",
      body: JSON.stringify({
        title: `🤖 SprintMind Plan — ${new Date().toLocaleDateString()}`,
        description: body,
        milestone_id: milestoneId,
        labels: "sprintmind,sprint-plan",
      }),
    });
  });
}

// ─── Get Project Info ─────────────────────────────────────────────────────────
async function getProject(projectId) {
  return apiRequest(`/projects/${projectId}`);
}

// ─── List Project Labels ──────────────────────────────────────────────────────
async function getLabels(projectId) {
  return fetchAllPages(`/projects/${projectId}/labels`);
}

module.exports = {
  getIssues,
  getMergeRequests,
  getProjectMembers,
  updateIssue,
  createMilestoneNote,
  getProject,
  getLabels,
};
