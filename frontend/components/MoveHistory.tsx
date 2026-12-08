import { MoveHistoryProps } from "@/types/types";
import { ChessQueen } from "lucide-react";
import React from "react";

const MoveHistory = ({ moveHistory }: MoveHistoryProps) => {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <section className="mb-3 flex shrink-0 flex-col gap-2">
        <h1 className="flex items-center gap-3 border-b-2 border-l-2 border-verdigris pb-2 pl-4 pr-4 text-3xl font-extrabold sm:text-4xl xl:text-5xl">
          <ChessQueen className="size-10 shrink-0 sm:size-12" />
          <p>HunterMoon</p>
        </h1>
        <p className="border-b-2 border-l-2 border-verdigris pb-2 pl-4 pr-4 text-sm font-extralight text-oxford-blue-100 sm:text-base">
          A chess engine made by an enthusiast
        </p>
      </section>

      {moveHistory.length > 0 ? (
        <section className="flex min-h-0 flex-1 flex-col gap-3 border-b-2 border-l-2 border-verdigris bg-yinmn-blue-900 p-4">
          <h3 className="text-2xl font-extrabold sm:text-3xl">Move History</h3>

          <div className="flex min-h-0 flex-1 flex-col">
            <p className="mb-2 grid grid-cols-[40px_1fr_1fr] gap-3 px-3 text-sm font-extrabold sm:text-base">
              <span>No.</span>
              <span>White</span>
              <span>Black</span>
            </p>
            <div className="min-h-0 flex-1 overflow-y-scroll overscroll-contain pr-1">
              {Array.from(
                { length: Math.ceil(moveHistory.length / 2) },
                (_, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[40px_1fr_1fr] gap-3 border-l-2 border-r-2 border-verdigris bg-oxford-blue p-3 text-sm"
                  >
                    <span>{index + 1}.</span>
                    <span>{moveHistory[index * 2]}</span>
                    <span>{moveHistory[index * 2 + 1] ?? ""}</span>
                  </div>
                ),
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="flex min-h-0 flex-1 items-center justify-center border-b-2 border-l-2 border-verdigris bg-yinmn-blue-900 p-6 text-center text-oxford-blue-100">
          <p className="text-lg">Make your first move</p>
        </section>
      )}
    </div>
  );
};

export default MoveHistory;
