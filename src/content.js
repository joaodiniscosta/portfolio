// All the copy on the site lives here. Edit this file to update the portfolio.

export const links = {
  email: "joaodinis.costa@hotmail.com",
  github: "https://github.com/joaodiniscosta",
  linkedin: "https://www.linkedin.com/in/jo%C3%A3omigueldinismoreiracosta/",
  cv: `${import.meta.env.BASE_URL}joao-dinis-costa-cv.pdf`,
};

export const intro =
  "I lead a team of 15 developers at Deloitte, on a ServiceNow application used by more than 30,000 people. I’m also studying for a master’s in cybersecurity.";

export const roles = [
  {
    title: "Team Leader, ServiceNow",
    company: "Deloitte",
    period: "2026 to present",
    summary: "I lead 15 developers and oversee how a low-code application with more than 30,000 active users evolves.",
    points: [
      ["Roadmap", "I define the technical roadmap with Product Owners, so the work follows the business objectives."],
      ["Mentoring", "I mentor junior engineers and set the bar for code quality across the team."],
      [
        "Operations",
        "I streamline GBS processes and instance transitions to keep the platform stable through critical phases.",
      ],
    ],
  },
  {
    title: "Tech Analyst, ServiceNow",
    company: "Deloitte",
    period: "2024 to 2026",
    summary: "I helped the platform evolve, building new features shaped by monitoring and user feedback.",
    points: [
      [
        "Specification",
        "I turned complex business requirements into detailed technical specifications for ServiceNow.",
      ],
      ["Incidents", "I resolved technical bottlenecks and system incidents before they slowed the team down."],
      ["Performance", "I analysed system metrics to find risks and keep the platform responsive under high load."],
    ],
  },
  {
    title: "Full-stack Developer, JavaScript and .NET",
    company: "Samsys",
    period: "2024",
    summary: "I worked directly with clients on tailored solutions and built two new modules for an existing platform.",
    points: [
      ["Clients", "I met clients to understand what they needed, then delivered custom solutions to match."],
      ["Integration", "I extended existing platforms in modules, with clean architecture that is easy to maintain."],
    ],
  },
];

// The main project. `sizes` is what the first run of Akhet found: size of the deposit, how many were tried, how many couldn't leave in full.
export const akhet = {
  title: "Akhet",
  question: "How much of your DeFi deposit could you withdraw right now?",
  summary:
    "Paste an address. Akhet simulates withdrawing every deposit it finds in Aave, Spark and ERC-4626 vaults, on Ethereum and Base, and counts the money that arrives. You don’t connect a wallet or sign anything, and there’s no server.",
  stack: "Solidity, viem, React",
  href: "https://github.com/joaodiniscosta/akhet",
  app: "https://joaodiniscosta.github.io/akhet/",
  demo: "https://joaodiniscosta.github.io/akhet/demo.mp4",
  finding: "Deposits that couldn’t leave in full, by size",
  method:
    "I tried the usual withdrawal on 1,629 deposits in 201 Morpho vaults on 25 December 2026. Choose a size, and the seal comes undone by that much.",
  sizes: [
    ["Under $1,000", 349, 21],
    ["$1,000 to $10,000", 278, 22],
    ["$10,000 to $100,000", 378, 38],
    ["$100,000 to $1\u00a0million", 407, 58],
    ["Over $1\u00a0million", 217, 69],
  ],
};

export const sentinel = {
  title: "SentinelWeb",
  summary:
    "A Chrome extension that audits every site you open. It reads the security headers, checks whether external scripts carry integrity hashes, and scores the page out of 100. A team project for my master’s.",
  invite: "This is its scoring engine. Change the site’s setup and see what it costs.",
  stack: "JavaScript, Manifest V3, FastAPI, PostgreSQL",
  href: "https://github.com/joaodiniscosta/SentinelWeb",
};

