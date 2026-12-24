
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export async function getReviews(page = 1, source = 'all') {
  const response = await fetch(
    `${API_BASE_URL}/reviews?page=${page}&source=${source}`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch reviews');
  }

  return response.json();
}

export async function getReviewById(id) {
  const response = await fetch(`${API_BASE_URL}/reviews/${id}`);

  if (!response.ok) {
    throw new Error('Failed to fetch review details');
  }

  return response.json();
}

// Start a new AI Pull Request review
export async function startAIReview(owner, repo, pullNumber) {
  const response = await fetch(
    `${API_BASE_URL}/github/pull-request/review`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        owner,
        repo,
        pullNumber,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to start AI review');
  }

  return data;
}

// Fetch open Pull Requests from GitHub
export async function getOpenPullRequests() {
  const response = await fetch(
    `${API_BASE_URL}/github/pull-requests`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || 'Failed to fetch Pull Requests'
    );
  }

  return data.pullRequests;
}
// Delete a saved AI review
export async function deleteReview(id) {
  const response = await fetch(
    `${API_BASE_URL}/reviews/${id}`,
    {
      method: 'DELETE',
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete review');
  }

  return data;
}

export async function getDashboardStats() {
  const response = await fetch(`${API_BASE_URL}/reviews/stats`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch Dashboard statistics');
  }

  return data;
}
