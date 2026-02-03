<template>
  <div class="registro-container">
    <div class="card">
      <h2>Inicio de sesión</h2>
      <p class="subtitulo">Ingresa tus credenciales para acceder</p>

      <label class="campo">
        <span class="label-text">Correo electrónico</span>
        <input
          v-model.trim="correo"
          type="email"
          placeholder="usuario@ejemplo.com"
          autocomplete="email"
        />
      </label>

      <label class="campo">
        <span class="label-text">Contraseña</span>
        <input
          v-model="password"
          type="password"
          placeholder="********"
          autocomplete="current-password"
          @keyup.enter="iniciarSesion"
        />
      </label>

      <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>

      <button class="btn-principal" :disabled="cargando" @click="iniciarSesion">
        {{ cargando ? "Ingresando..." : "Iniciar sesión" }}
      </button>

      <p class="texto-pequeno">
        ¿No tienes cuenta?
        <RouterLink to="/registro">Regístrate aquí</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import "../styles/Login.css";
import { ref } from "vue";
import { useRouter } from "vue-router";
import { loginFachada } from "../client/UserClient"; // ✅ tu client

const router = useRouter();

const correo = ref("");
const password = ref("");
const cargando = ref(false);
const errorMsg = ref("");

const iniciarSesion = async () => {
  errorMsg.value = "";

  if (!correo.value || !password.value) {
    errorMsg.value = "Completa correo y contraseña.";
    return;
  }

  cargando.value = true;
  try {
    // ✅ esto debe pegarle al backend y guardar sesión en localStorage (tu UserClient ya lo hace)
    await loginFachada(correo.value, password.value);

    // ✅ redirige (puedes cambiar a /ruta-aprendizaje si quieres)
    router.push("/home");
  } catch (e) {
    console.error(e);
    // mensaje amigable
    errorMsg.value =
      e?.response?.status === 401
        ? "Correo o contraseña incorrectos."
        : "No se pudo iniciar sesión. Verifica que el backend esté encendido.";
  } finally {
    cargando.value = false;
  }
};
</script>
