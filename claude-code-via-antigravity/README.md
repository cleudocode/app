# Claude Code via Antigravity Proxy

Use the Claude Code CLI for free through your Google Antigravity (Cloud Code Assist) subscription.

## Architecture

 This local proxy connects the Anthropic Claude Code CLI to the Google Cloud Code Assist API.

- **Claude Code CLI**: Thinks it's talking to `api.anthropic.com`.
- **Local Proxy**: Listens on `localhost:51200`, translates requests.
- **Google Antigravity**: Provides Claude models (Opus, Sonnet) via your Google subscription.

## Prerequisites

- Node.js 18+
- Claude Code CLI (`npm install -g @anthropic-ai/claude-code`)
- Google Account with Antigravity / AI Premium subscription.

## Setup

1. **Configure Environment**:
   Rename `.env.example` to `.env` and add your Google OAuth `CLIENT_ID` and `CLIENT_SECRET`.

2. **Login**:
   ```bash
   node setup.mjs login
   ```
   Follow the browser instructions to authenticate.

3. **Start the Proxy**:
   - **Linux/macOS**: `./start.sh`
   - **Windows**: `.\start.ps1` or double-click `start.bat`

## Usage with Claude Code

Set the following environment variable before running `claude`:

```bash
export ANTHROPIC_BASE_URL=http://localhost:51200/v1
claude
```

(On Windows PowerShell):
```powershell
$env:ANTHROPIC_BASE_URL="http://localhost:51200/v1"
claude
```

## Troubleshooting

- Ensure your Google account has the necessary subscription.
- Check `.env` for correct project IDs and credentials.
