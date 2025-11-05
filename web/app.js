const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const PIECE_TYPES = {
  PAWN: "pawn",
  KNIGHT: "knight",
  BISHOP: "bishop",
  ROOK: "rook",
  QUEEN: "queen",
  KING: "king",
};

const COLORS = {
  WHITE: "white",
  BLACK: "black",
};

function svgDataUri(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function createPieceImages() {
  const whiteFill = "#f4f4f5";
  const whiteStroke = "#1f2937";
  const blackFill = "#0f172a";
  const blackStroke = "#e2e8f0";

  const build = (body, fill, stroke) =>
    svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
        <g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          ${body}
        </g>
      </svg>`
    );

  const king = (fill, stroke) =>
    build(
      `
        <rect x="20" y="4" width="5" height="10" rx="1.5" />
        <rect x="16" y="8" width="13" height="4" rx="1.5" />
        <path d="M22.5 14c-5 0-9 4-9 9 0 2.6.6 4.7 2.1 6.4-3.1 1.5-5.1 4-5.1 7.6h24c0-3.6-2-6.1-5.1-7.6 1.5-1.7 2.1-3.8 2.1-6.4 0-5-4-9-9-9z" />
        <rect x="15" y="33" width="15" height="5" rx="2.5" />
        <rect x="12" y="38" width="21" height="4" rx="2" />
      `,
      fill,
      stroke
    );

  const queen = (fill, stroke) =>
    build(
      `
        <circle cx="22.5" cy="7.5" r="3.5" />
        <circle cx="13" cy="11" r="3" />
        <circle cx="32" cy="11" r="3" />
        <circle cx="17" cy="6.5" r="2.8" />
        <circle cx="28" cy="6.5" r="2.8" />
        <path d="M11 18l11.5-9L34 18l-3 14H14z" />
        <path d="M14 33h17l-2 6H16z" />
        <rect x="10" y="39" width="25" height="4" rx="2" />
        <path d="M14 32h17" fill="none" />
      `,
      fill,
      stroke
    );

  const rook = (fill, stroke) =>
    build(
      `
        <path d="M11 10h6v5h3v-5h6v5h3v-5h6v10l-3 4H14l-3-4z" />
        <rect x="14" y="24" width="17" height="9" />
        <rect x="13" y="33" width="19" height="5" rx="2" />
        <rect x="10" y="38" width="25" height="4" rx="2" />
        <path d="M14 29h17" fill="none" />
      `,
      fill,
      stroke
    );

  const bishop = (fill, stroke) =>
    build(
      `
        <circle cx="22.5" cy="9.5" r="4.5" />
        <path d="M17 19c0-3.5 3-6.5 5.5-6.5S28 15.5 28 19c0 3-1.5 5.5-3.5 7.5 3.5 2.2 6 4.8 6 8.5H15c0-3.7 2.5-6.3 6-8.5-2-2-4-4.5-4-7.5z" />
        <rect x="14" y="35" width="17" height="4" rx="2" />
        <rect x="11" y="39" width="23" height="4" rx="2" />
        <path d="M20 13l6-6" fill="none" />
      `,
      fill,
      stroke
    );

  const knight = (fill, stroke) =>
    build(
      `
        <path d="M29 9c-3.5 0-7 2.5-9 5l-6-3-2 5 4 3-4 4 3 3-2 9h17l2-11c0-8-1-15-3-15z" />
        <path d="M19 24l6-7" fill="none" />
        <rect x="14" y="33" width="17" height="5" rx="2.2" />
        <rect x="12" y="38" width="21" height="4" rx="2" />
      `,
      fill,
      stroke
    );

  const pawn = (fill, stroke) =>
    build(
      `
        <circle cx="22.5" cy="12" r="6" />
        <path d="M16 20h13l3 11H13z" />
        <rect x="12" y="31" width="21" height="5" rx="2.5" />
        <rect x="10" y="37" width="25" height="4" rx="2" />
      `,
      fill,
      stroke
    );

  return {
    [COLORS.WHITE]: {
      [PIECE_TYPES.KING]: king(whiteFill, whiteStroke),
      [PIECE_TYPES.QUEEN]: queen(whiteFill, whiteStroke),
      [PIECE_TYPES.ROOK]: rook(whiteFill, whiteStroke),
      [PIECE_TYPES.BISHOP]: bishop(whiteFill, whiteStroke),
      [PIECE_TYPES.KNIGHT]: knight(whiteFill, whiteStroke),
      [PIECE_TYPES.PAWN]: pawn(whiteFill, whiteStroke),
    },
    [COLORS.BLACK]: {
      [PIECE_TYPES.KING]: king(blackFill, blackStroke),
      [PIECE_TYPES.QUEEN]: queen(blackFill, blackStroke),
      [PIECE_TYPES.ROOK]: rook(blackFill, blackStroke),
      [PIECE_TYPES.BISHOP]: bishop(blackFill, blackStroke),
      [PIECE_TYPES.KNIGHT]: knight(blackFill, blackStroke),
      [PIECE_TYPES.PAWN]: pawn(blackFill, blackStroke),
    },
  };
}

const PIECE_IMAGES = createPieceImages();

const PROMOTION_PIECES = [
  PIECE_TYPES.QUEEN,
  PIECE_TYPES.ROOK,
  PIECE_TYPES.BISHOP,
  PIECE_TYPES.KNIGHT,
];

function createPiece(type, color, hasMoved = false) {
  return { type, color, hasMoved };
}

function createInitialState() {
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));
  const backRank = [
    PIECE_TYPES.ROOK,
    PIECE_TYPES.KNIGHT,
    PIECE_TYPES.BISHOP,
    PIECE_TYPES.QUEEN,
    PIECE_TYPES.KING,
    PIECE_TYPES.BISHOP,
    PIECE_TYPES.KNIGHT,
    PIECE_TYPES.ROOK,
  ];

  backRank.forEach((type, col) => {
    board[0][col] = createPiece(type, COLORS.BLACK);
    board[7][col] = createPiece(type, COLORS.WHITE);
    board[1][col] = createPiece(PIECE_TYPES.PAWN, COLORS.BLACK);
    board[6][col] = createPiece(PIECE_TYPES.PAWN, COLORS.WHITE);
  });

  return {
    board,
    turn: COLORS.WHITE,
    castling: {
      [COLORS.WHITE]: { K: true, Q: true },
      [COLORS.BLACK]: { K: true, Q: true },
    },
    enPassant: null,
    halfmove: 0,
    fullmove: 1,
    history: [],
  };
}

function cloneState(state) {
  return {
    board: state.board.map((row) => row.map((piece) => (piece ? { ...piece } : null))),
    turn: state.turn,
    castling: {
      [COLORS.WHITE]: { ...state.castling[COLORS.WHITE] },
      [COLORS.BLACK]: { ...state.castling[COLORS.BLACK] },
    },
    enPassant: state.enPassant ? { ...state.enPassant } : null,
    halfmove: state.halfmove,
    fullmove: state.fullmove,
    history: [...state.history],
  };
}

function coordsToAlgebraic(row, col) {
  return `${FILES[col]}${8 - row}`;
}

function algebraicToCoords(square) {
  const file = FILES.indexOf(square[0]);
  const rank = parseInt(square[1], 10);
  return { row: 8 - rank, col: file };
}

function isInside(row, col) {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function squareEmpty(state, row, col) {
  return state.board[row][col] === null;
}

function generatePseudoLegalMoves(state, row, col) {
  const piece = state.board[row][col];
  if (!piece) {
    return [];
  }

  const moves = [];
  const forward = piece.color === COLORS.WHITE ? -1 : 1;

  if (piece.type === PIECE_TYPES.PAWN) {
    const startRow = piece.color === COLORS.WHITE ? 6 : 1;
    const promotionRow = piece.color === COLORS.WHITE ? 0 : 7;
    const oneStep = row + forward;
    if (isInside(oneStep, col) && squareEmpty(state, oneStep, col)) {
      if (oneStep === promotionRow) {
        PROMOTION_PIECES.forEach((promo) => {
          moves.push({
            from: { row, col },
            to: { row: oneStep, col },
            piece,
            captured: null,
            promotion: promo,
            isCastling: false,
            isEnPassant: false,
          });
        });
      } else {
        moves.push({
          from: { row, col },
          to: { row: oneStep, col },
          piece,
          captured: null,
          promotion: null,
          isCastling: false,
          isEnPassant: false,
        });
      }
      const twoStep = row + 2 * forward;
      if (row === startRow && squareEmpty(state, twoStep, col)) {
        moves.push({
          from: { row, col },
          to: { row: twoStep, col },
          piece,
          captured: null,
          promotion: null,
          isCastling: false,
          isEnPassant: false,
        });
      }
    }
    [-1, 1].forEach((dc) => {
      const targetRow = row + forward;
      const targetCol = col + dc;
      if (!isInside(targetRow, targetCol)) return;
      const targetPiece = state.board[targetRow][targetCol];
      if (targetPiece && targetPiece.color !== piece.color) {
        if (targetRow === promotionRow) {
          PROMOTION_PIECES.forEach((promo) => {
            moves.push({
              from: { row, col },
              to: { row: targetRow, col: targetCol },
              piece,
              captured: targetPiece,
              promotion: promo,
              isCastling: false,
              isEnPassant: false,
            });
          });
        } else {
          moves.push({
            from: { row, col },
            to: { row: targetRow, col: targetCol },
            piece,
            captured: targetPiece,
            promotion: null,
            isCastling: false,
            isEnPassant: false,
          });
        }
      }
    });
    if (state.enPassant && state.enPassant.row === row + forward && Math.abs(state.enPassant.col - col) === 1) {
      const captureCol = state.enPassant.col;
      const capturedPiece = state.board[row][captureCol];
      moves.push({
        from: { row, col },
        to: { row: state.enPassant.row, col: state.enPassant.col },
        piece,
        captured: capturedPiece,
        promotion: null,
        isCastling: false,
        isEnPassant: true,
      });
    }
  } else if (piece.type === PIECE_TYPES.KNIGHT) {
    const jumps = [
      [2, 1],
      [1, 2],
      [-1, 2],
      [-2, 1],
      [-2, -1],
      [-1, -2],
      [1, -2],
      [2, -1],
    ];
    jumps.forEach(([dr, dc]) => {
      const targetRow = row + dr;
      const targetCol = col + dc;
      if (!isInside(targetRow, targetCol)) return;
      const target = state.board[targetRow][targetCol];
      if (!target || target.color !== piece.color) {
        moves.push({
          from: { row, col },
          to: { row: targetRow, col: targetCol },
          piece,
          captured: target || null,
          promotion: null,
          isCastling: false,
          isEnPassant: false,
        });
      }
    });
  } else if (
    piece.type === PIECE_TYPES.BISHOP ||
    piece.type === PIECE_TYPES.ROOK ||
    piece.type === PIECE_TYPES.QUEEN
  ) {
    const directions = [];
    if (piece.type === PIECE_TYPES.BISHOP || piece.type === PIECE_TYPES.QUEEN) {
      directions.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    }
    if (piece.type === PIECE_TYPES.ROOK || piece.type === PIECE_TYPES.QUEEN) {
      directions.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    }
    directions.forEach(([dr, dc]) => {
      let targetRow = row + dr;
      let targetCol = col + dc;
      while (isInside(targetRow, targetCol)) {
        const target = state.board[targetRow][targetCol];
        if (!target) {
          moves.push({
            from: { row, col },
            to: { row: targetRow, col: targetCol },
            piece,
            captured: null,
            promotion: null,
            isCastling: false,
            isEnPassant: false,
          });
        } else {
          if (target.color !== piece.color) {
            moves.push({
              from: { row, col },
              to: { row: targetRow, col: targetCol },
              piece,
              captured: target,
              promotion: null,
              isCastling: false,
              isEnPassant: false,
            });
          }
          break;
        }
        targetRow += dr;
        targetCol += dc;
      }
    });
  } else if (piece.type === PIECE_TYPES.KING) {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const targetRow = row + dr;
        const targetCol = col + dc;
        if (!isInside(targetRow, targetCol)) continue;
        const target = state.board[targetRow][targetCol];
        if (!target || target.color !== piece.color) {
          moves.push({
            from: { row, col },
            to: { row: targetRow, col: targetCol },
            piece,
            captured: target || null,
            promotion: null,
            isCastling: false,
            isEnPassant: false,
          });
        }
      }
    }
    moves.push(...castleMoves(state, row, col, piece));
  }
  return moves;
}

function castleMoves(state, row, col, piece) {
  const moves = [];
  if (piece.hasMoved) return moves;
  const kingRow = piece.color === COLORS.WHITE ? 7 : 0;
  if (row !== kingRow || col !== 4) return moves;
  const rights = state.castling[piece.color];

  const opponent = piece.color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
  if (rights.K) {
    if (
      !state.board[kingRow][5] &&
      !state.board[kingRow][6] &&
      !isSquareAttacked(state, kingRow, 4, opponent) &&
      !isSquareAttacked(state, kingRow, 5, opponent) &&
      !isSquareAttacked(state, kingRow, 6, opponent)
    ) {
      const rook = state.board[kingRow][7];
      if (rook && rook.type === PIECE_TYPES.ROOK && !rook.hasMoved) {
        moves.push({
          from: { row, col },
          to: { row: kingRow, col: 6 },
          piece,
          captured: null,
          promotion: null,
          isCastling: true,
          isEnPassant: false,
        });
      }
    }
  }
  if (rights.Q) {
    if (
      !state.board[kingRow][1] &&
      !state.board[kingRow][2] &&
      !state.board[kingRow][3] &&
      !isSquareAttacked(state, kingRow, 4, opponent) &&
      !isSquareAttacked(state, kingRow, 3, opponent) &&
      !isSquareAttacked(state, kingRow, 2, opponent)
    ) {
      const rook = state.board[kingRow][0];
      if (rook && rook.type === PIECE_TYPES.ROOK && !rook.hasMoved) {
        moves.push({
          from: { row, col },
          to: { row: kingRow, col: 2 },
          piece,
          captured: null,
          promotion: null,
          isCastling: true,
          isEnPassant: false,
        });
      }
    }
  }
  return moves;
}

function attacksSquareFrom(state, row, col, targetRow, targetCol) {
  const piece = state.board[row][col];
  if (!piece) return false;
  const dr = targetRow - row;
  const dc = targetCol - col;

  if (piece.type === PIECE_TYPES.PAWN) {
    const forward = piece.color === COLORS.WHITE ? -1 : 1;
    return dr === forward && Math.abs(dc) === 1;
  }
  if (piece.type === PIECE_TYPES.KNIGHT) {
    const jumps = [
      [2, 1],
      [1, 2],
      [-1, 2],
      [-2, 1],
      [-2, -1],
      [-1, -2],
      [1, -2],
      [2, -1],
    ];
    return jumps.some(([jr, jc]) => jr === dr && jc === dc);
  }
  if (piece.type === PIECE_TYPES.KING) {
    return Math.max(Math.abs(dr), Math.abs(dc)) === 1;
  }
  const stepR = dr === 0 ? 0 : dr > 0 ? 1 : -1;
  const stepC = dc === 0 ? 0 : dc > 0 ? 1 : -1;
  if (piece.type === PIECE_TYPES.BISHOP) {
    if (Math.abs(dr) !== Math.abs(dc) || dr === 0) return false;
  } else if (piece.type === PIECE_TYPES.ROOK) {
    if (dr !== 0 && dc !== 0) return false;
  } else if (piece.type === PIECE_TYPES.QUEEN) {
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return false;
  }
  let currentRow = row + stepR;
  let currentCol = col + stepC;
  while (currentRow !== targetRow || currentCol !== targetCol) {
    if (!isInside(currentRow, currentCol)) return false;
    if (state.board[currentRow][currentCol]) return false;
    currentRow += stepR;
    currentCol += stepC;
  }
  return true;
}

function isSquareAttacked(state, row, col, byColor) {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = state.board[r][c];
      if (piece && piece.color === byColor) {
        if (attacksSquareFrom(state, r, c, row, col)) {
          return true;
        }
      }
    }
  }
  return false;
}

function findKing(state, color) {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = state.board[r][c];
      if (piece && piece.type === PIECE_TYPES.KING && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

function inCheck(state, color) {
  const kingPos = findKing(state, color);
  if (!kingPos) return false;
  const opponent = color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
  return isSquareAttacked(state, kingPos.row, kingPos.col, opponent);
}

function applyMove(state, move) {
  const { from, to, piece } = move;
  const movingPiece = state.board[from.row][from.col];
  if (!movingPiece) return;

  if (movingPiece.type === PIECE_TYPES.PAWN || move.captured || move.isEnPassant) {
    state.halfmove = 0;
  } else {
    state.halfmove += 1;
  }

  if (move.isEnPassant) {
    const captureRow = from.row;
    state.board[captureRow][to.col] = null;
  }

  state.board[to.row][to.col] = { ...movingPiece };
  state.board[from.row][from.col] = null;

  if (move.isCastling) {
    if (to.col === 6) {
      const rook = state.board[to.row][7];
      state.board[to.row][5] = { ...rook, hasMoved: true };
      state.board[to.row][7] = null;
    } else if (to.col === 2) {
      const rook = state.board[to.row][0];
      state.board[to.row][3] = { ...rook, hasMoved: true };
      state.board[to.row][0] = null;
    }
  }

  if (move.promotion) {
    state.board[to.row][to.col] = createPiece(move.promotion, movingPiece.color, true);
  } else {
    state.board[to.row][to.col].hasMoved = true;
  }

  if (movingPiece.type === PIECE_TYPES.KING) {
    state.castling[movingPiece.color].K = false;
    state.castling[movingPiece.color].Q = false;
  }
  if (movingPiece.type === PIECE_TYPES.ROOK) {
    if (from.col === 0) state.castling[movingPiece.color].Q = false;
    if (from.col === 7) state.castling[movingPiece.color].K = false;
  }
  if (move.captured && move.captured.type === PIECE_TYPES.ROOK) {
    if (to.col === 0) state.castling[move.captured.color].Q = false;
    if (to.col === 7) state.castling[move.captured.color].K = false;
  }

  state.enPassant = null;
  if (movingPiece.type === PIECE_TYPES.PAWN && Math.abs(to.row - from.row) === 2) {
    state.enPassant = { row: (from.row + to.row) / 2, col: from.col };
  }
}

function moveToNotation(move) {
  const from = coordsToAlgebraic(move.from.row, move.from.col);
  const to = coordsToAlgebraic(move.to.row, move.to.col);
  const promo = move.promotion ? `=${move.promotion[0].toUpperCase()}` : "";
  return `${from}${to}${promo}`;
}

function generateLegalMoves(state, row, col) {
  const piece = state.board[row][col];
  if (!piece || piece.color !== state.turn) return [];
  const pseudo = generatePseudoLegalMoves(state, row, col);
  const opponent = state.turn === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
  return pseudo.filter((move) => {
    const clone = cloneState(state);
    applyMove(clone, move);
    return !inCheck(clone, state.turn);
  }).map((move) => ({ ...move, opponent }));
}

function allLegalMoves(state) {
  const moves = [];
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const piece = state.board[row][col];
      if (piece && piece.color === state.turn) {
        moves.push(...generateLegalMoves(state, row, col));
      }
    }
  }
  return moves;
}

function isCheckmate(state) {
  return inCheck(state, state.turn) && allLegalMoves(state).length === 0;
}

function isStalemate(state) {
  return !inCheck(state, state.turn) && allLegalMoves(state).length === 0;
}

const boardElement = document.getElementById("board");
const statusElement = document.getElementById("status");
const historyElement = document.getElementById("history");
const resetButton = document.getElementById("reset");

let state = createInitialState();
let selectedSquare = null;
let cachedMoves = [];

function renderBoard() {
  boardElement.innerHTML = "";
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const square = document.createElement("div");
      square.classList.add("square");
      square.classList.add((row + col) % 2 === 0 ? "light" : "dark");
      const algebraic = coordsToAlgebraic(row, col);
      square.dataset.row = String(row);
      square.dataset.col = String(col);
      square.dataset.square = algebraic;
      square.setAttribute("role", "button");
      square.tabIndex = 0;
      square.setAttribute(
        "aria-label",
        state.board[row][col]
          ? `${state.board[row][col].color} ${state.board[row][col].type} on ${algebraic}`
          : `Empty square ${algebraic}`
      );
      square.addEventListener("click", () => handleSquareClick(row, col));
      square.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleSquareClick(row, col);
        }
      });
      if (selectedSquare && selectedSquare.row === row && selectedSquare.col === col) {
        square.classList.add("selected");
      }
      const targetMoves = cachedMoves.filter((move) => move.to.row === row && move.to.col === col);
      if (targetMoves.length > 0) {
        if (targetMoves.some((move) => move.captured)) {
          square.classList.add("capture");
        } else {
          square.classList.add("legal");
        }
      }
      const piece = state.board[row][col];
      if (piece) {
        const pieceElement = document.createElement("span");
        pieceElement.classList.add("piece");
        pieceElement.setAttribute("role", "img");
        pieceElement.setAttribute("aria-label", `${piece.color} ${piece.type}`);
        pieceElement.style.backgroundImage = `url('${PIECE_IMAGES[piece.color][piece.type]}')`;
        square.appendChild(pieceElement);
      }
      boardElement.appendChild(square);
    }
  }
  updateStatus();
  renderHistory();
}

function renderHistory() {
  historyElement.innerHTML = "";
  for (let i = 0; i < state.history.length; i += 2) {
    const li = document.createElement("li");
    const whiteMove = state.history[i] ?? "";
    const blackMove = state.history[i + 1] ?? "";
    const turnNumber = Math.floor(i / 2) + 1;
    li.textContent = `${turnNumber}. ${whiteMove}${blackMove ? `  ${blackMove}` : ""}`;
    historyElement.appendChild(li);
  }
}

function handleSquareClick(row, col) {
  if (isCheckmate(state) || isStalemate(state)) {
    return;
  }
  const piece = state.board[row][col];
  if (selectedSquare) {
    if (selectedSquare.row === row && selectedSquare.col === col) {
      selectedSquare = null;
      cachedMoves = [];
      renderBoard();
      return;
    }
    const matchingMoves = cachedMoves.filter((move) => move.to.row === row && move.to.col === col);
    if (matchingMoves.length > 0) {
      let chosenMove = matchingMoves[0];
      if (matchingMoves.length > 1) {
        const input = prompt("Promote to (Q, R, B, N)?", "Q");
        if (!input) {
          selectedSquare = null;
          cachedMoves = [];
          renderBoard();
          return;
        }
        const normalized = input.trim().toUpperCase();
        const mapping = { Q: PIECE_TYPES.QUEEN, R: PIECE_TYPES.ROOK, B: PIECE_TYPES.BISHOP, N: PIECE_TYPES.KNIGHT };
        const selectedPromotion = mapping[normalized];
        const found = matchingMoves.find((move) => move.promotion === selectedPromotion);
        if (!found) {
          alert("Invalid promotion choice.");
          return;
        }
        chosenMove = found;
      }
      performMove(chosenMove);
      return;
    }
  }
  if (piece && piece.color === state.turn) {
    selectedSquare = { row, col };
    cachedMoves = generateLegalMoves(state, row, col);
  } else {
    selectedSquare = null;
    cachedMoves = [];
  }
  renderBoard();
}

function performMove(move) {
  applyMove(state, move);
  state.history.push(moveToNotation(move));
  state.turn = state.turn === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
  if (state.turn === COLORS.WHITE) {
    state.fullmove += 1;
  }
  selectedSquare = null;
  cachedMoves = [];
  renderBoard();
}

function updateStatus() {
  if (isCheckmate(state)) {
    const winner = state.turn === COLORS.WHITE ? "Black" : "White";
    statusElement.textContent = `Checkmate! ${winner} wins.`;
    return;
  }
  if (isStalemate(state)) {
    statusElement.textContent = "Stalemate. Draw.";
    return;
  }
  const turnText = state.turn === COLORS.WHITE ? "White" : "Black";
  const checkText = inCheck(state, state.turn) ? " - check!" : "";
  statusElement.textContent = `${turnText} to move${checkText}`;
}

resetButton.addEventListener("click", () => {
  state = createInitialState();
  selectedSquare = null;
  cachedMoves = [];
  renderBoard();
});

renderBoard();
