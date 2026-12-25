import { createHash } from "crypto";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";
import { sha256, toHex } from "./lib/sha256";
import { score } from "./lib/sentinel";

test("sha256 matches the reference implementation", () => {
  ["", "abc", "João Dinis Costa", "x".repeat(55), "x".repeat(56), "x".repeat(200)].forEach((text) => {
    expect(toHex(sha256(text))).toBe(createHash("sha256").update(text, "utf8").digest("hex"));
  });
});

test("scores follow SentinelWeb's rules", () => {
  const all = { csp: true, hsts: true, xfo: true, xcto: true, rp: true };
  expect(score(all)).toBe(100);
  expect(score({ ...all, unsafe: true })).toBe(85);
  expect(score({ ...all, csp: false, unsafe: true })).toBe(60);
  expect(score({ sri: true })).toBe(0);
});

test("projects that run link to the app and to the code", () => {
  render(<App />);
  expect(screen.getByRole("link", { name: /Open the app\s*: Plexus/ })).toHaveAttribute("href", "https://joaodiniscosta.github.io/Plexus/");
  expect(screen.getByRole("link", { name: /Code\s+of Plexus/ })).toHaveAttribute("href", "https://github.com/joaodiniscosta/Plexus");
  fireEvent.click(screen.getByRole("button", { name: /Demo\s+of JustNext/ }));
  expect(screen.getByLabelText("Demo of JustNext")).toBeInTheDocument();
});

test("the page renders and the audit reacts to a switch", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("João Dinis Costa");
  expect(screen.getByText("60")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText(/X-Frame-Options/));
  expect(screen.getByText("75")).toBeInTheDocument();
});
