"use client";

import { useEffect, useRef, useState } from "react";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";

export default function ChessBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<Api | null>(null);
  const [change, setChange] = useState<"white" | "black">("white");

  useEffect(() => {
    if (!boardRef.current) return;

    groundRef.current = Chessground(boardRef.current, {
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      orientation: change,
      coordinates: true,
      movable: {
        free: true,
        color: "both",
      },
    });

    return () => {
      groundRef.current?.destroy();
      groundRef.current = null;
    };
  }, []);

  return (
    <div className="w-full max-w-220 aspect-square">
      <section className="p-4">Player 1</section>
      <div ref={boardRef} className="w-full h-full" />
      <section className="p-4">Player 2</section>
    </div>
  );
}
