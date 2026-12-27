import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/commissioner/full.css";
import "./styles.css";
import "./entrance.css";
import App from "./App.jsx";

// Not while the page is about to be asked for again (see index.html).
if (!("again" in document.documentElement.dataset)) {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
