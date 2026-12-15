import { setPlayerMove, setComputerMove } from "../../state";

class Hands extends HTMLElement {
  constructor() {
    super();
    this.render();
  }

  render() {
    this.innerHTML = `
      <div class="hands">
        <button data-move="piedra">✊</button>
        <button data-move="papel">✋</button>
        <button data-move="tijera">✌️</button>
      </div>
    `;

    const buttons = this.querySelectorAll("button");

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const move = button.getAttribute("data-move");

        if (
          move === "piedra" ||
          move === "papel" ||
          move === "tijera"
        ) {
          // Guardamos la elección del jugador
          setPlayerMove(move);

          // La computadora elige al azar
          const moves = ["piedra", "papel", "tijera"] as const;

          const randomMove =
            moves[Math.floor(Math.random() * moves.length)];

          setComputerMove(randomMove);

          // Le avisamos a PlayPage que el jugador ya eligió
          this.dispatchEvent(
            new CustomEvent("move-selected", {
              bubbles: true,
            })
          );
        }
      });
    });
  }
}

customElements.define("game-hands", Hands);