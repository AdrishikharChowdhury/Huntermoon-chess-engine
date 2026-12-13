"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import PlayerPanel from "./PlayerPanel";
import {
  FileDown,
  Flag,
  Handshake,
  Hash,
  RotateCcw,
  RotateCcwSquare,
  Share,
  Clock
} from "lucide-react";
import { Chess } from "chess.js";
import type { Key } from "@lichess-org/chessground/types";
import MoveHistory from "./MoveHistory";
import PlaybackSection from "./PlaybackSection";
import type { Square } from "chess.js";
import ImportOpen from "./ImportOpen";
import PGNOpen from "./PGNOpen";
import ActionButton from "./ActionButton";
import SpeedDuration from "./SpeedDuration";
import DrawOffer from "./DrawOffer";
import ResignConfirm from "./ResignConfirm";
import TimeControlPanel from "./TimeControlPanel";
import { TIME_CONTROLS } from "@/lib/constants";
import { TimeControl } from "@/types/types";

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export default function ChessBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<Api | null>(null);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [showCoordinates, setShowCoordinates] = useState(true);
  const gameRef = useRef(new Chess());
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [positions, setPositions] = useState<string[]>([START_FEN]);
  const [viewIndex, setViewIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(500);
  const speedTimes = [2000, 1000, 500, 250];
  const [speedIdx, setSpeedIdx] = useState(2);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const [turn, setTurn] = useState<"white" | "black">("white");
  const [checkMate, setCheckmate] = useState<"white" | "black" | "draw" | null>(
    null,
  );
  const [check, setCheck] = useState<"white" | "black" | null>(null);
  const [pgnOpen, setPgnOpen] = useState(false);
  const [pgnText, setPgnText] = useState("");
  const [copied, setCopied] = useState(false);
  const [wPlayer, setWPlayer] = useState("Kiyotaka");
  const [bPlayer, setBPlayer] = useState("Lelouch");
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const [isImportedGame, setIsImportedGame] = useState(false);
  const [drawOfferBy, setDrawOfferBy] = useState<"white" | "black" | null>(
    null,
  );
  const [agreedDraw, setAgreedDraw] = useState(false);
  const [resignedBy, setResignedBy] = useState<"white" | "black" | null>(null);
  const [resignConfirmOpen, setResignConfirmOpen] = useState(false);
  const [timeControlOpen, setTimeControlOpen] = useState(false);
  const [selectedTimeControl, setSelectedTimeControl] =
    useState<TimeControl>(TIME_CONTROLS[5]);
  
  const resignedByRef = useRef<"white" | "black" | null>(null);
  const drawOfferByRef = useRef<"white" | "black" | null>(null);
  const agreedDrawRef = useRef(false);
  const positionsRef = useRef(positions);
  const viewIndexRef = useRef(viewIndex);
  const isImportedGameRef = useRef(isImportedGame);

  const isGameOver = useMemo(() => {
    const game = new Chess(positions[positions.length - 1]);
  
    return (
      resignedBy !== null ||
      agreedDraw ||
      game.isGameOver()
    );
  }, [positions, resignedBy, agreedDraw]);

  const canOfferDraw =
    !isGameOver && drawOfferBy === null && viewIndex === positions.length - 1;

  const handleDraw = () => {
    if (!canOfferDraw || drawOfferByRef.current !== null) {
      return;
    }

    const offeringSide = gameRef.current.turn() === "w" ? "white" : "black";

    drawOfferByRef.current = offeringSide;
    setDrawOfferBy(offeringSide);

    // Pause board moves while the opponent responds.
    groundRef.current?.set({
      movable: {
        color: undefined,
        dests: new Map(),
      },
    });
  };

  const acceptDraw = () => {
    if (!drawOfferByRef.current) return;

    drawOfferByRef.current = null;
    agreedDrawRef.current = true;

    setDrawOfferBy(null);
    setAgreedDraw(true);
    setCheckmate("draw");
    setCheck(null);

    groundRef.current?.set({
      movable: {
        color: undefined,
        dests: new Map(),
      },
    });
  };

  const declineDraw = () => {
    if (!drawOfferByRef.current) return;

    drawOfferByRef.current = null;
    setDrawOfferBy(null);

    syncBoard();
  };

  const importPGN = () => {
    try {
      const importedGame = new Chess();

      importedGame.loadPgn(importText);

      const moves = importedGame.history({ verbose: true });

      const initialFen =
        moves.length > 0 ? moves[0].before : importedGame.fen();
      const importedPositions = [
        initialFen,
        ...moves.map((move) => move.after),
      ];
      const headers = importedGame.getHeaders();

      // Stop any existing playback
      setIsPlaying(false);

      // Imported replays never inherit a result from the live game.
      drawOfferByRef.current = null;
      agreedDrawRef.current = false;
      resignedByRef.current = null;
      setDrawOfferBy(null);
      setAgreedDraw(false);
      setResignedBy(null);

      // Preserve the live game in gameRef.
      // Only update the displayed playback data.
      setIsImportedGame(true);
      setMoveHistory(importedGame.history());
      setPositions(importedPositions);
      setViewIndex(0);

      setWPlayer(headers.White || "White");
      setBPlayer(headers.Black || "Black");
      setTurn(importedGame.turn() === "w" ? "white" : "black");
      setCheck(null);
      setCheckmate(null);
      setPendingPromotion(null);

      setImportOpen(false);
      setImportError("");

      // Automatically start replay from the beginning
      setIsPlaying(importedPositions.length > 1);
    } catch (error) {
      setImportError(
        error instanceof Error ? error.message : "Invalid PGN file",
      );
    }
  };

  const getPGNResult = () => {
    if (agreedDrawRef.current) return "1/2-1/2";
  
    if (resignedByRef.current === "white") return "0-1";
    if (resignedByRef.current === "black") return "1-0";
  
    const game = gameRef.current;
  
    if (game.isCheckmate()) {
      return game.turn() === "w" ? "0-1" : "1-0";
    }
  
    if (game.isDraw()) return "1/2-1/2";
  
    return "*";
  };

  const getResultReason = (): "checkmate" | "resignation" | "draw" | null => {
    if (resignedBy) return "resignation";
    if (checkMate === "draw") return "draw";
    if (checkMate) return "checkmate";
    return null;
  };

  const generatePGN = () => {
    gameRef.current.header(
      "Event",
      "HunterMoon Game",
      "Site",
      "HunterMoon",
      "Date",
      new Date().toISOString().slice(0, 10).replaceAll("-", "."),
      "White",
      wPlayer,
      "Black",
      bPlayer,
      "Result",
      getPGNResult(),
    );

    return gameRef.current.pgn({
      maxWidth: 80,
      newline: "\n",
    });
  };

  const openPgnPanel = () => {
    setPgnText(generatePGN());
    setCopied(false);
    setPgnOpen(true);
  };

  const copyPgn = async () => {
    try {
      await navigator.clipboard.writeText(pgnText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const downloadPGN = () => {
    const pgn = generatePGN();

    const blob = new Blob([pgn], {
      type: "application/x-chess-pgn",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "huntermoon-game.pgn";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handlePGNFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pgn")) {
      setImportError("Please select a .pgn file.");
      return;
    }

    const text = await file.text();

    setImportText(text);
    setImportError("");
  };

  const makeMove = (from: string, to: string, promotion?: string) => {
    if (
      resignedByRef.current !== null ||
      agreedDrawRef.current ||
      drawOfferByRef.current !== null ||
      gameRef.current.isGameOver()
    ) {
      return;
    }
    if (isImportedGame) return;
    try {
      gameRef.current.move({
        from: from as Square,
        to: to as Square,
        ...(promotion ? { promotion } : {}),
      });

      // Update move history
      setMoveHistory(gameRef.current.history());

      // Save the new position and move the timeline to its end
      const newFen = gameRef.current.fen();

      setPositions((prev) => {
        const updated = [...prev, newFen];
        setViewIndex(updated.length - 1);
        return updated;
      });

      // Clear promotion selection
      setPendingPromotion(null);
      getGameStatus();
      // Restore legal moves on the board
      syncBoard();
    } catch (error) {
      console.error("Move failed:", error);
      setPendingPromotion(null);
      syncBoard();
    }
  };

  const resetGame = () => {
    gameRef.current.reset();

    // Stop playback and clear any pending promotion
    setIsPlaying(false);
    setPendingPromotion(null);
    setIsImportedGame(false);
    setWPlayer("Kiyotaka");
    setBPlayer("Lelouch");

    groundRef.current?.set({
      fen: START_FEN,
    });

    setMoveHistory([]);
    setPositions([START_FEN]);
    setViewIndex(0);
    setTurn("white");
    setCheck(null);
    setCheckmate(null);

    syncBoard();
    setOrientation("white");
    setShowCoordinates(true);
    drawOfferByRef.current = null;
    agreedDrawRef.current = false;
    resignedByRef.current = null;

    setDrawOfferBy(null);
    setAgreedDraw(false);
    setResignedBy(null);
  };

  const getGameStatus = () => {
    const game = gameRef.current;
    const nextTurn = game.turn() === "w" ? "white" : "black";

    if (game.isCheckmate()) {
      // The side whose turn it is has been checkmated.
      setCheckmate(nextTurn);
      setCheck(nextTurn);
      setTurn(nextTurn);
      return;
    }

    if (game.isStalemate() || game.isDraw()) {
      setCheckmate("draw");
      setCheck(null);
      setTurn(nextTurn);
      return;
    }

    if (game.isCheck()) {
      setCheck(nextTurn);
    } else {
      setCheck(null);
    }

    setCheckmate(null);
    setTurn(nextTurn);
  };

  const getLegalDests = () => {
    const dests = new Map<Key, Key[]>();

    const moves = gameRef.current.moves({
      verbose: true,
    });

    moves.forEach((move) => {
      const from = move.from as Key;
      const to = move.to as Key;

      const destinations = dests.get(from) ?? [];
      destinations.push(to);

      dests.set(from, destinations);
    });

    return dests;
  };

  const syncBoard = () => {
    const game = gameRef.current;
    const turnColor = game.turn() === "w" ? "white" : "black";

    const isLocked =
      game.isGameOver() ||
      resignedByRef.current !== null ||
      agreedDrawRef.current ||
      drawOfferByRef.current !== null;

    groundRef.current?.set({
      fen: game.fen(),
      turnColor,
      movable: {
        color: isLocked ? undefined : turnColor,
        dests: isLocked ? new Map() : getLegalDests(),
      },
    });
  };

  const togglePlayback = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    // Restart playback if already at the end
    if (viewIndex >= positions.length - 1) {
      setViewIndex(0);
    }

    setIsPlaying(true);
  };

  const goToPrevious = () => {
    setIsPlaying(false);
    setViewIndex((prev) => Math.max(0, prev - 1));
  };

  const goToNext = () => {
    setIsPlaying(false);
    setViewIndex((prev) => Math.min(positions.length - 1, prev + 1));
  };

  const goToStart = () => {
    setIsPlaying(false);
    if (viewIndex === 0) return;
    setViewIndex(0);
    groundRef.current?.set({
      fen: positions[0],
      movable: {
        color: undefined,
        dests: new Map(),
      },
    });
  };

  const goToEnd = () => {
    setIsPlaying(false);
    if (viewIndex >= positions.length - 1) return;
    setViewIndex(positions.length - 1);
  };

  const changeSpeed = () => {
    const nextIdx = (speedIdx + 1) % speedTimes.length;
    setSpeedIdx(nextIdx);
    setPlaybackSpeed(speedTimes[nextIdx]);
  };

  const handleOrientation = () => {
    setOrientation((prev) => (prev === "white" ? "black" : "white"));
  };

  const handleCoordinates = () => {
    setShowCoordinates((prev) => !prev);
  };

  const handleImport = () => {
    setImportText("");
    setImportError("");
    setImportOpen(true);
  };

  const requestResign = () => {
    if (
      isGameOver ||
      resignedByRef.current !== null ||
      viewIndex !== positions.length - 1
    ) {
      return;
    }

    setResignConfirmOpen(true);
  };

  const cancelResign = () => {
    setResignConfirmOpen(false);
  };

  const confirmResign = () => {
    setResignConfirmOpen(false);

    if (
      isGameOver ||
      resignedByRef.current !== null ||
      viewIndex !== positions.length - 1
    ) {
      return;
    }

    const player = gameRef.current.turn() === "w" ? "white" : "black";

    resignedByRef.current = player;
    setResignedBy(player);

    // A resignation supersedes any pending draw offer.
    drawOfferByRef.current = null;
    setDrawOfferBy(null);

    setCheckmate(player);
    setCheck(null);
    setIsPlaying(false);
    setPendingPromotion(null);

    groundRef.current?.set({
      movable: {
        color: undefined,
        dests: new Map(),
      },
    });
  };

  const canChangeTimeControl =
    !isImportedGame &&
    moveHistory.length === 0 &&
    !isGameOver;

  const handleTimeControl = () => {
    if (!canChangeTimeControl) return;
    setTimeControlOpen(true);
  };

  const selectTimeControl = (control: TimeControl) => {
    if (!canChangeTimeControl) return;
    setSelectedTimeControl(control);
    setTimeControlOpen(false);
  };

  useEffect(() => {
    positionsRef.current = positions;
  }, [positions]);

  useEffect(() => {
    viewIndexRef.current = viewIndex;
  }, [viewIndex]);

  useEffect(() => {
    isImportedGameRef.current = isImportedGame;
  }, [isImportedGame]);

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;

    groundRef.current = Chessground(el, {
      fen: START_FEN,
      orientation: "white",
      coordinates: showCoordinates,
      coordinatesOnSquares: false,
      movable: {
        free: false,
        color: "white",
        dests: getLegalDests(),

        events: {
          after: (orig, dest) => {
            // Identify the piece that was moved
            const piece = gameRef.current.get(orig as Square);

            // Check whether a pawn has reached its promotion rank
            const isPromotion =
              piece?.type === "p" && (dest[1] === "8" || dest[1] === "1");

            if (isPromotion) {
              // Wait for the user to choose a promotion piece
              setPendingPromotion({
                from: orig,
                to: dest,
              });

              // Restore the actual game position
              syncBoard();

              // Prevent another move before promotion is selected
              groundRef.current?.set({
                movable: {
                  color: undefined,
                  dests: new Map(),
                },
              });

              return;
            }

            // Handle ordinary moves through the shared function
            makeMove(orig, dest);
          },
        },
      },
    });

    return () => {
      groundRef.current?.destroy();
      groundRef.current = null;
    };
  }, []);

  useEffect(() => {
    const ground = groundRef.current;
    const el = boardRef.current;
    if (!ground || !el) return;

    // Chessground renders coordinate DOM only at wrap time, so rebuild when toggling.
    const currentPositions = positionsRef.current;
    const currentViewIndex = viewIndexRef.current;
    const imported = isImportedGameRef.current;
    const currentFen = currentPositions[currentViewIndex] ?? START_FEN;
    const viewedGame = new Chess(currentFen);
    const viewedTurn = viewedGame.turn() === "w" ? "white" : "black";
    const isLivePosition =
      !imported && currentViewIndex === currentPositions.length - 1;
    const isLocked =
      resignedByRef.current !== null ||
      agreedDrawRef.current ||
      drawOfferByRef.current !== null ||
      viewedGame.isGameOver();
    const canMove = isLivePosition && !isLocked;

    ground.destroy();
    groundRef.current = Chessground(el, {
      fen: currentFen,
      orientation,
      coordinates: showCoordinates,
      coordinatesOnSquares: false,
      turnColor: viewedTurn,
      movable: {
        free: false,
        color: canMove ? viewedTurn : undefined,
        dests: canMove ? getLegalDests() : new Map(),
        events: {
          after: (orig, dest) => {
            const piece = gameRef.current.get(orig as Square);
            const isPromotion =
              piece?.type === "p" && (dest[1] === "8" || dest[1] === "1");

            if (isPromotion) {
              setPendingPromotion({ from: orig, to: dest });
              syncBoard();
              groundRef.current?.set({
                movable: { color: undefined, dests: new Map() },
              });
              return;
            }

            makeMove(orig, dest);
          },
        },
      },
    });
  }, [orientation, showCoordinates]);

  useEffect(() => {
    if (!pgnOpen && !importOpen && !resignConfirmOpen && !timeControlOpen)
      return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPgnOpen(false);
        setImportOpen(false);
        // Escape cancels the resignation confirmation.
        setResignConfirmOpen(false);
        setTimeControlOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pgnOpen, importOpen, resignConfirmOpen, timeControlOpen]);

  useEffect(() => {
    if (!isPlaying) return;

    // Stop automatically at the latest position
    if (viewIndex >= positions.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setViewIndex((prev) => prev + 1);
    }, playbackSpeed);

    return () => window.clearTimeout(timer);
  }, [isPlaying, viewIndex, positions.length, playbackSpeed]);

  useEffect(() => {
    if (!groundRef.current) return;

    const isLivePosition = viewIndex === positions.length - 1;

    // Show status for the position currently being viewed.
    const viewedGame = new Chess(positions[viewIndex]);
    const viewedTurn = viewedGame.turn() === "w" ? "white" : "black";
    if (resignedBy) {
      // A resignation ends the game regardless of the position being reviewed.
      setCheckmate(resignedBy);
      setCheck(null);
    } else if (viewedGame.isCheckmate()) {
      setCheckmate(viewedTurn);
      setCheck(viewedTurn);
    } else if (viewedGame.isStalemate() || viewedGame.isDraw()) {
      setCheckmate("draw");
      setCheck(null);
    } else if (viewedGame.isCheck()) {
      setCheckmate(null);
      setCheck(viewedTurn);
    } else {
      setCheckmate(null);
      setCheck(null);
    }
    setTurn(viewedTurn);

    if (isImportedGame) {
      groundRef.current.set({
        fen: positions[viewIndex],
        turnColor: viewedTurn,
        movable: {
          color: undefined,
          dests: new Map(),
        },
      });
    } else if (isLivePosition) {
      syncBoard();
    } else {
      groundRef.current.set({
        fen: positions[viewIndex],
        turnColor: viewedTurn,
        movable: {
          color: undefined,
          dests: new Map(),
        },
      });
    }
  }, [viewIndex, positions, isImportedGame, resignedBy]);

  // Panels follow the board: the top panel always belongs to the side on top.
  const topColor: "white" | "black" =
    orientation === "white" ? "black" : "white";
  const bottomColor: "white" | "black" =
    orientation === "white" ? "white" : "black";
  const playerName = (color: "white" | "black") =>
    color === "white" ? wPlayer : bPlayer;

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-[1560px] flex-col gap-4 overflow-hidden xl:flex-row xl:items-stretch xl:gap-6">
      <div className="flex min-h-0 min-w-0 flex-1 items-start gap-4 xl:items-stretch xl:gap-5">
        <div className="flex h-full min-h-0 w-full min-w-0 max-w-[min(100%,calc(100dvh-12rem))] flex-col justify-center gap-3">
          <PlayerPanel
            name={playerName(topColor)}
            color={topColor}
            turn={turn}
            check={check}
            checkmate={checkMate}
            resultReason={getResultReason()}
          />

          <div className="relative aspect-square w-full shrink-0">
            <div ref={boardRef} className="chessboard" />
            {pendingPromotion && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-rich-black-900/60">
                <div className="flex gap-3 rounded-lg border border-verdigris/40 bg-oxford-blue p-4 shadow-xl">
                  {(["q", "r", "b", "n"] as const).map((piece) => (
                    <button
                      key={piece}
                      onClick={() =>
                        makeMove(
                          pendingPromotion.from,
                          pendingPromotion.to,
                          piece,
                        )
                      }
                      className="cursor-pointer rounded-lg bg-oxford-blue-700 px-4 py-3 text-sm font-bold text-foreground transition-colors hover:bg-verdigris-700"
                    >
                      {
                        {
                          q: "Queen",
                          r: "Rook",
                          b: "Bishop",
                          n: "Knight",
                        }[piece]
                      }
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <PlayerPanel
            name={playerName(bottomColor)}
            color={bottomColor}
            turn={turn}
            check={check}
            checkmate={checkMate}
            resultReason={getResultReason()}
          />
        </div>

        <div className="flex shrink-0 flex-col justify-between pt-3">
          <section className="flex shrink-0 flex-col gap-4">
            {!isImportedGame && (
              <ActionButton
                handleOnClick={handleTimeControl}
                title={`Time Control: ${selectedTimeControl.label}`}
                icon={<Clock />}
                classNameString={null}
                disabled={!canChangeTimeControl}
              />
            )}
            <ActionButton
              handleOnClick={handleOrientation}
              title="Flip Board"
              icon={<RotateCcwSquare />}
              classNameString={null}
            />
            <ActionButton
              handleOnClick={resetGame}
              title="Reset Game"
              icon={<RotateCcw />}
              classNameString={null}
            />
            <ActionButton
              handleOnClick={handleCoordinates}
              title={showCoordinates ? "Hide Coordinates" : "Show Coordinates"}
              icon={<Hash />}
              classNameString={`flex size-12 cursor-pointer items-center justify-center transition-colors ${
                showCoordinates
                  ? "bg-verdigris-600 text-foreground hover:bg-verdigris-500"
                  : "bg-oxford-blue text-oxford-blue-200 hover:bg-oxford-blue-400 hover:text-foreground"
              }`}
            />

            <ActionButton
              handleOnClick={changeSpeed}
              title={`Playback speed ${playbackSpeed}ms`}
              icon={
                <SpeedDuration
                  isPlaying={isPlaying}
                  speed={speedTimes[speedTimes.length - speedIdx - 1]}
                />
              }
              classNameString={null}
            />

            <ActionButton
              handleOnClick={handleImport}
              title="Import PGN"
              icon={<FileDown />}
              classNameString={null}
            />

            {isGameOver && !isImportedGame && (
              <ActionButton
                handleOnClick={openPgnPanel}
                title="Share as PGN"
                icon={<Share />}
                classNameString={null}
              />
            )}
          </section>
          <section className="flex shrink-0 flex-col gap-4">
            <ActionButton
              handleOnClick={handleDraw}
              title={drawOfferBy ? "Draw offer pending" : "Offer Draw"}
              icon={<Handshake />}
              classNameString={null}
              disabled={!canOfferDraw}
            />

            <ActionButton
              handleOnClick={requestResign}
              title={resignedBy ? "Game resigned" : "Resign Game"}
              icon={<Flag />}
              classNameString={null}
              disabled={isGameOver || viewIndex !== positions.length - 1}
            />
          </section>
        </div>
      </div>

      <div className="flex min-h-0 w-full min-w-0 flex-col gap-3 overflow-hidden xl:w-115 xl:self-stretch 2xl:w-125">
        <MoveHistory moveHistory={moveHistory} />
        {moveHistory.length > 0 && (
          <PlaybackSection
            length={positions.length}
            viewIndex={viewIndex}
            goToStart={goToStart}
            goToPrevious={goToPrevious}
            togglePlayback={togglePlayback}
            isPlaying={isPlaying}
            goToNext={goToNext}
            goToEnd={goToEnd}
          />
        )}
      </div>

      {importOpen && (
        <ImportOpen
          setImportOpen={setImportOpen}
          handlePGNFile={handlePGNFile}
          importText={importText}
          setImportText={setImportText}
          setImportError={setImportError}
          importError={importError}
          importPGN={importPGN}
        />
      )}

      {pgnOpen && (
        <PGNOpen
          setPgnOpen={setPgnOpen}
          pgnText={pgnText}
          downloadPGN={downloadPGN}
          copyPgn={copyPgn}
          copied={copied}
        />
      )}

      {drawOfferBy && (
        <DrawOffer
          acceptDraw={acceptDraw}
          declineDraw={declineDraw}
          bPlayer={bPlayer}
          wPlayer={wPlayer}
          drawOfferBy={drawOfferBy}
        />
      )}

      {resignConfirmOpen && (
        <ResignConfirm
          resigningPlayer={turn}
          wPlayer={wPlayer}
          bPlayer={bPlayer}
          cancelResign={cancelResign}
          confirmResign={confirmResign}
        />
      )}

      {timeControlOpen && (
        <TimeControlPanel
          selectedTimeControl={selectedTimeControl}
          canChangeTimeControl={canChangeTimeControl}
          selectTimeControl={selectTimeControl}
          closeTimeControl={() => setTimeControlOpen(false)}
        />
      )}
    </div>
  );
}
