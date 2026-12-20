
const { Octokit } = require("@octokit/rest");

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});
// Fetch repository details
async function getRepository(owner, repo) {
  try {
    const response = await octokit.rest.repos.get({
      owner,
      repo,
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching repository:", error.message);
    throw error;
  }
}
// Fetch Pull Request details
async function getPullRequest(owner, repo, pullNumber) {
  try {
    const response = await octokit.rest.pulls.get({
      owner,
      repo,
      pull_number: pullNumber,
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching Pull Request:", error.message);
    throw error;
  }
}

// Fetch files modified in a Pull Request
async function getPullRequestFiles(owner, repo, pullNumber) {
  try {
    const response = await octokit.rest.pulls.listFiles({
      owner,
      repo,
      pull_number: pullNumber,
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching Pull Request files:", error.message);
    throw error;
  }
}

// Fetch all open Pull Requests
async function getOpenPullRequests(owner, repo) {
  try {
    const response = await octokit.rest.pulls.list({
      owner,
      repo,
      state: "open",
      sort: "created",
      direction: "desc",
      per_page: 100,
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching open Pull Requests:", error.message);
    throw error;
  }
}
// Post an AI review comment on a Pull Request
async function createPullRequestComment(owner, repo, pullNumber, body) {
  try {
    const response = await octokit.rest.issues.createComment({
      owner,
      repo,
      issue_number: pullNumber,
      body,
    });

    return response.data;
  } catch (error) {
    console.error("Error posting Pull Request comment:", error.message);
    throw error;
  }
}
module.exports = {
  getRepository,
  getPullRequest,
  getPullRequestFiles,
  getOpenPullRequests,
  createPullRequestComment,
};
