export type PlayerPanelProps = {
  name: string;
  color: "white" | "black";
  turn: "white" | "black";
  check: "white" | "black" | null;
  checkmate: "white" | "black" | "draw" | null;
};

export type MoveHistoryProps = {
  moveHistory: string[];
};

export type PlaybackSectionProps = {
  length: number;
  viewIndex: number;
  goToStart: () => void;
  goToPrevious: () => void;
  togglePlayback: () => void;
  isPlaying: boolean;
  goToNext: () => void;
  goToEnd: () => void;
};
