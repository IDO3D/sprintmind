export default function ConfigPanel({ config, onChange, onSave, onDryRun }) {
  return (
    <div className="config-panel">
      <div className="config-grid">

        {/* ── Connection ──────────────────────────────── */}
        <section className="config-section">
          <div className="section-header">
            <span className="section-icon">🔗</span>
            <h2>Connection</h2>
          </div>

          <Field label="GitLab URL" hint="e.g. https://gitlab.com">
            <input
              type="url"
              value={config.gitlabUrl}
              onChange={(e) => onChange("gitlabUrl", e.target.value)}
              placeholder="https://gitlab.com"
            />
          </Field>

          <Field label="Project ID" hint="Found in project Settings → General">
            <input
              type="text"
              value={config.projectId}
              onChange={(e) => onChange("projectId", e.target.value)}
              placeholder="12345678"
            />
          </Field>

          <Field label="GitLab Token" hint="Use CI/CD variable GITLAB_TOKEN in production">
            <input
              type="password"
              value={config.gitlabToken}
              onChange={(e) => onChange("gitlabToken", e.target.value)}
              placeholder="glpat-xxxxxxxxxxxx"
            />
          </Field>

          <Field label="Anthropic API Key" hint="Use CI/CD variable ANTHROPIC_API_KEY in production">
            <input
              type="password"
              value={config.anthropicKey}
              onChange={(e) => onChange("anthropicKey", e.target.value)}
              placeholder="sk-ant-xxxxxxxxxxxx"
            />
          </Field>

          <Field label="Webhook Secret" hint="Match this to your GitLab webhook config">
            <input
              type="password"
              value={config.webhookSecret}
              onChange={(e) => onChange("webhookSecret", e.target.value)}
              placeholder="your-secret"
            />
          </Field>
        </section>

        {/* ── Sprint Settings ──────────────────────────── */}
        <section className="config-section">
          <div className="section-header">
            <span className="section-icon">⚙️</span>
            <h2>Sprint Settings</h2>
          </div>

          <Field
            label={`Team Velocity — ${config.teamVelocity} pts`}
            hint="Story points your team completes per sprint"
          >
            <div className="slider-row">
              <span>10</span>
              <input
                type="range"
                min="10"
                max="120"
                step="5"
                value={config.teamVelocity}
                onChange={(e) => onChange("teamVelocity", parseInt(e.target.value))}
              />
              <span>120</span>
            </div>
          </Field>

          <Field
            label={`Team Size — ${config.teamSize} devs`}
            hint="Number of developers on this sprint"
          >
            <div className="slider-row">
              <span>1</span>
              <input
                type="range"
                min="1"
                max="20"
                step="1"
                value={config.teamSize}
                onChange={(e) => onChange("teamSize", parseInt(e.target.value))}
              />
              <span>20</span>
            </div>
          </Field>

          <Field
            label={`Sprint Duration — ${config.sprintDurationDays} days`}
            hint="Length of your sprint"
          >
            <div className="slider-row">
              <span>7</span>
              <input
                type="range"
                min="7"
                max="30"
                step="1"
                value={config.sprintDurationDays}
                onChange={(e) => onChange("sprintDurationDays", parseInt(e.target.value))}
              />
              <span>30</span>
            </div>
          </Field>

          <Field label="Priority Labels" hint="Comma-separated labels to prioritize first">
            <input
              type="text"
              value={config.priorityLabels}
              onChange={(e) => onChange("priorityLabels", e.target.value)}
              placeholder="priority::high,critical,urgent"
            />
          </Field>

          <Field label="Auto-Assign Issues" hint="Let SprintMind suggest assignees based on expertise">
            <label className="toggle">
              <input
                type="checkbox"
                checked={config.autoAssign}
                onChange={(e) => onChange("autoAssign", e.target.checked)}
              />
              <span className="toggle-slider" />
              <span className="toggle-label">
                {config.autoAssign ? "Enabled" : "Disabled"}
              </span>
            </label>
          </Field>
        </section>

      </div>

      {/* ── Sprint Capacity Preview ────────────────────────────────────── */}
      <div className="capacity-preview">
        <h3>Sprint Capacity Preview</h3>
        <div className="capacity-stats">
          <Stat value={config.teamVelocity} label="Target Points" />
          <Stat value={config.teamSize} label="Developers" />
          <Stat
            value={Math.round(config.teamVelocity / config.teamSize)}
            label="Pts / Dev"
          />
          <Stat value={config.sprintDurationDays} label="Days" />
          <Stat
            value={`${Math.round((config.teamVelocity / config.teamSize / config.sprintDurationDays) * 10) / 10}`}
            label="Pts/Dev/Day"
          />
        </div>
      </div>

      {/* ── Actions ──────────────────────────────────────────────────────── */}
      <div className="action-bar">
        <button className="btn-secondary" onClick={onSave}>
          Save Configuration
        </button>
        <button className="btn-primary" onClick={onDryRun}>
          ▶ Run Preview
        </button>
      </div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
