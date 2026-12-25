import Button, { type ButtonProps } from "@mui/material/Button";
import type { ReactNode } from "react";

interface PrimaryButtonProps extends ButtonProps {
  children: ReactNode;
}

export default function PrimaryButton({
  children,
  ...props
}: PrimaryButtonProps) {
  return (
    <Button variant="contained" fullWidth size="large" {...props}>
      {children}
    </Button>
  );
}
