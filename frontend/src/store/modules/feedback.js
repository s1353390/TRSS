import api from '@/services/api';

export default {
  namespaced: true,
  
  state: () => ({
    userFeedback: [],
    targetFeedback: {}
  }),
  
  mutations: {
    SET_USER_FEEDBACK(state, feedback) {
      state.userFeedback = feedback;
    },
    SET_TARGET_FEEDBACK(state, { targetType, targetId, feedback }) {
      state.targetFeedback[`${targetType}-${targetId}`] = feedback;
    },
    ADD_FEEDBACK(state, feedback) {
      state.userFeedback.push(feedback);
    },
    UPDATE_FEEDBACK(state, updatedFeedback) {
      const index = state.userFeedback.findIndex(f => f._id === updatedFeedback._id);
      if (index !== -1) {
        state.userFeedback.splice(index, 1, updatedFeedback);
      }
      
      const key = `${updatedFeedback.targetType}-${updatedFeedback.targetId}`;
      if (state.targetFeedback[key]) {
        const targetIndex = state.targetFeedback[key].feedback.findIndex(
          f => f._id === updatedFeedback._id
        );
        if (targetIndex !== -1) {
          state.targetFeedback[key].feedback.splice(targetIndex, 1, updatedFeedback);
          
          const sum = state.targetFeedback[key].feedback.reduce(
            (acc, item) => acc + item.rating, 0
          );
          state.targetFeedback[key].averageRating = 
            sum / state.targetFeedback[key].feedback.length;
        }
      }
    },
    REMOVE_FEEDBACK(state, feedbackId) {
      state.userFeedback = state.userFeedback.filter(f => f._id !== feedbackId);
      
      Object.keys(state.targetFeedback).forEach(key => {
        const feedback = state.targetFeedback[key];
        const index = feedback.feedback.findIndex(f => f._id === feedbackId);
        if (index !== -1) {
          feedback.feedback.splice(index, 1);
          
          // Recalculate average
          if (feedback.feedback.length > 0) {
            const sum = feedback.feedback.reduce(
              (acc, item) => acc + item.rating, 0
            );
            feedback.averageRating = sum / feedback.feedback.length;
          } else {
            feedback.averageRating = 0;
          }
          
          state.targetFeedback[key] = feedback;
        }
      });
    }
  },
  
  actions: {
    async fetchUserFeedback({ commit, dispatch }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.feedback.getUserFeedback();
        commit('SET_USER_FEEDBACK', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load feedback', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async fetchFeedbackForTarget({ commit, dispatch, state }, { targetType, targetId }) {
      // Check if we already have this data cached
      const key = `${targetType}-${targetId}`;
      if (state.targetFeedback[key]) {
        return state.targetFeedback[key];
      }
      
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.feedback.getFeedbackForTarget(targetType, targetId);
        commit('SET_TARGET_FEEDBACK', {
          targetType,
          targetId,
          feedback: response.data
        });
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to load feedback', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async createFeedback({ commit, dispatch }, feedbackData) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.feedback.create(feedbackData);
        commit('ADD_FEEDBACK', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to submit feedback', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async updateFeedback({ commit, dispatch }, { id, feedbackData }) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.feedback.update(id, feedbackData);
        commit('UPDATE_FEEDBACK', response.data);
        return response.data;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to update feedback', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async deleteFeedback({ commit, dispatch }, id) {
      try {
        dispatch('setLoading', true, { root: true });
        await api.feedback.delete(id);
        commit('REMOVE_FEEDBACK', id);
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Failed to delete feedback', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    }
  },
  
  getters: {
    userFeedback: state => state.userFeedback,
    feedbackForTarget: state => (targetType, targetId) => {
      const key = `${targetType}-${targetId}`;
      return state.targetFeedback[key] || null;
    },
    userHasFeedbackForTarget: state => (targetType, targetId) => {
      return state.userFeedback.some(
        f => f.targetType === targetType && f.targetId === targetId
      );
    }
  }
};