// `app` opens the running project and `demo` is a video; both are optional.
export const projects = [
  {
    title: "Taut",
    summary:
      "Spending limits for AI agents that pay. It works out the most an agent could ever cost you, then proves it by robbing the account on real contracts. Test networks only.",
    stack: "Solidity, ERC-7710, MCP, React",
    href: "https://github.com/joaodiniscosta/taut",
    app: "https://joaodiniscosta.github.io/taut/",
    demo: "https://joaodiniscosta.github.io/taut/demo.mp4",
    tone: "teal",
  },
  {
    title: "Plexus",
    summary:
      "Proves that a file existed and hasn’t changed. It draws the file’s SHA-256 fingerprint as a disc of glass and registers it on a blockchain, and the file never leaves your device.",
    stack: "Solidity, ethers.js, React",
    href: "https://github.com/joaodiniscosta/Plexus",
    app: "https://joaodiniscosta.github.io/Plexus/",
    demo: "https://joaodiniscosta.github.io/Plexus/demo.mp4",
    tone: "azure",
  },
  {
    title: "JustNext",
    summary:
      "A to-do app that works like a take-a-number queue: one paper ticket is served at a time, and the rest wait their turn.",
    stack: "React, Supabase, PostgreSQL",
    href: "https://github.com/joaodiniscosta/JustNext",
    app: "https://joaodiniscosta.github.io/JustNext/",
    demo: "https://joaodiniscosta.github.io/JustNext/demo.mp4",
    tone: "rose",
  },
  {
    title: "Smart Headlines",
    summary: "A daily news digest for any topic, fetched, designed and delivered to your inbox automatically.",
    stack: "Python, NewsAPI, SMTP",
    href: "https://github.com/joaodiniscosta/SmartHeadlines",
    tone: "ochre",
  },
];

export const degrees = [
  {
    title: "Master’s in Cybersecurity",
    issuer: "ISEP, Porto",
    period: "2024 to present",
    subjects: [
      "Network security and architecture",
      "Cryptography and secure communications",
      "Cloud security and zero trust",
    ],
  },
  {
    title: "Bachelor’s in Software Engineering",
    issuer: "ISEP, Porto",
    period: "2021 to 2024",
    subjects: ["Software architecture", "Agile and DevOps", "Relational database design", "Full-stack web development"],
  },
];

export const certificates = [
  { title: "Certified Implementation Specialist, Data Foundations", issuer: "ServiceNow", year: "2026" },
  { title: "Certified Implementation Specialist, HR", issuer: "ServiceNow", year: "2026" },
  { title: "Ethical Hacking", issuer: "Cisco", year: "2025" },
  { title: "The Complete Cyber Security Course", issuer: "Udemy", year: "2025" },
  { title: "Blockchain A-Z", issuer: "Udemy", year: "2025" },
  { title: "Certified System Administrator", issuer: "ServiceNow", year: "2024" },
  { title: "Digital Marketing", issuer: "Miles in the Sky", year: "2024" },
  { title: "No-Code Development", issuer: "NoCode Institute", year: "2024" },
  { title: "Personal Finance", issuer: "Magma Studio", year: "2024" },
];

export const about = {
  lead: "I learned to stay calm under pressure waiting tables, not writing code.",
  paragraphs: [
    "From the age of 18 I spent three years in catering, serving tables and bars at events. It taught me to speak clearly and keep the quality steady when everything is happening at once.",
    "After my degree I moved to Germany for an internship at a food production company, looking after the software that stamps the packaging lines. That is where I saw what code does once it reaches a factory floor.",
    "Home is Vila Nova de Famalicão, Portugal. Away from work I follow financial markets, train, and keep learning, lately about AI in security and blockchain.",
  ],
  facts: [
    ["Languages I code in", "C#, Java, Python, TypeScript, JavaScript"],
    ["What I build with", "ServiceNow, React, Node.js, .NET, PostgreSQL"],
    ["What’s on my machine", "VS Code, Visual Studio, Postman, Kali, Ubuntu, PowerShell"],
    ["Languages I speak", "Portuguese, English, Spanish, some German"],
  ],
};
