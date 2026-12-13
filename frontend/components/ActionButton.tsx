import { ActionButtonProps } from "@/types/types";
import React from "react";

const ActionButton = ({ handleOnClick, title, icon, classNameString }: ActionButtonProps) => {
  if (!classNameString) {
    classNameString="flex size-12 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400"
  }
  return (
    <button
      onClick={handleOnClick}
      aria-label={title}
      title={title}
      className={classNameString}
    >
      {icon}
    </button>
  );
};

export default ActionButton;
