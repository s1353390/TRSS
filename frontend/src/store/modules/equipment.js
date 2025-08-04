import api from '@/services/api';

export default {
  namespaced: true,
  
  state: () => ({
    equipment: [],
    currentEquipment: null,
    personalizedRecommendations: [],
    attractionEquipment: {}
  }),
  
  mutations: {
    SET_EQUIPMENT(state, equipment) {
      state.equipment = equipment;
    },
    SET_CURRENT_EQUIPMENT(state, equipment) {
      state.currentEquipment = equipment;
    },
    SET_PERSONALIZED_RECOMMENDATIONS(state, recommendations) {
      state.personalizedRecommendations = recommendations;
    },
    SET_ATTRACTION_EQUIPMENT(state, { attractionId, equipment }) {
      state.attractionEquipment = {
        ...state.attractionEquipment,
        [attractionId]: equipment
      };
    }
  },
  
  actions: {
    async fetchEquipment({ commit, dispatch }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.equipment.getAll();
        commit('SET_EQUIPMENT', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load equipment', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async fetchEquipmentById({ commit, dispatch }, id) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.equipment.getById(id);
        commit('SET_CURRENT_EQUIPMENT', response.data);
        
        // Record user behavior
        if (dispatch('auth/isAuthenticated', null, { root: true })) {
          dispatch('recordBehavior', {
            type: 'view',
            targetId: id,
            targetType: 'equipment'
          });
        }
        
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load equipment', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async fetchPersonalizedRecommendations({ commit, dispatch }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.equipment.getPersonalizedRecommendations();
        commit('SET_PERSONALIZED_RECOMMENDATIONS', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load recommendations', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async fetchEquipmentForAttraction({ commit, dispatch, state }, attractionId) {
      if (state.attractionEquipment[attractionId]) {
        return state.attractionEquipment[attractionId];
      }
      
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.equipment.getForAttraction(attractionId);
        commit('SET_ATTRACTION_EQUIPMENT', {
          attractionId,
          equipment: response.data
        });
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load equipment recommendations', { root: true });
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
        // Don't show user-facing error for behavior tracking
      }
    }
  },
  
  getters: {
    allEquipment: state => state.equipment,
    currentEquipment: state => state.currentEquipment,
    personalizedRecommendations: state => state.personalizedRecommendations,
    equipmentForAttraction: state => attractionId => state.attractionEquipment[attractionId] || []
  }
};
