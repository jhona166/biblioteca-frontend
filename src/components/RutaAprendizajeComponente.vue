<template>
  <div class="ruta-page">
    <!-- Botón hamburguesa -->
    <button class="menu-btn" @click="toggleMenu" aria-label="Abrir menú">☰</button>

    <!-- Overlay -->
    <div v-if="menuAbierto" class="overlay" @click="cerrarMenu"></div>

    <!-- Sidebar -->
    <aside :class="['sidebar', { open: menuAbierto }]">
      <nav class="menu-content">
        <router-link to="/home" @click="cerrarMenu">Inicio</router-link>
        <router-link to="/ruta-aprendizaje" @click="cerrarMenu">Ruta de aprendizaje</router-link>
        <router-link to="/proyectos" @click="cerrarMenu">Proyectos</router-link>
        <router-link to="/servicios" @click="cerrarMenu">Servicios</router-link>
        <router-link to="/contacto" @click="cerrarMenu">Contacto</router-link>
      </nav>
    </aside>

    <!-- Contenido -->
    <main :class="['page-wrap', { 'with-sidebar': menuAbierto }]">
      <div class="ruta-container">
        <!-- HERO -->
        <header class="hero">
          <div class="hero-top">
            <div>
              <h1 class="hero-title">Ruta de aprendizaje</h1>
              <p class="hero-sub">Selecciona un semestre y revisa tus asignaturas.</p>
            </div>

            <div class="hero-actions">
              <div class="search-wrap">
                <span class="search-ico">🔎</span>
                <input
                  v-model="textoFiltro"
                  class="input-filtro"
                  type="text"
                  placeholder="Buscar por nombre o código…"
                />
              </div>
            </div>
          </div>

          <!-- Segment Tabs -->
          <div class="segment">
            <button
              v-for="s in semestres"
              :key="s.key"
              class="seg-btn"
              :class="{ active: semestreActivo === s.key }"
              @click="semestreActivo = s.key"
              type="button"
            >
              <span class="seg-label">Semestre {{ s.num }}</span>
              <span class="seg-count">{{ conteoPorSemestre(s.key) }}</span>
            </button>
          </div>

          <!-- mini resumen -->
          <div class="hero-bottom">
            <div class="pill">
              <span class="dot"></span>
              <strong>{{ tituloSemestre }}</strong>
              <span class="muted">•</span>
              <span class="muted">{{ materiasFiltradas.length }} materias</span>
            </div>
          </div>
        </header>

        <!-- Estados -->
        <section v-if="cargando" class="estado">Cargando asignaturas…</section>
        <section v-else-if="errorMsg" class="estado error">{{ errorMsg }}</section>

        <!-- Grid -->
        <section v-else class="grid-materias">
          <article v-for="m in materiasFiltradas" :key="m.id" class="materia-card">
            <div class="card-head">
              <span class="badge">Obligatoria</span>
              <span class="codigo">{{ m.codigo }}</span>
            </div>

            <h3 class="materia-titulo">{{ m.nombre }}</h3>

            <div class="meta">
              <span class="meta-chip">Nivel: {{ m.nivel }}</span>
            </div>

            <div class="card-foot">
              <button
                class="btn-detalles"
                @click="abrirDetalles(m)"
                type="button"
                :disabled="cargandoDetalle && materiaSeleccionada?.id === m.id"
              >
                {{
                  cargandoDetalle && materiaSeleccionada?.id === m.id
                    ? "Cargando..."
                    : "Ver detalles"
                }}
                <span class="arrow">→</span>
              </button>
            </div>
          </article>

          <div v-if="materiasFiltradas.length === 0" class="empty">
            <div class="empty-ico">📚</div>
            <h3>No hay materias</h3>
            <p>Prueba cambiando de semestre o ajusta el filtro.</p>
          </div>
        </section>
      </div>

      <!-- Modal -->
      <div v-if="modalAbierto" class="modal-backdrop" @click="cerrarModal"></div>

      <div v-if="modalAbierto" class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <h3 class="modal-title">{{ materiaSeleccionada?.nombre }}</h3>
            <p class="modal-sub">
              <span class="tag">{{ materiaSeleccionada?.codigo }}</span>
              <span class="tag soft">{{ materiaSeleccionada?.nivel }}</span>
            </p>
          </div>

          <button class="modal-close" @click="cerrarModal" aria-label="Cerrar">✕</button>
        </div>

        <div class="modal-body">
          <p class="section-title">Descripción</p>

          <!-- ✅ Si viene como lista -->
          <ul v-if="descripcionLista.length" class="desc-list">
            <li v-for="(d, i) in descripcionLista" :key="i">{{ d }}</li>
          </ul>

          <!-- ✅ Si viene como texto -->
          <p v-else-if="descripcionTexto" class="desc-text">
            {{ descripcionTexto }}
          </p>

          <p v-else class="muted">
            No hay descripción registrada para esta asignatura.
          </p>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import { RouterLink } from "vue-router";
