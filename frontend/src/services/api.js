import axios from 'axios';
import store from '@/store';

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:3001/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use(
  config => {
    const token = store.getters['auth/token'];
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Auth service
const auth = {
  register(userData) {
    return apiClient.post('/auth/register', userData)
      .then(response => response.data);
  },
  
  login(credentials) {
    return apiClient.post('/auth/login', credentials)
      .then(response => response.data);
  },
  
  getCurrentUser() {
    return apiClient.get('/auth/me')
      .then(response => response.data);
  }
};

// Users service
const users = {
  updateProfile(userData) {
    return apiClient.put('/users/profile', userData)
      .then(response => response.data);
  },
  
  updatePreferences(preferences) {
    return apiClient.put('/users/preferences', preferences)
      .then(response => response.data);
  },
  
  recordBehavior(behaviorData) {
    return apiClient.post('/users/behavior', behaviorData)
      .then(response => response.data);
  },
  
  getBehaviorHistory() {
    return apiClient.get('/users/behavior')
      .then(response => response.data);
  }
};

// Attractions service
const attractions = {
  getAll() {
    return apiClient.get('/attractions')
      .then(response => response.data);
  },
  
  getById(id) {
    return apiClient.get(`/attractions/${id}`)
      .then(response => response.data);
  },
  
  getPersonalizedRecommendations() {
    return apiClient.get('/attractions/recommendations/personalized')
      .then(response => response.data);
  }
};

// Equipment service
const equipment = {
  getAll() {
    return apiClient.get('/equipment')
      .then(response => response.data);
  },
  
  getById(id) {
    return apiClient.get(`/equipment/${id}`)
      .then(response => response.data);
  },
  
  getPersonalizedRecommendations() {
    return apiClient.get('/equipment/recommendations/personalized')
      .then(response => response.data);
  },
  
  getForAttraction(attractionId) {
    return apiClient.get(`/equipment/recommendations/for-attraction/${attractionId}`)
      .then(response => response.data);
  }
};

// Trips service
const trips = {
  getAll() {
    return apiClient.get('/trips')
      .then(response => response.data);
  },
  
  getById(id) {
    return apiClient.get(`/trips/${id}`)
      .then(response => response.data);
  },
  
  create(tripData) {
    return apiClient.post('/trips', tripData)
      .then(response => response.data);
  },
  
  update(id, tripData) {
    return apiClient.put(`/trips/${id}`, tripData)
      .then(response => response.data);
  },
  
  delete(id) {
    return apiClient.delete(`/trips/${id}`)
      .then(response => response.data);
  },
  
  // Itinerary
  addItineraryItem(tripId, itemData) {
    return apiClient.post(`/trips/${tripId}/itinerary`, itemData)
      .then(response => response.data);
  },
  
  updateItineraryItem(tripId, day, activityIndex, itemData) {
    return apiClient.put(`/trips/${tripId}/itinerary/${day}/${activityIndex}`, itemData)
      .then(response => response.data);
  },
  
  deleteItineraryItem(tripId, day, activityIndex) {
    return apiClient.delete(`/trips/${tripId}/itinerary/${day}/${activityIndex}`)
      .then(response => response.data);
  },
  
  // Equipment
  addEquipment(tripId, equipmentData) {
    return apiClient.post(`/trips/${tripId}/equipment`, equipmentData)
      .then(response => response.data);
  },
  
  updateEquipmentStatus(tripId, equipmentIndex, statusData) {
    return apiClient.put(`/trips/${tripId}/equipment/${equipmentIndex}`, statusData)
      .then(response => response.data);
  },
  
  deleteEquipment(tripId, equipmentIndex) {
    return apiClient.delete(`/trips/${tripId}/equipment/${equipmentIndex}`)
      .then(response => response.data);
  }
};

// Feedback service
const feedback = {
  getUserFeedback() {
    return apiClient.get('/feedback/user')
      .then(response => response.data);
  },
  
  getFeedbackForTarget(targetType, targetId) {
    return apiClient.get(`/feedback/target/${targetType}/${targetId}`)
      .then(response => response.data);
  },
  
  create(feedbackData) {
    return apiClient.post('/feedback', feedbackData)
      .then(response => response.data);
  },
  
  update(id, feedbackData) {
    return apiClient.put(`/feedback/${id}`, feedbackData)
      .then(response => response.data);
  },
  
  delete(id) {
    return apiClient.delete(`/feedback/${id}`)
      .then(response => response.data);
  }
};

export default {
  auth,
  users,
  attractions,
  equipment,
  trips,
  feedback
};
