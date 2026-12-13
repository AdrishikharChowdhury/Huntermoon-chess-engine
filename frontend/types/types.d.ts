export type PlayerPanelProps = {
  name: string;
  color: "white" | "black";
  turn: "white" | "black";
  check: "white" | "black" | null;
  checkmate: "white" | "black" | "draw" | null;
  resultReason?: "checkmate" | "resignation" | "draw" | null;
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

export type ImportOpenProps = {
  setImportOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handlePGNFile: React.ChangeEventHandler<HTMLInputElement>;
  importText: string;
  setImportText: React.Dispatch<React.SetStateAction<string>>;
  setImportError: React.Dispatch<React.SetStateAction<string>>;
  importError: string;
  importPGN: () => void;
};

export type PGNOpenProps = {
  setPgnOpen: React.Dispatch<React.SetStateAction<boolean>>;
  pgnText: string;
  downloadPGN: () => void;
  copyPgn: () => Promise<void>;
  copied: boolean;
};

export type ActionButtonProps = {
  title: string;
  handleOnClick: () => void;
  icon: React.ReactNode;
  classNameString: string | null;
  disabled?: boolean;
};

export type SpeedDrationProps = {
  isPlaying: boolean;
  speed: number;
};

export type DrawOfferProps = {
  drawOfferBy: "white" | "black";
  declineDraw: () => void;
  acceptDraw: () => void;
  wPlayer: string;
  bPlayer: string;
};

export type ResignConfirmProps = {
  resigningPlayer: "white" | "black";
  cancelResign: () => void;
  confirmResign: () => void;
  wPlayer: string;
  bPlayer: string;
};

export type TimeControlPanelProps = {
  selectedTimeControl: TimeControl;
  canChangeTimeControl: boolean;
  selectTimeControl: (control: TimeControl) => void;
  closeTimeControl: () => void;
};

export type TimeControl = {
  label: string;
  initialTime: number; // seconds
  increment: number;   // seconds
};