import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import * as Location from 'expo-location';
import { getCurrentWeather, getForecast } from '../services/weatherService';
import { Ionicons } from '@expo/vector-icons';

const WeatherScreen = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchWeatherData();
  }, []);

  const fetchWeatherData = async () => {
    try {
      setError(null);

      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission to access location was denied');
        setLoading(false);
        return;
      }

      // Get current location
      const currentLocation = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = currentLocation.coords;
      setLocation({ latitude, longitude });

      // Fetch weather data
      const weatherData = await getCurrentWeather(latitude, longitude);
      const forecastData = await getForecast(latitude, longitude);

      setWeather(weatherData);
      setForecast(forecastData);
      setLoading(false);
      setRefreshing(false);
    } catch (err) {
      console.error('Error fetching weather:', err);
      setError(err.message || 'Failed to fetch weather data');
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchWeatherData();
  };

  const getWeatherIcon = (condition) => {
    const icons = {
      Clear: 'sunny',
      Clouds: 'cloudy',
      Rain: 'rainy',
      Drizzle: 'rainy',
      Thunderstorm: 'thunderstorm',
      Snow: 'snow',
      Mist: 'cloudy',
      Smoke: 'cloudy',
      Haze: 'cloudy',
      Dust: 'cloudy',
      Fog: 'cloudy',
    };
    return icons[condition] || 'partly-sunny';
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Fetching weather data...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={64} color="#FF3B30" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchWeatherData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!weather) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>No weather data available</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Current Weather */}
      <View style={styles.currentWeather}>
        <Text style={styles.cityName}>{weather.name}</Text>
        <Ionicons
          name={getWeatherIcon(weather.weather[0].main)}
          size={100}
          color="#FFF"
          style={styles.weatherIcon}
        />
        <Text style={styles.temperature}>
          {Math.round(weather.main.temp)}°C
        </Text>
        <Text style={styles.description}>
          {weather.weather[0].description}
        </Text>

        {/* Weather Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailItem}>
            <Ionicons name="thermometer" size={24} color="#FFF" />
            <Text style={styles.detailLabel}>Feels Like</Text>
            <Text style={styles.detailValue}>
              {Math.round(weather.main.feels_like)}°C
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Ionicons name="water" size={24} color="#FFF" />
            <Text style={styles.detailLabel}>Humidity</Text>
            <Text style={styles.detailValue}>{weather.main.humidity}%</Text>
          </View>

          <View style={styles.detailItem}>
            <Ionicons name="speedometer" size={24} color="#FFF" />
            <Text style={styles.detailLabel}>Wind</Text>
            <Text style={styles.detailValue}>
              {Math.round(weather.wind.speed * 3.6)} km/h
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Ionicons name="eye" size={24} color="#FFF" />
            <Text style={styles.detailLabel}>Visibility</Text>
            <Text style={styles.detailValue}>
              {(weather.visibility / 1000).toFixed(1)} km
            </Text>
          </View>
        </View>
      </View>

      {/* 5-Day Forecast */}
      <View style={styles.forecastContainer}>
        <Text style={styles.forecastTitle}>5-Day Forecast</Text>
        {forecast.map((day, index) => (
          <View key={index} style={styles.forecastItem}>
            <Text style={styles.forecastDay}>
              {new Date(day.dt * 1000).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <Ionicons
              name={getWeatherIcon(day.weather[0].main)}
              size={32}
              color="#007AFF"
            />
            <Text style={styles.forecastTemp}>
              {Math.round(day.temp.max)}° / {Math.round(day.temp.min)}°
            </Text>
            <Text style={styles.forecastDesc}>{day.weather[0].main}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 30,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  currentWeather: {
    backgroundColor: '#007AFF',
    padding: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  cityName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
  },
  weatherIcon: {
    marginVertical: 10,
  },
  temperature: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#FFF',
  },
  description: {
    fontSize: 20,
    color: '#FFF',
    textTransform: 'capitalize',
    marginBottom: 20,
  },
  detailsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
  detailItem: {
    alignItems: 'center',
    width: '45%',
    marginBottom: 15,
  },
  detailLabel: {
    fontSize: 14,
    color: '#FFF',
    marginTop: 5,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  forecastContainer: {
    padding: 20,
  },
  forecastTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  forecastItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  forecastDay: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  forecastTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  forecastDesc: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    textAlign: 'right',
  },
});

export default WeatherScreen;
