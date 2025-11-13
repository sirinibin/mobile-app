import axios from 'axios';

const API_KEY = '3f631705f1b44a54b0f304a15dbcb497';
const BASE_URL = 'https://newsapi.org/v2';

export const getTopHeadlines = async (country = 'us', category = null) => {
  try {
    const response = await axios.get(`${BASE_URL}/top-headlines`, {
      params: {
        country,
        category,
        apiKey: API_KEY
      }
    });
    return response.data.articles;
  } catch (error) {
    throw new Error('Failed to fetch news');
  }
};

export const searchNews = async (query) => {
  try {
    const response = await axios.get(`${BASE_URL}/everything`, {
      params: {
        q: query,
        apiKey: API_KEY,
        sortBy: 'publishedAt'
      }
    });
    return response.data.articles;
  } catch (error) {
    throw new Error('Failed to search news');
  }
};
