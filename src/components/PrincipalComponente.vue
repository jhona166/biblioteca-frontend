<template>
  <div class="principal-page">
    <!-- Botón hamburguesa -->
    <button class="menu-btn" @click="toggleMenu" aria-label="Abrir menú">
      ☰
    </button>

    <!-- Overlay -->
    <div v-if="menuAbierto" class="overlay" @click="cerrarMenu"></div>

    <!-- Menú Lateral -->
    <aside :class="['sidebar', { open: menuAbierto }]" aria-label="Menú lateral">
      <nav class="menu-content">
        <router-link to="/home">Inicio</router-link>
        <router-link to="/ruta-aprendizaje">Ruta de aprendizaje</router-link>
         <router-link to="/ayuda">Ayuda</router-link>
        <router-link to="/Contacto">Contacto</router-link>
        
        
      </nav>
    </aside>

    <!-- Contenido -->
    <div :class="['page-wrap', { 'with-sidebar': menuAbierto }]">
      <div class="home-container">
        <!-- ENCABEZADO -->
        <header class="home-header">
          <div>
            <h1>Biblioteca digital de Ciencia de Materiales</h1>
            <p class="subtitulo">
              Busca artículos, papers y recursos alineados al pénsum de Ingeniería en Materiales.
            </p>
          </div>
        </header>

        <!-- BUSCADOR -->
        <section class="buscador-section">
          <div class="buscador-bar">
            <input
              v-model="searchText"
              type="text"
              placeholder="Buscar por título, autores, palabra clave..."
              @keyup.enter="buscar"
            />
            <button @click="buscar" :disabled="cargandoBusqueda || cargandoOpenAlex">
              {{ cargandoBusqueda || cargandoOpenAlex ? "Buscando..." : "Buscar" }}
            </button>
          </div>

          <!-- FILTROS -->
          <div class="filtros-row">
            <label>
              Nivel:
              <select v-model="filtros.nivel">
                <option value="">Todos</option>
                <option value="PRIMERO">Primero</option>
                <option value="SEGUNDO">Segundo</option>
                <option value="TERCERO">Tercero</option>
                <option value="CUARTO">Cuarto</option>
              </select>
            </label>

            <label>
              Tipo:
              <select v-model="filtros.tipo">
                <option value="">Todos</option>
                <option value="PAPER">Paper</option>
                <option value="LIBRO">Libro</option>
                <option value="TESIS">Tesis</option>
                <option value="OTRO">Otro</option>
              </select>
            </label>

            <label>
              Año:
              <select v-model="filtros.anio">
                <option value="">Todos</option>
                <option v-for="y in añosDisponibles" :key="y" :value="String(y)">
                  {{ y }}
                </option>
              </select>
            </label>
          </div>
        </section>

        <!-- ESTADO -->
        <section class="estado-section">
          <p v-if="errorMsg" class="mensaje-error">{{ errorMsg }}</p>
          <p v-else-if="!busquedaRealizada" class="texto-vacio">
            Escribe un término de búsqueda y presiona <strong>Enter</strong>.
          </p>
        </section>

        <!-- RESULTADOS INTERNOS -->
        <section v-if="busquedaRealizada" class="resultados-section">
          <h2 class="titulo-resultados">
            Resultados en la biblioteca UCE ({{ resultadosInternos.length }})
          </h2>

          <p v-if="resultadosInternos.length === 0" class="texto-vacio">
            No se encontraron recursos internos.
          </p>

          <ul v-else class="lista-resultados">
            <li v-for="recurso in resultadosInternos" :key="recurso.id" class="card-recurso">
              <div class="card-header">
                <h3 class="recurso-titulo">{{ recurso.titulo }}</h3>
                <button
                  class="btn-favorito"
                  :class="{ activo: esFavorito(recurso.id) }"
                  @click="toggleFavorito(recurso.id)"
                  aria-label="Me gusta"
                  title="Me gusta"
                >
                  👍
                </button>
              </div>

              <p class="recurso-meta">
                <span v-if="recurso.autores">{{ recurso.autores }} • </span>
                <span v-if="recurso.anio">{{ recurso.anio }} • </span>
                <span v-if="recurso.tipo">Tipo: {{ recurso.tipo }} • </span>
                <span v-if="recurso.nivel">Nivel: {{ recurso.nivel }}</span>
              </p>

              <p class="recurso-resumen">{{ resumenCorto(recurso.resumen) }}</p>

              <div class="recurso-acciones">
                <button @click="abrirRecursoInterno(recurso)">Ver recurso</button>
              </div>
            </li>
          </ul>
        </section>

        <!-- RESULTADOS EXTERNOS -->
        <section v-if="busquedaRealizada" class="resultados-section">
          <h2 class="titulo-resultados">
            Papers externos (OpenAlex) ({{ resultadosOpenAlex.length }})
          </h2>

          <p v-if="cargandoOpenAlex" class="texto-vacio">Consultando OpenAlex...</p>

          <ul v-if="resultadosOpenAlex.length" class="lista-resultados">
            <li v-for="paper in resultadosOpenAlex" :key="paper.doi || paper.title" class="card-recurso">
              <div class="card-header">
                <h3 class="recurso-titulo">{{ paper.title }}</h3>
                <button
                  class="btn-favorito"
                  :class="{ activo: esFavoritoExterno(paper.doi || paper.title) }"
                  @click="toggleFavoritoExterno(paper.doi || paper.title, paper.title)"
                  aria-label="Me gusta"
                  title="Me gusta"
                >
                  👍
                </button>
              </div>

              <p class="recurso-meta">
                <span v-if="paper.year">{{ paper.year }} • </span>
                <span v-if="paper.doi">DOI: {{ paper.doi }}</span>
              </p>

              <div class="recurso-acciones">
                <button v-if="paper.landingPageUrl" @click="abrirUrl(paper.landingPageUrl)">
                  Ver en OpenAlex
                </button>
                <button v-if="paper.pdfUrl" @click="abrirUrl(paper.pdfUrl)">
                  Descargar PDF
                </button>
              </div>
            </li>
          </ul>

          <p v-else class="texto-vacio">No se encontraron papers externos para esta búsqueda.</p>
        </section>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

