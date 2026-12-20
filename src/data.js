export const LINKEDIN = "https://in.linkedin.com/in/simrandhimanqa";
export const GITHUB = "https://github.com/thesimrandhiman";

export const platforms = [
  { id: "pc", name: "PC", short: "PC" },
  { id: "ps4", name: "PS4", short: "PS4" },
  { id: "ps5", name: "PS5", short: "PS5" },
  { id: "xb1", name: "Xbox One", short: "XB1" },
  { id: "xsx", name: "Xbox Series X/S", short: "XSX" },
  { id: "switch", name: "Switch", short: "NS" },
];

const steam = (id) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/header.jpg`;
const nintendo = (slug) =>
  `https://assets.nintendo.com/image/upload/f_auto/q_auto/dpr_2.0/c_scale,w_400/ncom/en_US/games/switch/d/${slug}/hero`;

const wide = (id) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_hero.jpg`;

export const games = [
  {
    id: "suicide-squad",
    wide: wide(315210),
    focus: "72%", // keeps the character in view when the art is cropped
    title: "Suicide Squad: Kill the Justice League",
    studio: "Warner Bros. Games",
    on: ["pc", "ps5", "xsx"],
    image: steam(315210),
    note: "An online looter shooter. I ran full playthroughs, managed test cases and covered regression.",
    tracked: "Jira, TestRail and Confluence",
    link: "https://www.suicidesquadgame.com/",
  },
  {
    id: "sniper-elite-5",
    wide: wide(1029690),
    focus: "40%", // keeps the character in view when the art is cropped
    title: "Sniper Elite 5",
    studio: "Rebellion",
    on: ["pc", "ps4", "ps5", "xb1", "xsx"],
    image: steam(1029690),
    note: "Playthroughs and test cases across two console generations and PC, with smoke, functional, regression and ad-hoc testing.",
    tracked: "Jira and platform tools",
    link: "https://rebellion.com/games/sniper-elite-5/",
  },
  {
    id: "evil-genius-2",
    wide: wide(700600),
    focus: "48%", // keeps the character in view when the art is cropped
    title: "Evil Genius 2",
    studio: "Rebellion",
    on: ["pc", "ps4", "ps5", "xb1", "xsx"],
    image: steam(700600),
    note: "Managed and ran the test cases on five platforms, from smoke checks to regression and ad-hoc testing.",
    tracked: "Jira and platform tools",
    link: "https://rebellion.com/games/evil-genius-2/",
  },
  {
    id: "digimon-survive",
    wide: wide(871980),
    focus: "55%", // keeps the character in view when the art is cropped
    title: "Digimon Survive",
    studio: "Bandai Namco",
    on: ["pc", "ps4", "ps5", "xb1", "switch"],
    image: nintendo("digimon-survive-switch"),
    note: "QA and certification, and the one on Switch. I planned test cases, ran full playthroughs and covered regression.",
    tracked: "the project's bug database",
    link: "https://en.bandainamcoent.eu/digimon/digimon-survive",
  },
  {
    id: "dragon-ball-fighterz",
    wide: wide(678950),
    focus: "68%", // keeps the character in view when the art is cropped
    title: "Dragon Ball FighterZ",
    studio: "Bandai Namco",
    on: ["pc", "ps4", "xb1"],
    image: nintendo("dragon-ball-fighterz-switch"),
    note: "Smoke, functional and regression testing on PC and two consoles.",
    tracked: "Jira and platform tools",
    link: "https://en.bandainamcoent.eu/dragon-ball/dragon-ball-fighterz",
  },
  {
    id: "lysfanga",
    wide: wide(2161620),
    focus: "82%", // keeps the character in view when the art is cropped
    title: "Lysfanga: The Time Shift Warrior",
    studio: "Quantic Dream",
    on: ["pc"],
    image: steam(2161620),
    note: "Managed and ran the test cases for the Steam version: smoke, functional, regression and ad-hoc.",
    tracked: "Jira",
    link: "https://store.steampowered.com/app/2161620/Lysfanga_The_Time_Shift_Warrior/",
  },
];

export const jobs = [
  {
    id: "empirical",
    years: "2025 - 2026",
    role: "QA Agent Manager",
    company: "Empirical.run",
    logo: { file: "empirical.png", width: 145, height: 38 },
    lead: "I managed AI agents that write Playwright tests, and reviewed their work for quality and stability.",
    points: [
      "Built a Playwright and TypeScript framework from scratch",
      "Looked after test suites for several clients, some with more than 800 tests",
      "Brought test runs under 17 minutes with sharding and parallel execution",
      "Coordinated QA across web, mobile and desktop",
    ],
  },
  {
    id: "virtualize",
    years: "2023 - 2025",
    role: "Quality Assurance Tester",
    company: "Virtualize Technologies",
    logo: { file: "virtualize.png", width: 129, height: 32 },
    lead: "Automated tests with Playwright, and Unity games with AltTester. Wrote test plans and ran playtests.",
  },
  {
    id: "keywords",
    years: "2021 - 2023",
    role: "Functional QA",
    company: "Keywords Studios",
    logo: { file: "keywords.svg", width: 108, height: 38 },
    lead: "Functional, regression and compatibility testing on PlayStation, Xbox, Linux, Mac and Windows.",
  },
  {
    id: "gameeon",
    years: "2021",
    role: "Game Tester",
    company: "GameEon Studios",
    logo: { file: "gameeon.png", width: 118, height: 36 },
    lead: "Gave performance feedback on online games, traced problems to their cause and reported them.",
  },
];

export const skills = [
  [
    "Automation",
    "Playwright, TypeScript, AltTester for Unity, Selenium, Appium, Postman, JMeter, GitHub Actions, BrowserStack, Claude Code",
  ],
  [
    "Game testing",
    "Exploratory, regression, compatibility, performance, multiplayer and network, accessibility, playtesting",
  ],
  ["Devices", "PlayStation, Xbox, Nintendo Switch, PC, iOS, Android, and VR on Oculus and HTC Vive"],
  [
    "Console tools",
    "Xbox GDK, Xbox Manager, PlayStation Publishing Tools, Neighborhood (PS4), Target Manager (PS5), NDI (Switch)",
  ],
  ["Planning and tracking", "Jira, TestRail, Confluence, Bugzilla, test plans, Agile and Scrum"],
];

export const education = [
  ["BTech, RIMT Institute of Engineering and Technology", "2012 - 2015"],
  ["Diploma, RIMT University", "2009 - 2012"],
];

export const certificates = [
  ["Generative AI and AI Agents for Software Testing, Udemy", "2025"],
  ["Scrum Master Certification: CSM and PSM-I, Udemy", "2025"],
  ["Jira, Jira Work Management, Confluence and Trello Fundamentals badges, Atlassian", "2024"],
  ["Keywords Software Testing Certification, Keywords Studios", "2022"],
];

// The five bugs planted during a hunt. Each one is fixed as soon as it is found.
export const bugs = [
  {
    id: "texture",
    title: "Evil Genius 2 cover is missing its texture",
    kind: "Graphics",
    severity: "Medium",
    steps: ["Start the bug hunt", "Go to the games table", "Look at the Evil Genius 2 row"],
    expected: "The game's cover art is shown.",
    actual: "A magenta and black checkerboard is shown instead.",
    hint: "One game isn't wearing its own art.",
    section: "games",
  },
  {
    id: "total",
    title: "PS5 total doesn't match the table",
    kind: "Data",
    severity: "High",
    steps: ["Start the bug hunt", "Go to the games table", "Count the marks in the PS5 column"],
    expected: "The total is 4, the number of marked games.",
    actual: "The total is 5.",
    hint: "Count the marks in each column, then check the totals.",
    section: "games",
  },
  {
    id: "dates",
    title: "Virtualize job ends before it starts",
    kind: "Logic",
    severity: "Medium",
    steps: ["Start the bug hunt", "Go to the work history", "Read the dates for Virtualize Technologies"],
    expected: "The start year comes first: 2023 - 2025.",
    actual: "The years are reversed: 2025 - 2023.",
    hint: "One job seems to involve time travel.",
    section: "work",
  },
  {
    id: "string",
    title: "Education heading shows its text key",
    kind: "Localisation",
    severity: "Low",
    steps: ["Start the bug hunt", "Go to the skills section", "Read the headings"],
    expected: "The heading says Education.",
    actual: "The heading says STR_EDUCATION_TITLE.",
    hint: "One heading was never given its real words.",
    section: "skills",
  },
  {
    id: "button",
    title: "Run the tests button moves away when used",
    kind: "Input",
    severity: "High",
    steps: ["Start the bug hunt", "Go to the automation section", "Try to press Run the tests"],
    expected: "The button stays in place and runs the tests.",
    actual: "The button jumps away from the pointer.",
    hint: "One button doesn't want to be pressed. Keep trying.",
    section: "automation",
  },
];
