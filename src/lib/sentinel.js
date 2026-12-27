// The scoring rules of SentinelWeb, ported from its background.js.
export const HEADERS = [
  { id: "csp", name: "Content-Security-Policy", weight: 40, why: "Limits cross-site scripting and data injection" },
  { id: "hsts", name: "Strict-Transport-Security", weight: 25, why: "Forces HTTPS, so it can’t be stripped away" },
  { id: "xfo", name: "X-Frame-Options", weight: 15, why: "Stops clickjacking" },
  { id: "xcto", name: "X-Content-Type-Options", weight: 10, why: "Stops browsers guessing file types" },
  { id: "rp", name: "Referrer-Policy", weight: 10, why: "Controls what other sites learn from your links" },
];

export const WEAKNESSES = [
  {
    id: "unsafe",
    name: "The policy allows unsafe-inline",
    weight: 15,
    why: "Costs points only while there is a policy to weaken",
  },
  {
    id: "sri",
    name: "External scripts have no integrity hash",
    weight: 10,
    why: "A tampered script would go unnoticed",
  },
];

export const PASS_MARK = 70;

export function score(site) {
  let total = 100;
  HEADERS.forEach((h) => {
    if (!site[h.id]) total -= h.weight;
  });
  if (site.csp && site.unsafe) total -= 15;
  total = Math.max(0, total);
  if (site.sri) total = Math.max(0, total - 10);
  return total;
}
