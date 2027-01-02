"""Alle Schwellen an einer Stelle (Design §11)."""
TRAP_BEFORE_MAX_CP = 100       # Stellung vor dem Gegnerfehler ungefähr ausgeglichen
TRAP_GAIN_MIN_CP = 150         # Vorteil nach der Widerlegung
TRAP_GAP_MIN_CP = 150          # Abstand zum zweitbesten Zug (Eindeutigkeit)
UNIQUE_BEST_CP = 100           # „geht nicht“ und Meine Fehler: Bestzug eindeutig
MIN_OWN_MOVES = 2
MAX_OWN_MOVES = 6
MAX_LINE_OWN_MOVES = 10        # Linien bis Zug 10
# Stufen einer Reise (fehlt ein Eintrag: keine Stufen): (eigene Züge der kurzen Linien in Stufe 1, so viele Züge weiter reicht Stufe 2).
# Gewählt je Eröffnung, damit Stufe 1 höchstens zwei Dutzend Karten hat. Fallen und Kombinationen dürfen je einen Zug später enden.
LEVELS = {
    "italian-game-white": (5, 2), "italian-game-black": (5, 1), "london-system-white": (4, 1),
    "scandinavian-defense-black": (4, 2), "sicilian-defense-alapin-variation-white": (4, 2), "sicilian-defense-black": (3, 2),
    "french-defense-advance-variation-white": (5, 2), "french-defense-black": (3, 2),
    "caro-kann-defense-advance-variation-white": (5, 3), "caro-kann-defense-black": (4, 1),
    "queens-gambit-white": (4, 1), "queens-gambit-declined-black": (4, 1), "scotch-game-white": (5, 3),
    "vienna-game-white": (4, 2), "slav-defense-black": (4, 2), "kings-indian-defense-black": (5, 2),
    "ruy-lopez-white": (5, 2),
    "ruy-lopez-black": (5, 2),
    "petrovs-defense-black": (4, 2),
    "philidor-defense-black": (4, 2),
    "kings-gambit-white": (4, 2),
    "vienna-gambit-white": (4, 2),
    "catalan-opening-white": (5, 2),
    "english-opening-white": (4, 2),
    "kings-indian-attack-white": (5, 2),
    "nimzo-indian-defense-black": (5, 2),
    "grunfeld-defense-black": (5, 2),
    "dutch-defense-black": (4, 2),
    "pirc-defense-black": (4, 2),
    "alekhine-defense-black": (4, 2),
}
FIRST_LEVEL_MAX = 25            # mehr Karten soll Stufe 1 nicht haben (app/test/levels.test.ts prüft das)
EXTRA_SOURCE = "zusatz"          # nachgetragene Varianten (data/linien/): frühestens Stufe 2, keine kurzen Linien
MIN_MISTAKE_OWN_MOVES = 1
MAX_MISTAKE_OWN_MOVES = 3
MOVE_SHARE_MIN = 0.03
PATH_PROB_MIN = 0.005
MAX_NODES = 1500
MAX_PLY = 20
DEPTH = 20
# Zeitgrenze je Analyse: Tiefe 20 braucht normal Sekunden; Ausreißer dürfen den Lauf nicht stundenlang blockieren.
ENGINE_MAX_SECONDS = 60
VARIANT_DEPTH = 14
PLAYABLE_MARGIN_CP = 50
KEY_SHARE_MIN = 0.5
KEY_RATIO_MIN = 1.5
LINE_SHARE_MIN = 0.05
SIMILAR_PER_PATTERN = 5
MOTIF_MAX_PLY = 30
MOTIF_BANDS = [(600, 799), (800, 999), (1000, 1199), (1200, 1399),
               (1400, 1599), (1600, 1799), (1800, 1999), (2000, 2199)]
MOTIF_PER_BAND = 30
OPPONENT_RATINGS = [1200]
STRONG_RATINGS = [2000, 2200, 2500]
SPEEDS = ["blitz", "rapid", "classical"]
MAX_REPLIES = 3
MULTIPV = 5                    # so viele Alternativen werden je eigenem Zug geprüft
MATE_CP = 10000
NOTE_RATINGS = [1200, 1400, 1600]   # Zug-Erklärungen: welche Alternativen Spieler wie Tobias wählen
NOTE_ALT_SHARE = 0.05               # Warnung nur bei Alternativen, die mindestens so oft gespielt werden
NOTE_WARN_CP = 60                   # Warnung, wenn die Alternative mindestens so viel schlechter ist
EXPLAIN_DEPTH = 16                  # Karten-Erklärungen: Drohungen, Widerlegungen, Fortsetzungen
EXPLAIN_THREAT_CP = 150             # „droht“ nur, wenn Nichtstun mindestens so viel kostet
EXPLAIN_MAX_DIFF = 4                # ähnliche Karte: höchstens so viele Felder Unterschied
EXPLAIN_MAX_CHARS = 300
ALT_DEPTH = 18                      # auch gute Züge: Reihenfolge und Abstand
ALT_MAX = 2                         # höchstens so viele weitere Züge je Karte
ALT_EQUAL_CP = 15                   # bis hier „genauso gut“, darüber „fast so gut“
ALT_MAX_CHARS = 90
