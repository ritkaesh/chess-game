"""Command line interface for the chess game."""
from __future__ import annotations

from typing import Optional

from .board import Board, IllegalMoveError


class ChessGame:
    """Simple command line wrapper around :class:`Board`."""

    def __init__(self, board: Optional[Board] = None) -> None:
        self.board = board or Board()

    def render(self) -> str:
        """Return an ASCII representation of the board with status text."""

        status_lines = [self.board.board_as_ascii()]
        if self.board.is_checkmate():
            status_lines.append(f"Checkmate! {self.board.turn.opposite.name.title()} wins.")
        elif self.board.is_stalemate():
            status_lines.append("Stalemate! The game is a draw.")
        else:
            prefix = f"{self.board.turn.name.title()} to move"
            if self.board.in_check(self.board.turn):
                prefix += " - check!"
            status_lines.append(prefix)
        return "\n".join(status_lines)

    def apply_move(self, move_str: str) -> None:
        move = self.board.parse_move(move_str)
        legal_moves = {m.algebraic(): m for m in self.board.legal_moves()}
        algebraic = move.algebraic()
        if algebraic not in legal_moves:
            raise IllegalMoveError(f"Illegal move: {move_str}")
        self.board.make_move(legal_moves[algebraic])

    def play(self) -> None:
        """Start an interactive command line session."""

        print("Welcome to the chess CLI! Enter moves like e2e4 or type 'help'.")
        while True:
            print(self.render())
            if self.board.is_checkmate() or self.board.is_stalemate():
                break
            try:
                move_str = input("Move> ").strip()
            except EOFError:
                print("\nGoodbye!")
                break

            if move_str.lower() in {"exit", "quit"}:
                print("Goodbye!")
                break
            if move_str.lower() == "help":
                self._print_help()
                continue
            if not move_str:
                continue

            try:
                self.apply_move(move_str)
            except IllegalMoveError as exc:
                print(f"Error: {exc}")

    @staticmethod
    def _print_help() -> None:
        print(
            "Enter moves in coordinate notation, e.g. e2e4. "
            "Use O-O or O-O-O for castling and specify promotions as e7e8=Q. "
            "Type 'quit' to exit."
        )


def main() -> None:
    ChessGame().play()


if __name__ == "__main__":
    main()
