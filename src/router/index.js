import { createRouter, createWebHistory } from "vue-router";

import PrincipalPage from "../pages/PrincipalPage.vue";
import LoginPage from "../pages/LoginPage.vue";
import RegistroUserPage from "../pages/RegistroUserPage.vue";
import RutaAprendizajePage from "../pages/RutaAprendizajePage.vue";

const routes = [
  { path: "/", redirect: "/home" },
  { path: "/home", component: PrincipalPage },
  { path: "/login", component: LoginPage },
  { path: "/registro", component: RegistroUserPage },

  // ✅ nueva ruta
  { path: "/ruta-aprendizaje", component: RutaAprendizajePage },
];

export default createRouter({
  history: createWebHistory(),
  routes,
});
