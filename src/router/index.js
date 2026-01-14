import { createRouter, createWebHistory } from "vue-router";

import PrincipalPage from "../pages/PrincipalPage.vue";
import LoginPage from "../pages/LoginPage.vue";
import RegistroUserPage from "../pages/RegistroUserPage.vue";

const routes = [
  { path: "/", redirect: "/home" },
  { path: "/home", component: PrincipalPage },
  { path: "/login", component: LoginPage },
  { path: "/registro", component: RegistroUserPage },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
