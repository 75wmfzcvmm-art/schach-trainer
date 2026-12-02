"""Alle Schwellen an einer Stelle (Werte aus dem Design-Dokument)."""
TRAP_BEFORE_MAX_CP = 100      # Stellung vor dem Gegnerfehler ungefähr ausgeglichen
TRAP_GAIN_MIN_CP = 150        # Vorteil nach der Widerlegung
TRAP_GAP_MIN_CP = 150         # Abstand zum zweitbesten Zug (Eindeutigkeit)
MIN_OWN_MOVES = 3
MAX_OWN_MOVES = 6
MOVE_SHARE_MIN = 0.03         # Gegnerzug zählt ab 3 % Anteil
MAX_PLY = 30                  # bis etwa Zug 15
DEPTH = 20
PLAYABLE_MARGIN_CP = 50
KEY_SHARE_MIN = 0.5
KEY_RATIO_MIN = 1.5
MATE_CP = 10000
PATH_PROB_MIN = 0.005         # Gegnerlinien, die seltener als 0,5 % vorkommen, werden nicht verfolgt
MAX_NODES = 1500              # Obergrenze Stellungen pro Lauf
MAX_REPLIES = 3               # max. Gegnerantworten pro Verzweigung in einer Lösung
VARIANT_DEPTH = 14             # Varianten: geringere Tiefe, sonst dauert ein Lauf Stunden
VARIANT_ATTEMPTS_PER_TARGET = 6
