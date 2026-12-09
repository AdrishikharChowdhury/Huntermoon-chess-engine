export type PlayerPanelProps = {
  name: string;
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
