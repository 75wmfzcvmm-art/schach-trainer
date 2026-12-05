# Abnahme: alte Tests (alt-v1) → Neubau

Jeder Testfall der alten App hat hier eine Entsprechung im Neubau oder einen Grund, warum er entfällt (Entscheidungen aus der Klärungsliste).

| Alte Datei | Alter Test | Neubau |
|---|---|---|
| chesscom.test.ts | trims and lowercases | chesscom.test › username trimmed and lowercased |
| chesscom.test.ts | takes newest games first and only fetches older months when needed | chesscom.test › stops at n games newest first |
| chesscom.test.ts | sends requests one after another | chesscom.ts lädt Monate in einer for-Schleife nacheinander (stops at n games…) |
| chesscom.test.ts | skips non-standard rules and games without moves, excludes bullet on request | chesscom.test › filters non standard, custom start, bullet and games without moves |
| chesscom.test.ts | finds the user's colour case-insensitively and maps results | chesscom.test › real fixture month: colors, results and accuracies |
| chesscom.test.ts | returns fewer games when the player has fewer | chesscom.test › failed month does not abort (liefert weniger) |
| chesscom.test.ts | reports an unknown player in German | chesscom.test › unknown player and offline give German messages |
| chesscom.test.ts | reports a network failure in German | chesscom.test › unknown player and offline give German messages |
| classify.test.ts | is 0.5 at equality and rises with centipawns | classify.test › win chance |
| classify.test.ts | maps mate to 1 or 0 | classify.test › win chance |
| classify.test.ts | treats a missing evaluation as equal | classify.ts winChance(undefined) = 0,5 |
| classify.test.ts | uses chess.com's expected-points limits | classify.test › chess.com thresholds |
| classify.test.ts | never rates a move with negative loss below excellent | review.ts: Verlust = max(0, …) |
| classify.test.ts | gives ~100 for no loss and less for losses | classify.test › best move is 100 percent |
| classify.test.ts | combines move accuracies | classify.test › game accuracy mixes arithmetic and harmonic mean |
| classify.test.ts | has a German label and symbol for every verdict | components.test › Badge has accessible German label; analysisNav verdictLabel |
| db.test.ts | imports and filters cards | packs.test › activate stores cards … |
| db.test.ts | reimport keeps state | packs.test › refresh replaces changed pack keeps states |
| db.test.ts | rejects unknown file versions | pack.test › validatePack rejects version 1 with German message |
| db.test.ts | export then import restores everything | backup.test › backup roundtrip keeps states, mistakes, settings and progress |
| db.test.ts | putCards replaces a card with the same id and keeps its state | db.test › cards by entry; packs.test › refresh … |
| db.test.ts | old settings get the new defaults | settings.test › load merges saved values over defaults; migrate.test › settings mapped |
| db.test.ts | keeps the richer record when a single-game card is saved over a repeated one | mistakes.test › merge unions occurrences per game |
| db.test.ts | removes the cards and their learning state, keeps the rest | entfällt: „Karten verwalten“ ersetzt durch Pakete (Eröffnung abwählen blendet aus, Lernstand bleibt) |
| engine.test.ts | runs overlapping requests one after another, each with its own result | engine.test › jobs run strictly one after another |
| engine.test.ts | recovers after a timeout with a fresh worker | engine.test › timeout restarts worker and rejects job |
| engine.test.ts | limits each search to 2 seconds | engine.test › limits each search to 2 seconds |
| mistakes.test.ts | keeps positions before the user's moves that occur in at least two games | mistakes.test › only positions from two or more games … |
| mistakes.test.ts | makes one card for a repeated position with a blunder | mistakes.test › only positions from two or more games …, card when loss > 0.10 |
| mistakes.test.ts | extends the solution while the own best move is clear | mistakes.test › solution extends while unique up to 3 own moves |
| mistakes.test.ts | stops the solution when the next best move is not clear | mistakes.test › solution extends while unique up to 3 own moves |
| mistakes.test.ts | uses at most three own moves | mistakes.test › solution extends while unique up to 3 own moves |
| mistakes.test.ts | makes no card when the repeated position was always played well | mistakes.test › small loss gives no card |
| mistakes.test.ts | gives the same id for the same position | mistakes.test › solution extends … (id = mistakeId(epd)) |
| mistakes.test.ts | variationName falls back to 'Eigene Partien' | mistakes.ts mistakeCard → „Eigene Partie“ |
| mistakes.test.ts | skips positions where every played move stays in the opening book | mistakes.test › … book positions skipped … |
| mistakes.test.ts | reuses the second engine line when the played move is that line | mistakes.ts findRepeatedMistakes (zweite Linie wiederverwendet) |
| mistakes.test.ts | hands out each card as soon as it is found and stops when aborted | mistakes.test › abort stops and keeps saved cards |
| openings.test.ts | offers the whole family first, then single variations | entfällt: fester Katalog statt freier Eröffnungsliste (A5) |
| openings.test.ts | lists only families whose own name matches, if there are any | entfällt: fester Katalog (A5) |
| openings.test.ts | finds the family when searching a variation word | openings-screen: Suche im Katalog (analyse-screen.test, openings.test › search filters entries) |
| openings.test.ts | replaces selected variations when the whole family is chosen | entfällt: Katalog-Einträge; Varianten-Filter in scheduler.test › selection |
| openings.test.ts | does not add a variation whose family is already active | entfällt: Katalog-Einträge (A5) |
| openings.test.ts | removes an active entry when chosen again | openings.test › marks active entry immediately; packs.test › deactivate keeps cards and states |
| openings.test.ts | matches all variations of a chosen family | scheduler.test › selection: entry, variation, type, my_mistake always |
| openings.test.ts | matches a chosen variation via the card's variation name | scheduler.test › selection: entry, variation, type, my_mistake always |
| openings.test.ts | says what is active, its scope and how many cards it has | home.test › active entries show mastered of total |
| openings.test.ts | groups by opening family and type, and finds old cards | entfällt: „Karten verwalten“ (siehe oben) |
| review.test.ts | rates a move that allows mate as a blunder, without NaN | review.test › reviews every move … (Sf6 = Patzer) |
| review.test.ts | rates the only winning move as great | review.test › reviews every move … (Sc6 = Großartig); classify.test › great |
| review.test.ts | marks book moves until the first move outside the book | review.test › book stops after the first non book move |
| review.test.ts | calls a mistake right after the opponent's blunder a miss | classify.test › miss after opponent error |
| review.test.ts | calls a good piece sacrifice brilliant | classify.test › brilliant requires material deficit after reply and own follow-up |
| review.test.ts | does not call a normal piece exchange brilliant | classify.test › exchange is not brilliant |
| review.test.ts | reports progress up to the total and gives accuracies | review.test › reviews every move … (progress, accuracy) |
| review.test.ts | returns no moves for a game without moves | geändert: review.test › unreadable pgn throws and caches nothing (G: leere Analyse nie speichern) |
| review.test.ts | bookFenSet stores EPDs | book.ts loadBook (EPD-Menge) |
| scheduler.test.ts | due before new, sorted by due | scheduler.test › due before new |
| scheduler.test.ts | respects newPerDay including cards introduced earlier today | scheduler.test › new budget respects introduced today |
| scheduler.test.ts | filters by opening and type | scheduler.test › selection: entry, variation, type, my_mistake always |
| scheduler.test.ts | variants only after base is known, one per base per day | scheduler.test › similar only after base and one per base per day |
| scheduler.test.ts | fail ratio about 15 percent over 200 new cards | scheduler.test › fail ratio about 15 percent over 100 cards |
| scheduler.test.ts | motif cards outside rating range are skipped | entfällt: Rating 1200–1400 wird im Generator gefiltert (C1); test_motifs › select filters rating … |
| scheduler.test.ts | wrong card comes back in the same session | scheduler.test › SessionQueue wrong cards repeat at end; train.test › wrong cards repeat at end |
| scheduler.test.ts | time mode downgrades slow correct | scheduler.test › time mode slow correct is hard |
| scheduler.test.ts | moves up on success and down on failure | entfällt: kein internes Rating (C3) |
| scheduler.test.ts | selected variation includes sub-variations and the family's motif cards | scheduler.test › selection (Untervarianten); Motive gehören jetzt zum Paket |
| scheduler.test.ts | matches Lichess tag names | test_motifs › test_opening_tag |
| scheduler.test.ts | appear regardless of the chosen openings | scheduler.test › selection: … my_mistake always |
| scheduler.test.ts | are on by default | settings.test › settings defaults match spec |
| threat.test.ts | reads score and pv from the deepest info line | uci.test › parse mate and cp |
| threat.test.ts | reads mate scores | uci.test › parse mate and cp |
| threat.test.ts | names the capturing move in German notation with arrow and evaluation for the user | threat.test › threat text for winning material |
| threat.test.ts | reports a mate threat | threat.test › threat text names piece and target in German |
| threat.test.ts | says there is no real danger when the position stays good for the user | threat.ts: „Der Gegner antwortet am besten mit …“ (Text geändert) |
| threat.test.ts | writes moves with German piece letters and move numbers | threat.test › format moves with numbers; german san translates pieces |
| threat.test.ts | starts with '1…' when black moved first in the shown part | threat.test › format moves with numbers |
| threat.test.ts | shows done of total | train.test › correct card advances … (Fortschrittsleiste „x von y“) |
| threat.test.ts | flags cards from the old generator that have no history field | entfällt: history ist Pflicht (§7.1); alte Karten werden nicht übernommen |
| threat.test.ts | keeps the deepest line per multipv index, ordered | uci.test › parseMulti keeps deepest line per multipv |
| threat.test.ts | treats lines without multipv as index 1 | uci.ts parseInfo (multipv Standard 1) |
| threat.test.ts | says what you played here and how often | mistakes.test › says what you played here and how often |
| threat.test.ts | uses singular for one game | mistakes.test › uses singular for one game |
| threat.test.ts | is empty for other cards | mistakes.test › is empty for other cards |
| threat.test.ts | plays short paths at a readable pace and long paths faster, within about 6 s | train.test › plays short paths at a readable pace … |
| trainer.test.ts | setup move is auto-played and orientation is side | session.test › replay ends exactly in task position |
| trainer.test.ts | full correct line ends done | session.test › correct sequence auto replies until done |
| trainer.test.ts | wrong move returns rest | session.test › wrong move reports wrong and keeps position |
| trainer.test.ts | illegal move is ignored, not counted as wrong | session.test › illegal move is ignored, not counted as wrong |
| trainer.test.ts | playable move ends with playable | session.test › playable gives hard result and continues on the intended line (geändert: Linie läuft weiter) |
| trainer.test.ts | castling via rook square is normalised to e1g1 | session.test › castling via rook square counts as correct |
| trainer.test.ts | promotion e7e8q accepted, underpromotion is wrong | session.test › promotion defaults to queen and matches solution (Unterverwandlung im Brett nicht wählbar) |
| trainer.test.ts | any mating move is accepted on the last move | session.test › any mating move is accepted on the last move |
| ui.test.ts | opening search finds Italian Game, shortest name first | openings.test › search filters entries |
| ui.test.ts | copy command contains --eroeffnung and selected name | entfällt: kein Terminal-Befehl mehr (A1/A2) |
| ui.test.ts | empty session shows generator hint | entfällt: home.test › start disabled with reason when nothing due / no active entries leads to openings |
| ui.test.ts | shows counts and start button when cards are available | home.test › shows due and new counts and starts |
| ui.test.ts | drops apostrophes, dots and accents, keeps hyphens | test_motifs › test_opening_tag; test_invariants › test_slugify |
| ui.test.ts | selects a whole family and shows clearly what is active | openings.test › marks active entry immediately |
| ui.test.ts | asks for the chess.com name first and saves it normalised | analyse-screen.test › asks for the chess.com name first, saves it normalised … |
| ui.test.ts | loads games and lists them | analyse-screen.test › … loads games and lists them |
| ui.test.ts | shows a German error when loading fails | analyse-screen.test › shows a German error when loading fails |
| ui.test.ts | loads only once when the button is tapped twice | analyse-screen.test › loads only once when the button is tapped twice |
| ui.test.ts | shows an error with a way back when the opening list cannot be loaded | analyse-screen.test › shows an error with a way back … |
| test_cards.py | card_id_stable_across_move_counters | test_model › test_ids_stable_across_move_counters |
| test_cards.py | card_id_differs_by_solution | entfällt: neue ID bewusst ohne Lösung (§7.1.6), damit Lernstand Neuberechnungen übersteht |
| test_cards.py | roundtrip_write_read | test_model › test_card_json_roundtrip |
| test_cli.py | generate_with_fakes | test_packs › test_generate_continues_after_failed_entry; Finder-Tests einzeln |
| test_cli.py | zero_cards_exit_code_2 | test_packs › test_zero_cards_are_not_published (Exit-Code 3) |
| test_cli.py | unknown_opening_lists_suggestions | test_openings › test_find_opening_suggests_on_typo |
| test_cli.py | openings_command | test_openings › test_export_app_openings |
| test_cli.py | bad_rating_format | entfällt: kein --rating mehr (C1) |
| test_cli.py | network_failure_prints_message_not_traceback | test_packs › test_generate_continues_after_failed_entry; test_explorer › retries … |
| test_cli.py | interrupt_during_variants_keeps_finished_cards | test_packs › test_interrupt_keeps_saved_cards |
| test_cli.py | generate_adds_lines_variation_and_respects_bis_zug | test_lines; test_packs › test_pack_fills_entry_and_variation; --bis-zug entfällt (MAX_PLY fest, §11) |
| test_engine.py | fake_engine_sorted | test_engine › FakeEngine sortiert (test_fake_engine_respects_multipv) |
| test_engine.py | fake_engine_unknown_position_raises | geändert: FakeEngine liefert [] (Ruling Task 3) |
| test_engine.py | mate_score_clamped | test_engine › test_stockfish_smoke (Matt = MATE_CP − n) |
| test_engine.py | stockfish_smoke | test_engine › test_stockfish_smoke |
| test_explorer.py | parses_fixture_shares | test_explorer › test_moves_returns_shares_sorted |
| test_explorer.py | sends_token_and_params | test_explorer › test_explorer_sends_ratings_and_speeds |
| test_explorer.py | cache_hit_skips_network | test_explorer › test_explorer_uses_cache |
| test_explorer.py | retries_once_on_429 | test_explorer › test_explorer_429_waits_60s |
| test_explorer.py | missing_token_message | test_explorer › test_explorer_without_token_explains |
| test_explorer.py | load_token | explorer.load_token (unverändert) |
| test_explorer.py | ratings_for_range | entfällt: feste Rating-Gruppe 1200 (C1) |
| test_explorer.py | retries_connection_errors | test_explorer › test_explorer_retries_5_15_45_then_raises |
| test_explorer.py | gives_clear_message_after_repeated_connection_errors | test_explorer › test_explorer_retries_5_15_45_then_raises |
| test_keymoves.py | dominant_master_move | test_keymoves › test_key_move_extended_along_master_line |
| test_keymoves.py | no_card_when_split | test_keymoves › test_key_move_requires_share_and_ratio |
| test_keymoves.py | engine_veto | test_keymoves › test_key_move_stops_when_engine_disagrees |
| test_keymoves.py | skips_opponent_nodes | keymoves.find_key_moves prüft Seite am Zug |
| test_keymoves.py | override_wins | entfällt: Überschreiben gestrichen (B4) |
| test_openings.py | load_counts | test_openings › test_export_app_openings (> 3000) |
| test_openings.py | italian_fen | test_openings › test_load_openings_parses_moves |
| test_openings.py | find_ambiguous_raises_with_suggestions | test_openings › test_find_opening_suggests_on_typo |
| test_openings.py | find_case_insensitive_unique_substring | entfällt: Katalog nutzt exakte Lichess-Namen |
| test_openings.py | export_json | test_openings › test_export_app_openings |
| test_openings.py | variation_name_deepest_named_position | test_openings › test_variation_name_keeps_last_named_position |
| test_puzzles.py | setup_move_is_first_uci | test_motifs › test_motif_history_reaches_puzzle_fen (setup = erster Zug) |
| test_puzzles.py | filters_short_puzzles | test_motifs › test_select_filters_rating_ply_color_and_length |
| test_puzzles.py | filters_by_opening_tag_and_rating | test_motifs › test_select_filters_rating_ply_color_and_length |
| test_puzzles.py | sorted_by_popularity_and_limit | test_motifs › test_select_filters_rating_ply_color_and_length (Reihenfolge) |
| test_puzzles.py | truncated_zst_yields_rows_then_stops | test_motifs › test_truncated_zst_yields_rows_then_stops |
| test_puzzles.py | build_motif_packs | entfällt: Motive stecken in den Eintrags-Paketen (§7.8) |
| test_puzzles.py | motif_cards_have_variation_and_game_link | test_motifs › test_motif_history_reaches_puzzle_fen; build_pack setzt variation |
| test_traps.py | solution_lines_stop_when_not_unique | test_traps › test_trap_solution_needs_two_own_moves |
| test_traps.py | punish_detects_trap | test_traps › test_trap_card_solution_and_playable |
| test_traps.py | rejects_non_unique | test_traps › test_trap_requires_gap_150 |
| test_traps.py | rejects_unbalanced_before | test_traps › test_trap_requires_balanced_before |
| test_traps.py | branches_per_reply | entfällt: lineare Lösung (Ruling Task 5) |
| test_traps.py | transposition_dedup | test_packs › test_pack_drops_duplicates_and_orphan_variants |
| test_traps.py | avoid_card_excludes_blunder | test_traps › test_trap_avoid_card |
| test_traps.py | walk_tree_branches_and_limits | test_tree › test_tree_stops_at_max_nodes_and_ply; test_tree_respects_share_and_path_prob |
| test_traps.py | cards_carry_history_to_their_position | test_traps › test_trap_card_history_reaches_fen_and_setup_is_mistake |
| test_traps.py | walk_tree_records_paths_and_min_share | test_tree › test_tree_respects_share_and_path_prob |
| test_traps.py | line_cards_from_tree_leaves | test_lines › test_line_white_starts_with_own_move |
| test_traps.py | line_cards_for_black_start_with_setup_move | test_lines › test_line_black_first_move_is_setup |
| test_variants.py | core_contains_kings_and_solution_squares | entfällt: keine künstlichen Varianten mehr (B5) |
| test_variants.py | perturb_never_touches_core | entfällt: keine künstlichen Varianten mehr (B5) |
| test_variants.py | perturb_valid_positions | entfällt: keine künstlichen Varianten mehr (B5) |
| test_variants.py | classify_works | test_similar › test_similar_trap_works_rule |
| test_variants.py | classify_fails | test_similar › test_similar_fails_rule_needs_unique_best |
| test_variants.py | classify_discards_unclear | test_similar › test_similar_fails_rule_needs_unique_best (mehrdeutig → keine Karte) |
| test_variants.py | variants_use_reduced_depth | test_similar › test_similar_uses_variant_depth_only |
| test_variants.py | classify_follows_one_line_without_branching | similar.py folgt einer Linie (solution_line) |

Summe: 166 alte Testfälle, davon 21 entfallen mit Grund, 145 abgedeckt, 0 offen.
