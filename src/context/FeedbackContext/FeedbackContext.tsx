import { Alert, Snackbar } from "@mui/material";
import { useCallback, useState, type ReactNode } from "react";
import { FeedbackContext } from "./useFeedback";

interface FeedbackProviderProps {
  children: ReactNode;
}

export function FeedbackProvider({ children }: FeedbackProviderProps) {
  const [message, setMessage] = useState<string | null>(null);

  const showFeedback = useCallback((nextMessage: string): void => {
    setMessage(nextMessage);
  }, []);

  return (
    <FeedbackContext.Provider value={{ showFeedback }}>
      {children}
      <Snackbar
        open={message !== null}
        autoHideDuration={3000}
        onClose={() => setMessage(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setMessage(null)}
        >
          {message}
        </Alert>
      </Snackbar>
    </FeedbackContext.Provider>
  );
}
