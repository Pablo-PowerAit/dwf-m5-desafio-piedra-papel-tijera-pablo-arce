require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { randomUUID } = require("node:crypto");
const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : require("./serviceAccountKey.json");

initializeApp({ credential: cert(serviceAccount) });

const db = getFirestore();
const app = express();
const validMoves = new Set(["piedra", "papel", "tijera"]);
const MAX_ROUNDS = 3;
const CHOICE_TIME_MS = 5000;

app.use(cors());
app.use(express.json());

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res)).catch(next);
  };
}

function getWinner(moveOne, moveTwo, playerOneId, playerTwoId) {
  if (moveOne === moveTwo) return null;

  const playerOneWins =
    (moveOne === "piedra" && moveTwo === "tijera") ||
    (moveOne === "papel" && moveTwo === "piedra") ||
    (moveOne === "tijera" && moveTwo === "papel");

  return playerOneWins ? playerOneId : playerTwoId;
}

function getMatchWinner(scores, players) {
  const [playerOne, playerTwo] = players;
  const scoreOne = scores[playerOne.id] || 0;
  const scoreTwo = scores[playerTwo.id] || 0;

  if (scoreOne === scoreTwo) return null;
  return scoreOne > scoreTwo ? playerOne.id : playerTwo.id;
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post(
  "/api/rooms",
  asyncRoute(async (req, res) => {
    const name = req.body?.name?.trim();
    if (!name) fail(400, "El nombre es obligatorio");

    const roomRef = db.collection("rooms").doc();
    const playerId = randomUUID();

    await roomRef.set({
      status: "waiting",
      players: [{ id: playerId, name }],
      scores: { [playerId]: 0 },
      moves: {},
      round: 0,
      roundStartedAt: null,
      startedById: null,
      nextRoundPlayers: [],
      rematchPlayers: [],
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({
      roomId: roomRef.id,
      playerId,
      status: "waiting",
    });
  })
);

app.post(
  "/api/rooms/:roomId/join",
  asyncRoute(async (req, res) => {
    const name = req.body?.name?.trim();
    if (!name) fail(400, "El nombre es obligatorio");

    const roomRef = db.collection("rooms").doc(req.params.roomId);
    const playerId = randomUUID();

    const result = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      if (!snapshot.exists) fail(404, "No existe esa sala");

      const room = snapshot.data();

      if (room.status !== "waiting" || room.players.length >= 2) {
        fail(409, "La sala ya está completa");
      }

      const players = [...room.players, { id: playerId, name }];

      transaction.update(roomRef, {
        players,
        status: "ready",
        scores: { ...room.scores, [playerId]: 0 },
      });

      return { roomId: snapshot.id, playerId, status: "ready" };
    });

    res.json(result);
  })
);

app.get(
  "/api/rooms/:roomId",
  asyncRoute(async (req, res) => {
    const snapshot = await db.collection("rooms").doc(req.params.roomId).get();
    if (!snapshot.exists) fail(404, "No existe esa sala");

    res.json({ roomId: snapshot.id, ...snapshot.data() });
  })
);

// Un solo jugador inicia la partida para los dos.
app.post(
  "/api/rooms/:roomId/start",
  asyncRoute(async (req, res) => {
    const { playerId } = req.body || {};
    if (!playerId) fail(400, "Falta playerId");

    const roomRef = db.collection("rooms").doc(req.params.roomId);

    const result = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      if (!snapshot.exists) fail(404, "No existe esa sala");

      const room = snapshot.data();

      if (!room.players.some((player) => player.id === playerId)) {
        fail(403, "Ese jugador no pertenece a la sala");
      }

      if (room.status !== "ready") {
        fail(409, "La sala todavía no está lista");
      }

      if (room.roundStartedAt) {
        return {
          status: "ready",
          roundStartedAt: room.roundStartedAt,
          startedById: room.startedById,
        };
      }

      const roundStartedAt = Date.now();

      transaction.update(roomRef, {
        roundStartedAt,
        startedById: playerId,
      });

      return { status: "ready", roundStartedAt, startedById: playerId };
    });

    res.json(result);
  })
);

