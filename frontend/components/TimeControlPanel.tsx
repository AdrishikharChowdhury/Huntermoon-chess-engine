import { TIME_CONTROLS } from "@/lib/constants";
import { TimeControlPanelProps, TimeControl } from "@/types/types";
import React from "react";

const getCategory = (control: TimeControl) => {
  if (control.initialTime < 180) return "Bullet";
  if (control.initialTime < 600) return "Blitz";
  if (control.initialTime < 1800) return "Rapid";
  return "Classical";
};

const TimeControlPanel = ({
  selectedTimeControl,
  canChangeTimeControl,
  selectTimeControl,
  closeTimeControl,
}: TimeControlPanelProps) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-rich-black-900/70 p-4"
      onClick={closeTimeControl}
      role="presentation"
    >
      <div
        className="w-full max-w-lg border border-verdigris/40 bg-yinmn-blue-900 p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Time control"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-2xl font-extrabold text-foreground">
              Time Control
            </h3>
            <p className="mt-1 text-sm text-oxford-blue-100">
              Selected:{" "}
              <span className="font-bold text-verdigris-200">
                {selectedTimeControl.label}
              </span>
            </p>
          </div>

          <button
            onClick={closeTimeControl}
            aria-label="Close time control panel"
            title="Close"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label="Time control options"
          className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          {TIME_CONTROLS.map((control) => {
            const isSelected = control.label === selectedTimeControl.label;

            return (
              <button
                key={control.label}
                role="radio"
                aria-checked={isSelected}
                disabled={!canChangeTimeControl}
                onClick={() => selectTimeControl(control)}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border px-3 py-3 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  isSelected
                    ? "border-verdigris-400 bg-verdigris-600 text-foreground"
                    : "border-yinmn-blue-500 bg-oxford-blue-700 text-oxford-blue-100 hover:border-verdigris-500 hover:bg-oxford-blue-600 hover:text-foreground"
                }`}
              >
                <span className="text-lg font-extrabold tracking-tight">
                  {control.label}
                </span>
                <span
                  className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${
                    isSelected ? "text-rich-black-200" : "text-oxford-blue-300"
                  }`}
                >
                  {getCategory(control)}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-oxford-blue-200">
          {canChangeTimeControl
            ? "Applies to the next game. Choose a control before making the first move."
            : "The time control is locked once the game has started. Reset to choose another."}
        </p>

        <div className="mt-5 flex justify-end">
          <button
            onClick={closeTimeControl}
            className="cursor-pointer border border-yinmn-blue-400 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-oxford-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimeControlPanel;
