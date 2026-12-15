import { navigate } from "../../router";
import { getState, whoWins, resetScore } from "../../state";

export function ResultPage(container: Element) {
  const result = whoWins();
  const state = getState();

  let resultText = "";

  if (result === "ganaste") {
    resultText = "Ganaste";
  } else if (result === "perdiste") {
    resultText = "Perdiste";
  } else {
    resultText = "Empate";
  }

  container.innerHTML = `
    <div class="result-page">

      <h1 class="result-title">
        ${resultText}
      </h1>

      <div class="score">
        <h2>Score</h2>

        <p>
          Vos: ${state.playerScore}
        </p>

        <p>
          Máquina: ${state.computerScore}
        </p>
      </div>

      <button class="play-again">
        Volver a Jugar
      </button>

      <button class="reset-score">
        Resetear puntaje
      </button>

    </div>
  `;

  const playAgainButton =
    container.querySelector(".play-again");

  const resetButton =
    container.querySelector(".reset-score");

  playAgainButton?.addEventListener("click", () => {
    navigate("/play");
    window.dispatchEvent(new Event("popstate"));
  });

  resetButton?.addEventListener("click", () => {
    resetScore();

    navigate("/");
    window.dispatchEvent(new Event("popstate"));
  });
}