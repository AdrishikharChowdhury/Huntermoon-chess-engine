import { ResignConfirmProps } from "@/types/types";
import React from "react";

const ResignConfirm = ({
  resigningPlayer,
  wPlayer,
  bPlayer,
  cancelResign,
  confirmResign,
}: ResignConfirmProps) => {
  const resigningName = resigningPlayer === "white" ? wPlayer : bPlayer;
  const winningName = resigningPlayer === "white" ? bPlayer : wPlayer;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-rich-black-900/70 p-4">
      <div
        className="w-full max-w-md border border-verdigris/40 bg-yinmn-blue-900 p-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Resign confirmation"
      >
        <h3 className="text-2xl font-extrabold text-foreground">
          Resign Game?
        </h3>

        <p className="mt-3 text-sm text-oxford-blue-100">
          {resigningName}, you are about to resign this game.
        </p>

        <p className="mt-2 text-sm text-oxford-blue-100">
          {winningName} will be declared the winner. This cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={cancelResign}
            className="cursor-pointer border border-yinmn-blue-400 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-oxford-blue-700"
          >
            Keep Playing
          </button>

          <button
            onClick={confirmResign}
            className="cursor-pointer border border-rich-black-300 bg-rich-black-600 px-4 py-2 text-sm font-bold text-foreground transition-colors hover:bg-rich-black-700"
          >
            Resign
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResignConfirm;
