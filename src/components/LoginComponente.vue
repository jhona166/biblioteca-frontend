<template>
  <div class="registro-container">
    <div class="card">
      <h2>Inicio de sesión</h2>
      <p class="subtitulo">Ingresa tus credenciales para acceder</p>

      <label class="campo">
        <span class="label-text">Correo electrónico</span>
        <input type="email" placeholder="usuario@ejemplo.com" />
      </label>

      <label class="campo">
        <span class="label-text">Contraseña</span>
        <input type="password" placeholder="********" />
      </label>

      <button class="btn-principal">
        Iniciar sesión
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
</script>
