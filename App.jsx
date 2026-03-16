import { useState, useEffect } from "react";
import ConfigPanel from "./components/ConfigPanel";
import SprintPreview from "./components/SprintPreview";
import StatusBar from "./components/StatusBar";
import "./App.css";

export default function App() {
  const [config, setConfig] = useState({
    gitlabUrl: "",
    projectId: "",
    gitlabToken: "",
    anthropicKey: "",
    teamVelocity: 40,
    teamSize: 4,
    sprintDurationDays: 14,
    autoAssign: true,
    priorityLabels: "priority::high,critical",
    webhookSecret: "",
  });

  const [status, setStatus] = useState({ type: "idle", message: "" });
  const [activeTab, setActiveTab] = useState("config");
  const [savedAt, setSavedAt] = useState(null);
  const [dryRunResult, setDryRunResult] = useState(null);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("sprintmind-config");
    if (saved) {
      setConfig(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    // Never save tokens to localStorage in production — use env vars
    const safeConfig = { ...config, gitlabToken: "", anthropicKey: "" };
    localStorage.setItem("sprintmind-config", JSON.stringify(safeConfig));
    setSavedAt(new Date());
    setStatus({ type: "success", message: "Configuration saved. Set tokens as GitLab CI/CD variables." });
    setTimeout(() => setStatus({ type: "idle", message: "" }), 4000);
  };

  const handleDryRun = async () => {
    if (!config.projectId || !config.gitlabToken) {
      setStatus({ type: "error", message: "Project ID and GitLab token are required for dry run." });
      return;
    }
    setStatus({ type: "loading", message: "Fetching issues and generating plan preview..." });
    setActiveTab("preview");

    try {
      const res = await fetch(`/api/dry-run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (!res.ok) throw new Error(await res.text());
      const result = await res.json();
      setDryRunResult(result);
      setStatus({ type: "success", message: `Preview ready — ${result.plannedIssues?.length} issues planned` });
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">SprintMind</span>
            <span className="logo-tag">by GitLab Duo</span>
          </div>
        </div>
        <nav className="header-nav">
          {["config", "preview", "docs"].map((tab) => (
            <button
              key={tab}
              className={`nav-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
        <div className="header-right">
          {savedAt && (
            <span className="saved-indicator">
              Saved {savedAt.toLocaleTimeString()}
            </span>
          )}
        </div>
      </header>

      <StatusBar status={status} />

      <main className="app-main">
        {activeTab === "config" && (
          <ConfigPanel
            config={config}
            onChange={(key, val) => setConfig((c) => ({ ...c, [key]: val }))}
            onSave={handleSave}
            onDryRun={handleDryRun}
          />
        )}
        {activeTab === "preview" && (
          <SprintPreview result={dryRunResult} loading={status.type === "loading"} />
        )}
        {activeTab === "docs" && <DocsPanel />}
      </main>
    </div>
  );
}

function DocsPanel() {
  return (
    <div className="docs-panel">
      <h2>Setup Guide</h2>

      <div className="doc-step">
        <div className="step-number">01</div>
        <div className="step-content">
          <h3>Install the Agent</h3>
          <p>Add the SprintMind agent config to your GitLab repository:</p>
          <code className="code-block">
            {`# In your repo root:\nmkdir -p .gitlab/agents/sprintmind\ncp config.yml .gitlab/agents/sprintmind/config.yml\ngit push`}
          </code>
        </div>
      </div>

      <div className="doc-step">
        <div className="step-number">02</div>
        <div className="step-content">
          <h3>Set CI/CD Variables</h3>
          <p>In GitLab → Settings → CI/CD → Variables, add:</p>
          <div className="var-list">
            {[
              ["ANTHROPIC_API_KEY", "Your Anthropic API key"],
              ["GITLAB_TOKEN", "Project access token (api scope)"],
              ["SPRINTMIND_VELOCITY", "Team story points per sprint"],
              ["SPRINTMIND_TEAM_SIZE", "Number of developers"],
              ["SPRINTMIND_DURATION", "Sprint length in days"],
              ["GITLAB_WEBHOOK_SECRET", "Secret for webhook verification"],
            ].map(([key, desc]) => (
              <div key={key} className="var-row">
                <code>{key}</code>
                <span>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="doc-step">
        <div className="step-number">03</div>
        <div className="step-content">
          <h3>Configure Webhook</h3>
          <p>In GitLab → Settings → Webhooks, add your SprintMind server URL:</p>
          <code className="code-block">
            {`URL: https://your-server.com/webhook\nTrigger: ✅ Milestone events\nSecret Token: [your webhook secret]`}
          </code>
        </div>
      </div>

      <div className="doc-step">
        <div className="step-number">04</div>
        <div className="step-content">
          <h3>Create a Milestone</h3>
          <p>
            Go to Issues → Milestones → New Milestone. SprintMind will automatically trigger,
            analyze all open issues, and post a structured sprint plan as a milestone comment
            within 30 seconds.
          </p>
        </div>
      </div>
    </div>
  );
}
