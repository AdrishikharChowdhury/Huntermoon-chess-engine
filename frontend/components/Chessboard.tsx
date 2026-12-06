"use client";

import { useEffect, useRef } from "react";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import Image from "next/image";
import PlayerPanel from "./PlayerPanel";

export default function ChessBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<Api | null>(null);

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;

    groundRef.current = Chessground(el, {
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      orientation: "white",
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
    <div className="w-full max-w-220">
      <PlayerPanel name="Adrishikhar" />

      <div className="aspect-square w-full">
        <div ref={boardRef} className="chessboard" />
      </div>

      <PlayerPanel name="Rishi" />
    </div>
  );
}
