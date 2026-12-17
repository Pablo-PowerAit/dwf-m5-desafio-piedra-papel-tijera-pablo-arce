import { createRoom, joinRoom } from "../../api";
import { navigate } from "../../router";

export function WelcomePage(container: Element) {
  container.innerHTML = `
    <main class="welcome-page">
      <header class="welcome-header">
        <p class="welcome-eyebrow">EL JUEGO DE SIEMPRE</p>
        <h1>Piedra, Papel o Tijera</h1>
      </header>

      <label class="welcome-name-label" for="player-name">Tu nombre</label>
      <input
        id="player-name"
        class="welcome-input welcome-name-input"
        placeholder="Escribí tu nombre"
        maxlength="24"
      />

      <div class="welcome-options">
        <section class="welcome-card">
          <h2>Crear una sala</h2>
          <p>Invitá a otra persona con el código de la sala.</p>
          <button id="create-room" class="welcome-button">
            Nuevo juego
          </button>
        </section>

        <section class="welcome-card">
          <h2>Unirme a una sala</h2>
          <p>Escribí el código que te compartieron.</p>
          <input
            id="room-code"
            class="welcome-input"
            placeholder="Código de sala"
          />
          <button id="join-room" class="welcome-button">
            Ingresar a una sala
          </button>
        </section>
      </div>

      <p id="message" class="welcome-message" role="status"></p>
    </main>
  `;

  const nameInput =
    container.querySelector<HTMLInputElement>("#player-name");
  const roomCodeInput =
    container.querySelector<HTMLInputElement>("#room-code");
  const message = container.querySelector<HTMLElement>("#message");

  container
    .querySelector("#create-room")
    ?.addEventListener("click", async () => {
      const name = nameInput?.value.trim() || "";

      if (!name) {
        if (message) message.textContent = "Escribí tu nombre primero.";
        nameInput?.focus();
        return;
      }

      try {
        const room = await createRoom(name);

        localStorage.setItem("roomId", room.roomId);
        localStorage.setItem("playerId", room.playerId);
        localStorage.setItem("playerName", name);
        navigate("/lobby");
      } catch (error) {
        if (message) {
          message.textContent =
            error instanceof Error ? error.message : "No se pudo crear la sala.";
        }
      }
    });

  container
    .querySelector("#join-room")
    ?.addEventListener("click", async () => {
      const name = nameInput?.value.trim() || "";
      const roomId = roomCodeInput?.value.trim() || "";

      if (!name || !roomId) {
        if (message) {
          message.textContent = "Escribí tu nombre y el código de sala.";
        }
        return;
      }

      try {
        const room = await joinRoom(roomId, name);

        localStorage.setItem("roomId", room.roomId);
        localStorage.setItem("playerId", room.playerId);
        localStorage.setItem("playerName", name);
        navigate("/lobby");
      } catch (error) {
        if (message) {
          message.textContent =
            error instanceof Error ? error.message : "No se pudo ingresar.";
        }
      }
    });
}