import json
import chess
from generator.engine import FakeEngine
from generator.openings import Opening
from generator.traps import Node
from generator.keymoves import find_key_move_cards, load_overrides
from tests.helpers import table_from_line, fen_after, FakeExplorer

S = chess.STARTING_FEN
P = ["e2e4", "e7e5"]
OP = Opening("C20", "King's Pawn Game", "1. e4 e5", P, fen_after(S, P))
N = Node(fen=fen_after(S, P), parent_fen=fen_after(S, ["e2e4"]), last_move="e7e5", ply=2, prob=1.0)
EPD = chess.Board(N.fen).epd()

def eng(evals):
    return FakeEngine(table_from_line(S, [(P, evals)]))

def ex(shares):
    return FakeExplorer({(EPD, "masters"): shares})

def test_dominant_master_move():
    cards = find_key_move_cards([N], eng([("g1f3", 40), ("b1c3", 25), ("f1c4", 30), ("d1h5", -50)]),
                                ex([("g1f3", 0.6), ("f1c4", 0.2)]), OP, "white")
    assert len(cards) == 1
    c = cards[0]
    assert c.type == "key_move" and c.solution == ["g1f3"] and c.source == "masters"
    assert set(c.playable) == {"b1c3", "f1c4"}

def test_no_card_when_split():
    assert find_key_move_cards([N], eng([("g1f3", 40)]), ex([("g1f3", 0.4), ("f1c4", 0.35)]), OP, "white") == []

def test_engine_veto():
    assert find_key_move_cards([N], eng([("f1c4", 60), ("g1f3", -20)]), ex([("g1f3", 0.6), ("f1c4", 0.2)]), OP, "white") == []

def test_skips_opponent_nodes():
    assert find_key_move_cards([N], eng([("g1f3", 40)]), ex([("g1f3", 0.9)]), OP, "black") == []

def test_override_wins(tmp_path):
    p = tmp_path / "o.json"
    p.write_text(json.dumps({EPD: "f1c4"}))
    overrides = load_overrides(p)
    cards = find_key_move_cards([N], eng([("g1f3", 40), ("f1c4", 30)]), ex([("g1f3", 0.6), ("f1c4", 0.2)]),
                                OP, "white", overrides=overrides)
    assert cards[0].solution == ["f1c4"] and cards[0].source == "override"
    assert load_overrides(tmp_path / "missing.json") == {}
