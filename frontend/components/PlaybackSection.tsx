import { PlaybackSectionProps } from "@/types/types";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Pause,
  Play,
} from "lucide-react";
import React from "react";

const PlaybackSection = ({
  length,
  viewIndex,
  goToStart,
  goToPrevious,
  togglePlayback,
  isPlaying,
  goToNext,
  goToEnd,
}: PlaybackSectionProps) => {
  return (
    <section className="flex items-center justify-evenly p-3">
      <button
        className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-yinmn-blue-900"
        onClick={goToStart}
        disabled={viewIndex <= 0}
        aria-label="First move"
        title="First move"
      >
        <ChevronsLeft size={36} />
      </button>
      <button
        className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-yinmn-blue-900"
        onClick={goToPrevious}
        disabled={viewIndex <= 0}
        aria-label="Previous move"
        title="Previous move"
      >
        <ChevronLeft size={36} />
      </button>
      <button
        className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-verdigris-700"
        onClick={togglePlayback}
        aria-label="Play/Pause"
        title="Play/Pause"
      >
        {!isPlaying ? <Play /> : <Pause />}
      </button>
      <button
        className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-yinmn-blue-900"
        onClick={goToNext}
        disabled={viewIndex >= length - 1}
        aria-label="Next move"
        title="Next move"
      >
        <ChevronRight size={36} />
      </button>
      <button
        className="flex size-20 cursor-pointer items-center justify-center text-foreground transition-colors hover:text-verdigris-300 disabled:cursor-not-allowed disabled:opacity-40 bg-yinmn-blue-900"
        onClick={goToEnd}
        disabled={viewIndex >= length - 1}
        aria-label="Last move"
        title="Last move"
      >
        <ChevronsRight size={36} />
      </button>
    </section>
  );
};

export default PlaybackSection;
