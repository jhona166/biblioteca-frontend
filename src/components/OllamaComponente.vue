<template>
  <div class="ollama-component">
    <h2>Generador de respuestas</h2>

    <!-- Campo de texto para que el usuario ingrese su consulta -->
    <div class="input-group">
      <input
        v-model="query"
        type="text"
        placeholder="Escribe lo que necesitas..."
        @keyup.enter="generarRespuesta"
        :disabled="loading"
      />

      <button
        @click="generarRespuesta"
        :disabled="loading || !query.trim()"
        class="btn-generar"
      >
        {{ loading ? "Generando..." : "Generar Respuesta" }}
      </button>

      <button type="button" @click="limpiarChat" class="btn-clear">Limpiar</button>
    </div>


    <!-- Chatbot: Mostrar la conversación -->
<div class="chat-container">
  <div
    v-for="(msg, index) in chatHistory"
    :key="index"
    class="message"
    :style="{
      display: 'flex',
      justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start',
      margin: '6px 0'
    }"
  >
    <div
      :class="[
        'message-bubble',
        { 'user-message': msg.from === 'user', 'bot-message': msg.from === 'bot' }
      ]"
      style="display:inline-block; width:fit-content; max-width:75%; text-align:left; padding:10px 12px; border-radius:14px;"
    >
      <div
        style="line-height:1.35; word-break:break-word;"
        v-html="((msg.text || '')
          .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
          .replace(/\r\n/g,'\n')
          .replace(/\*\*(Para[^*]+)\*\*/g,'<br><br><strong>$1</strong>')  /* títulos tipo 'Para ...' */
          .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')               /* negritas markdown */
          .replace(/(^|\\s)(\\d+)\\.\\s+/g,'$1<br>$2. ')                 /* cada 1. 2. 3. en nueva línea */
          .replace(/\\n/g,'<br>')
          .replace(/^(<br>\\s*)+/,'')                                   /* quita saltos al inicio */
          .replace(/(<br>\\s*){3,}/g,'<br><br>')                         /* evita espacios enormes */
        )"
      ></div>
    </div>
  </div>
</div>


    <!-- Mostrar mensaje de error si ocurre algún problema -->
    <div v-if="error" class="error-message">
      <p>{{ error }}</p>
    </div>
  </div>
</template>

<script>
import { enviarMensajeFachada, obtenerRecomendacion } from "../client/Ollama.js";

export default {
  data() {
    return {
      query: "", // Consulta del usuario
      chatHistory: [], // Historial de mensajes del chat (objetos {from:'user'|'bot', text})
      loading: false, // Estado de carga mientras se genera la respuesta
      error: "", // Mensaje de error
      model: 'llama3.1:8b', // Modelo por defecto
    };
  },
  mounted() {
    // Cargar historial guardado si existe
    try {
      const raw = localStorage.getItem('ollamaChatHistory');
      if (raw) this.chatHistory = JSON.parse(raw);
    } catch (e) {
      console.error('Error cargando historial:', e);
    }
  },
  methods: {
    async generarRespuesta() {
      if (!this.query.trim()) return;

      // Añadir el mensaje del usuario al historial
      this.chatHistory.push({ from: "user", text: this.query });
      this._persistHistory();
      
      this.loading = true;
      this.error = "";

      try {
        // Enviar el query como prompt simple al endpoint /generate
        const param = this.query; // copia antes de limpiar
        let responseText = await enviarMensajeFachada(
          [{ role: 'user', content: param }],
          this.model
        );

        // Añadir respuesta al historial
        if (!responseText || String(responseText).trim() === "") {
          responseText = "Sin respuesta del servidor. Verifica que el backend esté activo.";
        }
        this.chatHistory.push({ from: "bot", text: responseText });
        this._persistHistory();
      } catch (err) {
        console.error('Error generando respuesta:', err);
        this.error = `Error: ${err && err.message ? err.message : 'Sin respuesta del servidor'}`;
        // Mostrar error en chat también
        this.chatHistory.push({ from: "bot", text: "Error al conectar con el backend." });
        this._persistHistory();
      } finally {
        this.loading = false;
        this.query = "";
      }
    },

    limpiarChat() {
      this.chatHistory = [];
      localStorage.removeItem('ollamaChatHistory');
    },

    _persistHistory() {
      try {
        localStorage.setItem('ollamaChatHistory', JSON.stringify(this.chatHistory));
      } catch (e) {
        console.error('Error guardando historial:', e);
      }
    }
  },
};
</script>

