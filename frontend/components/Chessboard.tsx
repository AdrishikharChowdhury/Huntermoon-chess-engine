"use client";

import { useEffect, useRef, useState } from "react";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import PlayerPanel from "./PlayerPanel";
import {
  ArrowLeft,
  ArrowRight,
  Hash,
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

  const resetGame = () => {
    gameRef.current.reset();
    groundRef.current?.set({
      fen: START_FEN,
    });
    setMoveHistory([]);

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

  const goToPrevious = () => {
    if (viewIndex <= 0) return;

    const newIndex = viewIndex - 1;
    setViewIndex(newIndex);

    groundRef.current?.set({
      fen: positions[newIndex],
      movable: {
        color: undefined,
        dests: new Map(),
      },
    });
  };

  const goToNext = () => {
    if (viewIndex >= positions.length - 1) return;

    const newIndex = viewIndex + 1;
    setViewIndex(newIndex);

    if (newIndex === positions.length - 1) {
      // Return to the actual current game position
      syncBoard();
    } else {
      groundRef.current?.set({
        fen: positions[newIndex],
        movable: {
          color: undefined,
          dests: new Map(),
        },
      });
    }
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

  return (
    <div className="flex w-full items-start gap-4 h-full">
      <div className="w-full max-w-220">
        <PlayerPanel name="Adrishikhar" />

        <div className="aspect-square w-full">
          <div ref={boardRef} className="chessboard" />
        </div>

        <PlayerPanel name="Rishi" />
      </div>
      <div className="h-full mt-4 flex flex-col gap-6">
        <button
          onClick={() =>
            setOrientation((prev) => (prev === "white" ? "black" : "white"))
          }
          aria-label="Flip Board"
          title="Flip Board"
          className="cursor-pointer bg-oxford-blue size-12 flex items-center justify-center"
        >
          <RotateCcwSquare />
        </button>

        <button
          onClick={resetGame}
          aria-label="Reset Orientation"
          title="Reset Orientation"
          className="bg-oxford-blue cursor-pointer size-12 flex items-center justify-center"
        >
          <RotateCcw />
        </button>

        <button
          onClick={() => setShowCoordinates((prev) => !prev)}
          aria-label="Toggle Coordinates"
          title="Toggle Coordinates"
          className="bg-oxford-blue cursor-pointer size-12 flex items-center justify-center"
        >
          <Hash />
        </button>
      </div>
      <div className="mt-6 h-full max-w-250 flex flex-col">
        <MoveHistory moveHistory={moveHistory} />
        {moveHistory.length > 0 && (
          <section className="bg-yinmn-blue-900 p-3 mt-3 flex items-center justify-evenly">
            <button
              className="size-12 flex justify-center items-center cursor-pointer"
              onClick={goToPrevious}
            >
              <ArrowLeft size={40} />
            </button>
            <button className="size-12 flex justify-center items-center cursor-pointer"></button>
            <button
              className="size-12 flex justify-center items-center cursor-pointer"
              onClick={goToNext}
            >
              <ArrowRight size={40} />
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
