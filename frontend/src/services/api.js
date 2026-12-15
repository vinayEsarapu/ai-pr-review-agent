const API_BASE_URL = 'http://localhost:5000/api';

export async function getReviews() {
  const response = await fetch(`${API_BASE_URL}/reviews`);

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