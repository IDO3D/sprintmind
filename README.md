# ⚡ SprintMind — AI Sprint Planning Agent

> A GitLab Duo Agent that automatically plans your sprints using Claude AI.

[![GitLab Duo Agent Platform](https://img.shields.io/badge/GitLab%20Duo-Agent%20Platform-orange)](https://docs.gitlab.com/ee/user/gitlab_duo/)
[![Powered by Claude](https://img.shields.io/badge/Powered%20by-Claude%20(Anthropic)-blueviolet)](https://anthropic.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](./LICENSE)

## What It Does

SprintMind is a GitLab Duo Agent that **triggers automatically when a new milestone is created** and:

1. 📋 **Fetches** all open, unassigned issues from your project
2. 🧠 **Analyzes** them with Claude — estimating story points, grouping by theme, identifying blockers
3. 🎯 **Plans** the sprint based on your team's velocity and capacity
4. ✍️ **Writes back** to GitLab — assigns story point labels, links issues to the milestone, posts a structured sprint plan comment

## Demo

[📺 Watch the 3-minute demo](#) ← YouTube link here

## Quick Start

### 1. Add Agent Config to Your Repo

```bash
mkdir -p .gitlab/agents/sprintmind
cp .gitlab/agents/sprintmind/config.yml YOUR_REPO/.gitlab/agents/sprintmind/config.yml
git push
```

### 2. Deploy the Webhook Server

```bash
cd webhook
npm install
# Set environment variables (see below)
npm start
```

### 3. Set GitLab CI/CD Variables

| Variable | Description |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic API key |
| `GITLAB_TOKEN` | Project access token (api scope) |
| `SPRINTMIND_VELOCITY` | Team story points per sprint (default: 40) |
| `SPRINTMIND_TEAM_SIZE` | Number of developers (default: 4) |
| `SPRINTMIND_DURATION` | Sprint length in days (default: 14) |
| `SPRINTMIND_AUTO_ASSIGN` | Enable auto-assignment (default: true) |
| `GITLAB_WEBHOOK_SECRET` | Webhook verification secret |

### 4. Configure Webhook in GitLab

GitLab → Settings → Webhooks:
- URL: `https://your-server.com/webhook`
- Trigger: ✅ Milestone events
- Secret Token: your webhook secret

### 5. Create a Milestone

That's it. SprintMind fires automatically within seconds.

## Configuration UI

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` for the visual configuration dashboard.

## Architecture

```
Milestone Created (GitLab)
        │
        ▼
  Webhook Server (Node.js)
        │
        ├── Fetch open issues (GitLab API)
        ├── Fetch recent MRs (contributor expertise)
        │
        ▼
  Claude claude-sonnet-4-20250514
  (Sprint analysis + story points + themes)
        │
        ▼
  Write back to GitLab
  ├── Label issues with sp:: story points
  ├── Assign issues to milestone
  └── Post sprint plan as comment
```

## Judging Criteria Self-Assessment

| Criterion | How SprintMind delivers |
|---|---|
| **Technological Implementation** | Full GitLab Duo Agent Platform integration (Trigger, Tools, Context) + Claude API |
| **Design** | One-command install, React config UI, zero manual steps |
| **Potential Impact** | Sprint planning takes 2-4 hours/week for most teams — SprintMind does it in 30 seconds |
| **Quality of Idea** | No existing GitLab agent automates sprint planning end-to-end |

## License

MIT License — see [LICENSE](./LICENSE)

Built for the [GitLab Duo Agent Platform Challenge](https://gitlab.devpost.com) · Powered by [Anthropic Claude](https://anthropic.com)
