"use client";

import { useEffect, useRef, useState } from "react";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import PlayerPanel from "./PlayerPanel";
import { Hash, RotateCcw, RotateCcwSquare } from "lucide-react";

export default function ChessBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<Api | null>(null);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const START_FEN ="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const [showCoordinates, setShowCoordinates] = useState(true);

  useEffect(() => {
    groundRef.current?.set({
      orientation,
      coordinates: showCoordinates,
    });
  }, [orientation, showCoordinates]);

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;

    groundRef.current = Chessground(el, {
      fen: START_FEN,
      orientation: "white",
      coordinates: true,
      movable: {
        free: false,
        color: "both",
      },
    });

    return () => {
      groundRef.current?.destroy();
      groundRef.current = null;
    };
  }, []);

  const resetGame = () => {
    groundRef.current?.set({
      fen: START_FEN,
    });
  
    setOrientation("white");
    setShowCoordinates(true);
  };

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
    </div>
  );
}
