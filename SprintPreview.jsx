export default function SprintPreview({ result, loading }) {
  if (loading) {
    return (
      <div className="preview-loading">
        <div className="spinner" />
        <p>Claude is analyzing your issues...</p>
        <p className="loading-sub">Fetching issues → Building expertise map → Generating plan</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="preview-empty">
        <span className="empty-icon">📋</span>
        <h3>No preview yet</h3>
        <p>Go to Config and click <strong>Run Preview</strong> to generate a sprint plan from your live GitLab issues.</p>
      </div>
    );
  }

  const totalPoints = result.plannedIssues?.reduce((s, i) => s + i.storyPoints, 0) || 0;
  const grouped = groupByTheme(result.plannedIssues || []);

  return (
    <div className="sprint-preview">
      {/* Summary Bar */}
      <div className="preview-summary">
        <SummaryCard value={result.plannedIssues?.length || 0} label="Issues Planned" color="green" />
        <SummaryCard value={totalPoints} label="Story Points" color="blue" />
        <SummaryCard value={result.backloggedIssues?.length || 0} label="Backlogged" color="yellow" />
        <SummaryCard value={result.blockers?.length || 0} label="Blockers" color="red" />
      </div>

      {/* Themes */}
      <div className="themes-grid">
        {Object.entries(grouped).map(([theme, issues]) => {
          const pts = issues.reduce((s, i) => s + i.storyPoints, 0);
          return (
            <div key={theme} className="theme-card">
              <div className="theme-header">
                <span className="theme-name">{theme}</span>
                <span className="theme-pts">{pts} pts</span>
              </div>
              <div className="issue-list">
                {issues.map((issue) => (
                  <div key={issue.iid} className={`issue-row ${issue.isBlocker ? "blocker" : ""}`}>
                    <span className="issue-id">#{issue.iid}</span>
                    <span className="issue-title">{issue.title}</span>
                    <span className="issue-sp">{issue.storyPoints}</span>
                    {issue.suggestedAssigneeName && (
                      <span className="issue-assignee">@{issue.suggestedAssigneeName}</span>
                    )}
                    {issue.isBlocker && <span className="blocker-badge">BLOCKER</span>}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recommendations */}
      {result.recommendations?.length > 0 && (
        <div className="recommendations">
          <h3>💡 Agent Recommendations</h3>
          <ul>
            {result.recommendations.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Backlog */}
      {result.backloggedIssues?.length > 0 && (
        <div className="backlog-section">
          <h3>📦 Backlogged Issues</h3>
          {result.backloggedIssues.map((i) => (
            <div key={i.iid} className="backlog-row">
              <span className="issue-id">#{i.iid}</span>
              <span className="issue-title">{i.title}</span>
              <span className="backlog-reason">{i.reason}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryCard({ value, label, color }) {
  return (
    <div className={`summary-card color-${color}`}>
      <span className="summary-value">{value}</span>
      <span className="summary-label">{label}</span>
    </div>
  );
}

function groupByTheme(issues) {
  return issues.reduce((acc, issue) => {
    const theme = issue.theme || "General";
    if (!acc[theme]) acc[theme] = [];
    acc[theme].push(issue);
    return acc;
  }, {});
}
