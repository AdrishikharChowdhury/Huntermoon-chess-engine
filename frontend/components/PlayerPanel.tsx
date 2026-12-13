import { PlayerPanelProps } from "@/types/types";
import Image from "next/image";
import React from "react";

const PlayerPanel = ({
  name,
  color,
  turn,
  check,
  checkmate,
  resultReason,
}: PlayerPanelProps) => {
  const isTurn = turn === color && checkmate === null;
  const isCheck = check === color && checkmate === null;
  const isMated = checkmate === color;
  const isWinner = checkmate !== null && checkmate !== "draw" && checkmate !== color;
  const isDraw = checkmate === "draw";

  const status = isMated
    ? resultReason === "resignation"
      ? "Resigned"
      : "Checkmate"
    : isWinner
      ? "Winner"
      : isDraw
        ? "Draw"
        : isCheck
          ? "Check"
          : isTurn
            ? "Your move"
            : "Waiting";

  const containerClass = isMated
    ? "border-rich-black-300 bg-rich-black-600 text-oxford-blue-100"
    : isWinner
      ? "border-verdigris-400 bg-oxford-blue-700 text-foreground"
      : isCheck
        ? "border-verdigris-300 bg-yinmn-blue-700 text-foreground"
        : isTurn
          ? "border-verdigris-500 bg-oxford-blue-600 text-foreground"
          : "border-yinmn-blue-600 bg-oxford-blue-700 text-oxford-blue-100";

  const badgeClass = isMated
    ? "bg-rich-black-800 text-oxford-blue-200 border-rich-black-300"
    : isWinner
      ? "bg-verdigris-500 text-rich-black-500 border-verdigris-300"
      : isDraw
        ? "bg-yinmn-blue-600 text-foreground border-yinmn-blue-300"
        : isCheck
          ? "bg-verdigris-400 text-rich-black-500 border-verdigris-200"
          : isTurn
            ? "bg-verdigris-600 text-foreground border-verdigris-300"
            : "bg-oxford-blue-800 text-oxford-blue-200 border-yinmn-blue-500";

  const avatarClass = isMated
    ? "ring-rich-black-300 opacity-70"
    : isWinner
      ? "ring-verdigris-400"
      : isCheck
        ? "ring-verdigris-300"
        : isTurn
          ? "ring-verdigris-500"
          : "ring-yinmn-blue-500";

  const turnDotClass = isMated
    ? "bg-rich-black-300"
    : isWinner
      ? "bg-verdigris-300"
      : isCheck
        ? "bg-verdigris-300"
        : isTurn
          ? "bg-verdigris-400"
          : "bg-yinmn-blue-400";

  return (
    <section
      className={`flex items-center justify-between gap-3 border-x-4 px-4 py-3 transition-colors ${containerClass}`}
      aria-label={`${name} player panel`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className={`rounded-md ring-2 ring-offset-2 ring-offset-oxford-blue-700 ${avatarClass}`}>
          <Image
            src={`https://api.dicebear.com/9.x/lorelei/svg?seed=${name}`}
            alt={name}
            width={40}
            height={40}
            unoptimized
            className="size-10 rounded-md bg-rich-black-400"
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`size-2.5 shrink-0 rounded-full ${turnDotClass} ${isTurn || isCheck ? "animate-pulse" : ""}`}
              aria-hidden="true"
            />
            <p className="truncate text-lg font-extrabold sm:text-xl">{name}</p>
          </div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-oxford-blue-200">
            {color}
          </p>
        </div>
      </div>

      <span
        className={`shrink-0 rounded border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide sm:text-xs ${badgeClass}`}
      >
        {status}
      </span>
    </section>
  );
};

export default PlayerPanel;
