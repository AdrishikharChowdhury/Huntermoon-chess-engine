import { PlayerPanelProps } from "@/types/types";
import Image from "next/image";
import React from "react";

const PlayerPanel = ({ name }: PlayerPanelProps) => {
  return (
    <section className="flex items-center gap-3 bg-oxford-blue px-4 py-3 text-lg font-extrabold sm:text-xl">
      <Image
        src={`https://api.dicebear.com/9.x/lorelei/svg?seed=${name}`}
        alt={name}
        width={40}
        height={40}
        unoptimized
        className="size-10 rounded bg-rich-black-400"
      />
      <p className="truncate">{name}</p>
    </section>
  );
};

export default PlayerPanel;
