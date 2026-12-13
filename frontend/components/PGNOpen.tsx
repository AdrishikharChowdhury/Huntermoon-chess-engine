import { PGNOpenProps } from "@/types/types";
import { Check, Copy, Download, X } from "lucide-react";
import React from "react";

const PGNOpen = ({
  setPgnOpen,
  pgnText,
  downloadPGN,
  copyPgn,
  copied,
}: PGNOpenProps) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-rich-black-900/70 p-4"
      onClick={() => setPgnOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="PGN panel"
    >
      <div
        className="w-full max-w-2xl border border-verdigris/40 bg-yinmn-blue-900 p-4 shadow-2xl sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-2xl font-extrabold text-foreground">
              Game PGN
            </h3>
            <p className="mt-1 text-sm text-oxford-blue-100">
              Copy and share this game record.
            </p>
          </div>
          <button
            onClick={() => setPgnOpen(false)}
            aria-label="Close PGN panel"
            title="Close"
            className="flex size-10 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400"
          >
            <X size={20} />
          </button>
        </div>

        <textarea
          readOnly
          value={pgnText}
          aria-label="PGN text"
          className="h-72 w-full resize-none border-b-2 border-l-2 border-verdigris bg-oxford-blue-700 p-4 font-mono text-sm text-foreground outline-none"
        />

        <div className="mt-4 flex items-center justify-end gap-3">
          <button
            onClick={() => setPgnOpen(false)}
            className="cursor-pointer border border-yinmn-blue-400 bg-transparent px-4 py-2 text-sm font-semibold text-oxford-blue-100 transition-colors hover:bg-oxford-blue-700 hover:text-foreground"
          >
            Close
          </button>
          <button
            onClick={downloadPGN}
            className="flex cursor-pointer items-center gap-2 border border-verdigris-500/60 bg-oxford-blue-700 px-4 py-2 text-sm font-bold text-foreground transition-colors hover:bg-oxford-blue-500"
          >
            <Download size={16} />
            Export PGN
          </button>
          <button
            onClick={copyPgn}
            className="flex cursor-pointer items-center gap-2 bg-verdigris-600 px-4 py-2 text-sm font-bold text-foreground transition-colors hover:bg-verdigris-500"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy PGN"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PGNOpen;
