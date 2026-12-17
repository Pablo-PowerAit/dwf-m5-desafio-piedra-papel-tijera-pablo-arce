import { WelcomePage } from "./pages/welcome";
import { InstructionsPage } from "./pages/instructions";
import { PlayPage } from "./pages/play";
import { BattlePage } from "./pages/battle";
import { ResultPage } from "./pages/result";
import { LobbyPage } from "./pages/lobby";

export function navigate(path: string) {
  location.hash = path;
}

export function router(container: Element) {
  const path = location.hash.slice(1) || "/";

  if (path === "/") {
    WelcomePage(container);
  } else if (path === "/instructions") {
    InstructionsPage(container);
  } else if (path === "/play") {
    PlayPage(container);
  } else if (path === "/battle") {
    BattlePage(container);
  } else if (path === "/result") {
    ResultPage(container);
  } else if (path === "/lobby") {
    LobbyPage(container);
  } else {
    WelcomePage(container);
  }
}