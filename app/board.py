"""Core chess logic for the command line and web adapters."""
from __future__ import annotations

from dataclasses import dataclass
from enum import Enum
from typing import Dict, List, Optional, Tuple


class Color(Enum):
    """Represents the side to move."""

    WHITE = "white"
    BLACK = "black"

    @property
    def opposite(self) -> "Color":
        return Color.BLACK if self is Color.WHITE else Color.WHITE


class PieceType(Enum):
    """Enumeration of the different chess pieces."""

    PAWN = "pawn"
    KNIGHT = "knight"
    BISHOP = "bishop"
    ROOK = "rook"
    QUEEN = "queen"
    KING = "king"


@dataclass
class Piece:
    """A chess piece on the board."""

    color: Color
    piece_type: PieceType
    has_moved: bool = False

    def copy(self) -> "Piece":
        return Piece(self.color, self.piece_type, self.has_moved)


@dataclass
class Move:
    """A single move on the chess board."""

    start: Tuple[int, int]
    end: Tuple[int, int]
    piece: Piece
    captured: Optional[Piece] = None
    promotion: Optional[PieceType] = None
    is_castling: bool = False
    is_en_passant: bool = False

    def algebraic(self) -> str:
        from_sq = Board.coords_to_algebraic(self.start)
        to_sq = Board.coords_to_algebraic(self.end)
        suffix = ""
        if self.promotion:
            suffix = f"={Board.piece_to_char(self.promotion, self.piece.color)}"
        return f"{from_sq}{to_sq}{suffix}"


class IllegalMoveError(ValueError):
    """Raised when attempting to apply an illegal chess move."""


