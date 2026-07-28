import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface ToastMessage {
  id: string;
  severity: "success" | "error" | "warning" | "info";
  message: string;
}

interface UIState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  commandPaletteOpen: boolean;
  toasts: ToastMessage[];
}

const initialState: UIState = {
  sidebarCollapsed: localStorage.getItem("aiventra_sidebar_collapsed") === "true",
  mobileNavOpen: false,
  commandPaletteOpen: false,
  toasts: [],
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      localStorage.setItem("aiventra_sidebar_collapsed", String(state.sidebarCollapsed));
    },
    setMobileNavOpen(state, action: PayloadAction<boolean>) {
      state.mobileNavOpen = action.payload;
    },
    setCommandPaletteOpen(state, action: PayloadAction<boolean>) {
      state.commandPaletteOpen = action.payload;
    },
    pushToast(state, action: PayloadAction<Omit<ToastMessage, "id">>) {
      state.toasts.push({ ...action.payload, id: crypto.randomUUID() });
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { toggleSidebar, setMobileNavOpen, setCommandPaletteOpen, pushToast, dismissToast } = uiSlice.actions;
export default uiSlice.reducer;
