import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserOut } from "../../types/auth";

interface AuthState {
  user: UserOut | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
}

const initialState: AuthState = {
  user: null,
  status: "idle",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<UserOut>) {
      state.user = action.payload;
      state.status = "authenticated";
    },
    setLoading(state) {
      state.status = "loading";
    },
    logout(state) {
      state.user = null;
      state.status = "unauthenticated";
    },
  },
});

export const { setUser, setLoading, logout } = authSlice.actions;
export default authSlice.reducer;