app.post(
  "/api/rooms/:roomId/moves",
  asyncRoute(async (req, res) => {
    const { playerId, move } = req.body || {};

    if (!playerId || !validMoves.has(move)) {
      fail(400, "Se necesita playerId y una jugada válida");
    }

    const roomRef = db.collection("rooms").doc(req.params.roomId);

    const result = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      if (!snapshot.exists) fail(404, "No existe esa sala");

      const room = snapshot.data();
      const [playerOne, playerTwo] = room.players || [];

      if (!playerOne || !playerTwo) {
        fail(409, "La sala necesita dos jugadores");
      }

      if (![playerOne.id, playerTwo.id].includes(playerId)) {
        fail(403, "Ese jugador no pertenece a la sala");
      }

      if (!["ready", "playing"].includes(room.status)) {
        fail(409, "La ronda no está abierta");
      }

      if (!room.roundStartedAt) fail(409, "La ronda todavía no empezó");

      if (Date.now() > room.roundStartedAt + CHOICE_TIME_MS) {
        fail(409, "Se terminó el tiempo para elegir");
      }

      if (room.moves?.[playerId]) fail(409, "Ya enviaste tu jugada");

      const moves = { ...room.moves, [playerId]: move };

      if (!moves[playerOne.id] || !moves[playerTwo.id]) {
        transaction.update(roomRef, { moves, status: "playing" });
        return { status: "waiting_for_opponent" };
      }

      const winnerId = getWinner(
        moves[playerOne.id],
        moves[playerTwo.id],
        playerOne.id,
        playerTwo.id
      );

      const scores = { ...room.scores };
      if (winnerId) scores[winnerId] = (scores[winnerId] || 0) + 1;

      const round = (room.round || 0) + 1;
      const finished = round >= MAX_ROUNDS;
      const matchWinnerId = finished
        ? getMatchWinner(scores, [playerOne, playerTwo])
        : null;

      transaction.update(roomRef, {
        moves,
        scores,
        round,
        status: finished ? "finished" : "result",
        lastResult: { winnerId, moves },
        matchWinnerId: finished ? matchWinnerId : FieldValue.delete(),
      });

      return { status: finished ? "finished" : "result" };
    });

    res.json(result);
  })
);

// Si alguien abandona, la sala avisa a los dos jugadores.
app.post(
  "/api/rooms/:roomId/abandon",
  asyncRoute(async (req, res) => {
    const { playerId } = req.body || {};
    if (!playerId) fail(400, "Falta playerId");

    const roomRef = db.collection("rooms").doc(req.params.roomId);

    const result = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      if (!snapshot.exists) fail(404, "No existe esa sala");

      const room = snapshot.data();

      if (!room.players.some((player) => player.id === playerId)) {
        fail(403, "Ese jugador no pertenece a la sala");
      }

      if (room.status === "abandoned") {
        return { status: "abandoned", abandonedById: room.abandonedById };
      }

      if (room.status === "finished") {
        return { status: "finished" };
      }

      transaction.update(roomRef, {
        status: "abandoned",
        abandonedById: playerId,
      });

      return { status: "abandoned", abandonedById: playerId };
    });

    res.json(result);
  })
);

