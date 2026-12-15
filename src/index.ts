import "./index.css";
import "./components/button";
import "./components/hands";

import { router } from "./router";

const root = document.querySelector(".root");

if (root) {
  router(root);
}

window.addEventListener("hashchange", () => {
  if (root) {
    router(root);
  }
});