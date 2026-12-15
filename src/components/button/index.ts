import { navigate } from "../../router";
class Button extends HTMLElement {
  constructor() {
    super();
    this.render();
  }

  render() {
    this.innerHTML = `
      <button>Jugar</button>
    `;

    const button = this.querySelector("button");

    button?.addEventListener("click", () => {
      navigate("/instructions");
    });
  }
}

customElements.define("custom-button", Button);