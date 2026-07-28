import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ComplaintStatus, Severity } from "../../types/enums";

interface ComplaintsFilterState {
  search: string;
  status: ComplaintStatus | "all";
  /** Client-side only — the list endpoint has no severity query param, so this filters the
   * already-fetched page in the browser rather than the server-side result set. */
  severity: Severity | "all";
  page: number;
  pageSize: number;
}

const initialState: ComplaintsFilterState = {
  search: "",
  status: "all",
  severity: "all",
  page: 1,
  pageSize: 20,
};

const complaintsFilterSlice = createSlice({
  name: "complaintsFilter",
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
    setStatusFilter(state, action: PayloadAction<ComplaintStatus | "all">) {
      state.status = action.payload;
      state.page = 1;
    },
    setSeverityFilter(state, action: PayloadAction<Severity | "all">) {
      state.severity = action.payload;
      state.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    applyFilters(state, action: PayloadAction<{ status?: ComplaintStatus | "all"; severity?: Severity | "all" }>) {
      if (action.payload.status !== undefined) state.status = action.payload.status;
      if (action.payload.severity !== undefined) state.severity = action.payload.severity;
      state.page = 1;
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const { setSearch, setStatusFilter, setSeverityFilter, setPage, applyFilters, resetFilters } =
  complaintsFilterSlice.actions;
export default complaintsFilterSlice.reducer;
