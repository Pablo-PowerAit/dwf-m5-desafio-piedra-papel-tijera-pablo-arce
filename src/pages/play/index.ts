import { navigate } from "../../router";
export function PlayPage(container: Element) {
  container.innerHTML = `
    <div class="play-page">

      <div class="countdown">
        3
      </div>

      <game-hands></game-hands>

    </div>
  `;

  const countdown = container.querySelector(".countdown");
  const hands = container.querySelector("game-hands");

  let time = 3;

  const interval = setInterval(() => {
    time--;

    if (countdown) {
      countdown.textContent = String(time);
    }

    if (time === 0) {
      clearInterval(interval);

      if (countdown) {
        countdown.textContent = "0";
      }
    }
  }, 1000);

  hands?.addEventListener("move-selected", () => {
    clearInterval(interval);

    navigate("/battle");
  });
}