import { OAuth2Client } from 'google-auth-library';
import http from 'http';
import url from 'url';
import open from 'open';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import chalk from 'chalk';

dotenv.config();

const SCOPES = ['https://www.googleapis.com/auth/cloud-platform'];
const TOKEN_PATH = '.env';

// These are generic desktop app credentials. In a real project, these might be hardcoded or provided via env.
// For this proxy, we'll try to read from .env first, but if empty, we might need the user to provide them or use a default one if available.
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

async function login() {
  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error(chalk.red('Error: GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in .env for setup.'));
    console.log(chalk.yellow('Please create a Desktop OAuth Client in Google Cloud Console and add the credentials to your .env file.'));
    return;
  }

  const oauth2Client = new OAuth2Client(CLIENT_ID, CLIENT_SECRET, 'http://localhost:3000/oauth2callback');

  const authorizeUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
  });

  const server = http.createServer(async (req, res) => {
    try {
      if (req.url.indexOf('/oauth2callback') > -1) {
        const qs = new url.URL(req.url, 'http://localhost:3000').searchParams;
        const code = qs.get('code');
        res.end('Authentication successful! You can close this window.');
        server.destroy();

        const { tokens } = await oauth2Client.getToken(code);
        saveToken(tokens.refresh_token);
      }
    } catch (e) {
      console.error(e);
      res.end('Authentication failed.');
    }
  }).listen(3000, () => {
    console.log(chalk.blue('Opening browser for authentication...'));
    open(authorizeUrl);
  });

  // Polyfill for destroy to close server faster
  let connections = [];
  server.on('connection', conn => connections.push(conn));
  server.destroy = () => {
    connections.forEach(conn => conn.destroy());
    server.close();
  };
}

function saveToken(refreshToken) {
  let envContent = '';
  if (fs.existsSync(TOKEN_PATH)) {
    envContent = fs.readFileSync(TOKEN_PATH, 'utf8');
  }

  const lines = envContent.split('\n');
  const newLines = lines.filter(line => !line.startsWith('GOOGLE_REFRESH_TOKEN='));
  newLines.push(`GOOGLE_REFRESH_TOKEN=${refreshToken}`);

  fs.writeFileSync(TOKEN_PATH, newLines.join('\n').trim() + '\n');
  console.log(chalk.green('Refresh token saved to .env! Proxy is ready to start.'));
}

const args = process.argv.slice(2);
if (args[0] === 'login') {
  login();
} else {
  console.log(chalk.cyan('Usage: node setup.mjs login'));
}
