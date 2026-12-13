import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../App";

describe("Frontend testing infrastructure", () => {
  it("renders the application placeholder with jsdom and jest-dom", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /event ticket booking system/i })
    ).toBeInTheDocument();
  });
});
