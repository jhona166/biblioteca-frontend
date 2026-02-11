import { createRouter, createWebHistory } from "vue-router";

import PrincipalPage from "../pages/PrincipalPage.vue";
import LoginPage from "../pages/LoginPage.vue";
import RegistroUserPage from "../pages/RegistroUserPage.vue";
import RutaAprendizajePage from "../pages/RutaAprendizajePage.vue";
import HistorialPage from "../pages/HistorialPage.vue";
import { sesionActiva } from "../client/UserClient"; // ✅ de tu UserClient

const routes = [
  { path: "/", redirect: "/login" },

  // públicas
  { path: "/login", component: LoginPage, meta: { public: true } },
  { path: "/registro", component: RegistroUserPage, meta: { public: true } },

  // protegidas
  { path: "/home", component: PrincipalPage },
  { path: "/ruta-aprendizaje", component: RutaAprendizajePage },
  { path: "/historial", component: HistorialPage},
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  // si es pública, deja pasar
  if (to.meta.public) return true;

  // si no hay sesión, manda al login
  if (!sesionActiva()) return { path: "/login" };

  return true;
});

export default router;
