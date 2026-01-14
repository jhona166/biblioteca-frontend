<template>
  <div class="ruta-page">
    <!-- Botón hamburguesa -->
    <button class="menu-btn" @click="toggleMenu" aria-label="Abrir menú">☰</button>

    <!-- Overlay -->
    <div v-if="menuAbierto" class="overlay" @click="cerrarMenu"></div>

    <!-- Sidebar -->
    <aside :class="['sidebar', { open: menuAbierto }]">
      <nav class="menu-content">
        <a href="#" @click.prevent="goTo('/home')">Inicio</a>
        <a href="#" class="active" @click.prevent="goTo('/ruta-aprendizaje')">Ruta de aprendizaje</a>
        <a href="#" @click.prevent="cerrarMenu">Proyectos</a>
        <a href="#" @click.prevent="cerrarMenu">Servicios</a>
        <a href="#" @click.prevent="cerrarMenu">Contacto</a>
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
              <p class="hero-sub">
                Selecciona un semestre y revisa tus asignaturas.
              </p>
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
              <span class="seg-label">Sem {{ s.num }}</span>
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
          <article
            v-for="m in materiasFiltradas"
            :key="m.id"
            class="materia-card"
          >
            <div class="card-head">
              <span class="badge">Obligatoria</span>
              <span class="codigo">{{ m.codigo }}</span>
            </div>

            <h3 class="materia-titulo">{{ m.nombre }}</h3>

            <div class="meta">
              <span class="meta-chip">Nivel: {{ m.nivel }}</span>
            </div>

            <div class="card-foot">
              <button class="btn-detalles" @click="abrirDetalles(m)" type="button">
                Ver detalles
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

          <ul
            v-if="Array.isArray(materiaSeleccionada?.descripcion) && materiaSeleccionada.descripcion.length"
            class="desc-list"
          >
            <li v-for="(d, i) in materiaSeleccionada.descripcion" :key="i">{{ d }}</li>
          </ul>

          <p v-else class="muted">No hay descripción registrada para esta asignatura.</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import { obtenerTodosFachada } from "../client/Materias";

export default {
  name: "RutaAprendizajeComponente",

  data() {
    return {
      menuAbierto: false,
      materias: [],
      cargando: false,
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
  },

  methods: {
    toggleMenu() {
      this.menuAbierto = !this.menuAbierto;
    },
    cerrarMenu() {
      this.menuAbierto = false;
    },
    goTo(path) {
      this.cerrarMenu();
      this.$router.push(path);
    },

    abrirDetalles(m) {
      this.materiaSeleccionada = m;
      this.modalAbierto = true;
    },
    cerrarModal() {
      this.modalAbierto = false;
      this.materiaSeleccionada = null;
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
  },

  mounted() {
    this.cargarMaterias();
  },
};
</script>

<style scoped src="../styles/RutaAprendizaje.css"></style>
