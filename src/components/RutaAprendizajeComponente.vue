<template>
  <div class="ruta-page">
    <main class="page-wrap">
      <div class="ruta-container">
        <!-- Título -->
        <div>
          <h2 class="hero-title">Ruta de aprendizaje</h2>
          <p class="hero-sub">
            Selecciona un semestre y revisa tus asignaturas y guardados.
          </p>
        </div>

        <header class="hero">
          <div class="hero-top">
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
            </button>
          </div>

          <!-- mini resumen -->
          <div class="hero-bottom">
            <div class="pill">
              <span class="dot"></span>
              <strong>{{ tituloSemestre }}</strong>
              <span class="muted">•</span>
              <span class="muted">{{ materiasFiltradas.length }} materias</span>
              <span class="muted">•</span>
              <span class="muted">
                Guardados en este semestre: {{ totalGuardadosSemestre }}
              </span>
            </div>
          </div>
        </header>

        <!-- Estados -->
        <section v-if="cargando" class="estado">Cargando asignaturas…</section>
        <section v-else-if="errorMsg" class="estado error">{{ errorMsg }}</section>

        <!-- Grid -->
        <section v-else class="grid-materias">
          <article v-for="m in materiasFiltradas" :key="m.id" class="materia-card">
            <h3 class="materia-titulo">{{ m.nombre }}</h3>

            <div class="meta">
              <span class="meta-chip">Nivel: {{ m.nivel }}</span>
              <span class="meta-chip soft">Guardados: {{ guardadosCount(m.id) }}</span>
            </div>

            <!-- ✅ TEMARIO (items) en cada card -->
            <ul v-if="temarioLista(m).length" class="temario-list">
              <li v-for="(t, i) in temarioPreview(m, 4)" :key="i">
                {{ i + 1 }}. {{ limpiarNumeral(t) }}
              </li>
            </ul>

            <div v-if="temarioLista(m).length > 4" class="temario-more">
              +{{ temarioLista(m).length - 4 }} temas más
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

              <button
                class="btn-detalles secondary"
                type="button"
                :disabled="guardadosCount(m.id) === 0"
                @click="abrirGuardadosMateria(m)"
                title="Ver guardados de esta materia"
              >
                Ver guardados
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

      <!-- Modal Detalle Materia -->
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

          <ul v-if="descripcionLista.length" class="desc-list">
            <li v-for="(d, i) in descripcionLista" :key="i">{{ d }}</li>
          </ul>

          <p v-else-if="descripcionTexto" class="desc-text">{{ descripcionTexto }}</p>

          <p v-else class="muted">No hay descripción registrada para esta asignatura.</p>

          <!-- ✅ Temario completo -->
          <p class="section-title" style="margin-top:14px;">Temario</p>

          <ul v-if="temarioLista(materiaSeleccionada).length" class="desc-list">
            <li v-for="(t, i) in temarioLista(materiaSeleccionada)" :key="i">
              {{ i + 1 }}. {{ limpiarNumeral(t) }}
            </li>
          </ul>

          <p v-else class="muted">No hay temario registrado para esta asignatura.</p>
        </div>
      </div>

      <!-- Modal Guardados por Materia -->
      <div v-if="modalGuardados" class="modal-backdrop" @click="cerrarModalGuardados"></div>

      <div v-if="modalGuardados" class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <h3 class="modal-title">Guardados • {{ materiaGuardados?.nombre }}</h3>
            <p class="modal-sub">
              <span class="tag">{{ materiaGuardados?.codigo }}</span>
              <span class="tag soft">{{ tituloSemestre }}</span>
            </p>
          </div>

          <button class="modal-close" @click="cerrarModalGuardados" aria-label="Cerrar">✕</button>
        </div>

        <div class="modal-body">
          <p v-if="cargandoRuta" class="muted">Cargando guardados...</p>

          <div v-else>
            <p class="section-title">
              Recursos guardados ({{ guardadosCount(materiaGuardados?.id) }})
            </p>

            <p v-if="guardadosCount(materiaGuardados?.id) === 0" class="muted">
              No hay guardados en esta materia.
            </p>

            <ul v-else class="desc-list">
              <li v-for="r in guardadosPorMateria(materiaGuardados?.id)" :key="r.id">
                <div style="display:flex; gap:10px; align-items:center; justify-content:space-between;">
                  <div style="flex:1;">
                    <strong>{{ r.titulo || "Sin título" }}</strong>
                    <div class="muted" style="font-size:0.9rem;">
                      <span v-if="r.anio">{{ r.anio }}</span>
                      <span v-if="r.tipo"> • {{ r.tipo }}</span>
                    </div>
                  </div>

                  <button
                    class="btn-detalles secondary"
                    type="button"
                    :disabled="!resourceUrl(r)"
                    @click="abrirUrl(resourceUrl(r))"
                  >
                    Abrir
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import axios from "axios";
import { RouterLink } from "vue-router";
import {
  obtenerTodosConTemasFachada,
  obtenerPorIdConTemasFachada,
  normalizarDescripcion,
} from "../client/Materias";
import { getUsuarioSesion } from "../client/UserClient.js";
import { listarRutaPorSemestreMateriaFachada } from "../client/UserResourceClient.js";
import "../styles/global.css";

