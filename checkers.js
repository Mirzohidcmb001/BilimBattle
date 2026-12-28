
const SIZE = 8;

function createBoard() {
    const board = Array.from(
        { length: SIZE },
        () => Array(SIZE).fill(null)
    );

    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < SIZE; c++) {
            if ((r + c) % 2 === 1) board[r][c] = 'b';
        }
    }

    for (let r = 5; r < 8; r++) {
        for (let c = 0; c < SIZE; c++) {
            if ((r + c) % 2 === 1) board[r][c] = 'w';
        }
    }

    return board;
}

function drawBoard(board, selected = null) {
    const keyboard = [];

    for (let r = 0; r < SIZE; r++) {
        const row = [];

        for (let c = 0; c < SIZE; c++) {
            const piece = board[r][c];
            let symbol = '⬛';

            if (piece === 'b') symbol = '⚫';
            if (piece === 'w') symbol = '⚪';

            if (selected && selected[0] === r && selected[1] === c) {
                symbol = '🟩';
            }

            row.push({
                text: symbol,
                callback_data: `move_${r}_${c}`
            });
        }

        keyboard.push(row);
    }

    return keyboard;
}

function getMoves(board, r, c) {
    const piece = board[r][c];
    if (!piece) return [];

    const direction = piece === 'w' ? -1 : 1;
    const moves = [];

    for (const dc of [-1, 1]) {
        const nr = r + direction;
        const nc = c + dc;

        if (
            nr >= 0 && nr < SIZE &&
            nc >= 0 && nc < SIZE &&
            board[nr][nc] === null
        ) {
            moves.push([nr, nc]);
        }

        const jr = r + direction * 2;
        const jc = c + dc * 2;

        if (
            jr >= 0 && jr < SIZE &&
            jc >= 0 && jc < SIZE &&
            board[nr]?.[nc] &&
            board[nr][nc] !== piece &&
            board[jr][jc] === null
        ) {
            moves.push([jr, jc]);
        }
    }

    return moves;
}

function movePiece(board, from, to) {
    const [r, c] = from;
    const [nr, nc] = to;

    const moves = getMoves(board, r, c);

    if (!moves.some(([x, y]) => x === nr && y === nc)) {
        return false;
    }

    const piece = board[r][c];

    if (Math.abs(nr - r) === 2) {
        board[(r + nr) / 2][(c + nc) / 2] = null;
    }

    board[nr][nc] = piece;
    board[r][c] = null;

    return true;
}

module.exports = {
    createBoard,
    drawBoard,
    getMoves,
    movePiece
};
