
import { Chess } from "https://esm.sh/chess.js@1.4.0";

const game = new Chess();

const board = document.getElementById("board");
const status = document.getElementById("status");
const movesBox = document.getElementById("moves");

let selected = null;
let legalMoves = [];

const pieces = {
    wK: "♔",
    wQ: "♕",
    wR: "♖",
    wB: "♗",
    wN: "♘",
    wP: "♙",
    bK: "♚",
    bQ: "♛",
    bR: "♜",
    bB: "♝",
    bN: "♞",
    bP: "♟"
};

function renderBoard() {
    board.innerHTML = "";

    const position = game.board();

    position.forEach((row, r) => {
        row.forEach((piece, c) => {
            const square = document.createElement("button");
            const file = "abcdefgh"[c];
            const rank = 8 - r;
            const name = file + rank;

            square.className =
                "square " + ((r + c) % 2 === 0 ? "light" : "dark");

            if (selected === name) {
                square.classList.add("selected");
            }

            const possible = legalMoves.find(m => m.to === name);

            if (possible) {
                square.classList.add(
                    possible.captured ? "capture" : "possible"
                );
            }

            if (piece) {
                const color = piece.color === "w"
                    ? "piece-white"
                    : "piece-black";

                square.innerHTML =
                    `<span class="${color}">${pieces[piece.color + piece.type.toUpperCase()]}</span>`;
            }

            square.addEventListener("click", () => handleClick(name));

            board.appendChild(square);
        });
    });

    updateInfo();
}

function handleClick(name) {
    if (game.isGameOver()) return;

    const piece = game.get(name);

    if (selected === null) {
        if (!piece || piece.color !== game.turn()) return;

        selected = name;
        legalMoves = game.moves({
            square: name,
            verbose: true
        });

        renderBoard();
        return;
    }

    if (selected === name) {
        selected = null;
        legalMoves = [];
        renderBoard();
        return;
    }

    const move = legalMoves.find(m => m.to === name);

    if (move) {
        let promotion = "q";

        if (move.promotion) {
            const choice = prompt(
                "Qaysi donaga aylantirasiz? q, r, b yoki n",
                "q"
            );

            promotion = ["q", "r", "b", "n"].includes(
                (choice || "").toLowerCase()
            ) ? choice.toLowerCase() : "q";
        }

        try {
            game.move({
                from: selected,
                to: name,
                promotion
            });
        } catch (error) {
            console.log(error);
        }

        selected = null;
        legalMoves = [];
        renderBoard();
        return;
    }

    if (piece && piece.color === game.turn()) {
        selected = name;
        legalMoves = game.moves({
            square: name,
            verbose: true
        });
    } else {
        selected = null;
        legalMoves = [];
    }

    renderBoard();
}

function updateInfo() {
    const turn = game.turn();

    document.getElementById("white-status").textContent =
        turn === "w" ? "🟢 Yurish navbati" : "Kutmoqda";

    document.getElementById("black-status").textContent =
        turn === "b" ? "🟢 Yurish navbati" : "Kutmoqda";

    if (game.isCheckmate()) {
        status.textContent =
            "🏆 Shoxmat! " +
            (turn === "w" ? "Qora" : "Oq") +
            " g‘olib bo‘ldi!";
    } else if (game.isStalemate()) {
        status.textContent = "🤝 Pat! Durang!";
    } else if (game.isDraw()) {
        status.textContent = "🤝 O‘yin durang bilan tugadi!";
    } else if (game.isCheck()) {
        status.textContent =
            "⚠️ Shox! " +
            (turn === "w" ? "Oq" : "Qora") +
            " o‘yinchi yuradi.";
    } else {
        status.textContent =
            (turn === "w" ? "⚪ Oq" : "⚫ Qora") +
            " o‘yinchi yuradi.";
    }

    const history = game.history();

    if (history.length === 0) {
        movesBox.textContent = "Hali yurish qilinmagan.";
    } else {
        movesBox.innerHTML = "";

        for (let i = 0; i < history.length; i += 2) {
            const line = document.createElement("div");
            line.textContent =
                `${Math.floor(i / 2) + 1}. ${history[i]} ${history[i + 1] || ""}`;
            movesBox.appendChild(line);
        }
    }
}

document.getElementById("restart").addEventListener("click", () => {
    game.reset();
    selected = null;
    legalMoves = [];
    renderBoard();
});

document.getElementById("undo").addEventListener("click", () => {
    game.undo();
    selected = null;
    legalMoves = [];
    renderBoard();
});

renderBoard();
