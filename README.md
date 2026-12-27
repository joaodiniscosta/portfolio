# Personal portfolio, João Dinis Costa

My digital business card: experience, projects, studies and contact, at
[joaodiniscosta.github.io/portfolio](https://joaodiniscosta.github.io/portfolio/).

## The idea

The site borrows the language of security printing, the craft that makes banknotes and certificates hard to forge.

- **Portrait:** a photo turned into engraved lines by a WebGL shader, over a guilloché rosette.
- **UV lamp:** follows the pointer or finger, and the button in the header switches it on for the whole page (dark theme).
- **Seals:** each one is drawn from the SHA-256 hash of the text beside it. Same text, same seal.
- **Akhet:** the main project is the largest note. Its seal comes undone by the share of deposits that couldn’t be withdrawn, for the size you choose.
- **SentinelWeb demo:** runs the scoring rules of the [real extension](https://github.com/joaodiniscosta/SentinelWeb).

## Editing

All the text is in `src/content.js`. A project with `app` gets a button that opens it, one with `demo` gets a video player, and one with neither shows its `status`. Akhet has its own block, `akhet`, with the results it shows. To replace the CV, overwrite `public/joao-dinis-costa-cv.pdf`.

| Path                           | What it holds                                                         |
| ------------------------------ | --------------------------------------------------------------------- |
| `src/content.js`               | Copy, links, roles, projects, certificates                            |
| `src/styles.css`               | Colours and type for both themes, layout                              |
| `src/lib/engraving.js`         | Portrait shader                                                       |
| `src/lib/guilloche.js`         | Seals and note patterns                                               |
| `src/lib/sentinel.js`          | SentinelWeb scoring rules                                             |
| `src/assets/portrait-map.webp` | Portrait data for the shader (red: tone, green: depth, blue: cut-out) |

## Running it

```bash
npm install
npm run dev            # development
npm run lint           # ESLint and Prettier
npm test               # hashing, scoring and render tests
npm run build          # production build in ./dist
npm run test:browser   # the built site in a computer's browser and an iPhone's, with accessibility checks
```

Every push to `main` goes through all of these, and is only published to GitHub Pages if they pass.

Built with React and Vite. Type: Commissioner.

## Contact

- [LinkedIn](https://www.linkedin.com/in/jo%C3%A3omigueldinismoreiracosta/)
- joaodinis.costa@hotmail.com

© João Dinis Costa. All rights reserved: the code is here to be read, not to be reused. See [LICENSE](LICENSE).
