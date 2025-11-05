# Chess Game

This project provides a complete chess rules engine with two front-ends:

- **Command line application** powered by Python for quick local matches.
- **Responsive web experience** written in vanilla JavaScript so you can play in the browser.

Both clients use the same rule set covering move validation, castling, en passant captures, and pawn promotions.

## Getting started

### Requirements

- Python 3.10+
- Node.js is *not* required for the web UI; it is plain HTML/CSS/JS.

### Install dependencies

(Optional) create a virtual environment, then install the development dependencies to run the automated tests:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e .[dev]
```

### Run the command line game

```bash
python -m app.game
```

Moves use coordinate notation: `e2e4`, `O-O`, or `a7a8=Q` for promotions. Type `help` during the game for details.

### Launch the web client

Open `web/index.html` in your browser. No build step is required. The interface highlights legal moves, prompts for promotions, and keeps a running move history.

## Running tests

```bash
pytest
```

## Project structure

```
app/            # Python chess engine and CLI wrapper
web/            # Static website
tests/          # Pytest suite verifying the rule engine
```

## License

The code in this repository is provided under the MIT License.
