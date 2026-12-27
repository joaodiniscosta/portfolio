import { useState } from "react";
import { links } from "../content.js";
import { sha256, toHex } from "../lib/sha256.js";
import Seal from "./Seal.jsx";

export default function Contact() {
  const [name, setName] = useState("");
  const text = name.trim() || "João Dinis Costa";
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-text">
        <h2 id="contact-title">Leave your mark</h2>
        <p>
          Every seal on this page is drawn from the SHA-256 hash of the words beside it. Change one letter and the whole
          pattern changes, which is how you spot a forgery. Try it with your name.
        </p>
        <label className="field" htmlFor="seal-name">
          Your name
          <input
            id="seal-name"
            type="text"
            autoComplete="off"
            spellCheck="false"
            maxLength={60}
            placeholder="João Dinis Costa"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <p className="contact-invite">Then tell me what you’re working on.</p>
        <ul className="contact-links">
          <li>
            <a href={`mailto:${links.email}`}>{links.email}</a>
          </li>
          <li>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={links.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a href={links.cv} target="_blank" rel="noopener noreferrer">
              CV (PDF)
            </a>
          </li>
        </ul>
      </div>
      <figure className="contact-seal">
        <Seal text={text} line={0.9} />
        <figcaption>
          <span className="contact-sealname">{text}</span>
          <span className="contact-hash">{toHex(sha256(text))}</span>
        </figcaption>
      </figure>
    </section>
  );
}
