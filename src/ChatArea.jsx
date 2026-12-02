// ==========================================
// COMPONENTE: ChatArea (Zona derecha principal)
// ==========================================

import { useState } from "react";
import Mensaje from "./Mensaje";

function ChatArea() {
  // ==========================================
  // ZONA DE MEMORIA (ESTADOS)
  // ==========================================

  const [textoInput, setTextoInput] = useState("");

  const [listaMensajes, setListaMensajes] = useState([
    {
      rol: "ia",
      texto:
        "¡Hola! Soy IA Master. Conectado a la velocidad de Groq. ¿En qué te ayudo hoy?",
    },
  ]);

  // ==========================================
  // ZONA DE LÓGICA (ACCIONES - API BACKEND)
  // ==========================================

  const manejarEnvio = async (evento) => {
    evento.preventDefault();
    const promptUsuario = textoInput.trim();
    if (promptUsuario === "") return;

    const mensajeUsuario = { rol: "usuario", texto: promptUsuario };

    // Mostramos el mensaje del usuario inmediatamente y el "Pensando..."
    setListaMensajes((listaActual) => [
      ...listaActual,
      mensajeUsuario,
      { rol: "ia", texto: "Procesando a la velocidad de la luz..." },
    ]);
    setTextoInput("");

    try {
      // El frontend solo envía el prompt; el backend construye la petición segura a Groq.
      const respuesta = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: promptUsuario }),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok || typeof datos.text !== "string") {
        throw new Error(datos.error || "No se pudo procesar la solicitud.");
      }

      const mensajeIA = { rol: "ia", texto: datos.text };

      setListaMensajes((listaActual) => {
        const listaSinPensando = listaActual.slice(0, -1);
        return [...listaSinPensando, mensajeIA];
      });
    } catch (error) {
      console.error("Error conectando con el backend:", error);

      setListaMensajes((listaActual) => {
        const listaSinPensando = listaActual.slice(0, -1);
        return [
          ...listaSinPensando,
          {
            rol: "ia",
            texto:
              error.message || "No se pudo procesar la solicitud. Intenta de nuevo.",
          },
        ];
      });
    }
  };

  // ==========================================
  // ZONA VISUAL (LO QUE VE EL USUARIO)
  // ==========================================
  return (
    <main className="chat-area">
      <section className="mensajes-container" id="caja-mensajes">
        {listaMensajes.map((msg, indice) => (
          <Mensaje key={indice} rol={msg.rol} texto={msg.texto} />
        ))}
      </section>

      <footer className="input-area">
        <form className="chat-form" onSubmit={manejarEnvio}>
          <input
            type="text"
            id="mensaje-input"
            placeholder="Escribe tu prompt para IA Master..."
            autoComplete="off"
            maxLength={2000}
            value={textoInput}
            onChange={(evento) => setTextoInput(evento.target.value)}
          />
          <button type="submit">Enviar</button>
        </form>
      </footer>
    </main>
  );
}

export default ChatArea;
