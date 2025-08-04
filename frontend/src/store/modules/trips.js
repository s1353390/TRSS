import api from '@/services/api';

export default {
  namespaced: true,
  
  state: () => ({
    trips: [],
    currentTrip: null
  }),
  
  mutations: {
    SET_TRIPS(state, trips) {
      state.trips = trips;
    },
    SET_CURRENT_TRIP(state, trip) {
      state.currentTrip = trip;
    },
    ADD_TRIP(state, trip) {
      state.trips.push(trip);
    },
    UPDATE_TRIP(state, updatedTrip) {
      const index = state.trips.findIndex(trip => trip._id === updatedTrip._id);
      if (index !== -1) {
        state.trips.splice(index, 1, updatedTrip);
      }
      if (state.currentTrip && state.currentTrip._id === updatedTrip._id) {
        state.currentTrip = updatedTrip;
      }
    },
    REMOVE_TRIP(state, tripId) {
      state.trips = state.trips.filter(trip => trip._id !== tripId);
      if (state.currentTrip && state.currentTrip._id === tripId) {
        state.currentTrip = null;
      }
    }
  },
  
  actions: {
    async fetchTrips({ commit, dispatch }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.getAll();
        commit('SET_TRIPS', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load trips', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async fetchTripById({ commit, dispatch }, id) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.getById(id);
        commit('SET_CURRENT_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load trip', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async createTrip({ commit, dispatch }, tripData) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.create(tripData);
        commit('ADD_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to create trip', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async updateTrip({ commit, dispatch }, { id, tripData }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.update(id, tripData);
        commit('UPDATE_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to update trip', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async deleteTrip({ commit, dispatch }, id) {
      try {
        dispatch('setLoading', true, { root: true });
        await api.trips.delete(id);
        commit('REMOVE_TRIP', id);
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to delete trip', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async addItineraryItem({ commit, dispatch }, { tripId, itemData }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.addItineraryItem(tripId, itemData);
        commit('UPDATE_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to add itinerary item', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async updateItineraryItem({ commit, dispatch }, { tripId, day, activityIndex, itemData }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.updateItineraryItem(tripId, day, activityIndex, itemData);
        commit('UPDATE_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to update itinerary item', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async deleteItineraryItem({ commit, dispatch }, { tripId, day, activityIndex }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.deleteItineraryItem(tripId, day, activityIndex);
        commit('UPDATE_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to delete itinerary item', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async addEquipment({ commit, dispatch }, { tripId, equipmentData }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.addEquipment(tripId, equipmentData);
        commit('UPDATE_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to add equipment', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async updateEquipmentStatus({ commit, dispatch }, { tripId, equipmentIndex, status }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.updateEquipmentStatus(tripId, equipmentIndex, { status });
        commit('UPDATE_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to update equipment status', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async deleteEquipment({ commit, dispatch }, { tripId, equipmentIndex }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.trips.deleteEquipment(tripId, equipmentIndex);
        commit('UPDATE_TRIP', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to delete equipment', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    }
  },
    getters: {
    allTrips: state => state.trips,
    currentTrip: state => state.currentTrip,
    upcomingTrips: state => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      return state.trips.filter(trip => new Date(trip.endDate) >= now)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    },
    pastTrips: state => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      return state.trips.filter(trip => new Date(trip.endDate) < now)
        .sort((a, b) => new Date(b.endDate) - new Date(a.endDate));
    }
  }
};
