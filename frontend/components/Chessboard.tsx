"use client";

import { useEffect, useRef, useState } from "react";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import PlayerPanel from "./PlayerPanel";
import { ClockFading, Hash, RotateCcw, RotateCcwSquare } from "lucide-react";
import { Chess } from "chess.js";
import type { Key } from "@lichess-org/chessground/types";
import MoveHistory from "./MoveHistory";
import PlaybackSection from "./PlaybackSection";
import type { Square } from "chess.js";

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
  const [checkMate, setCheckmate] = useState<"white" | "black" | "draw" | null>(null);
  const [check,setCheck]=useState<"white" | "black" | null>(null);

  const makeMove = (from: string, to: string, promotion?: string) => {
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
      getGameStatus()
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

    groundRef.current?.set({
      fen: game.fen(),
      turnColor,
      movable: {
        color: game.isGameOver() ? undefined : turnColor,
        dests: game.isGameOver() ? new Map() : getLegalDests(),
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
    syncBoard();
  };

  const changeSpeed = () => {
    const nextIdx = (speedIdx + 1) % speedTimes.length;
    setSpeedIdx(nextIdx);
    setPlaybackSpeed(speedTimes[nextIdx]);
  };

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;

    groundRef.current = Chessground(el, {
      fen: START_FEN,
      orientation: "white",
      coordinates: showCoordinates,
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
    groundRef.current?.set({
      orientation,
      coordinates: showCoordinates,
    });
  }, [orientation, showCoordinates]);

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
    if (viewedGame.isCheckmate()) {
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

    if (isLivePosition) {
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
  }, [viewIndex, positions]);

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-[1560px] flex-col gap-4 overflow-hidden xl:flex-row xl:items-stretch xl:gap-6">
      <div className="flex min-h-0 min-w-0 flex-1 items-start gap-4 xl:items-stretch xl:gap-5">
        <div className="flex h-full min-h-0 w-full min-w-0 max-w-[min(100%,calc(100dvh-12rem))] flex-col justify-center gap-3">
          <PlayerPanel
            name="Adrishikhar"
            color="black"
            turn={turn}
            check={check}
            checkmate={checkMate}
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
            name="Rishi"
            color="white"
            turn={turn}
            check={check}
            checkmate={checkMate}
          />
        </div>

        <div className="flex shrink-0 flex-col gap-4 pt-3">
          <button
            onClick={() =>
              setOrientation((prev) => (prev === "white" ? "black" : "white"))
            }
            aria-label="Flip Board"
            title="Flip Board"
            className="flex size-12 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400"
          >
            <RotateCcwSquare />
          </button>

          <button
            onClick={resetGame}
            aria-label="Reset Game"
            title="Reset Game"
            className="flex size-12 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400"
          >
            <RotateCcw />
          </button>

          <button
            onClick={() => setShowCoordinates((prev) => !prev)}
            aria-label="Toggle Coordinates"
            title="Toggle Coordinates"
            className="flex size-12 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400"
          >
            <Hash />
          </button>

          <button
            onClick={changeSpeed}
            aria-label={`Playback speed ${playbackSpeed}ms`}
            title={`Playback speed ${playbackSpeed}ms`}
            className="flex size-12 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400"
          >
            {!isPlaying ? (
              <ClockFading />
            ) : (
              `${speedTimes[speedTimes.length - speedIdx - 1] / 1000}x`
            )}
          </button>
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
    </div>
  );
}
