"""Chess application package exposing the board engine and CLI helpers."""

from .board import Board, Color, IllegalMoveError, Move, Piece, PieceType

__all__ = [
    "Board",
    "Color",
    "IllegalMoveError",
    "Move",
    "Piece",
    "PieceType",
]
