import { Alert, Slide, Snackbar, type SlideProps } from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { dismissToast } from "../../app/uiSlice";

function SlideUpTransition(props: SlideProps) {
  return <Slide {...props} direction="up" />;
}

export function ToastHost() {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector((s) => s.ui.toasts);
  const current = toasts[0];

  if (!current) return null;

  return (
    <Snackbar
      open
      autoHideDuration={4000}
      onClose={() => dispatch(dismissToast(current.id))}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      TransitionComponent={SlideUpTransition}
      transitionDuration={{ enter: 200, exit: 150 }}
    >
      <Alert
        severity={current.severity}
        variant="filled"
        onClose={() => dispatch(dismissToast(current.id))}
        sx={{ boxShadow: 3 }}
      >
        {current.message}
      </Alert>
    </Snackbar>
  );
}
