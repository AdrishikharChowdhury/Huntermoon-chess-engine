import { SpeedDrationProps } from "@/types/types";
import { ClockFading } from "lucide-react";
import React from "react";

const SpeedDuration = ({ isPlaying, speed }: SpeedDrationProps) => {
  return <>{!isPlaying ? <ClockFading /> : `${speed / 1000}x`}</>;
};

export default SpeedDuration;
