import { createRouter, createWebHistory } from 'vue-router';
import RegistroUserPage from '../pages/RegistroUserPage.vue';
import LoginPage from '../pages/LoginPage.vue';

const routes = [
  {
    path: '/',
    redirect: '/registro', 
  },
  {
    path: '/registro',
    component: RegistroUserPage,
  },
  {
    path: '/login',
    component: LoginPage,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
