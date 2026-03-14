import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import chalk from 'chalk';
import { OAuth2Client } from 'google-auth-library';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 51200;

app.use(express.json());

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN;

const oauth2Client = new OAuth2Client(CLIENT_ID, CLIENT_SECRET);
oauth2Client.setCredentials({ refresh_token: REFRESH_TOKEN });

async function getAccessToken() {
  const { token } = await oauth2Client.getAccessToken();
  return token;
}

// Map Anthropic models to Google Antigravity/Vertex models
const MODEL_MAPPING = {
  'claude-3-5-sonnet-20240620': 'claude-3-5-sonnet',
  'claude-3-5-sonnet-latest': 'claude-3-5-sonnet',
  'claude-3-opus-20240229': 'claude-3-opus',
  'claude-3-opus-latest': 'claude-3-opus',
};

app.post('/v1/messages', async (req, res) => {
  console.log(chalk.blue(`[Proxy] Received request for model: ${req.body.model}`));

  try {
    const accessToken = await getAccessToken();
    const anthropicModel = req.body.model;
    const googleModel = MODEL_MAPPING[anthropicModel] || process.env.DEFAULT_MODEL || 'claude-3-5-sonnet';

    // This is a placeholder for the Google Antigravity/Vertex AI endpoint
    // In a real Antigravity environment, this would be the specific Google API endpoint
    const GOOGLE_API_URL = `https://us-central1-aiplatform.googleapis.com/v1/projects/${process.env.GOOGLE_PROJECT_ID || 'antigravity-proxy'}/locations/us-central1/publishers/anthropic/models/${googleModel}:streamRawPredict`;

    const response = await fetch(GOOGLE_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req.body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(chalk.red(`[Proxy] Error from Google API: ${errorText}`));
      return res.status(response.status).send(errorText);
    }

    // Handle Streaming
    if (req.body.stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      response.body.on('data', chunk => {
        // Forward chunks directly if they are already in Anthropic format (as streamRawPredict usually is)
        res.write(chunk);
      });

      response.body.on('end', () => res.end());
    } else {
      const result = await response.json();
      res.json(result);
    }

  } catch (error) {
    console.error(chalk.red('[Proxy] Internal Error:'), error);
    res.status(500).json({ error: { message: error.message } });
  }
});

app.listen(PORT, () => {
  console.log(chalk.green(`🚀 Claude Code Proxy running at http://localhost:${PORT}`));
  console.log(chalk.gray(`Translate: Anthropic CLI ↔ Google Antigravity`));
});