<style scoped>
/* Estilos básicos para el formulario */
.ollama-component {
  text-align: left;
  padding: 1.5rem;
  width: 100%;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 18px;
  backdrop-filter: blur(8px);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08), 0 1px 0 rgba(255, 255, 255, 0.6) inset;
  box-sizing: border-box;
}

.ollama-component h2 {
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #1f2937;
}

/* Estilo para el contenedor del chat */
.chat-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 1.25rem;
  max-height: 350px;
  min-height: 100px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem;
  background-color: #f9fafb;
}

.message {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.message-bubble {
  padding: 10px 12px;
  border-radius: 14px;
  max-width: 85%;
  margin: 0;
  word-wrap: break-word;
}

.user-message {
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
  color: white;
  align-self: flex-end;
}

.bot-message {
  background-color: #e5e7eb;
  color: #1f2937;
  align-self: flex-start;
}

.input-group {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 0;
  flex-wrap: wrap;
  width: 100%;
}

.input-group input {
  flex: 1;
  min-width: 200px;
  padding: 0.65rem 0.9rem;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  font-size: 0.95rem;
  background-color: #ffffff;
  color: #0f172a;
  transition: border-color 0.15s ease;
}

.input-group input::placeholder {
  color: #9ca3af;
}

.input-group input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.input-group button {
  padding: 0.65rem 1.2rem;
  border-radius: 8px;
  background-color: #1d4ed8;
  color: white;
  border: none;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: transform 0.15s ease, background 0.15s ease, opacity 0.15s ease;
  white-space: nowrap;
}

.input-group button:hover:not(:disabled) {
  background: linear-gradient(135deg, #1d4ed8, #0ea5e9);
  transform: translateY(-1px);
}

.input-group button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-clear {
  background-color: #ffffff !important;
  color: #1d4ed8 !important;
  border: 1px solid #cbd5e1 !important;
}

.btn-clear:hover:not(:disabled) {
  background: #eff6ff !important;
  border-color: #2563eb !important;
}

.error-message {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background-color: #fee2e2;
  color: #b91c1c;
  font-size: 0.9rem;
}

/* ====== RESPONSIVO ====== */
@media (max-width: 768px) {
  .ollama-component {
    padding: 1.25rem;
  }

  .input-group {
    gap: 0.5rem;
  }

  .input-group input {
    min-width: 150px;
    font-size: 0.9rem;
    padding: 0.6rem 0.75rem;
  }

  .input-group button {
    padding: 0.6rem 1rem;
    font-size: 0.85rem;
  }

  .chat-container {
    max-height: 280px;
    padding: 0.75rem;
  }

  .message-bubble {
    max-width: 90%;
    padding: 8px 10px;
    font-size: 0.9rem;
  }
}

@media (max-width: 480px) {
  .ollama-component {
    padding: 1rem;
  }

  .ollama-component h2 {
    font-size: 1rem;
  }

  .input-group {
    flex-direction: column;
    gap: 0.5rem;
  }

  .input-group input {
    width: 100%;
    min-width: unset;
    font-size: 0.9rem;
  }

  .input-group button {
    width: 100%;
  }

  .btn-clear {
    width: 100%;
  }

  .chat-container {
    max-height: 200px;
    padding: 0.5rem;
    border-radius: 8px;
  }

  .message-bubble {
    max-width: 95%;
    padding: 8px;
    font-size: 0.85rem;
  }
}
</style>
