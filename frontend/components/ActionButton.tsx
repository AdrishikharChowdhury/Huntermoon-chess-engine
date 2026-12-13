import { ActionButtonProps } from "@/types/types";
import React from "react";

const ActionButton = ({
  handleOnClick,
  title,
  icon,
  classNameString,
  disabled = false,
}: ActionButtonProps) => {
  if (!classNameString) {
    classNameString =
      "flex size-12 cursor-pointer items-center justify-center bg-oxford-blue text-foreground transition-colors hover:bg-oxford-blue-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-oxford-blue disabled:hover:text-foreground";
  }
  return (
    <button
      onClick={handleOnClick}
      aria-label={title}
      title={title}
      disabled={disabled}
      className={classNameString}
    >
      {icon}
    </button>
  );
};

export default ActionButton;
