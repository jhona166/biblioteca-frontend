<template>
  <div class="verificacion-page">
    <div class="verificacion-card">
      <div class="estado-icono" :class="ok ? 'ok' : 'error'">
        {{ ok ? "✓" : "!" }}
      </div>

      <h1 class="verificacion-titulo">
        {{ ok ? "Cuenta verificada" : "Verificación no completada" }}
      </h1>

      <p class="verificacion-subtitulo">
        Biblioteca Digital de Ingeniería en Materiales
      </p>

      <div class="verificacion-mensaje" :class="ok ? 'ok' : 'error'">
        {{ mensajeMostrado }}
      </div>

      <p class="verificacion-detalle">
        {{
          ok
            ? "Tu verificación fue procesada correctamente. Ya puedes iniciar sesión en la plataforma."
            : "El enlace puede haber expirado o ser inválido. Intenta realizar nuevamente el proceso."
        }}
      </p>

      <RouterLink to="/login" class="verificacion-boton">
        Ir al inicio de sesión
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

const ok = computed(() => route.query.ok === "1");

const mensajeMostrado = computed(() => {
  const mensaje = route.query.mensaje;
  if (typeof mensaje === "string" && mensaje.trim()) return mensaje;

  return ok.value
    ? "Tu correo fue verificado correctamente."
    : "No fue posible completar la verificación.";
});
</script>

<style scoped>
.verificacion-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  background:
    radial-gradient(circle at top, rgba(255,255,255,0.95), rgba(232,240,248,0.92)),
    linear-gradient(180deg, #edf3f8 0%, #dce6f0 100%);
}

.verificacion-card {
  width: min(720px, 95vw);
  background: rgba(255,255,255,0.97);
  border: 1px solid rgba(15,23,42,0.08);
  border-radius: 28px;
  box-shadow:
    0 28px 70px rgba(15,23,42,0.12),
    0 8px 22px rgba(15,23,42,0.05);
  padding: 42px 32px 34px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.verificacion-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 26px;
  right: 26px;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, #8a6a12, #d8b24a, #8a6a12);
}

.estado-icono {
  width: 82px;
  height: 82px;
  margin: 0 auto 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  font-weight: 800;
  color: #fff;
}

.estado-icono.ok {
  background: linear-gradient(135deg, #184a95, #2d72d8);
}

.estado-icono.error {
  background: linear-gradient(135deg, #b42318, #d92d20);
}

.verificacion-titulo {
  margin: 0 0 10px;
  font-size: 34px;
  font-weight: 800;
  color: #122b50;
}

.verificacion-subtitulo {
  margin: 0 0 24px;
  font-size: 16px;
  color: #5c6675;
  font-weight: 500;
}

.verificacion-mensaje {
  margin: 0 auto 26px;
  max-width: 560px;
  padding: 18px 20px;
  border-radius: 18px;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.5;
}

.verificacion-mensaje.ok {
  background: #ecfdf3;
  border: 1px solid #98c7a2;
  color: #166534;
}

.verificacion-mensaje.error {
  background: #fef3f2;
  border: 1px solid #f7b3ad;
  color: #b42318;
}

.verificacion-detalle {
  margin: 0 auto 30px;
  max-width: 560px;
  color: #344054;
  font-size: 15px;
  line-height: 1.7;
}

.verificacion-boton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 250px;
  padding: 14px 20px;
  border-radius: 15px;
  text-decoration: none;
  font-size: 15px;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #2d6fd8, #17479f);
  box-shadow:
    0 15px 30px rgba(29, 78, 216, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.24);
  transition: transform 0.2s ease, filter 0.2s ease;
}

.verificacion-boton:hover {
  transform: translateY(-1px);
  filter: brightness(1.02);
}

@media (max-width: 640px) {
  .verificacion-card {
    padding: 30px 20px 24px;
  }

  .verificacion-titulo {
    font-size: 28px;
  }

  .verificacion-mensaje {
    font-size: 16px;
  }

  .verificacion-boton {
    width: 100%;
    min-width: 0;
  }
}
</style>