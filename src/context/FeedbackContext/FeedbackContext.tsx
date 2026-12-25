import { Alert, Box } from "@mui/material";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { FeedbackContext } from "./useFeedback";

interface FeedbackProviderProps {
  children: ReactNode;
}

export function FeedbackProvider({ children }: FeedbackProviderProps) {
  const [message, setMessage] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const showFeedback = useCallback((nextMessage: string): void => {
    setMessage(nextMessage);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setMessage(null), 3000);
  }, []);

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  return (
    <FeedbackContext.Provider value={{ showFeedback }}>
      {children}
      {message && (
        <Box
          sx={{
            position: "fixed",
            left: "50%",
            bottom: 24,
            transform: "translateX(-50%)",
            zIndex: (theme) => theme.zIndex.snackbar,
            width: "max-content",
            maxWidth: "calc(100vw - 32px)",
          }}
        >
          <Alert
            severity="success"
            variant="filled"
            onClose={() => setMessage(null)}
            sx={{ boxShadow: 4 }}
          >
            {message}
          </Alert>
        </Box>
      )}
    </FeedbackContext.Provider>
  );
}
