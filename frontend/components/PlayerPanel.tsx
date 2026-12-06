import { PlayerPanelProps } from "@/types/types";
import Image from "next/image";
import React from "react";

const PlayerPanel = ({ name }: PlayerPanelProps) => {
  return (
    <section className="flex items-center gap-3 bg-oxford-blue px-3 py-4 text-xl font-extrabold rounded-lg my-2">
      <Image
        src={`https://api.dicebear.com/9.x/lorelei/svg?seed=${name}`}
        alt={name}
        width={100}
        height={100}
        unoptimized
        className="size-10 rounded bg-rich-black-400"
      />
      <p>{name}</p>
    </section>
  );
};

export default PlayerPanel;
