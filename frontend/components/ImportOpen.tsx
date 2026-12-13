import { ImportOpenProps } from "@/types/types";
import { X } from "lucide-react";
import React from "react";

const ImportOpen = ({
  setImportOpen,
  handlePGNFile,
  importText,
  setImportText,
  setImportError,
  importError,
  importPGN
}: ImportOpenProps) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-rich-black-900/70 p-4"
      onClick={() => setImportOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Import PGN panel"
    >
      <div
        className="w-full max-w-2xl border border-verdigris/40 bg-yinmn-blue-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-2xl font-extrabold text-foreground">
              Import PGN
            </h3>
            <p className="mt-1 text-sm text-oxford-blue-100">
              Upload a .pgn file or paste PGN to replay it on the board.
            </p>
          </div>

          <button
            onClick={() => setImportOpen(false)}
            aria-label="Close import PGN panel"
            title="Close"
            className="flex size-10 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400"
          >
            <X size={20} />
          </button>
        </div>

        <label className="mb-2 block text-sm text-oxford-blue-100">
          Upload a PGN file
        </label>

        <input
          type="file"
          accept=".pgn"
          onChange={handlePGNFile}
          className="mb-4 block w-full text-sm text-foreground file:mr-3 file:cursor-pointer file:border-0 file:bg-oxford-blue file:px-3 file:py-2 file:font-semibold file:text-foreground hover:file:bg-oxford-blue-400"
        />

        <label className="mb-2 block text-sm text-oxford-blue-100">
          Or paste your PGN
        </label>

        <textarea
          value={importText}
          onChange={(e) => {
            setImportText(e.target.value);
            setImportError("");
          }}
          placeholder="Paste your PGN here..."
          className="h-64 w-full resize-none border-b-2 border-l-2 border-verdigris bg-oxford-blue-700 p-4 font-mono text-sm text-foreground outline-none"
        />

        {importError && (
          <p className="mt-3 text-sm text-verdigris-200">{importError}</p>
        )}

        <div className="mt-4 flex items-center justify-end gap-3">
          <button
            onClick={() => setImportOpen(false)}
            className="cursor-pointer border border-yinmn-blue-400 bg-transparent px-4 py-2 text-sm font-semibold text-oxford-blue-100 transition-colors hover:bg-oxford-blue-700 hover:text-foreground"
          >
            Cancel
          </button>

          <button
            onClick={importPGN}
            disabled={!importText.trim()}
            className="cursor-pointer bg-verdigris-600 px-5 py-2 text-sm font-bold text-foreground transition-colors hover:bg-verdigris-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Load Game
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportOpen;
