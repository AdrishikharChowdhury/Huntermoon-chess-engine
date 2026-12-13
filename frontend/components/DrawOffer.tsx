import { DrawOfferProps } from "@/types/types";
import React from "react";

const DrawOffer = ({
  drawOfferBy,
  wPlayer,
  bPlayer,
  declineDraw,
  acceptDraw,
}: DrawOfferProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-rich-black-900/70 p-4">
      <div
        className="w-full max-w-md border border-verdigris/40 bg-yinmn-blue-900 p-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Draw offer"
      >
        <h3 className="text-2xl font-extrabold text-foreground">
          Draw Offered
        </h3>

        <p className="mt-3 text-sm text-oxford-blue-100">
          {drawOfferBy === "white" ? wPlayer : bPlayer} has offered a draw.
        </p>

        <p className="mt-2 text-sm text-oxford-blue-100">
          {drawOfferBy === "white" ? bPlayer : wPlayer}, do you accept?
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={declineDraw}
            className="border border-yinmn-blue-400 px-4 py-2 text-sm font-semibold text-foreground hover:bg-oxford-blue-700"
          >
            Decline
          </button>

          <button
            onClick={acceptDraw}
            className="bg-verdigris-600 px-4 py-2 text-sm font-bold text-foreground hover:bg-verdigris-500"
          >
            Accept Draw
          </button>
        </div>
      </div>
    </div>
  );
};

export default DrawOffer;
