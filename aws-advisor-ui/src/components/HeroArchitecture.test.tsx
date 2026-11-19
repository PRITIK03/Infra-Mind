import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { HeroArchitecture } from "./HeroArchitecture";

afterEach(cleanup);

describe("landing architecture", () => {
  it("names the complete flow and renders all six service labels", () => {
    render(<HeroArchitecture />);
    const flow = screen.getByRole("img", { name: /Users.*Application Load Balancer.*EC2 Auto Scaling.*Amazon EC2.*ElastiCache.*RDS.*main.tf/ });
    for (const label of ["Users", "Application Load Balancer", "EC2 Auto Scaling group", "Amazon EC2", "Amazon ElastiCache", "Amazon RDS", "main.tf"]) {
      expect(within(flow).getByText(label)).toBeInTheDocument();
    }
    expect(flow.querySelector(".landing-scaling-group")).toHaveTextContent("Amazon EC2");
  });

  it("uses six decorative native img assets with empty alt text", () => {
    render(<HeroArchitecture />);
    const icons = screen.getByRole("img", { name: /Example architecture/ }).querySelectorAll("img");
    expect(icons).toHaveLength(6);
    for (const icon of icons) {
      expect(icon).toHaveAttribute("alt", "");
      expect(icon.getAttribute("src")).toMatch(/^\/aws-icons\/[a-z0-9-]+\.svg$/);
      expect(icon).toHaveAttribute("width", "48");
      expect(icon).toHaveAttribute("height", "48");
    }
  });
});
