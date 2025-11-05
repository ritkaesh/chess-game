import pytest

from app.board import Board, Color, IllegalMoveError, Piece, PieceType


def make_moves(board: Board, moves: list[str]) -> None:
    for move in moves:
        legal = {m.algebraic(): m for m in board.legal_moves()}
        parsed = board.parse_move(move)
        algebraic = parsed.algebraic()
        if algebraic not in legal:
            raise IllegalMoveError(move)
        board.make_move(legal[algebraic])


def empty_board() -> Board:
    board = Board()
    for row in range(8):
        for col in range(8):
            board.board[row][col] = None
    board.castling_rights[Color.WHITE]["K"] = False
    board.castling_rights[Color.WHITE]["Q"] = False
    board.castling_rights[Color.BLACK]["K"] = False
    board.castling_rights[Color.BLACK]["Q"] = False
    board.en_passant_target = None
    board.history.clear()
    return board


def test_initial_board_has_legal_moves() -> None:
    board = Board()
    assert len(board.legal_moves()) == 20


def test_simple_game_flow() -> None:
    board = Board()
    make_moves(board, ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5"])
    assert board.turn is Color.BLACK
    bishop = board.get_piece(Board.algebraic_to_coords("b5"))
    assert bishop is not None and bishop.piece_type is PieceType.BISHOP


def test_castling_rights() -> None:
    board = Board()
    make_moves(
        board,
        [
            "e2e4",
            "e7e5",
            "g1f3",
            "b8c6",
            "f1b5",
            "g8f6",
            "e1g1",
        ],
    )
    king = board.get_piece(Board.algebraic_to_coords("g1"))
    rook = board.get_piece(Board.algebraic_to_coords("f1"))
    assert king is not None and king.piece_type is PieceType.KING
    assert rook is not None and rook.piece_type is PieceType.ROOK


def test_en_passant() -> None:
    board = Board()
    make_moves(
        board,
        [
            "e2e4",
            "a7a5",
            "e4e5",
            "d7d5",
            "e5d6",
        ],
    )
    assert board.get_piece(Board.algebraic_to_coords("d6")) is not None
    assert board.get_piece(Board.algebraic_to_coords("d5")) is None


def test_promotion_to_queen() -> None:
    board = empty_board()
    board.turn = Color.WHITE
    board.board[7][4] = Piece(Color.WHITE, PieceType.KING)
    board.board[0][4] = Piece(Color.BLACK, PieceType.KING)
    board.board[1][0] = Piece(Color.WHITE, PieceType.PAWN)
    legal = {m.algebraic(): m for m in board.legal_moves()}
    move = board.parse_move("a7a8=Q")
    board.make_move(legal[move.algebraic()])
    promoted = board.get_piece(Board.algebraic_to_coords("a8"))
    assert promoted is not None
    assert promoted.piece_type is PieceType.QUEEN


def test_illegal_move_rejected() -> None:
    board = Board()
    with pytest.raises(IllegalMoveError):
        board.make_move(board.parse_move("e2e5"))