const API_BUSQUEDA_INTELIGENTE = "http://localhost:8080/api/busqueda/inteligente";
const API_OPENALEX_CARDS = "http://localhost:8080/api/openalex/cards";

export default {
  name: "PrincipalComponente",

  data() {
    return {
      menuAbierto: false,

      searchText: "",
      filtros: {
        subjectId: null,
        topicId: null,
        nivel: "",
        tipo: "",
        anio: "",
      },

      añosDisponibles: Array.from({ length: 15 }, (_, i) => 2024 - i),

      resultadosInternos: [],
      resultadosOpenAlex: [],
      cargandoBusqueda: false,
      cargandoOpenAlex: false,
      busquedaRealizada: false,
      errorMsg: "",
      usuarioId: 1,
      // ===== FAVORITOS =====
      favoritosInternos: new Set(),
      favoritosExternos: new Map(),
    };
  },

  // ✅ CIERRA EL MENÚ AUTOMÁTICO CUANDO CAMBIA LA RUTA (esto arregla el “no vale” en muchos casos)
  watch: {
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

    resumenCorto(t) {
      return t && t.length > 220 ? t.slice(0, 220) + "..." : t;
    },

    abrirUrl(url) {
      if (url) window.open(url, "_blank");
    },

    // ===== FAVORITOS =====
    esFavorito(recursoId) {
      return this.favoritosInternos.has(recursoId);
    },

    toggleFavorito(recursoId) {
      if (this.favoritosInternos.has(recursoId)) {
        this.favoritosInternos.delete(recursoId);
      } else {
        this.favoritosInternos.add(recursoId);
      }
      this.guardarFavoritos();
    },

    esFavoritoExterno(key) {
      return this.favoritosExternos.has(key);
    },

    toggleFavoritoExterno(key, titulo) {
      if (this.favoritosExternos.has(key)) {
        this.favoritosExternos.delete(key);
      } else {
        this.favoritosExternos.set(key, titulo || key);
      }
      this.guardarFavoritos();
    },

    guardarFavoritos() {
      const data = {
        internos: Array.from(this.favoritosInternos),
        externos: Array.from(this.favoritosExternos.entries()),
      };
      localStorage.setItem("bibliotecaFavoritos", JSON.stringify(data));
    },

    cargarFavoritos() {
      const data = localStorage.getItem("bibliotecaFavoritos");
      if (data) {
        try {
          const parsed = JSON.parse(data);
          this.favoritosInternos = new Set(parsed.internos || []);
          this.favoritosExternos = new Map(parsed.externos || []);
        } catch (e) {
          console.error("Error cargando favoritos:", e);
        }
      }
    },

    async buscarInterno() {
      try {
        const params = {
          q: this.searchText || null,
          nivel: this.filtros.nivel || null,
          tipo: this.filtros.tipo || null,
          subjectId: this.filtros.subjectId || null,
          topicId: this.filtros.topicId || null,
          anio: this.filtros.anio || null,
          usuarioId: this.usuarioId,
        };

        const resp = await axios.get(API_BUSQUEDA_INTELIGENTE, { params });
        this.resultadosInternos = resp.data || [];
      } catch (e) {
        console.error("Error BD interna:", e);
      }
    },

    async buscarOpenAlex() {
      try {
        const resp = await axios.get(API_OPENALEX_CARDS, {
          params: {
            q: this.searchText,
            anio: this.filtros.anio || null,
          },
        });

        this.resultadosOpenAlex = resp.data || [];
      } catch (e) {
        console.error("Error OpenAlex:", e);
      }
    },

    async buscar() {
      this.busquedaRealizada = true;
      this.cargandoBusqueda = true;
      this.cargandoOpenAlex = true;

      await Promise.all([this.buscarInterno(), this.buscarOpenAlex()]);

      this.cargandoBusqueda = false;
      this.cargandoOpenAlex = false;
    },

    async abrirRecursoInterno(recurso) {
      const url = recurso.url_archivo || recurso.urlArchivo || recurso.url || null;
      if (url) window.open(url, "_blank");

      try {
        await axios.post("http://localhost:8080/api/historial/click", {
          usuarioId: this.usuarioId,
          recursoId: recurso.id,
          query: this.searchText,
        });
      } catch (e) {
        console.error("Error registrando click:", e);
      }
    },
    mounted() {
      this.cargarFavoritos();
    },
  },
};
</script>

