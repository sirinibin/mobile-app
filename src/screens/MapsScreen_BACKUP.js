import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    ScrollView,
    Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

const MapsScreen = () => {
    const [loading, setLoading] = useState(false);
    const [location, setLocation] = useState(null);
    const [region, setRegion] = useState({
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [places, setPlaces] = useState([]);
    const [selectedPlace, setSelectedPlace] = useState(null);
    const [placeType, setPlaceType] = useState('restaurant');

    const placeTypes = [
        { id: 'restaurant', name: 'Restaurants', icon: 'restaurant' },
        { id: 'cafe', name: 'Cafes', icon: 'cafe' },
        { id: 'hotel', name: 'Hotels', icon: 'bed' },
        { id: 'gas_station', name: 'Gas Stations', icon: 'car' },
        { id: 'hospital', name: 'Hospitals', icon: 'medical' },
        { id: 'pharmacy', name: 'Pharmacies', icon: 'medkit' },
    ];

    useEffect(() => {
        getCurrentLocation();
    }, []);

    useEffect(() => {
        if (location) {
            searchPlaces();
        }
    }, [placeType, location]);

    const getCurrentLocation = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission denied', 'Location permission is required');
                return;
            }

            const currentLocation = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = currentLocation.coords;

            setLocation({ latitude, longitude });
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

    const saveCurrentLocation = async () => {
        if (!location) return;

        try {
            const existing = await AsyncStorage.getItem('favoriteLocations');
            const favorites = existing ? JSON.parse(existing) : [];

            const newLocation = {
                id: Date.now().toString(),
                name: 'Current Location',
                address: `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`,
                latitude: location.latitude,
                longitude: location.longitude,
                type: placeType,
                savedAt: new Date().toISOString(),
            };

            favorites.push(newLocation);
            await AsyncStorage.setItem('favoriteLocations', JSON.stringify(favorites));
            Alert.alert('Saved!', 'Location added to favorites');
        } catch (error) {
            console.error('Error saving location:', error);
            Alert.alert('Error', 'Failed to save location');
        }
    };

    const searchPlaces = async () => {
        if (!location) return;

        try {
            // This is a placeholder - you'll need to implement Google Places API
            // For now, we'll show the current location
            setPlaces([]);
        } catch (err) {
            console.error('Error searching places:', err);
        }
    };

    const getMarkerColor = (type) => {
        const colors = {
            restaurant: '#FF6B6B',
            cafe: '#8B4513',
            hotel: '#4ECDC4',
            gas_station: '#FFE66D',
            hospital: '#FF3B30',
            pharmacy: '#4CAF50',
        };
        return colors[type] || '#007AFF';
    };

    return (
        <View style={styles.container}>
            {/* Map */}
            <MapView
                style={styles.map}
                initialRegion={{
                    latitude: 37.78825,
                    longitude: -122.4324,
                    latitudeDelta: 0.0922,
                    longitudeDelta: 0.0421,
                }}
                showsUserLocation
                showsMyLocationButton
            >
            </MapView>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color="#999" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search places..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={searchPlaces}
                    />
                </View>
                <TouchableOpacity
                    style={styles.saveLocationButton}
                    onPress={saveCurrentLocation}
                >
                    <Ionicons name="heart-outline" size={24} color="#FF3B30" />
                </TouchableOpacity>
            </View>

            {/* Place Type Pills */}
            <View style={styles.typesContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {placeTypes.map((type) => (
                        <TouchableOpacity
                            key={type.id}
                            style={[
                                styles.typePill,
                                placeType === type.id && styles.typePillActive,
                            ]}
                            onPress={() => setPlaceType(type.id)}
                        >
                            <Ionicons
                                name={type.icon}
                                size={18}
                                color={placeType === type.id ? '#FFF' : '#007AFF'}
                            />
                            <Text
                                style={[
                                    styles.typeText,
                                    placeType === type.id && styles.typeTextActive,
                                ]}
                            >
                                {type.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Selected Place Card */}
            {selectedPlace && (
                <View style={styles.placeCard}>
                    <View style={styles.placeCardHeader}>
                        <Text style={styles.placeName}>{selectedPlace.name}</Text>
                        <TouchableOpacity onPress={() => setSelectedPlace(null)}>
                            <Ionicons name="close-circle" size={24} color="#999" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.placeAddress}>{selectedPlace.address}</Text>
                    {selectedPlace.rating && (
                        <View style={styles.placeRating}>
                            <Ionicons name="star" size={16} color="#FFD700" />
                            <Text style={styles.ratingText}>{selectedPlace.rating}</Text>
                        </View>
                    )}
                    <TouchableOpacity style={styles.directionsButton}>
                        <Ionicons name="navigate" size={20} color="#FFF" />
                        <Text style={styles.directionsText}>Get Directions</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
    map: {
        flex: 1,
    },
    searchContainer: {
        position: 'absolute',
        top: 10,
        left: 10,
        right: 10,
        flexDirection: 'row',
        alignItems: 'center',
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderRadius: 25,
        paddingHorizontal: 15,
        paddingVertical: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
        marginRight: 10,
    },
    saveLocationButton: {
        backgroundColor: '#FFF',
        borderRadius: 25,
        padding: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: '#333',
    },
    typesContainer: {
        position: 'absolute',
        top: 70,
        left: 10,
        right: 10,
    },
    typePill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    typePillActive: {
        backgroundColor: '#007AFF',
    },
    typeText: {
        fontSize: 14,
        color: '#007AFF',
        marginLeft: 6,
        fontWeight: '600',
    },
    typeTextActive: {
        color: '#FFF',
    },
    placeCard: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    placeCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    placeName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
    },
    placeAddress: {
        fontSize: 14,
        color: '#666',
        marginBottom: 10,
    },
    placeRating: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    ratingText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginLeft: 5,
    },
    directionsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#007AFF',
        borderRadius: 8,
        paddingVertical: 12,
    },
    directionsText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
});

export default MapsScreen;
