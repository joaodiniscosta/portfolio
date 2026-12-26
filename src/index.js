import React from "react";
import ReactDOM from "react-dom";
import "@fontsource-variable/commissioner/full.css";
import "./styles.css";
import "./entrance.css";
import App from "./App";

// Not while the page is about to be asked for again (see public/index.html).
if (!("again" in document.documentElement.dataset)) {
  ReactDOM.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
    document.getElementById("root")
  );
}
