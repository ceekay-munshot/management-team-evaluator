# Management Team Evaluator

Production-grade dashboard for institutional-grade management team assessment.

## Self-Hosting Instructions

### Prerequisites
- Node.js 18+
- A Genspark API key

### Setup

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Set your Genspark API key (required)
export GENSPARK_API_KEY="your-key-here"

# Start the production server
NODE_ENV=production node dist/index.cjs
```

The app will start on **port 5000** by default.

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GENSPARK_API_KEY` | Yes | Your Genspark API key for AI-powered evaluations |
| `PORT` | No | Override default port (5000) |

### Deployment Notes

- The app uses SQLite (`mte.db`) for persistent storage — this file is created automatically
- No database setup required
- The customer-facing UI has no API key prompts — the key is handled server-side only
- To redeploy: set the env var and run `node dist/index.cjs`

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY dist/ ./dist/
COPY package.json ./
RUN npm install --production
ENV GENSPARK_API_KEY=""
ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "dist/index.cjs"]
```

### Usage Flow
1. Open the app URL in a browser
2. Click "Add your first company"
3. Enter company name and optional ticker
4. Click "Start Evaluation" — the AI evaluates in ~60-90 seconds
5. View the full dashboard: Overview, Executives, Team Cohesion, Board & Governance, Scoring Model, Risks