<style scoped>
/* ====== LAYOUT ====== */
.principal-page {
  position: relative;
}

.page-wrap {
  transition: margin-left 0.25s ease;
}

/* Empuje a la derecha SOLO desktop */
@media (min-width: 1024px) {
  .page-wrap.with-sidebar {
    margin-left: 280px;
  }
}

/* ====== BOTÓN MENÚ ====== */
.menu-btn {
  position: fixed;
  top: 16px;
  left: 16px;
  z-index: 4000;
  border: none;
  cursor: pointer;
  font-size: 22px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #0f2a3b;
  color: #fff;
}

/* ====== OVERLAY ====== */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 2000;
}

/* ====== SIDEBAR ====== */
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 280px;
  background: #243746;
  z-index: 3000;
  transform: translateX(-100%);
  transition: transform 0.25s ease;
  padding-top: 70px;
}

.sidebar.open {
  transform: translateX(0);
}

.menu-content {
  display: flex;
  flex-direction: column;
}

.menu-content a {
  color: #fff;
  text-decoration: none;
  padding: 14px 18px;
  font-size: 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.menu-content a:hover {
  background: rgba(255, 255, 255, 0.08);
}

.menu-content a.router-link-active {
  background: rgba(255, 255, 255, 0.12);
}

@media (max-width: 480px) {
  .sidebar {
    width: 82vw;
    max-width: 320px;
  }
}

/* ====== TU HOME ====== */
.home-container {
  min-height: 100vh;
  max-width: 1120px;
  margin: 0 auto;
  padding: 3rem 1.5rem 4rem;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: linear-gradient(180deg, #f9fafb 0%, #eef2ff 35%, #e0f2fe 70%, #f9fafb 100%);
  color: #0f172a;
}

.home-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.home-header h1 {
  font-size: clamp(2.2rem, 3vw, 3rem);
  font-weight: 800;
  margin: 0 0 0.75rem;
  background: linear-gradient(90deg, #1d4ed8, #0ea5e9);
  -webkit-background-clip: text;
  color: transparent;
}

.subtitulo {
  margin: 0;
  font-size: 0.95rem;
  color: #4b5563;
}

.buscador-section {
  margin-bottom: 1.75rem;
}

.buscador-bar {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  background-color: #ffffff;
  padding: 0.6rem 0.7rem;
  border-radius: 999px;
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.08);
}

.buscador-bar input[type="text"] {
  flex: 1;
  border: none;
  outline: none;
  padding: 0.6rem 1rem;
  border-radius: 999px;
  font-size: 0.95rem;
  background-color: transparent;
  color: #0f172a;
}

.buscador-bar input::placeholder {
  color: #9ca3af;
}

.buscador-bar button {
  border: none;
  outline: none;
  padding: 0.55rem 1.4rem;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
  color: #ffffff;
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
  box-shadow: 0 10px 20px rgba(37, 99, 235, 0.35);
}

.buscador-bar button:disabled {
  opacity: 0.7;
  cursor: default;
  box-shadow: none;
  transform: none;
}

.buscador-bar button:not(:disabled):hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 28px rgba(37, 99, 235, 0.45);
}

.filtros-row {
  margin-top: 1rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  align-items: center;
}

.filtros-row label {
  font-size: 0.9rem;
  color: #4b5563;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.filtros-row select {
  min-width: 180px;
  padding: 0.4rem 0.7rem;
  border-radius: 999px;
  border: 1px solid #cbd5f5;
  background-color: #ffffff;
  font-size: 0.9rem;
  color: #111827;
  outline: none;
}

.estado-section {
  margin: 1.5rem 0 0.5rem;
}

.mensaje-error {
  padding: 0.7rem 1rem;
  border-radius: 0.75rem;
  background-color: #fee2e2;
  color: #b91c1c;
  font-size: 0.9rem;
}

.texto-vacio {
  font-size: 0.9rem;
  color: #6b7280;
}

.resultados-section {
  margin-top: 1.75rem;
}

.titulo-resultados {
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
  font-weight: 700;
  color: #1f2937;
}





/* ====== GRID DE CARDS (3 columnas) ====== */
.lista-resultados {
  list-style: none;
  margin: 0;
  padding: 0;

  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.6rem;               /* ✅ más separación */
  align-items: stretch;
}

/* ✅ Ajuste tablet */
@media (max-width: 1024px) {
  .lista-resultados {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* ✅ Ajuste móvil */
@media (max-width: 640px) {
  .lista-resultados {
    grid-template-columns: 1fr;
  }
}

/* ====== CARD BONITA ====== */
.card-recurso {
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  padding: 1.15rem 1.25rem;

  border: 1px solid rgba(148, 163, 184, 0.35);
  box-shadow:
    0 10px 24px rgba(15, 23, 42, 0.08),
    0 1px 0 rgba(255, 255, 255, 0.6) inset;

  backdrop-filter: blur(8px);

  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  height: 100%;

  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-recurso:hover {
  transform: translateY(-4px);
  border-color: rgba(96, 165, 250, 0.9);
  box-shadow:
    0 18px 45px rgba(15, 23, 42, 0.14),
    0 2px 0 rgba(255, 255, 255, 0.7) inset;
}

/* ====== HEADER DE CARD (título + like) ====== */
.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.45rem;
}

.recurso-titulo {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.15;
}

.recurso-meta {
  margin: 0.25rem 0 0.55rem;
  font-size: 0.82rem;
  color: #64748b;
}

.recurso-resumen {
  margin: 0 0 0.9rem;
  font-size: 0.92rem;
  color: #334155;
  line-height: 1.45;
}

/* ====== BOTÓN LIKE ====== */
.btn-favorito {
  border: 1px solid rgba(148, 163, 184, 0.45);
  background: rgba(248, 250, 252, 0.9);
  border-radius: 999px;
  padding: 0.35rem 0.6rem;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}

.btn-favorito:hover {
  transform: translateY(-1px);
  border-color: rgba(96, 165, 250, 0.9);
  background: #eff6ff;
}

.btn-favorito.activo {
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
  border-color: transparent;
  color: #fff;
}

/* ====== ACCIONES ====== */
.recurso-acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: auto;
}

.recurso-acciones button {
  border: none;
  outline: none;
  padding: 0.5rem 0.95rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;

  background: rgba(239, 246, 255, 0.9);
  color: #1d4ed8;
  border: 1px solid rgba(129, 140, 248, 0.6);

  transition: transform 0.15s ease, background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.recurso-acciones button:hover {
  background: linear-gradient(135deg, #1d4ed8, #0ea5e9);
  color: #fff;
  transform: translateY(-1px);
  box-shadow: 0 12px 22px rgba(37, 99, 235, 0.25);
}

@media (max-width: 768px) {
  .home-container {
    padding: 2rem 1rem 3rem;
  }

  .home-header h1 {
    font-size: 2rem;
  }

  .filtros-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .filtros-row select {
    width: 100%;
  }

  .buscador-bar {
    flex-direction: column;
    align-items: stretch;
    border-radius: 1rem;
  }

  .buscador-bar input[type="text"] {
    border-radius: 0.7rem;
    padding: 0.5rem 0.7rem;
  }

  .buscador-bar button {
    width: 100%;
  }
}
</style>
