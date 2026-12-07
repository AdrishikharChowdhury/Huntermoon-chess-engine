import { MoveHistoryProps } from "@/types/types";
import { ChessQueen } from "lucide-react";
import React from "react";

const MoveHistory = ({ moveHistory }: MoveHistoryProps) => {
  return (
    <div className="mt-6 h-full max-w-250">
      <section className="flex flex-col mb-6 gap-4">
        <h1 className="text-6xl font-extrabold flex items-center gap-4 border-b-2 pb-4 pr-6 pl-4 border-l-2 border-verdigris">
          <ChessQueen size={60} />
          <p>HunterMoon</p>
        </h1>
        <p className="ml-3 text-oxford-blue-100 font-extralight text-lg pb-2 pr-6 pl-4 border-b-2 border-l-2 border-verdigris">
          A chess engine made by an enthusiast
        </p>
      </section>
      {moveHistory.length > 0 && (
        <section className="p-4 bg-yinmn-blue w-150 flex flex-col gap-4 border-b-2 border-l-2 border-verdigris">
          <h3 className="text-4xl font-extrabold">Move History</h3>

          <div className="flex flex-col p-2">
            <p className="ml-2 mb-2 grid grid-cols-[40px_1fr_1fr] gap-3 text-lg font-extrabold">
              <span>No.</span>
              <span>White</span>
              <span>Black</span>
            </p>
            <section className="h-160 overflow-y-scroll" >
              {Array.from(
                { length: Math.ceil(moveHistory.length / 2) },
                (_, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[40px_1fr_1fr] gap-3 p-3 border-r-2 border-l-2 border-verdigris text-sm bg-oxford-blue"
                  >
                    <span>{index + 1}.</span>
                    <span>{moveHistory[index * 2]}</span>
                    <span>{moveHistory[index * 2 + 1] ?? ""}</span>
                  </div>
                ),
              )}
            </section>
          </div>
        </section>
      )}
    </div>
  );
};

export default MoveHistory;
