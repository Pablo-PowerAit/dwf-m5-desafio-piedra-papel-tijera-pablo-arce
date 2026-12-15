import { navigate } from "../../router";
export function InstructionsPage(container: Element) {
  container.innerHTML = `
    <h1>Instrucciones</h1>
    <p>Presioná jugar y elegí: piedra, papel o tijera.</p>

    <button class="play-button">Jugar</button>
  `;

  const button = container.querySelector(".play-button");

  button?.addEventListener("click", () => {
    navigate("/play");
  });
}