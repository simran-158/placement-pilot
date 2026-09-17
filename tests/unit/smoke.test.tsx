import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "@/app/page";

describe("PlacementPilot landing page", () => {
  it("tells students that the product supports placement preparation", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /placement preparation/i,
      }),
    ).toBeInTheDocument();
  });
});
