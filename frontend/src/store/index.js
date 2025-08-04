import { createStore } from 'vuex';
import VuexPersistence from 'vuex-persist';
import auth from './modules/auth';
import attractions from './modules/attractions';
import equipment from './modules/equipment';
import trips from './modules/trips';
import feedback from './modules/feedback';

const vuexLocal = new VuexPersistence({
  storage: window.localStorage,
  modules: ['auth']
});

export default createStore({
  state: {
    loading: false,
    error: null
  },
  mutations: {
    SET_LOADING(state, loading) {
      state.loading = loading;
    },
    SET_ERROR(state, error) {
      state.error = error;
    },
    CLEAR_ERROR(state) {
      state.error = null;
    }
  },
  actions: {
    setLoading({ commit }, loading) {
      commit('SET_LOADING', loading);
    },
    setError({ commit }, error) {
      commit('SET_ERROR', error);
    },
    clearError({ commit }) {
      commit('CLEAR_ERROR');
    }
  },
  getters: {
    loading: state => state.loading,
    error: state => state.error
  },
  modules: {
    auth,
    attractions,
    equipment,
    trips,
    feedback
  },
  plugins: [vuexLocal.plugin]
});
