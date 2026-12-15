import { navigate } from "../../router";
import { getState } from "../../state";

export function BattlePage(container: Element) {
  const state = getState();

  const handEmoji = {
    piedra: "✊",
    papel: "✋",
    tijera: "✌️",
  };

  const playerHand = state.playerMove
    ? handEmoji[state.playerMove]
    : "";

  const computerHand = state.computerMove
    ? handEmoji[state.computerMove]
    : "";

  container.innerHTML = `
    <div class="battle-page">

      <div class="computer-hand">
        ${computerHand}
      </div>

      <div class="player-hand">
        ${playerHand}
      </div>

    </div>
  `;

  setTimeout(() => {
    navigate("/result");
  }, 1500);
}