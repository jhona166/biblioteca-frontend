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

  // ✅ ESTA ES LA IMPORTANTE
  { path: "/ruta-aprendizaje", component: RutaAprendizajePage },

  // (Opcional) placeholders si todavía no tienes estas páginas:
  // { path: "/proyectos", component: () => import("../pages/ProyectosPage.vue") },
   //{ path: "/servicios", component: () => import("../pages/ServiciosPage.vue") },
   //{ path: "/contacto", component: () => import("../pages/ContactoPage.vue") },
];

export default createRouter({
  history: createWebHistory(),
  routes,
});
