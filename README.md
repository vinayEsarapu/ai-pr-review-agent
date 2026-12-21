 AI-Powered GitHub Pull Request Review Agent

An AI-powered code review application that analyzes GitHub Pull Requests, identifies potential code issues, and provides actionable suggestions using Google Gemini.

 Live Demo

Frontend: https://ai-pr-review-agent-frontend.vercel.app

GitHub Repository: https://github.com/vinayEsarapu/ai-pr-review-agent

 Overview

The AI PR Review Agent automates parts of the code review process by analyzing pull request changes and generating AI-powered feedback.

It supports both manual reviews through a web interface and automatic reviews triggered by GitHub webhooks.

 Features

- **Manual AI Reviews:** Review pull requests from public GitHub repositories.
- **Automated PR Reviews:** Trigger reviews when pull requests are opened, reopened, or updated with new commits.
- **AI-Powered Analysis:** Generate summaries, identify potential issues, classify severity, and suggest improvements.
- **GitHub Integration:** Retrieve pull request information and post AI-generated review comments.
- **Review History:** View previously generated reviews.
- **Review Details:** Inspect summaries, detected issues, severity levels, and suggestions.
- **Database Persistence:** Store review results in MongoDB Atlas.
- **API Rate Limiting:** Apply review limits to protect external API usage.
- **Webhook Security:** Validate GitHub webhook signatures and prevent duplicate delivery processing.

 Tech Stack

Frontend
- React 19
- Vite
- JavaScript
- CSS

Backend
- Node.js
- Express.js
- GitHub REST API
- Octokit
- Google Gemini API

Database
- MongoDB Atlas
- Mongoose

Deployment
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

 Architecture

1. React frontend sends requests to the Express backend.
2. Express communicates with the GitHub API to retrieve pull request information and changed files.
3. The backend sends eligible code changes to Google Gemini for analysis.
4. Gemini generates a review summary, potential issues, severity levels, and suggestions.
5. Mongoose stores the generated review in MongoDB Atlas.
6. For automatic reviews, GitHub sends webhook events to the Express backend, which processes eligible pull requests and posts review comments.

 Getting Started

 Prerequisites

- Node.js and npm
- GitHub Personal Access Token
- Google Gemini API key
- MongoDB Atlas account

 1. Clone the repository

bash
git clone https://github.com/vinayEsarapu/ai-pr-review-agent.git
cd ai-pr-review-agent


 2. Install backend dependencies

bash
npm install


 3. Configure environment variables

Create a .env file in the project root using .env.example as a reference.

Configure the required values:

env
PORT=5000
GITHUB_TOKEN=your_github_token
GITHUB_OWNER=your_github_username
GITHUB_REPO=your_repository_name
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=your_mongodb_connection_string
GITHUB_WEBHOOK_SECRET=your_webhook_secret
FRONTEND_URL=http://localhost:5173


Never commit your actual .env file or expose API credentials.

### 4. Start the backend

bash
npm start


 5. Install frontend dependencies

Open another terminal:

bash
cd frontend
npm install


### 6. Start the frontend

bash
npm run dev


Open the local frontend URL displayed by Vite, usually http://localhost:5173.

 GitHub Webhook Setup

To enable automatic pull request reviews:

1. Open your GitHub repository Settings.
2. Navigate to Webhooks and add a webhook.
3. Set the Payload URL to:

   https://ai-pr-review-agent-application.onrender.com/api/github/webhook

4. Select application/json as the content type.
5. Configure the same webhook secret used by the backend.
6. Subscribe to Pull requests events.
7. Enable the webhook.

The backend processes supported pull request events: opened, reopened, and synchronize. Automatic reviews are restricted to pull requests authored by the configured GITHUB_OWNER.

 Project Limitations

- Manual reviews support public GitHub repositories.
- Automatic reviews are restricted to the configured repository owner.
- API usage limits are applied to protect free-tier resources.
- AI-generated feedback should be reviewed by a developer before applying suggested changes.

 Future Improvements

- More detailed code quality analysis.
- Improved AI review accuracy.
- Additional programming language support.
- Enhanced review analytics.

