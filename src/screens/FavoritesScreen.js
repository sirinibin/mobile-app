import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const FavoritesScreen = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('articles');
  const [favorites, setFavorites] = useState({
    articles: [],
    locations: [],
  });

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    try {
      console.log('Loading favorites...');
      const articlesData = await AsyncStorage.getItem('favoriteArticles');
      const placesData = await AsyncStorage.getItem('favoritePlaces');

      console.log('Articles data:', articlesData);
      console.log('Places data:', placesData);

      const articles = articlesData ? JSON.parse(articlesData) : [];
      const places = placesData ? JSON.parse(placesData) : [];

      console.log('Parsed articles:', articles.length);
      console.log('Parsed places:', places.length);

      setFavorites({
        articles,
        locations: places,
      });
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('Error loading favorites:', error);
      Alert.alert('Error', 'Failed to load favorites');
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFavorites();
  };

  const removeFavorite = async (id, type) => {
    Alert.alert(
      'Remove Favorite',
      'Are you sure you want to remove this item from favorites?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const key = type === 'article' ? 'favoriteArticles' : 'favoritePlaces';
              const items = favorites[type === 'article' ? 'articles' : 'locations'];
              const updated = items.filter((item) => item.id !== id);

              await AsyncStorage.setItem(key, JSON.stringify(updated));
              setFavorites({
                ...favorites,
                [type === 'article' ? 'articles' : 'locations']: updated,
              });
            } catch (error) {
              console.error('Error removing favorite:', error);
              Alert.alert('Error', 'Failed to remove favorite');
            }
          },
        },
      ]
    );
  };

  const renderArticle = ({ item }) => (
    <View style={styles.articleCard}>
      {item.urlToImage && (
        <Image source={{ uri: item.urlToImage }} style={styles.articleImage} />
      )}
      <View style={styles.articleContent}>
        <Text style={styles.articleTitle} numberOfLines={2}>
          {item.title}
        </Text>
        {item.description && (
          <Text style={styles.articleDescription} numberOfLines={3}>
            {item.description}
          </Text>
        )}
        <View style={styles.articleMeta}>
          <Text style={styles.articleSource}>
            {item.source?.name || item.source || 'Unknown'}
          </Text>
          <Text style={styles.articleDate}>
            {new Date(item.publishedAt || item.savedAt).toLocaleDateString()}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeFavorite(item.id, 'article')}
      >
        <Ionicons name="heart" size={24} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  const renderLocation = ({ item }) => (
    <View style={styles.locationCard}>
      <View style={styles.locationIcon}>
        <Ionicons name="location" size={32} color="#007AFF" />
      </View>
      <View style={styles.locationContent}>
        <Text style={styles.locationName}>{item.name}</Text>
        <Text style={styles.locationAddress} numberOfLines={2}>
          {item.address}
        </Text>
        {item.type && (
          <View style={styles.locationTypeContainer}>
            <Ionicons name="pricetag" size={14} color="#666" />
            <Text style={styles.locationType}>{item.type}</Text>
          </View>
        )}
      </View>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeFavorite(item.id, 'location')}
      >
        <Ionicons name="heart" size={24} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name={activeTab === 'articles' ? 'newspaper-outline' : 'location-outline'}
        size={64}
        color="#CCC"
      />
      <Text style={styles.emptyTitle}>No Favorites Yet</Text>
      <Text style={styles.emptyText}>
        {activeTab === 'articles'
          ? 'Save articles from the News tab to see them here'
          : 'Save locations from the Map tab to see them here'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading favorites...</Text>
      </View>
    );
  }

  const currentItems =
    activeTab === 'articles' ? favorites.articles : favorites.locations;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favorites</Text>
        <Text style={styles.headerSubtitle}>
          {currentItems.length} {activeTab === 'articles' ? 'articles' : 'locations'} saved
        </Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'articles' && styles.activeTab]}
          onPress={() => setActiveTab('articles')}
        >
          <Ionicons
            name="newspaper"
            size={20}
            color={activeTab === 'articles' ? '#007AFF' : '#999'}
          />
          <Text
            style={[styles.tabText, activeTab === 'articles' && styles.activeTabText]}
          >
            Articles ({favorites.articles.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'locations' && styles.activeTab]}
          onPress={() => setActiveTab('locations')}
        >
          <Ionicons
            name="location"
            size={20}
            color={activeTab === 'locations' ? '#007AFF' : '#999'}
          />
          <Text
            style={[styles.tabText, activeTab === 'locations' && styles.activeTabText]}
          >
            Locations ({favorites.locations.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={currentItems}
        keyExtractor={(item) => item.id}
        renderItem={activeTab === 'articles' ? renderArticle : renderLocation}
        contentContainerStyle={
          currentItems.length === 0 ? styles.emptyListContainer : styles.listContainer
        }
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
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
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#FFF',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    color: '#999',
    marginLeft: 6,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#007AFF',
  },
  listContainer: {
    padding: 10,
  },
  emptyListContainer: {
    flex: 1,
  },
  articleCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  articleImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#E0E0E0',
  },
  articleContent: {
    padding: 12,
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  articleDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
  articleMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  articleSource: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
  },
  articleDate: {
    fontSize: 12,
    color: '#999',
  },
  removeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  locationCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  locationIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  locationContent: {
    flex: 1,
  },
  locationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  locationTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationType: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default FavoritesScreen;
