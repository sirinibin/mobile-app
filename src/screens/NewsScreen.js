import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Linking,
  ScrollView,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTopHeadlines } from '../services/newsService';
import { Ionicons } from '@expo/vector-icons';

const NewsScreen = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [articles, setArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [error, setError] = useState(null);
  const [favoriteArticles, setFavoriteArticles] = useState([]);

  const categories = [
    { id: 'general', name: 'General', icon: 'newspaper' },
    { id: 'business', name: 'Business', icon: 'briefcase' },
    { id: 'technology', name: 'Tech', icon: 'laptop' },
    { id: 'sports', name: 'Sports', icon: 'football' },
    { id: 'entertainment', name: 'Entertainment', icon: 'film' },
    { id: 'health', name: 'Health', icon: 'fitness' },
  ];

  useEffect(() => {
    fetchNews();
    loadFavorites();
  }, [selectedCategory]);

  const loadFavorites = async () => {
    try {
      const existing = await AsyncStorage.getItem('favoriteArticles');
      if (existing) {
        setFavoriteArticles(JSON.parse(existing));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const isFavorited = (articleUrl) => {
    return favoriteArticles.some(fav => fav.url === articleUrl);
  };

  const fetchNews = async () => {
    try {
      setError(null);
      const newsData = await getTopHeadlines('us', selectedCategory);
      setArticles(newsData);
      setLoading(false);
      setRefreshing(false);
    } catch (err) {
      console.error('Error fetching news:', err);
      setError(err.message || 'Failed to fetch news');
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchNews();
  };

  const openArticle = (url) => {
    if (url) {
      Linking.openURL(url);
    }
  };

  const saveArticle = async (article) => {
    try {
      console.log('Saving article:', article.title);
      const existing = await AsyncStorage.getItem('favoriteArticles');
      const favorites = existing ? JSON.parse(existing) : [];
      console.log('Existing favorites:', favorites.length);

      // Check if already saved
      const alreadySaved = favorites.some(fav => fav.url === article.url);

      if (alreadySaved) {
        // Remove from favorites (unfavorite)
        const updatedFavorites = favorites.filter(fav => fav.url !== article.url);
        await AsyncStorage.setItem('favoriteArticles', JSON.stringify(updatedFavorites));
        setFavoriteArticles(updatedFavorites);
        console.log('Article removed from favorites. Total favorites:', updatedFavorites.length);
        return;
      }

      // Add article with unique ID
      const newArticle = {
        ...article,
        id: Date.now().toString(),
        savedAt: new Date().toISOString(),
      };

      favorites.push(newArticle);
      await AsyncStorage.setItem('favoriteArticles', JSON.stringify(favorites));
      setFavoriteArticles(favorites);
      console.log('Article saved! Total favorites:', favorites.length);
    } catch (error) {
      console.error('Error saving article:', error);
      Alert.alert('Error', 'Failed to save article');
    }
  };

  const renderCategoryPill = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryPill,
        selectedCategory === item.id && styles.categoryPillActive,
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Ionicons
        name={item.icon}
        size={16}
        color={selectedCategory === item.id ? '#FFF' : '#007AFF'}
      />
      <Text
        style={[
          styles.categoryText,
          selectedCategory === item.id && styles.categoryTextActive,
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderArticle = ({ item }) => {
    const favorited = isFavorited(item.url);

    return (
      <View style={styles.articleCard}>
        <TouchableOpacity onPress={() => openArticle(item.url)}>
          {item.urlToImage ? (
            <Image source={{ uri: item.urlToImage }} style={styles.articleImage} />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons name="image-outline" size={40} color="#CCC" />
            </View>
          )}
          <View style={styles.articleContent}>
            <Text style={styles.articleTitle} numberOfLines={3}>
              {item.title}
            </Text>
            <Text style={styles.articleDescription} numberOfLines={2}>
              {item.description}
            </Text>
            <View style={styles.articleMeta}>
              <Text style={styles.articleSource}>{item.source.name}</Text>
              <Text style={styles.articleDate}>
                {new Date(item.publishedAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => saveArticle(item)}
        >
          <Ionicons
            name={favorited ? 'heart' : 'heart-outline'}
            size={24}
            color="#FF3B30"
          />
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading news...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={64} color="#FF3B30" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchNews}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Category Filter */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((category) => (
            <View key={category.id}>
              {renderCategoryPill({ item: category })}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* News List */}
      <FlatList
        data={articles}
        renderItem={renderArticle}
        keyExtractor={(item, index) => `${item.url}-${index}`}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="newspaper-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>No articles available</Text>
          </View>
        )}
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
  categoriesContainer: {
    backgroundColor: '#FFF',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#007AFF',
    marginHorizontal: 5,
  },
  categoryPillActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  categoryText: {
    fontSize: 14,
    color: '#007AFF',
    marginLeft: 6,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  listContent: {
    padding: 15,
  },
  articleCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  articleImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  articleContent: {
    padding: 15,
  },
  articleTitle: {
    fontSize: 18,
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
  saveButton: {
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
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#999',
  },
});

export default NewsScreen;
