"use client";

import { useEffect, useRef, useState } from "react";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import PlayerPanel from "./PlayerPanel";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Hash,
  Pause,
  Play,
  RotateCcw,
  RotateCcwSquare,
} from "lucide-react";
import { Chess } from "chess.js";
import type { Key } from "@lichess-org/chessground/types";
import MoveHistory from "./MoveHistory";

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

  const resetGame = () => {
    gameRef.current.reset();
    groundRef.current?.set({
      fen: START_FEN,
    });
    setMoveHistory([]);
    setPositions([START_FEN]);
    setViewIndex(0);

    syncBoard();
    setOrientation("white");
    setShowCoordinates(true);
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
    const turnColor = gameRef.current.turn() === "w" ? "white" : "black";

    groundRef.current?.set({
      fen: gameRef.current.fen(),
      turnColor,
      movable: {
        color: turnColor,
        dests: getLegalDests(),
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
            try {
              gameRef.current.move({
                from: orig,
                to: dest,
              });

              const newFen = gameRef.current.fen();

              setMoveHistory(gameRef.current.history());

              setPositions((prev) => {
                const updated = [...prev, newFen];
                setViewIndex(updated.length - 1);
                return updated;
              });

              syncBoard();
            } catch {
              // Restore the board if a move is rejected
              syncBoard();
            }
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

    if (isLivePosition) {
      syncBoard();
    } else {
      groundRef.current.set({
        fen: positions[viewIndex],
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
          <PlayerPanel name="Adrishikhar" />

          <div className="aspect-square w-full shrink-0">
            <div ref={boardRef} className="chessboard" />
          </div>

          <PlayerPanel name="Rishi" />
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
        </div>
      </div>

      <div className="flex min-h-0 w-full min-w-0 flex-col gap-3 overflow-hidden xl:w-115 xl:self-stretch 2xl:w-125">
        <MoveHistory moveHistory={moveHistory} />
        {moveHistory.length > 0 && (
          <section className="flex items-center justify-evenly p-3">
            <button
              className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-yinmn-blue-900"
              onClick={goToStart}
              disabled={viewIndex <= 0}
              aria-label="First move"
              title="First move"
            >
              <ChevronsLeft size={36} />
            </button>
            <button
              className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-yinmn-blue-900"
              onClick={goToPrevious}
              disabled={viewIndex <= 0}
              aria-label="Previous move"
              title="Previous move"
            >
              <ChevronLeft size={36} />
            </button>
            <button
              className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-verdigris-700"
              onClick={togglePlayback}
              aria-label="Play/Pause"
              title="Play/Pause"
            >
              {!isPlaying ? <Play /> : <Pause />}
            </button>
            <button
              className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-yinmn-blue-900"
              onClick={goToNext}
              disabled={viewIndex >= positions.length - 1}
              aria-label="Next move"
              title="Next move"
            >
              <ChevronRight size={36} />
            </button>
            <button
              className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-yinmn-blue-900"
              onClick={goToEnd}
              disabled={viewIndex >= positions.length - 1}
              aria-label="Last move"
              title="Last move"
            >
              <ChevronsRight size={36} />
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
