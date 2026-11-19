import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";
import type { UseJobPollerReturn } from "@/hooks/useJobPoller";

const submit = vi.fn();
let status: UseJobPollerReturn["status"] = null;
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/hooks/useJobPoller", () => ({
  useJobPoller: () => ({
    status, currentStage: "Collecting requirements", jobResponse: null,
    nextQuestion: null, error: null, retryInfo: null, isWakingUp: false,
    isActive: status === "running", submit, answer: vi.fn(), reset: vi.fn(),
    totalElapsedMs: null, retryCount: null,
  }),
}));
vi.mock("@/lib/api", () => ({
  healthCheck: vi.fn().mockResolvedValue({ status: "ok" }),
  getStats: vi.fn().mockResolvedValue({ ec2: 700, rds: 60, cache: 20 }),
  getRuns: vi.fn().mockResolvedValue({ runs: [], observability_configured: false }),
}));

beforeEach(() => { status = null; vi.clearAllMocks(); });
afterEach(cleanup);

describe("redesigned landing form", () => {
  it("submits a trimmed repository with workload and consensus via Ctrl+Enter", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.type(screen.getByRole("textbox", { name: "GitHub repository" }), " https://github.com/example/api ");
    await user.click(screen.getByRole("checkbox", { name: /Compare with a second model/ }));
    await user.type(screen.getByRole("textbox", { name: "Workload details" }), " Steady API workload ");
    await user.keyboard("{Control>}{Enter}{/Control}");
    expect(submit).toHaveBeenCalledExactlyOnceWith("Steady API workload", true, "https://github.com/example/api");
  });

  it("accepts repository-only input and keeps empty submissions disabled", async () => {
    const user = userEvent.setup();
    render(<Home />);
    const run = screen.getByRole("button", { name: "Run analysis" });
    expect(run).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "GitHub repository" }), "https://github.com/example/api");
    await user.click(run);
    expect(submit).toHaveBeenCalledExactlyOnceWith("", false, "https://github.com/example/api");
  });

  it("keeps example selection, textarea focus, and workload-only submission", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.click(screen.getByRole("button", { name: "steady SaaS API" }));
    const workload = screen.getByRole("textbox", { name: "Workload details" });
    expect(workload).toHaveFocus();
    expect(screen.getByRole("radio", { name: "SaaS API" })).toBeChecked();
    expect(screen.getByRole("img", { name: /API clients/ })).toHaveTextContent("AWS Fargate");
    await user.click(screen.getByRole("button", { name: "Run analysis" }));
    expect(submit).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("B2B SaaS REST API"), false);
    const catalog = screen.getByRole("region", { name: "AWS instance catalog" });
    const cache = within(catalog).getByText("Cache node types").closest("dt")!;
    expect(cache.nextElementSibling).toHaveTextContent("20");
  });

  it("browses the example diagrams with the keyboard while preserving the draft", async () => {
    const user = userEvent.setup();
    render(<Home />);
    const workload = screen.getByRole("textbox", { name: "Workload details" });
    await user.type(workload, "My custom workload");
    await user.click(screen.getByRole("radio", { name: "Batch job" }));
    expect(screen.getByRole("img", { name: /nightly 10 GB CSV/ })).toHaveTextContent("Single batch worker");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Inference" })).toBeChecked();
    expect(screen.getByRole("img", { name: /GPU-backed/ })).toHaveTextContent("Predicted class");
    expect(workload).toHaveValue("My custom workload");
    expect(submit).not.toHaveBeenCalled();
  });

  it("unmounts the landing decoration and hero when a run begins", () => {
    const { container, rerender } = render(<Home />);
    expect(container.querySelector(".landing-blueprint")).not.toBeNull();
    status = "running";
    rerender(<Home />);
    expect(container.querySelector(".landing-page")).toBeNull();
    expect(container.querySelector(".landing-blueprint")).toBeNull();
    expect(screen.queryByRole("img", { name: /Example architecture/ })).not.toBeInTheDocument();
    expect(container.querySelector(".typewriter-cursor")).toHaveTextContent("Collecting requirements");
  });
});