const API_RECURSOS = "http://localhost:8080/api/recursos";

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

      usuarioId: null,

      semestreActivo: "PRIMERO",
      textoFiltro: "",

      modalAbierto: false,
      materiaSeleccionada: null,

      cargandoRuta: false,
      rutaPorMateria: {},

      modalGuardados: false,
      materiaGuardados: null,

      semestres: [
        { key: "PRIMERO", num: 1 },
        { key: "SEGUNDO", num: 2 },
        { key: "TERCERO", num: 3 },
        { key: "CUARTO", num: 4 },
        { key: "QUINTO", num: 5 },
        { key: "SEXTO", num: 6 },
        { key: "SEPTIMO", num: 7 },
        { key: "OCTAVO", num: 8 },
        { key: "NOVENO", num: 9 },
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

    totalGuardadosSemestre() {
      const ids = Object.keys(this.rutaPorMateria || {});
      let total = 0;
      for (const k of ids) total += (this.rutaPorMateria[k] || []).length;
      return total;
    },
  },

  watch: {
    $route() {
      this.menuAbierto = false;
    },
    semestreActivo() {
      this.cargarRutaUsuarioSemestre();
    },
  },

  methods: {
    // ✅ Temario helpers
    temarioLista(m) {
      const t =
        m?.temario ||
        m?.temas ||
        m?.temarioAsignatura ||
        m?.temario_asignatura ||
        [];
      if (Array.isArray(t)) return t.filter(Boolean);
      if (typeof t === "string") {
        return t
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean);
      }
      return [];
    },

    temarioPreview(m, n = 4) {
      return this.temarioLista(m).slice(0, n);
    },

    limpiarNumeral(txt) {
      return (txt || "").toString().replace(/^\s*\d+\s*[\)\.\-:]\s*/g, "").trim();
    },

    resolverUsuarioId() {
      const u = getUsuarioSesion();
      const id = u?.id ?? u?.usu_id;
      this.usuarioId = id ? Number(id) : null;
    },

    async cargarMaterias() {
      this.cargando = true;
      this.errorMsg = "";
      try {
        // ✅ trae asignaturas con temario
        const data = await obtenerTodosConTemasFachada();
        this.materias = Array.isArray(data) ? data : [];
      } catch (e) {
        console.error(e);
        this.errorMsg = "No se pudo cargar la ruta. Verifica que el backend esté encendido.";
      } finally {
        this.cargando = false;
      }
    },

    async cargarRutaUsuarioSemestre() {
      if (!this.usuarioId) return;

      this.cargandoRuta = true;
      try {
        const rels = await listarRutaPorSemestreMateriaFachada(
          this.usuarioId,
          this.semestreActivo,
          null
        );

        const روابط = Array.isArray(rels) ? rels : [];

        const byMateria = {};
        const recursoIdsSet = new Set();

        for (const r of روابط) {
          const materiaId = r?.materiaId;
          const recursoId = r?.recursoId;

          if (!materiaId || !recursoId) continue;

          if (!byMateria[materiaId]) byMateria[materiaId] = [];
          byMateria[materiaId].push(recursoId);
          recursoIdsSet.add(recursoId);
        }

        const recursoIds = Array.from(recursoIdsSet);

        const recursos = await Promise.all(
          recursoIds.map(async (id) => {
            try {
              const { data } = await axios.get(`${API_RECURSOS}/${id}`);
              return data;
            } catch (e) {
              return { id, titulo: `Recurso ${id}`, url_archivo: null };
            }
          })
        );

        const mapRec = new Map(recursos.map((x) => [x?.id, x]));

        const finalMap = {};
        for (const materiaId of Object.keys(byMateria)) {
          const ids = byMateria[materiaId] || [];
          finalMap[materiaId] = ids.map((rid) => mapRec.get(rid)).filter(Boolean);
        }

        this.rutaPorMateria = finalMap;
      } catch (e) {
        console.error("Error cargando ruta por usuario:", e);
        this.rutaPorMateria = {};
      } finally {
        this.cargandoRuta = false;
      }
    },

    guardadosPorMateria(materiaId) {
      if (!materiaId) return [];
      return this.rutaPorMateria?.[materiaId] || [];
    },

    guardadosCount(materiaId) {
      return this.guardadosPorMateria(materiaId).length;
    },

    abrirGuardadosMateria(m) {
      this.$router.push({
        path: "/casillero",
        query: { semestre: this.semestreActivo, materiaId: m.id },
      });
    },

    cerrarModalGuardados() {
      this.modalGuardados = false;
      this.materiaGuardados = null;
    },

    resourceUrl(r) {
      return r?.url_archivo || r?.urlArchivo || r?.url || r?.rec_url_archivo || null;
    },

    abrirUrl(url) {
      if (!url) return;
      window.open(url, "_blank", "noopener");
    },

    async abrirDetalles(m) {
      this.modalAbierto = true;
      this.materiaSeleccionada = m;
      this.cargandoDetalle = true;

      try {
        // ✅ trae detalle con temario
        const detalle = await obtenerPorIdConTemasFachada(m.id);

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

  async mounted() {
    this.resolverUsuarioId();

    if (!this.usuarioId) {
      this.$router.push("/login");
      return;
    }

    await this.cargarMaterias();
    await this.cargarRutaUsuarioSemestre();
  },
};
</script>

<style scoped src="../styles/RutaAprendizaje.css"></style>