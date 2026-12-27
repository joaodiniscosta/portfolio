import { createHash } from "node:crypto";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../src/App.jsx";
import { sha256, toHex } from "../src/lib/sha256.js";
import { score } from "../src/lib/sentinel.js";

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
  expect(screen.getByRole("link", { name: "Open the app: Plexus" })).toHaveAttribute(
    "href",
    "https://joaodiniscosta.github.io/Plexus/",
  );
  expect(screen.getByRole("link", { name: "Code of Plexus" })).toHaveAttribute(
    "href",
    "https://github.com/joaodiniscosta/Plexus",
  );
  fireEvent.click(screen.getByRole("button", { name: "Demo of JustNext" }));
  expect(screen.getByLabelText("Demo of JustNext")).toBeInTheDocument();
});

test("Akhet comes first, and its sizes can be chosen", () => {
  render(<App />);
  const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
  expect(titles.indexOf("Akhet")).toBeLessThan(titles.indexOf("Taut"));
  expect(titles.indexOf("Taut")).toBeLessThan(titles.indexOf("Artifact provenance"));
  expect(screen.getByRole("link", { name: "Open the app: Akhet" })).toHaveAttribute(
    "href",
    "https://joaodiniscosta.github.io/akhet/",
  );
  expect(screen.getByRole("radio", { name: /Over \$1\s*million/ })).toBeChecked();
  expect(screen.getByRole("button", { name: "Demo of Akhet" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: /Under \$1,000/ }));
  expect(screen.getByRole("radio", { name: /Under \$1,000/ })).toBeChecked();
});

test("the page renders and the audit reacts to a switch", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("João Dinis Costa");
  expect(screen.getByText("60")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText(/X-Frame-Options/));
  expect(screen.getByText("75")).toBeInTheDocument();
});

test("the dissertation has a status and nothing to open", () => {
  render(<App />);
  const note = screen.getByRole("heading", { name: "Artifact provenance" }).closest("li");
  expect(note).toHaveTextContent("In progress, 2026 to 2027");
  expect(note.querySelector("a, button")).toBeNull();
});