class Board:
    """Represents a chess board including rules for legal moves."""

    def __init__(self) -> None:
        self.board: List[List[Optional[Piece]]] = [[None for _ in range(8)] for _ in range(8)]
        self.turn: Color = Color.WHITE
        self.castling_rights: Dict[Color, Dict[str, bool]] = {
            Color.WHITE: {"K": True, "Q": True},
            Color.BLACK: {"K": True, "Q": True},
        }
        self.en_passant_target: Optional[Tuple[int, int]] = None
        self.halfmove_clock: int = 0
        self.fullmove_number: int = 1
        self.history: List[Move] = []
        self.setup_initial()

    # ------------------------------------------------------------------
    # Coordinate helpers
    # ------------------------------------------------------------------
    @staticmethod
    def coords_to_algebraic(coords: Tuple[int, int]) -> str:
        row, col = coords
        return f"{chr(ord('a') + col)}{8 - row}"

    @staticmethod
    def algebraic_to_coords(square: str) -> Tuple[int, int]:
        if len(square) != 2 or square[0] not in "abcdefgh" or square[1] not in "12345678":
            raise ValueError(f"Invalid square: {square}")
        col = ord(square[0]) - ord("a")
        row = 8 - int(square[1])
        return row, col

    @staticmethod
    def in_bounds(row: int, col: int) -> bool:
        return 0 <= row < 8 and 0 <= col < 8

    @staticmethod
    def piece_to_char(piece_type: PieceType, color: Color) -> str:
        mapping = {
            PieceType.PAWN: "P",
            PieceType.KNIGHT: "N",
            PieceType.BISHOP: "B",
            PieceType.ROOK: "R",
            PieceType.QUEEN: "Q",
            PieceType.KING: "K",
        }
        char = mapping[piece_type]
        return char if color is Color.WHITE else char.lower()

    # ------------------------------------------------------------------
    # Board setup and access
    # ------------------------------------------------------------------
    def setup_initial(self) -> None:
        """Populate the board with pieces in their starting positions."""

        placement = [
            PieceType.ROOK,
            PieceType.KNIGHT,
            PieceType.BISHOP,
            PieceType.QUEEN,
            PieceType.KING,
            PieceType.BISHOP,
            PieceType.KNIGHT,
            PieceType.ROOK,
        ]

        for col, piece_type in enumerate(placement):
            self.board[0][col] = Piece(Color.BLACK, piece_type)
            self.board[7][col] = Piece(Color.WHITE, piece_type)

        for col in range(8):
            self.board[1][col] = Piece(Color.BLACK, PieceType.PAWN)
            self.board[6][col] = Piece(Color.WHITE, PieceType.PAWN)

    def get_piece(self, position: Tuple[int, int]) -> Optional[Piece]:
        row, col = position
        return self.board[row][col]

    # ------------------------------------------------------------------
    # Move generation
    # ------------------------------------------------------------------
    def legal_moves(self) -> List[Move]:
        """Return a list of all legal moves for the current player."""

        moves: List[Move] = []
        for row in range(8):
            for col in range(8):
                piece = self.board[row][col]
                if piece and piece.color is self.turn:
                    moves.extend(self._legal_moves_for_piece((row, col), piece))
        return moves

    def _legal_moves_for_piece(self, position: Tuple[int, int], piece: Piece) -> List[Move]:
        moves = []
        for move in self._pseudo_legal_moves(position, piece):
            clone = self.clone()
            clone._apply_move(move)
            if not clone.in_check(piece.color):
                moves.append(move)
        return moves

    def _pseudo_legal_moves(self, position: Tuple[int, int], piece: Piece) -> List[Move]:
        row, col = position
        moves: List[Move] = []

        if piece.piece_type is PieceType.PAWN:
            direction = -1 if piece.color is Color.WHITE else 1
            start_row = 6 if piece.color is Color.WHITE else 1
            promotion_row = 0 if piece.color is Color.WHITE else 7

            forward_row = row + direction
            if self.in_bounds(forward_row, col) and self.board[forward_row][col] is None:
                if forward_row == promotion_row:
                    for promo in (PieceType.QUEEN, PieceType.ROOK, PieceType.BISHOP, PieceType.KNIGHT):
                        moves.append(
                            Move((row, col), (forward_row, col), piece, promotion=promo)
                        )
                else:
                    moves.append(Move((row, col), (forward_row, col), piece))

                double_row = row + 2 * direction
                if row == start_row and self.board[double_row][col] is None:
                    moves.append(
                        Move((row, col), (double_row, col), piece)
                    )

            for dc in (-1, 1):
                capture_row = row + direction
                capture_col = col + dc
                if not self.in_bounds(capture_row, capture_col):
                    continue

                target = self.board[capture_row][capture_col]
                if target and target.color is not piece.color:
                    if capture_row == promotion_row:
                        for promo in (PieceType.QUEEN, PieceType.ROOK, PieceType.BISHOP, PieceType.KNIGHT):
                            moves.append(
                                Move((row, col), (capture_row, capture_col), piece, captured=target, promotion=promo)
                            )
                    else:
                        moves.append(
                            Move((row, col), (capture_row, capture_col), piece, captured=target)
                        )

            if self.en_passant_target:
                ep_row, ep_col = self.en_passant_target
                if ep_row == row + direction and abs(ep_col - col) == 1:
                    captured = self.board[row][ep_col]
                    moves.append(
                        Move((row, col), (ep_row, ep_col), piece, captured=captured, is_en_passant=True)
                    )

        elif piece.piece_type is PieceType.KNIGHT:
            for dr, dc in ((2, 1), (1, 2), (-1, 2), (-2, 1), (-2, -1), (-1, -2), (1, -2), (2, -1)):
                target_row, target_col = row + dr, col + dc
                if not self.in_bounds(target_row, target_col):
                    continue
                target = self.board[target_row][target_col]
                if target is None or target.color is not piece.color:
                    moves.append(
                        Move((row, col), (target_row, target_col), piece, captured=target)
                    )

        elif piece.piece_type in (PieceType.BISHOP, PieceType.ROOK, PieceType.QUEEN):
            directions = []
            if piece.piece_type in (PieceType.BISHOP, PieceType.QUEEN):
                directions.extend([(1, 1), (1, -1), (-1, 1), (-1, -1)])
            if piece.piece_type in (PieceType.ROOK, PieceType.QUEEN):
                directions.extend([(1, 0), (-1, 0), (0, 1), (0, -1)])

            for dr, dc in directions:
                target_row, target_col = row + dr, col + dc
                while self.in_bounds(target_row, target_col):
                    target = self.board[target_row][target_col]
                    if target is None:
                        moves.append(
                            Move((row, col), (target_row, target_col), piece)
                        )
                    else:
                        if target.color is not piece.color:
                            moves.append(
                                Move((row, col), (target_row, target_col), piece, captured=target)
                            )
                        break
                    target_row += dr
                    target_col += dc

        elif piece.piece_type is PieceType.KING:
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr == 0 and dc == 0:
                        continue
                    target_row, target_col = row + dr, col + dc
                    if not self.in_bounds(target_row, target_col):
                        continue
                    target = self.board[target_row][target_col]
                    if target is None or target.color is not piece.color:
                        moves.append(
                            Move((row, col), (target_row, target_col), piece, captured=target)
                        )

            moves.extend(self._castle_moves(position, piece))

        return moves

    def _castle_moves(self, position: Tuple[int, int], piece: Piece) -> List[Move]:
        moves: List[Move] = []
        if piece.has_moved:
            return moves
        row, col = position
        rights = self.castling_rights[piece.color]
        king_row = 7 if piece.color is Color.WHITE else 0

        if position != (king_row, 4):
            return moves

        if rights.get("K"):
            if (
                self.board[king_row][5] is None
                and self.board[king_row][6] is None
            ):
                rook = self.board[king_row][7]
                if rook and rook.piece_type is PieceType.ROOK and not rook.has_moved:
                    if (
                        not self.is_square_attacked((king_row, 4), piece.color.opposite)
                        and not self.is_square_attacked((king_row, 5), piece.color.opposite)
                        and not self.is_square_attacked((king_row, 6), piece.color.opposite)
                    ):
                        moves.append(
                            Move((row, col), (king_row, 6), piece, is_castling=True)
                        )

        if rights.get("Q"):
            if (
                self.board[king_row][1] is None
                and self.board[king_row][2] is None
                and self.board[king_row][3] is None
            ):
                rook = self.board[king_row][0]
                if rook and rook.piece_type is PieceType.ROOK and not rook.has_moved:
                    if (
                        not self.is_square_attacked((king_row, 4), piece.color.opposite)
                        and not self.is_square_attacked((king_row, 3), piece.color.opposite)
                        and not self.is_square_attacked((king_row, 2), piece.color.opposite)
                    ):
                        moves.append(
                            Move((row, col), (king_row, 2), piece, is_castling=True)
                        )
        return moves

    # ------------------------------------------------------------------
    # State inspection helpers
    # ------------------------------------------------------------------
    def is_square_attacked(self, square: Tuple[int, int], by_color: Color) -> bool:
        for row in range(8):
            for col in range(8):
                piece = self.board[row][col]
                if piece and piece.color is by_color:
                    if self._attacks_square((row, col), piece, square):
                        return True
        return False

    def _attacks_square(self, position: Tuple[int, int], piece: Piece, target: Tuple[int, int]) -> bool:
        row, col = position
        tr, tc = target
        dr = tr - row
        dc = tc - col

        if piece.piece_type is PieceType.PAWN:
            direction = -1 if piece.color is Color.WHITE else 1
            return dr == direction and abs(dc) == 1

        if piece.piece_type is PieceType.KNIGHT:
            return (dr, dc) in {
                (2, 1), (1, 2), (-1, 2), (-2, 1), (-2, -1), (-1, -2), (1, -2), (2, -1)
            }

        if piece.piece_type is PieceType.KING:
            return max(abs(dr), abs(dc)) == 1

        if piece.piece_type is PieceType.BISHOP:
            if abs(dr) != abs(dc) or dr == 0:
                return False
            step_r = 1 if dr > 0 else -1
            step_c = 1 if dc > 0 else -1
        elif piece.piece_type is PieceType.ROOK:
            if dr != 0 and dc != 0:
                return False
            if dr == 0:
                step_r = 0
                step_c = 1 if dc > 0 else -1
            else:
                step_r = 1 if dr > 0 else -1
                step_c = 0
        else:  # Queen
            if dr == 0:
                step_r = 0
                step_c = 1 if dc > 0 else -1
            elif dc == 0:
                step_r = 1 if dr > 0 else -1
                step_c = 0
            elif abs(dr) == abs(dc):
                step_r = 1 if dr > 0 else -1
                step_c = 1 if dc > 0 else -1
            else:
                return False

        cur_r = row + step_r
        cur_c = col + step_c
        while (cur_r, cur_c) != target:
            if not self.in_bounds(cur_r, cur_c):
                return False
            if self.board[cur_r][cur_c] is not None:
                return False
            cur_r += step_r
            cur_c += step_c
        return True

    def in_check(self, color: Color) -> bool:
        king_position = self._find_king(color)
        if king_position is None:
            return False
        return self.is_square_attacked(king_position, color.opposite)

    def _find_king(self, color: Color) -> Optional[Tuple[int, int]]:
        for row in range(8):
            for col in range(8):
                piece = self.board[row][col]
                if piece and piece.color is color and piece.piece_type is PieceType.KING:
                    return row, col
        return None

    def has_legal_moves(self) -> bool:
        return bool(self.legal_moves())

    def is_checkmate(self) -> bool:
        return self.in_check(self.turn) and not self.has_legal_moves()

    def is_stalemate(self) -> bool:
        return not self.in_check(self.turn) and not self.has_legal_moves()

    # ------------------------------------------------------------------
    # Move application
    # ------------------------------------------------------------------
    def make_move(self, move: Move) -> None:
        legal_moves = {m.algebraic(): m for m in self.legal_moves()}
        algebraic = move.algebraic()
        if algebraic not in legal_moves:
            raise IllegalMoveError(f"Illegal move: {algebraic}")
        canonical = legal_moves[algebraic]
        self._apply_move(canonical)
        self.turn = self.turn.opposite
        if self.turn is Color.WHITE:
            self.fullmove_number += 1

    def _apply_move(self, move: Move) -> None:
        start_row, start_col = move.start
        end_row, end_col = move.end
        piece = self.board[start_row][start_col]
        assert piece is not None

        # Update halfmove clock
        if piece.piece_type is PieceType.PAWN or move.captured is not None or move.is_en_passant:
            self.halfmove_clock = 0
        else:
            self.halfmove_clock += 1

        # Handle en passant capture removal
        if move.is_en_passant and self.en_passant_target:
            capture_row = start_row
            capture_col = move.end[1]
            move.captured = self.board[capture_row][capture_col]
            self.board[capture_row][capture_col] = None

        # Move the piece
        self.board[end_row][end_col] = piece
        self.board[start_row][start_col] = None

        # Handle castling rook movement
        if move.is_castling:
            if end_col == 6:
                rook_start = (end_row, 7)
                rook_end = (end_row, 5)
            else:
                rook_start = (end_row, 0)
                rook_end = (end_row, 3)
            rook = self.board[rook_start[0]][rook_start[1]]
            if rook is None:
                raise IllegalMoveError("Missing rook for castling")
            self.board[rook_end[0]][rook_end[1]] = rook
            self.board[rook_start[0]][rook_start[1]] = None
            rook.has_moved = True

        # Handle promotion
        if move.promotion:
            self.board[end_row][end_col] = Piece(piece.color, move.promotion, has_moved=True)
        else:
            piece.has_moved = True

        # Update castling rights
        if piece.piece_type is PieceType.KING:
            self.castling_rights[piece.color]["K"] = False
            self.castling_rights[piece.color]["Q"] = False
        elif piece.piece_type is PieceType.ROOK:
            if start_col == 0:
                self.castling_rights[piece.color]["Q"] = False
            elif start_col == 7:
                self.castling_rights[piece.color]["K"] = False

        # Remove castling rights if rooks captured
        if move.captured and move.captured.piece_type is PieceType.ROOK:
            if end_col == 0:
                self.castling_rights[piece.color.opposite]["Q"] = False
            elif end_col == 7:
                self.castling_rights[piece.color.opposite]["K"] = False

        # Update en passant target
        self.en_passant_target = None
        if piece.piece_type is PieceType.PAWN and abs(end_row - start_row) == 2:
            intermediate_row = (start_row + end_row) // 2
            self.en_passant_target = (intermediate_row, start_col)

        self.history.append(move)

    # ------------------------------------------------------------------
    # Utility helpers
    # ------------------------------------------------------------------
    def clone(self) -> "Board":
        new_board = Board.__new__(Board)
        new_board.board = [[piece.copy() if piece else None for piece in row] for row in self.board]
        new_board.turn = self.turn
        new_board.castling_rights = {
            Color.WHITE: self.castling_rights[Color.WHITE].copy(),
            Color.BLACK: self.castling_rights[Color.BLACK].copy(),
        }
        new_board.en_passant_target = self.en_passant_target
        new_board.halfmove_clock = self.halfmove_clock
        new_board.fullmove_number = self.fullmove_number
        new_board.history = list(self.history)
        return new_board

    def board_as_ascii(self) -> str:
        """Return a string representation of the board."""

        lines: List[str] = []
        for row in range(8):
            rank = 8 - row
            pieces = []
            for col in range(8):
                piece = self.board[row][col]
                if piece:
                    pieces.append(self.piece_to_char(piece.piece_type, piece.color))
                else:
                    pieces.append(".")
            lines.append(f"{rank} {' '.join(pieces)}")
        lines.append("  a b c d e f g h")
        return "\n".join(lines)

    # ------------------------------------------------------------------
    # Parsing helpers
    # ------------------------------------------------------------------
    def parse_move(self, move_str: str) -> Move:
        """Parse a user move in coordinate notation (e2e4, e7e8=Q, O-O)."""

        move_str = move_str.strip()
        if move_str in {"O-O", "o-o", "0-0"}:
            king_row = 7 if self.turn is Color.WHITE else 0
            king = self.board[king_row][4]
            if not king or king.piece_type is not PieceType.KING:
                raise IllegalMoveError("King not on initial square for castling")
            return Move((king_row, 4), (king_row, 6), king, is_castling=True)
        if move_str in {"O-O-O", "o-o-o", "0-0-0"}:
            king_row = 7 if self.turn is Color.WHITE else 0
            king = self.board[king_row][4]
            if not king or king.piece_type is not PieceType.KING:
                raise IllegalMoveError("King not on initial square for castling")
            return Move((king_row, 4), (king_row, 2), king, is_castling=True)

        if len(move_str) not in {4, 6}:
            raise IllegalMoveError("Move must be in coordinate notation, e.g. e2e4")

        start = self.algebraic_to_coords(move_str[:2])
        end = self.algebraic_to_coords(move_str[2:4])
        piece = self.get_piece(start)
        if not piece:
            raise IllegalMoveError("No piece on starting square")
        promotion = None
        if len(move_str) == 6:
            if move_str[4] != "=":
                raise IllegalMoveError("Promotion must be specified as e7e8=Q")
            promo_char = move_str[5].upper()
            mapping = {
                "Q": PieceType.QUEEN,
                "R": PieceType.ROOK,
                "B": PieceType.BISHOP,
                "N": PieceType.KNIGHT,
            }
            if promo_char not in mapping:
                raise IllegalMoveError("Promotion must be one of QRBN")
            promotion = mapping[promo_char]

        target_piece = self.get_piece(end)
        is_en_passant = False
        if piece.piece_type is PieceType.PAWN and target_piece is None:
            if self.en_passant_target and end == self.en_passant_target:
                is_en_passant = True
        move = Move(start, end, piece, captured=target_piece, promotion=promotion, is_en_passant=is_en_passant)
        move.is_castling = piece.piece_type is PieceType.KING and abs(start[1] - end[1]) == 2
        return move


__all__ = [
    "Board",
    "Move",
    "Color",
    "Piece",
    "PieceType",
    "IllegalMoveError",
]
