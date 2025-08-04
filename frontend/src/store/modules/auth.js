import api from '@/services/api';

export default {
  namespaced: true,
  
  state: () => ({
    token: null,
    user: null
  }),
  
  mutations: {
    SET_USER(state, user) {
      state.user = user;
    },
    SET_TOKEN(state, token) {
      state.token = token;
    },
    CLEAR_AUTH(state) {
      state.user = null;
      state.token = null;
    }
  },
  
  actions: {
    async register({ commit, dispatch }, credentials) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.auth.register(credentials);
        
        commit('SET_TOKEN', response.token);
        commit('SET_USER', response.user);
        
        return response;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Registration failed', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async login({ commit, dispatch }, credentials) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.auth.login(credentials);
        
        commit('SET_TOKEN', response.token);
        commit('SET_USER', response.user);
        
        return response;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Login failed', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async fetchCurrentUser({ commit, dispatch, state }) {
      if (!state.token) return;
      
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.auth.getCurrentUser();
        commit('SET_USER', response.user);
        return response;
      } catch (error) {
        // If token is invalid, logout
        if (error.response?.status === 401) {
          dispatch('logout');
        }
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async updateProfile({ commit, dispatch }, userData) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.users.updateProfile(userData);
        commit('SET_USER', response.user);
        return response;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Profile update failed', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    async updatePreferences({ commit, dispatch, state }, preferences) {
      try {
        dispatch('setLoading', true, { root: true });
        const response = await api.users.updatePreferences(preferences);
        
        const updatedUser = { ...state.user };
        updatedUser.preferences = response.preferences;
        commit('SET_USER', updatedUser);
        
        return response;
      } catch (error) {
        dispatch('setError', error.response?.data?.message || 'Preferences update failed', { root: true });
        throw error;
      } finally {
        dispatch('setLoading', false, { root: true });
      }
    },
    
    logout({ commit }) {
      commit('CLEAR_AUTH');
    }
  },
  
  getters: {
    isAuthenticated: state => !!state.token,
    currentUser: state => state.user,
    token: state => state.token
  }
};
