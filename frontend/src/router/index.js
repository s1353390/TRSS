import { createRouter, createWebHistory } from 'vue-router';
import store from '@/store';

// Views
import Home from '@/views/Home.vue';
import Login from '@/views/Login.vue';
import Register from '@/views/Register.vue';
import Profile from '@/views/Profile.vue';
import Attractions from '@/views/Attractions.vue';
import AttractionDetail from '@/views/AttractionDetail.vue';
import Equipment from '@/views/Equipment.vue';
import EquipmentDetail from '@/views/EquipmentDetail.vue';
import TripPlanner from '@/views/TripPlanner.vue';
import TripDetail from '@/views/TripDetail.vue';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { requiresGuest: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { requiresAuth: true }
  },
  {
    path: '/attractions',
    name: 'Attractions',
    component: Attractions
  },
  {
    path: '/attractions/:id',
    name: 'AttractionDetail',
    component: AttractionDetail,
    props: true
  },
  {
    path: '/equipment',
    name: 'Equipment',
    component: Equipment
  },
  {
    path: '/equipment/:id',
    name: 'EquipmentDetail',
    component: EquipmentDetail,
    props: true
  },
  {
    path: '/trips',
    name: 'TripPlanner',
    component: TripPlanner,
    meta: { requiresAuth: true }
  },
  {
    path: '/trips/:id',
    name: 'TripDetail',
    component: TripDetail,
    props: true,
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
});

// Navigation guards
router.beforeEach((to, from, next) => {
  const isAuthenticated = store.getters['auth/isAuthenticated'];
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'Login' });
  } else if (to.meta.requiresGuest && isAuthenticated) {
    next({ name: 'Home' });
  } else {
    next();
  }
});

export default router;
