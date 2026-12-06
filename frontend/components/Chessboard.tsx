"use client";

import { useEffect, useRef, useState } from "react";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import PlayerPanel from "./PlayerPanel";
import { ChessQueen, Hash, RotateCcw, RotateCcwSquare } from "lucide-react";
import { Chess } from "chess.js";
import type { Key } from "@lichess-org/chessground/types";

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export default function ChessBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<Api | null>(null);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [showCoordinates, setShowCoordinates] = useState(true);
  const gameRef = useRef(new Chess());
  const [moveHistory, setMoveHistory] = useState<string[]>([]);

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

              setMoveHistory(gameRef.current.history());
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
      <div className="bg-oxford-blue h-full p-4 mt-4 flex flex-col gap-6 rounded-lg">
        <button
          onClick={() =>
            setOrientation((prev) => (prev === "white" ? "black" : "white"))
          }
          aria-label="Flip Board"
          title="Flip Board"
          className="bg-oxford-blue-800 size-12 flex items-center justify-center rounded-lg"
        >
          <RotateCcwSquare />
        </button>

        <button
          onClick={resetGame}
          aria-label="Reset Orientation"
          title="Reset Orientation"
          className="bg-oxford-blue-800 size-12 flex items-center justify-center rounded-lg"
        >
          <RotateCcw />
        </button>

        <button
          onClick={() => setShowCoordinates((prev) => !prev)}
          aria-label="Toggle Coordinates"
          title="Toggle Coordinates"
          className="bg-oxford-blue-800 size-12 flex items-center justify-center rounded-lg"
        >
          <Hash />
        </button>
      </div>
      <div className="mt-4 h-full max-w-250">
        <h2 className="text-6xl font-extrabold mb-6 flex items-center gap-4">
          <ChessQueen size={60} />
          <p>HunterMoon</p>
        </h2>
        <section className="p-4 bg-yinmn-blue w-150 flex flex-col gap-4 rounded-lg">
          <h3 className="text-4xl font-extrabold">Move History</h3>

          <div className="flex flex-col p-2 gap-4">
            {Array.from(
              { length: Math.ceil(moveHistory.length / 2) },
              (_, index) => (
                <div
                  key={index}
                  className="grid grid-cols-[40px_1fr_1fr] gap-3 bg-yinmn-blue-800 p-4 rounded-lg text-lg"
                >
                  <span>{index + 1}.</span>
                  <span>{moveHistory[index * 2]}</span>
                  <span>{moveHistory[index * 2 + 1] ?? ""}</span>
                </div>
              ),
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
