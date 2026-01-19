<template>
  <div class="principal-page">
    <!-- Botón hamburguesa -->
    <button class="menu-btn" @click="toggleMenu" aria-label="Abrir menú">
      ☰
    </button>

    <!-- Overlay menú -->
    <div v-if="menuAbierto" class="overlay" @click="cerrarMenu"></div>

    <!-- Menú Lateral -->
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
            <li
              v-for="recurso in resultadosInternos"
              :key="recurso.id"
              class="card-recurso"
            >
              <h3>{{ recurso.titulo }}</h3>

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
            <li
              v-for="paper in resultadosOpenAlex"
              :key="paper.doi || paper.title"
              class="card-recurso"
            >
              <h3>{{ paper.title }}</h3>

              <p class="recurso-meta">
                <span v-if="paper.year">{{ paper.year }} • </span>
                <span v-if="paper.doi">DOI: {{ paper.doi }}</span>
              </p>

              <div class="recurso-acciones">
                <button
                  v-if="paper.landingPageUrl"
                  @click="abrirUrl(paper.landingPageUrl)"
                >
                  Ver en OpenAlex
                </button>
                <button v-if="paper.pdfUrl" @click="abrirUrl(paper.pdfUrl)">
                  Descargar PDF
                </button>
              </div>
            </li>
          </ul>

          <p v-else class="texto-vacio">
            No se encontraron papers externos para esta búsqueda.
          </p>
        </section>
      </div>
    </div>

    <!-- ===================== CHAT FLOTANTE ===================== -->
    <!-- Botón flotante -->
    <button class="chat-fab" @click="toggleChat" aria-label="Abrir chat">
      💬
    </button>

    <!-- Overlay del chat -->
    <div v-if="chatAbierto" class="chat-overlay" @click.self="cerrarChat">
      <div class="chat-window" role="dialog" aria-modal="true" aria-label="Chatbot">
        <!-- Header -->
        <div class="chat-header">
          <div class="chat-title">
            <span class="chat-dot"></span>
            <div>
              <strong>Asistente</strong>
              <div class="chat-sub">Chatbot (próximo: Ollama)</div>
            </div>
          </div>

          <button class="chat-close" @click="cerrarChat" aria-label="Cerrar chat">
            ✕
          </button>
        </div>

        <!-- Body -->
        <div class="chat-body" ref="chatBody">
          <div v-if="mensajes.length === 0" class="chat-empty">
            Escribe tu pregunta y presiona Enviar.
          </div>

          <div
            v-for="(m, idx) in mensajes"
            :key="idx"
            class="chat-msg"
            :class="m.rol === 'user' ? 'from-user' : 'from-bot'"
          >
            <div class="chat-bubble">{{ m.texto }}</div>
          </div>
        </div>

        <!-- Footer -->
        <div class="chat-footer">
          <input
            v-model="chatInput"
            type="text"
            class="chat-input"
            placeholder="Escribe un mensaje..."
            @keyup.enter="enviarChat"
          />
          <button class="chat-send" @click="enviarChat" :disabled="!chatInput.trim()">
            Enviar
          </button>
        </div>
      </div>
    </div>
    <!-- ========================================================= -->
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

      // ===== CHAT =====
      chatAbierto: false,
      chatInput: "",
      mensajes: [],
    };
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

    // ================= CHAT (UI por ahora) =================
    toggleChat() {
      this.chatAbierto = !this.chatAbierto;
      if (this.chatAbierto) this.$nextTick(() => this.scrollChatAbajo());
    },

    cerrarChat() {
      this.chatAbierto = false;
    },

    enviarChat() {
      const texto = this.chatInput.trim();
      if (!texto) return;

      this.mensajes.push({ rol: "user", texto });
      this.chatInput = "";

      // Respuesta mock (luego se cambia por axios al backend)
      this.mensajes.push({
        rol: "assistant",
        texto: "✅ Listo. En el siguiente paso conectamos esto con Ollama.",
      });

      this.$nextTick(() => this.scrollChatAbajo());
    },

    scrollChatAbajo() {
      const el = this.$refs.chatBody;
      if (el) el.scrollTop = el.scrollHeight;
    },
  },
};
</script>

<style src="../styles/Principal.css"></style>
