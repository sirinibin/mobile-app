import axios from 'axios';

const API_KEY = '8e0f423f7ee6c07d80b937fb37346b00';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const getCurrentWeather = async (lat, lon) => {
  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        lat,
        lon,
        appid: API_KEY,
        units: 'metric'
      }
    });
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch weather data');
  }
};

export const getForecast = async (lat, lon) => {
  try {
    const response = await axios.get(`${BASE_URL}/forecast`, {
      params: {
        lat,
        lon,
        appid: API_KEY,
        units: 'metric'
      }
    });

    // Process forecast data to get daily forecasts
    const dailyForecasts = [];
    const processedDates = new Set();

    response.data.list.forEach((item) => {
      const date = new Date(item.dt * 1000).toDateString();

      if (!processedDates.has(date) && dailyForecasts.length < 5) {
        processedDates.add(date);
        dailyForecasts.push({
          dt: item.dt,
          weather: item.weather,
          temp: {
            max: item.main.temp_max,
            min: item.main.temp_min,
          },
        });
      }
    });

    return dailyForecasts;
  } catch (error) {
    console.error('Forecast error:', error);
    throw new Error('Failed to fetch forecast data');
  }
};