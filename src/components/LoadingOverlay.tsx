import { CircularProgress } from "@mui/material";
import React from "react";

interface Props {
  open: boolean;
}

const LoadingOverlay: React.FC<Props> = ({ open }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-[1px]"
      aria-label="loading"
    >
      <CircularProgress />
    </div>
  );
};

export default LoadingOverlay;
