import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "../App";

beforeAll(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => store.set(key, String(val)),
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
  });
});

describe("App rendering without Firebase env", () => {
  it("renders the homepage without crashing", () => {
    render(<App />);
    expect(screen.getAllByText("Milliy Qurilish").length).toBeGreaterThan(0);
  });
});
