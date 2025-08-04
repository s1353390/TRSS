import api from '@/services/api';

export default {
  namespaced: true,
  
  state: () => ({
    attractions: [],
    currentAttraction: null,
    personalizedRecommendations: []
  }),
  
  mutations: {
    SET_ATTRACTIONS(state, attractions) {
      state.attractions = attractions;
    },
    SET_CURRENT_ATTRACTION(state, attraction) {
      state.currentAttraction = attraction;
    },
    SET_PERSONALIZED_RECOMMENDATIONS(state, recommendations) {
      state.personalizedRecommendations = recommendations;
    }
  },
  
  actions: {
    async fetchAttractions({ commit, dispatch }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.attractions.getAll();
        commit('SET_ATTRACTIONS', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load attractions', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async fetchAttractionById({ commit, dispatch }, id) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.attractions.getById(id);
        commit('SET_CURRENT_ATTRACTION', response.data);
        
        // Record user behavior
        if (dispatch('auth/isAuthenticated', null, { root: true })) {
          dispatch('recordBehavior', {
            type: 'view',
            targetId: id,
            targetType: 'attraction'
          });
        }
        
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load attraction', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async fetchPersonalizedRecommendations({ commit, dispatch }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.attractions.getPersonalizedRecommendations();
        commit('SET_PERSONALIZED_RECOMMENDATIONS', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load recommendations', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async recordBehavior({ dispatch }, behaviorData) {
      try {
        await api.users.recordBehavior(behaviorData);
      } catch (error) {
        console.error('Failed to record behavior:', error);
      }
    }
  },
  
  getters: {
    allAttractions: state => state.attractions,
    currentAttraction: state => state.currentAttraction,
    personalizedRecommendations: state => state.personalizedRecommendations
  }
};
