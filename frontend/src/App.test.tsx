import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { App } from "./App";
afterEach(cleanup);
test("shows foundation without implying reporting is available", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } }));
  render(<App />);
  expect(screen.getByText("Development foundation")).toBeTruthy();
  expect(screen.getByText("Identity integration and reporting features are not yet available.")).toBeTruthy();
});
