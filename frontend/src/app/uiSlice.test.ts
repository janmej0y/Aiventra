import { describe, expect, it } from "vitest";
import reducer, {
  dismissToast,
  pushToast,
  setCommandPaletteOpen,
  setMobileNavOpen,
  toggleSidebar,
} from "./uiSlice";

describe("uiSlice", () => {
  const baseState = { sidebarCollapsed: false, mobileNavOpen: false, commandPaletteOpen: false, toasts: [] };

  it("toggles sidebar collapsed state", () => {
    const state = reducer(baseState, toggleSidebar());
    expect(state.sidebarCollapsed).toBe(true);
    const state2 = reducer(state, toggleSidebar());
    expect(state2.sidebarCollapsed).toBe(false);
  });

  it("opens and closes the command palette", () => {
    const opened = reducer(baseState, setCommandPaletteOpen(true));
    expect(opened.commandPaletteOpen).toBe(true);
    const closed = reducer(opened, setCommandPaletteOpen(false));
    expect(closed.commandPaletteOpen).toBe(false);
  });

  it("pushes a toast with a generated id", () => {
    const state = reducer(baseState, pushToast({ severity: "success", message: "Saved" }));
    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0].message).toBe("Saved");
    expect(state.toasts[0].id).toBeTruthy();
  });

  it("dismisses a toast by id", () => {
    const withToast = reducer(baseState, pushToast({ severity: "error", message: "Failed" }));
    const id = withToast.toasts[0].id;
    const dismissed = reducer(withToast, dismissToast(id));
    expect(dismissed.toasts).toHaveLength(0);
  });

  it("opens and closes the mobile nav drawer", () => {
    const opened = reducer(baseState, setMobileNavOpen(true));
    expect(opened.mobileNavOpen).toBe(true);
    const closed = reducer(opened, setMobileNavOpen(false));
    expect(closed.mobileNavOpen).toBe(false);
  });
});