import {
  obtenerTodosFachada,
  obtenerPorIdFachada,
  normalizarDescripcion,
} from "../client/Materias";

export default {
  name: "RutaAprendizajeComponente",
  components: { RouterLink },

  data() {
    return {
      menuAbierto: false,
      materias: [],
      cargando: false,
      cargandoDetalle: false,
      errorMsg: "",

      semestreActivo: "PRIMERO",
      textoFiltro: "",

      modalAbierto: false,
      materiaSeleccionada: null,

      semestres: [
        { key: "PRIMERO", num: 1 },
        { key: "SEGUNDO", num: 2 },
        { key: "TERCERO", num: 3 },
        { key: "CUARTO", num: 4 },
        { key: "QUINTO", num: 5 },
      ],
    };
  },

  computed: {
    tituloSemestre() {
      const obj = this.semestres.find((x) => x.key === this.semestreActivo);
      return obj ? `Semestre ${obj.num}` : "Semestre";
    },

    materiasPorSemestre() {
      return this.materias.filter((m) => {
        const nivel = (m.nivel || "").toString().trim().toUpperCase();
        return nivel === this.semestreActivo;
      });
    },

    materiasFiltradas() {
      const q = this.textoFiltro.trim().toLowerCase();
      if (!q) return this.materiasPorSemestre;

      return this.materiasPorSemestre.filter((m) => {
        const nombre = (m.nombre || "").toLowerCase();
        const codigo = (m.codigo || "").toLowerCase();
        return nombre.includes(q) || codigo.includes(q);
      });
    },

    // ✅ Normaliza SIEMPRE para el modal (lista o texto)
    descripcionLista() {
      const desc = this.materiaSeleccionada?.descripcion;
      const out = normalizarDescripcion(desc);
      return Array.isArray(out) ? out : [];
    },

    descripcionTexto() {
      const desc = this.materiaSeleccionada?.descripcion;
      const out = normalizarDescripcion(desc);
      return typeof out === "string" ? out : "";
    },
  },

  watch: {
    // ✅ cierra menú cuando cambia ruta
    $route() {
      this.menuAbierto = false;
    },
  },

  methods: {
    toggleMenu() {
      this.menuAbierto = !this.menuAbierto;
    },
    cerrarMenu() {
      this.menuAbierto = false;
    },

    conteoPorSemestre(key) {
      return this.materias.filter((m) => {
        const nivel = (m.nivel || "").toString().trim().toUpperCase();
        return nivel === key;
      }).length;
    },

    async cargarMaterias() {
      this.cargando = true;
      this.errorMsg = "";
      try {
        const data = await obtenerTodosFachada();
        this.materias = Array.isArray(data) ? data : [];
      } catch (e) {
        console.error(e);
        this.errorMsg =
          "No se pudo cargar la ruta. Verifica que el backend esté encendido.";
      } finally {
        this.cargando = false;
      }
    },

    // ✅ CLAVE: trae detalle por ID (incluye descripción real)
    async abrirDetalles(m) {
      this.modalAbierto = true;
      this.materiaSeleccionada = m; // muestra rápido
      this.cargandoDetalle = true;

      try {
        const detalle = await obtenerPorIdFachada(m.id);

        // ✅ Normaliza posibles nombres de campo del backend
        const descripcion =
          detalle?.descripcion ??
          detalle?.asig_descripcion ??
          detalle?.asigDescripcion ??
          detalle?.descripcionAsignatura ??
          detalle?.descripcion_asignatura ??
          detalle?.detalles ??
          m?.descripcion ??
          null;

        this.materiaSeleccionada = {
          ...m,
          ...detalle,
          descripcion,
        };
      } catch (e) {
        console.error("Error obteniendo detalle:", e);
      } finally {
        this.cargandoDetalle = false;
      }
    },

    cerrarModal() {
      this.modalAbierto = false;
      this.materiaSeleccionada = null;
    },
  },

  mounted() {
    this.cargarMaterias();
  },
};
</script>

<style scoped src="../styles/RutaAprendizaje.css"></style>