// Si se vence el tiempo, es una ronda perdida, no toda la partida.
app.post(
  "/api/rooms/:roomId/timeout",
  asyncRoute(async (req, res) => {
    const { playerId } = req.body || {};
    if (!playerId) fail(400, "Falta playerId");

    const roomRef = db.collection("rooms").doc(req.params.roomId);

    const result = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      if (!snapshot.exists) fail(404, "No existe esa sala");

      const room = snapshot.data();

      if (!room.players.some((player) => player.id === playerId)) {
        fail(403, "Ese jugador no pertenece a la sala");
      }

      if (room.status === "result" || room.status === "finished") {
        return { status: room.status };
      }

      if (room.status === "abandoned") return { status: "abandoned" };

      if (!["ready", "playing"].includes(room.status) || !room.roundStartedAt) {
        fail(409, "La ronda no está en curso");
      }

      if (Date.now() < room.roundStartedAt + CHOICE_TIME_MS) {
        fail(409, "Todavía queda tiempo para elegir");
      }

      const forfeitedPlayers = room.players.filter(
        (player) => !room.moves?.[player.id]
      );

      if (forfeitedPlayers.length === 0) {
        fail(409, "Los dos jugadores ya eligieron");
      }

      const winnerId =
        forfeitedPlayers.length === 1
          ? room.players.find(
              (player) => player.id !== forfeitedPlayers[0].id
            ).id
          : null;

      const scores = { ...room.scores };
      if (winnerId) scores[winnerId] = (scores[winnerId] || 0) + 1;

      const round = (room.round || 0) + 1;
      const finished = round >= MAX_ROUNDS;
      const matchWinnerId = finished
        ? getMatchWinner(scores, room.players)
        : null;

      transaction.update(roomRef, {
        scores,
        round,
        status: finished ? "finished" : "result",
        matchWinnerId: finished ? matchWinnerId : FieldValue.delete(),
        lastResult: {
          winnerId,
          moves: room.moves || {},
          timedOut: true,
          forfeitedPlayerIds: forfeitedPlayers.map((player) => player.id),
        },
      });

      return { status: finished ? "finished" : "result" };
    });

    res.json(result);
  })
);

// Avanza de ronda o reinicia una revancha con los mismos jugadores.
app.post(
  "/api/rooms/:roomId/next-round",
  asyncRoute(async (req, res) => {
    const { playerId } = req.body || {};
    if (!playerId) fail(400, "Falta playerId");

    const roomRef = db.collection("rooms").doc(req.params.roomId);

    const result = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      if (!snapshot.exists) fail(404, "No existe esa sala");

      const room = snapshot.data();

      if (!room.players.some((player) => player.id === playerId)) {
        fail(403, "Ese jugador no pertenece a la sala");
      }

      if (room.status === "abandoned") {
        fail(409, "La partida fue abandonada");
      }

      if (room.status === "finished") {
        const rematchPlayers = new Set(room.rematchPlayers || []);
        rematchPlayers.add(playerId);

        if (room.players.every((player) => rematchPlayers.has(player.id))) {
          const scores = Object.fromEntries(
            room.players.map((player) => [player.id, 0])
          );

          transaction.update(roomRef, {
            status: "ready",
            scores,
            moves: {},
            round: 0,
            roundStartedAt: Date.now(),
            nextRoundPlayers: [],
            rematchPlayers: [],
            lastResult: FieldValue.delete(),
            matchWinnerId: FieldValue.delete(),
            abandonedById: FieldValue.delete(),
          });

          return { status: "ready" };
        }

        transaction.update(roomRef, { rematchPlayers: [...rematchPlayers] });
        return { status: "waiting_for_opponent" };
      }

      if (room.status !== "result") {
        fail(409, "La ronda todavía no terminó");
      }

      const nextRoundPlayers = new Set(room.nextRoundPlayers || []);
      nextRoundPlayers.add(playerId);

      if (room.players.every((player) => nextRoundPlayers.has(player.id))) {
        transaction.update(roomRef, {
          status: "ready",
          moves: {},
          roundStartedAt: Date.now(),
          nextRoundPlayers: [],
          lastResult: FieldValue.delete(),
        });

        return { status: "ready" };
      }

      transaction.update(roomRef, {
        nextRoundPlayers: [...nextRoundPlayers],
      });

      return { status: "waiting_for_opponent" };
    });

    res.json(result);
  })
);

app.use((error, req, res, next) => {
  console.error(error);
  res
    .status(error.status || 500)
    .json({ error: error.status ? error.message : "Error interno del servidor" });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});