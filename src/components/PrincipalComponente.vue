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
        <router-link to="/historial">Historial</router-link>
        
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
                <button
  v-if="paper.landingPageUrl"
  @click="abrirOpenAlex(paper)"
>
  Ver en OpenAlex
</button>
                <button v-if="paper.pdfUrl" @click="abrirUrl(paper.pdfUrl)">
                  Descargar PDF
                </button>

                <!-- (Esto ya lo tienes, lo dejo igual) -->
                <button
                  @click="guardarPaper(paper)"
                  :disabled="savingExternos.has(keyForPaper(paper)) || savedExternos.has(keyForPaper(paper))"
                >
                  {{
                    savedExternos.has(keyForPaper(paper))
                      ? 'Guardado'
                      : (savingExternos.has(keyForPaper(paper)) ? 'Guardando...' : 'Guardar')
                  }}
                </button>
              </div>
            </li>
          </ul>

          <p v-else class="texto-vacio">No se encontraron papers externos para esta búsqueda.</p>

          <!-- ✅ BOTÓN CARGAR MÁS -->
          <div v-if="resultadosOpenAlex.length" style="display:flex; justify-content:center; margin-top:16px;">
            <button
              v-if="openAlexHasNext"
              @click="cargarMasOpenAlex"
              :disabled="cargandoMasOpenAlex || cargandoOpenAlex"
              style="padding:10px 16px; border-radius:8px; border:1px solid #e5e7eb; background:#fff; cursor:pointer;"
            >
              {{ cargandoMasOpenAlex ? "Cargando..." : "Cargar más" }}
            </button>

            <div v-else style="color:#6b7280; font-size:0.9rem;">
              No hay más resultados.
            </div>
          </div>
        </section>

        <!-- Ollama bottom panel -->
        <section class="ollama-section">
          <OllamaComponente />
        </section>
      </div>
    </div>

    <!-- Modal: Seleccionar Semestre y Materia para guardar Paper -->
    <div v-if="modalSeleccionarMateria" class="modal-overlay" @click.self="cancelarGuardarPaper">
      <div class="modal-contenido">
        <h2>Guardando en tu Ruta de Aprendizaje</h2>

        <!-- Sección 1: Seleccionar Semestre -->
        <div class="modal-seccion">
          <h3>Paso 1: Selecciona el Semestre</h3>
          <div class="semestres-lista">
            <button
              v-for="semestre in semestres"
              :key="semestre.key"
              class="semestre-item"
              :class="{ activo: semestreSeleccionado === semestre.key }"
              @click="semestreSeleccionado = semestre.key"
            >
              Semestre {{ semestre.num }}
            </button>
          </div>
        </div>

        <!-- Sección 2: Seleccionar Materia -->
        <div class="modal-seccion">
          <h3>Paso 2: Selecciona la Materia</h3>
          <div v-if="!semestreSeleccionado" class="texto-ayuda">
            Elige un semestre primero
          </div>
          <div v-else class="materias-lista">
            <div v-if="filtrarMateriasActuales().length === 0" class="sin-items">
              No hay materias disponibles para este semestre.
            </div>
            <button
              v-for="materia in filtrarMateriasActuales()"
              :key="materia.id"
              class="materia-item"
              :class="{ activa: materiaSeleccionada?.id === materia.id }"
              @click="materiaSeleccionada = materia"
            >
              <span class="materia-nombre">{{ materia.nombre }}</span>
              <span class="materia-codigo">({{ materia.codigo }})</span>
            </button>
          </div>
        </div>

        <div class="modal-acciones">
          <button class="btn-cancelar" @click="cancelarGuardarPaper">Cancelar</button>
          <button
            class="btn-confirmar"
            :disabled="!semestreSeleccionado || !materiaSeleccionada"
            @click="confirmarGuardarPaper"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import "../styles/Principal.css";
import OllamaComponente from "./OllamaComponente.vue";
import { guardarRecursoFachada } from "../client/RecursoClient.js";
import { obtenerTodosFachada } from "../client/Materias.js";

const API_BUSQUEDA_INTELIGENTE = "http://localhost:8080/api/busqueda/inteligente";
const API_OPENALEX_PAGED = "http://localhost:8080/api/openalex/cards-paged"; // ✅ NUEVO

