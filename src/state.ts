export type Move = "piedra" | "papel" | "tijera" | "";

type GameState = {
  playerMove: Move;
  computerMove: Move;
  playerScore: number;
  computerScore: number;
};

const state: GameState = {
  playerMove: "",
  computerMove: "",
  playerScore: 0,
  computerScore: 0,
};

export function getState() {
  return state;
}

export function setPlayerMove(move: Move) {
  state.playerMove = move;
}

export function setComputerMove(move: Move) {
  state.computerMove = move;
}

export function whoWins() {
  const player = state.playerMove;
  const computer = state.computerMove;

  if (player === computer) {
    return "empate";
  }

  if (
    (player === "piedra" && computer === "tijera") ||
    (player === "papel" && computer === "piedra") ||
    (player === "tijera" && computer === "papel")
  ) {
    state.playerScore++;
    return "ganaste";
  }

  state.computerScore++;
  return "perdiste";
}

export function resetScore() {
  state.playerScore = 0;
  state.computerScore = 0;
}