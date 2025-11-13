import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Alert,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MapsScreen = () => {
    const [location, setLocation] = useState(null);
    const [region, setRegion] = useState({
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });
    const [selectedType, setSelectedType] = useState('hospital');
    const [places, setPlaces] = useState([]);
    const [favoritePlaces, setFavoritePlaces] = useState([]);
    const [loading, setLoading] = useState(false);

    const placeTypes = [
        { id: 'hospital', name: 'Hospitals', icon: 'medical', color: '#FF3B30' },
        { id: 'school', name: 'Schools', icon: 'school', color: '#007AFF' },
        { id: 'hotel', name: 'Hotels', icon: 'bed', color: '#4ECDC4' },
    ];

    useEffect(() => {
        getCurrentLocation();
        loadFavorites();
    }, []);

    useEffect(() => {
        if (location) {
            searchNearbyPlaces();
        }
    }, [selectedType, location]);

    const loadFavorites = async () => {
        try {
            const saved = await AsyncStorage.getItem('favoritePlaces');
            if (saved) {
                setFavoritePlaces(JSON.parse(saved));
            }
        } catch (error) {
            console.error('Error loading favorites:', error);
        }
    };

    const toggleFavorite = async (place) => {
        try {
            const isFavorited = favoritePlaces.some(fav => fav.id === place.id);
            let updatedFavorites;

            if (isFavorited) {
                // Remove from favorites
                updatedFavorites = favoritePlaces.filter(fav => fav.id !== place.id);
            } else {
                // Add to favorites
                const newFavorite = {
                    ...place,
                    savedAt: new Date().toISOString(),
                };
                updatedFavorites = [...favoritePlaces, newFavorite];
            }

            setFavoritePlaces(updatedFavorites);
            await AsyncStorage.setItem('favoritePlaces', JSON.stringify(updatedFavorites));
        } catch (error) {
            console.error('Error toggling favorite:', error);
            Alert.alert('Error', 'Failed to update favorites');
        }
    };

    const isFavorited = (placeId) => {
        return favoritePlaces.some(fav => fav.id === placeId);
    };

    const getCurrentLocation = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission denied', 'Location permission is required');
                return;
            }

            const currentLocation = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = currentLocation.coords;
            const newLocation = { latitude, longitude };
            setLocation(newLocation);
            setRegion({
                latitude,
                longitude,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
            });
        } catch (err) {
            console.error('Error getting location:', err);
            Alert.alert('Error', 'Failed to get current location');
        }
    };

    const searchNearbyPlaces = async () => {
        if (!location) return;

        setLoading(true);
        try {
            // Simulated nearby places data
            // In a real app, you would use Google Places API here
            const mockPlaces = generateMockPlaces(selectedType, location);
            setPlaces(mockPlaces);
        } catch (error) {
            console.error('Error searching places:', error);
            Alert.alert('Error', 'Failed to search nearby places');
        } finally {
            setLoading(false);
        }
    };

    const generateMockPlaces = (type, userLocation) => {
        const names = {
            hospital: ['City Hospital', 'General Medical Center', 'Emergency Care', 'Health Clinic'],
            school: ['High School', 'Elementary School', 'University Campus', 'Community College'],
            hotel: ['Grand Hotel', 'Budget Inn', 'Luxury Resort', 'Business Suites'],
        };

        return names[type].map((name, index) => {
            const latOffset = (Math.random() - 0.5) * 0.02;
            const lngOffset = (Math.random() - 0.5) * 0.02;

            return {
                id: `${type}-${index}`,
                name: name,
                type: type,
                latitude: userLocation.latitude + latOffset,
                longitude: userLocation.longitude + lngOffset,
                address: `${Math.floor(Math.random() * 9000 + 1000)} Main St`,
            };
        });
    };

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                region={region}
                onRegionChangeComplete={setRegion}
                showsUserLocation
                showsMyLocationButton
            >
                {location && (
                    <Marker
                        coordinate={location}
                        title="You are here"
                        pinColor="#007AFF"
                    />
                )}

                {places.map((place) => {
                    const typeInfo = placeTypes.find(t => t.id === place.type);
                    return (
                        <Marker
                            key={place.id}
                            coordinate={{
                                latitude: place.latitude,
                                longitude: place.longitude,
                            }}
                            title={place.name}
                            description={place.address}
                            pinColor={typeInfo?.color || '#FF3B30'}
                        />
                    );
                })}
            </MapView>

            {/* Type Selector Tabs */}
            <View style={styles.tabsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {placeTypes.map((type) => (
                        <TouchableOpacity
                            key={type.id}
                            style={[
                                styles.tab,
                                selectedType === type.id && styles.tabActive,
                                selectedType === type.id && { backgroundColor: type.color }
                            ]}
                            onPress={() => setSelectedType(type.id)}
                        >
                            <Ionicons
                                name={type.icon}
                                size={20}
                                color={selectedType === type.id ? '#FFF' : '#666'}
                            />
                            <Text
                                style={[
                                    styles.tabText,
                                    selectedType === type.id && styles.tabTextActive
                                ]}
                            >
                                {type.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Places List */}
            <View style={styles.placesContainer}>
                {loading ? (
                    <ActivityIndicator size="large" color="#007AFF" />
                ) : (
                    <ScrollView
                        showsVerticalScrollIndicator={true}
                        style={styles.placesScrollView}
                        contentContainerStyle={styles.placesScrollContent}
                    >
                        {places.map((place) => {
                            const typeInfo = placeTypes.find(t => t.id === place.type);
                            const favorited = isFavorited(place.id);

                            return (
                                <View key={place.id} style={styles.placeCard}>
                                    <View style={styles.placeIconContainer}>
                                        <Ionicons
                                            name={typeInfo?.icon || 'location'}
                                            size={24}
                                            color={typeInfo?.color || '#007AFF'}
                                        />
                                    </View>
                                    <View style={styles.placeInfo}>
                                        <Text style={styles.placeName}>{place.name}</Text>
                                        <Text style={styles.placeAddress}>{place.address}</Text>
                                    </View>
                                    <TouchableOpacity
                                        style={styles.favoriteButton}
                                        onPress={() => toggleFavorite(place)}
                                    >
                                        <Ionicons
                                            name={favorited ? 'heart' : 'heart-outline'}
                                            size={24}
                                            color={favorited ? '#FF3B30' : '#999'}
                                        />
                                    </TouchableOpacity>
                                </View>
                            );
                        })}
                    </ScrollView>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    tabsContainer: {
        position: 'absolute',
        top: 50,
        left: 0,
        right: 0,
        paddingHorizontal: 15,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    tabActive: {
        shadowOpacity: 0.2,
    },
    tabText: {
        marginLeft: 8,
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    tabTextActive: {
        color: '#FFF',
    },
    placesContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 15,
        paddingHorizontal: 15,
        height: '35%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
    },
    placesScrollView: {
        flex: 1,
    },
    placesScrollContent: {
        paddingBottom: 20,
    },
    placeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9F9F9',
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
    },
    placeIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeInfo: {
        flex: 1,
        marginLeft: 12,
    },
    placeName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    placeAddress: {
        fontSize: 14,
        color: '#666',
    },
    favoriteButton: {
        padding: 8,
    },
});

export default MapsScreen;