export default {
  name: "PrincipalComponente",
  components: {
    OllamaComponente,
  },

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

      // ✅ PAGINACIÓN OPENALEX
      openAlexPage: 1,
      openAlexHasNext: false,
      cargandoMasOpenAlex: false,

      // ===== FAVORITOS =====
      favoritosInternos: new Set(),
      favoritosExternos: new Map(),

      // Recursos externos guardados / en proceso
      savedExternos: new Set(),
      savingExternos: new Set(),

      // Modal para seleccionar materia
      modalSeleccionarMateria: false,
      todasLasMaterias: [],
      semestreSeleccionado: null,
      paperEnCurso: null,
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

  watch: {
    $route() {
      this.menuAbierto = false;
    },
  },

  methods: {
    async abrirOpenAlex(paper) {
  try {
    await axios.post("http://localhost:8080/api/historial/click", {
      usuarioId: this.usuarioId,
      fuente: "OPENALEX",
      titulo: paper.title || paper.display_name || "Sin título",
      url: paper.landingPageUrl || paper.id || null,
      year: paper.year || paper.publication_year || null,
      query: this.searchText || null,
    });
  } catch (e) {
    console.error("Error registrando historial OPENALEX:", e?.response?.data || e.message || e);
  } finally {
    const url = paper.landingPageUrl || paper.id || null;
    if (url) window.open(url, "_blank", "noopener");
  }
},


    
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

    // ===== FAVORITOS (se queda igual) =====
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

    // ✅ NUEVO: Cargar página específica de OpenAlex
    async fetchOpenAlexPage(page, append = false) {
      try {
        const resp = await axios.get(API_OPENALEX_PAGED, {
          params: {
            q: this.searchText,
            page: page,
          },
        });

        const items = resp.data?.items || [];
        const hasNext = !!resp.data?.hasNext;

        if (append) {
          this.resultadosOpenAlex = [...this.resultadosOpenAlex, ...items];
        } else {
          this.resultadosOpenAlex = items;
        }

        this.openAlexPage = resp.data?.page || page;
        this.openAlexHasNext = hasNext;
      } catch (e) {
        console.error("Error OpenAlex paginado:", e?.response?.data || e.message || e);
      }
    },

    // ✅ Buscar OpenAlex (siempre reinicia a página 1)
    async buscarOpenAlex() {
      this.openAlexPage = 1;
      this.openAlexHasNext = false;
      this.resultadosOpenAlex = [];

      await this.fetchOpenAlexPage(1, false);
    },

    // ✅ Botón "Cargar más"
    async cargarMasOpenAlex() {
      if (!this.openAlexHasNext) return;

      this.cargandoMasOpenAlex = true;
      try {
        const nextPage = (this.openAlexPage || 1) + 1;
        await this.fetchOpenAlexPage(nextPage, true);
      } finally {
        this.cargandoMasOpenAlex = false;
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

    // === lo demás lo dejas igual (guardar paper, modal, etc.) ===
    keyForPaper(paper) {
      return paper.doi || paper.title || JSON.stringify(paper);
    },

    async abrirModalGuardarPaper(paper) {
      const key = this.keyForPaper(paper);
      if (this.savedExternos.has(key) || this.savingExternos.has(key)) return;

      this.paperEnCurso = paper;
      this.semestreSeleccionado = null;
      this.materiaSeleccionada = null;
      await this.cargarMateriasDelNivel();
      this.modalSeleccionarMateria = true;
    },

    async cargarMateriasDelNivel() {
      try {
        this.todasLasMaterias = await obtenerTodosFachada();
      } catch (e) {
        console.error("Error cargando materias:", e);
        this.todasLasMaterias = [];
      }
    },

    filtrarMateriasActuales() {
      const semestreKey = this.semestreSeleccionado;
      if (!semestreKey) return [];

      return this.todasLasMaterias.filter((m) => {
        const nivel = (m.nivel || "").toString().trim().toUpperCase();
        return nivel === semestreKey;
      });
    },

    async confirmarGuardarPaper() {
      if (!this.paperEnCurso) return;
      if (!this.materiaSeleccionada) {
        alert("Por favor selecciona una materia");
        return;
      }

      this.modalSeleccionarMateria = false;
      const key = this.keyForPaper(this.paperEnCurso);
      this.savingExternos.add(key);

      const paper = this.paperEnCurso;
      const recursoPayload = {
        titulo: paper.title || paper.display_name || "",
        autores: (paper.authors || []).map((a) => a.display_name).join(", ") || paper.authorship || "",
        anio: paper.year || paper.publication_year || null,
        doi: paper.doi || null,
        url: paper.landingPageUrl || paper.id || null,
        urlArchivo: paper.pdfUrl || null,
        url_archivo: paper.pdfUrl || null,
        pdfUrl: paper.pdfUrl || null,
        resumen: paper.abstract || paper.abstract_inverted || paper.summary || "",
        tipo: "PAPER",
        fuente: "OPENALEX",
        usuarioId: this.usuarioId,
        materiaId: this.materiaSeleccionada.id,
        semestreId: this.semestreSeleccionado,
        openAlexRaw: paper,
      };

      try {
        const resp = await guardarRecursoFachada(recursoPayload);
        if (resp) {
          this.savedExternos.add(key);
          this.persistirGuardados();
        }
      } catch (e) {
        console.error("Error guardando recurso externo:", e?.response?.data || e.message || e);
      } finally {
        this.savingExternos.delete(key);
        this.paperEnCurso = null;
      }
    },

    cancelarGuardarPaper() {
      this.modalSeleccionarMateria = false;
      this.paperEnCurso = null;
      this.semestreSeleccionado = null;
      this.materiaSeleccionada = null;
    },

    async guardarPaper(paper) {
      await this.abrirModalGuardarPaper(paper);
    },

    persistirGuardados() {
      try {
        localStorage.setItem("bibliotecaGuardados", JSON.stringify(Array.from(this.savedExternos)));
      } catch (e) {
        console.error("Error guardando lista local de guardados:", e);
      }
    },

    cargarGuardados() {
      try {
        const raw = localStorage.getItem("bibliotecaGuardados");
        if (raw) {
          const arr = JSON.parse(raw);
          this.savedExternos = new Set(arr || []);
        }
      } catch (e) {
        console.error("Error cargando guardados locales:", e);
      }
    },
  },

  mounted() {
    this.cargarFavoritos();
    this.cargarGuardados();
  },
};
</script>

<style scoped>
/* ✅ Reserva espacio abajo (el panel mide 220px + margen) */
.page-wrap {
  padding-bottom: 270px;
}

/* ==================== MODAL SELECCIONAR MATERIA ==================== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-contenido {
  background: white;
  border-radius: 12px;
  padding: 32px;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}
</style>
