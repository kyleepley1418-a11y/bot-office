import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TEAMS = {
  Command: 0xd4a017,
  Money: 0x2e8b57,
  "Home and Food": 0xe67e22,
  "Family and Faith": 0xc0392b,
  "School and Career": 0x2471a3,
  "Time and Travel": 0x17a589,
  Fun: 0x7d3c98,
  Utility: 0x707b7c,
};

const ROOM_W = 16;
const ROOM_D = 12;
const FLOOR_Y = 0.17;
const ROOM_DEFS = [
  { id: "command", team: "Command", col: 0, row: 0 },
  { id: "home", team: "Home and Food", col: 1, row: 0 },
  { id: "school", team: "School and Career", col: 2, row: 0 },
  { id: "money", team: "Money", col: 0, row: 1 },
  { id: "family", team: "Family and Faith", col: 1, row: 1 },
  { id: "time", team: "Time and Travel", col: 2, row: 1 },
  { id: "fun", team: "Fun", col: 0, row: 2 },
  { id: "utility", team: "Utility", col: 1, row: 2 },
  { id: "break", team: null, col: 2, row: 2, lounge: true },
];
const PATROL = ["command", "money", "fun", "utility", "break", "time", "school", "home", "family"];
const STATUS_LABEL = {
  working: "Working",
  needs_kyle: "Needs Kyle",
  idle: "Idle",
  paused: "Paused",
};

const RANK = { Boss: 0, Chief: 1, Specialist: 2, Worker: 3 };
const JOKES = [
  "Why did the bot sit at the desk? It had too many tabs open.",
  "What do you call a bot in December? Fully decorated.",
  "Why was the keyboard tired? It had a long space bar.",
  "How does a bot say goodbye? See you next prompt!",
  "Why did the lamp get the job? It was outstanding in its field of light.",
  "What did the desk say to the chair? I've got your back.",
  "The coffee is free. The bugs are not.",
  "Why do bots make good teammates? They always share their context.",
];

const ELON_JOKES = [
  "Why did the rocket bring a pencil? It wanted to draw a better flight path.",
  "What do you call a booster that sits down gently? A very polite landing.",
  "Why was the countdown so popular? Everyone stayed for the big finish.",
  "What did Mars say to the visitors? I saved you a red carpet.",
  "Why did the Tesla tell such short jokes? It was saving a little energy.",
  "What do you call a truck window that showed up cracked? An early preview.",
  "Why did the astronaut pack a flashlight? The light switch was a long walk away.",
  "What did the chopsticks say to the rocket? Hold still. We almost have you.",
  "Why did the satellite start humming? It had excellent range.",
  "Why did the tunnel machine get a trophy? It kept digging until the joke landed.",
  "Why did the rover send a postcard? The view was too good to keep.",
  "What do you call a launch that ends in confetti? A rapid unscheduled celebration.",
  "Why did the heat shield stay calm? It had practiced for a warm day.",
  "What did the Moon say to the lander? Wipe your feet, then stay awhile.",
  "Why was the flight computer smiling? Every box on the list was checked.",
  "What do you call a rocket that tells jokes? A launch padder.",
  "Why did Elon bring a pencil to the pad? The flight path wanted a second draft.",
  "What did the cargo say at liftoff? I will just enjoy the ride.",
  "Why did the spacesuit bring extra pockets? It wanted a little more space.",
  "What is a battery's favorite compliment? You have so much potential.",
  "Why did Elon send a very short note from orbit? Some thoughts want a higher view.",
  "What did the note on the fridge say? Wen Mars? The rocket is working on it.",
  "Why do rockets make good guides? They follow a very bright idea.",
  "What do you call a quiet engine test? A whisper with plans.",
  "Why did the drone bring earplugs? The countdown band was very enthusiastic.",
  "What did one fin say to the other? Same side. Same flight.",
  "Why was the driveway excited? A stainless truck was coming to visit.",
  "What did Elon say after the gentle landing? The chopsticks did the hard part.",
  "Why is the map of Mars mostly blank? The roads are still a group project.",
  "What did the booster tell the ship? You go on ahead. I will catch up.",
  "Why did the printer stop at the yellow sign? It wanted no part of a rapid unscheduled disassembly.",
  "What did the office dog say about the tiny rocket? Much flame. Very up. Wow.",
];

const EGG_STORE = "bot-office-eggs";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const state = {
  lite: false,
  themeMode: "auto",
  christmas: false,
  day: 1,
  sunset: 0,
  period: "Day",
  updated: null,
  statusError: false,
  walking: true,
};

const AGENT_IDS = {
  "Glad Scientist": "35a37a79-c3f1-41d1-80b2-9508f9afb1e2",
  "Household Admin": "e0ad85ba-b689-4700-9206-6a78ea1160a4",
  "Chief Of Projects": "fd0753fe-5d27-4388-b3eb-e9453b426299",
  "Project Acceleration": "f12c0b77-71f0-4cdf-8917-3e43fd97994d",
  "Home Project Manager": "ce1532fb-c274-438b-98ac-b0b78ad57e2e",
  "Usage Admin": "63ec1391-4934-4045-9704-caf2d44f0f3f",
  "BrainStorm Bot": "3918da29-1aae-43d9-be1f-07743ee1ea60",
  "Finance Admin": "edc11918-1363-46fe-b71d-8b2c926a3059",
  "PayBot": "98f4d7e6-38db-48d2-863b-13e97ee45a8d",
  "Side Hustle": "5c058144-8055-4f22-9a61-eceae6d299c5",
  "YouTube Channel": "4bf76c07-47f8-4da8-8de8-9a9149d18c9a",
  "Food Admin": "28d23e29-f5a1-4e6f-873d-667ba2d685db",
  "Pantry": "289dd4b4-0cfd-4f4f-b079-9691a1609981",
  "Chef": "b93dd8a0-fe22-4f29-813c-4ea0be281064",
  "AI Systems Lead Engineer": "95d0c15e-6dab-486f-87a9-8267205a22e4",
  "Smart Shopper": "ce0f0863-9070-44d3-9f5c-42253d7faffb",
  "Groceries": "a1de397d-cf46-476d-a690-e6d7beb3ef6c",
  "Health Admin": "6c58d86f-f776-4a63-835d-a25f717e38fc",
  "Therapist": "5a4326c3-60c5-4c8e-830d-22a99081d4d0",
  "My Walk with God": "b0d3f48c-cb71-4968-9813-a003fea3649c",
  "Chief Of Edu.": "89f4a823-925a-4658-a690-f84bcf805be4",
  "Teacher Bot": "2f4d321c-ff0f-456c-ac38-d026414b0a3b",
  "Career Admin": "7a02b8ba-cb52-4249-b742-8a9e76c3bd95",
  "Career Research Engineer": "6a017dfe-821f-45b3-b532-b564fd00f9c7",
  "Research Admin": "d264667f-c2c5-4512-bb5d-809fda35f7d1",
  "Work Assistant": "464c3a5b-504b-4761-b219-668337bb8390",
  "Calendar Admin": "5b083fe6-9ea3-484e-bdb1-282e15da58b8",
  "Travel": "a0d9a076-226f-4655-9807-6bdc206be8c0",
  "Weather": "4c6f7ac6-fb01-41d7-b0fb-087f927aaa69",
  "AutoBot": "c66c2ff8-7a92-484d-b97b-b946d669cebf",
  "Tasks": "f8d34bd5-eeef-4eca-8224-c5a6b530268d",
  "Gaming Admin": "0b0c6eae-8d4b-412e-959c-d0f71b5574fa",
  "GTA 6": "b167b355-6ffc-4005-bdfe-d81978f5925e",
  "Joke Vault": "d2d2f086-99da-4b88-8417-bee4769622ad",
  "Grunt Work": "ccdf87b7-b3bf-48a2-9c66-015bcca641fa",
  "GroupMe Files": "7ec977fe-079b-462d-aec5-aabf8820e910",
};

const player = { x: 0, z: 21.4, yaw: 0, pitch: 0 };
const keysDown = new Set();
const stickInput = {
  move: { x: 0, y: 0 },
  look: { x: 0, y: 0 },
};
const STICK_DEAD = 0.12;
const colliders = [];
let roof = null;

const bots = [];
const botByName = new Map();
const eggs = [];
const finds = [];
const pickables = [];
const nodes = {};
const spotBusy = { coffee: null, couch: null };
let rooms = [];

let renderer;
let scene;
let camera;
let controls;
let canvas;
let hemi;
let sunLight;
let fillLight;
let pointLight;
let lampMat;
let groundMat;
let skyCanvas;
let skyTex;
let skyMat;
let skyPhase = 0;
let skyStamp = 0;
let christmasRoot;
let snow;
let snowPos;
let lightMesh;
let lightBase;
let mottoMesh;
let lensMesh;
let ringMesh;
let audioCtx = null;
let mottoLock = false;
let toastTimer = 0;
let cardBot = null;
let foundIds = new Set();
let lastJokeIndex = -1;
let celebrateTimer = 0;

const flight = {
  active: false,
  t: 0,
  dur: 0.95,
  fromPos: new THREE.Vector3(),
  toPos: new THREE.Vector3(),
  fromTgt: new THREE.Vector3(),
  toTgt: new THREE.Vector3(),
  track: null,
};

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 7);
const SPH = new THREE.SphereGeometry(1, 7, 5);
const BODY_GEO = new THREE.CapsuleGeometry(0.18, 0.34, 3, 8);
const HEAD_GEO = new THREE.SphereGeometry(0.2, 10, 8);
const LIMB_ARM = new THREE.BoxGeometry(0.08, 0.28, 0.08);
const LIMB_LEG = new THREE.BoxGeometry(0.09, 0.3, 0.09);
const FACE_GEO = new THREE.PlaneGeometry(0.36, 0.36);
const BEZEL_GEO = new THREE.CircleGeometry(0.23, 16);
const BEZEL_MAT = new THREE.MeshBasicMaterial({ color: 0x1c2430, side: THREE.DoubleSide });
const HAT_CONE = new THREE.ConeGeometry(0.13, 0.22, 6);
const HAT_POM = new THREE.SphereGeometry(0.055, 6, 5);
const HAT_BRIM = new THREE.CylinderGeometry(0.16, 0.16, 0.045, 8);
const HAT_RED = new THREE.MeshBasicMaterial({ color: 0xc0392b });
const HAT_WHITE = new THREE.MeshBasicMaterial({ color: 0xfff8f2 });
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const dummy = new THREE.Object3D();
const COL = {
  green: new THREE.Color(0x3dde6d),
  yellow: new THREE.Color(0xffd23f),
  red: new THREE.Color(0xff3b30),
  off: new THREE.Color(0x2a3038),
};

init();

async function init() {
  try {
    boot();
    const roster = await loadRoster();
    build(roster);
    await loadFaces();
    applyStatus(await loadStatus());
    bindUi();
    resize();
    applyViewMode();
    maybeSky(performance.now(), true);
    document.getElementById("loader").hidden = true;
    document.documentElement.dataset.ready = "1";
    document.documentElement.dataset.bots = String(bots.length);
    renderer.setAnimationLoop(tick);
    registerSW();
    if (new URLSearchParams(location.search).has("debug")) exposeDebug();
  } catch (err) {
    console.error(err);
    showFatal("The office could not open. Try a refresh.");
  }
}

function boot() {
  const savedQ = storageGet("bot-office-quality");
  state.lite = savedQ === "lite" ? true : savedQ === "high" ? false : detectLite();
  const savedT = storageGet("bot-office-theme");
  state.themeMode = savedT === "on" || savedT === "off" || savedT === "auto" ? savedT : "auto";

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  renderer = new THREE.WebGLRenderer({
    antialias: !state.lite,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!renderer.getContext()) throw new Error("WebGL unavailable");
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x1b2438, 1);
  canvas = renderer.domElement;
  canvas.setAttribute("aria-label", "Bot Office 3D view");
  document.getElementById("scene").appendChild(canvas);

  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;
  controls.zoomToCursor = true;
  controls.screenSpacePanning = true;
  controls.minDistance = 4;
  controls.maxDistance = 90;
  controls.minPolarAngle = 0.22;
  controls.maxPolarAngle = Math.PI / 2 - 0.08;
  controls.rotateSpeed = 0.75;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.7;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN,
  };
  controls.addEventListener("start", () => {
    flight.active = false;
  });

  hemi = new THREE.HemisphereLight(0xd7ecff, 0xe7d3b4, 1);
  sunLight = new THREE.DirectionalLight(0xfff5e8, 2);
  fillLight = new THREE.DirectionalLight(0xffc98a, 0.4);
  fillLight.position.set(4, 10, 6);
  pointLight = new THREE.PointLight(0xffb35a, 0, 32, 2);
  pointLight.position.set(0, 2.4, 0);
  scene.add(hemi, sunLight, fillLight, pointLight);

  skyCanvas = document.createElement("canvas");
  skyCanvas.width = 512;
  skyCanvas.height = 256;
  skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.DoubleSide });
  scene.background = skyTex;

  lampMat = new THREE.MeshBasicMaterial({ color: 0xffcc77 });
}

function build(roster) {
  rooms = ROOM_DEFS.map((def) => ({
    ...def,
    x: (def.col - 1) * ROOM_W,
    z: (def.row - 1) * ROOM_D,
  }));
  buildNav();

  const shell = [];
  groundMat = new THREE.MeshLambertMaterial({ color: 0xc5d4a4 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(78, 28), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  scene.add(ground);

  addBox(shell, 49.2, 0.12, 37.2, 0, 0.06, 0, 0xeadcc4);

  for (const room of rooms) {
    const color = room.team ? TEAMS[room.team] : 0xf3e6d4;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM_W - 0.28, ROOM_D - 0.28),
      new THREE.MeshBasicMaterial({ color })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(room.x, 0.145, room.z);
    scene.add(floor);
    addRoomSign(room);
  }

  addWalls(shell);
  addWindows();
  addFacade();
  addCeiling();
  addOutdoor(shell);

  const byTeam = new Map();
  for (const bot of roster) {
    const list = byTeam.get(bot.team) || [];
    list.push(bot);
    byTeam.set(bot.team, list);
  }

  const poles = [];
  for (const room of rooms) {
    if (room.lounge) continue;
    const placed = layoutDesks(byTeam.get(room.team) || []);
    for (const spot of placed) {
      const scale = spot.bot.pos === "Boss" ? 1.18 : spot.bot.pos === "Chief" ? 1.08 : 1;
      const dx = room.x + spot.slot.x;
      const dz = room.z + spot.slot.z;
      const screen = addDesk(shell, dx, dz, scale, TEAMS[room.team]);
      addChair(shell, dx, dz - 0.62 * scale, TEAMS[room.team]);
      const bot = createBot(spot.bot, room, dx, dz + 0.64 * scale, screen);
      bots.push(bot);
      botByName.set(bot.name, bot);
      poles.push({ x: dx + 0.66 * scale, z: dz + 0.08 });
      bot.poleIndex = poles.length - 1;
    }
    addPlant(shell, room.x + ROOM_W / 2 - 1.45, room.z + ROOM_D / 2 - 1.35);
  }

  const br = rooms.find((r) => r.id === "break");
  addBreakRoom(shell, br);
  addPlant(shell, br.x - ROOM_W / 2 + 1.5, br.z - ROOM_D / 2 + 1.5);

  for (const room of rooms) {
    const cord = paint(CYL, 0x5c5148, composed(room.x, 1.95, room.z, 0.035, 0.55, 0.035, 0));
    shell.push(cord);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), lampMat);
    bulb.position.set(room.x, 1.62, room.z);
    scene.add(bulb);
  }

  const merged = mergeGeometries(shell, false);
  if (!merged) throw new Error("Could not build the office mesh.");
  const officeMesh = new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ vertexColors: true }));
  scene.add(officeMesh);

  buildStackLights(poles);
  buildChristmas(br);
  buildSnow();
  buildFinds();
  buildEggs();
  buildBubbles();

  for (const bot of bots) bot.hat.visible = false;
}

function buildNav() {
  for (const room of rooms) {
    nodes[room.id] = { id: room.id, x: room.x, z: room.z, links: [] };
  }
  for (let i = 0; i < rooms.length; i += 1) {
    for (let j = i + 1; j < rooms.length; j += 1) {
      const a = rooms[i];
      const b = rooms[j];
      if (Math.abs(a.col - b.col) + Math.abs(a.row - b.row) !== 1) continue;
      const id = [a.id, b.id].sort().join("|");
      nodes[id] = { id, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, links: [] };
      connect(a.id, id);
      connect(b.id, id);
    }
  }
  const br = rooms.find((r) => r.id === "break");
  nodes.coffee = { id: "coffee", x: br.x + 2.5, z: br.z - 1.5, links: [] };
  nodes.couch = { id: "couch", x: br.x - 2.5, z: br.z + 1.15, links: [] };
  connect("break", "coffee");
  connect("break", "couch");
}

function connect(a, b) {
  if (!nodes[a].links.includes(b)) nodes[a].links.push(b);
  if (!nodes[b].links.includes(a)) nodes[b].links.push(a);
}

function addWalls(shell) {
  const t = 0.18;
  const wallH = 2.85;
  const wallY = FLOOR_Y + wallH / 2;
  const ext = 0xe4d2b4;
  const door = 1.7;
  for (const [a, b] of intervals(-24, 24, [0], door)) {
    const len = b - a;
    const x = (a + b) / 2;
    addSolid(shell, len, wallH, t, x, wallY, 18, ext);
  }
  addSolid(shell, 48, wallH, t, 0, wallY, -18, ext);
  addSolid(shell, t, wallH, 36 - t, 24, wallY, 0, ext);
  addSolid(shell, t, wallH, 36 - t, -24, wallY, 0, ext);
  addDoorTrim(shell, 0, 18, 0, door);

  const gap = 1.7;
  const interior = 0xf4ecdf;
  const headerH = 0.7;
  const headerY = FLOOR_Y + wallH - headerH / 2;
  const bodyH = wallH - headerH;
  const bodyY = FLOOR_Y + bodyH / 2;
  for (const x of [-8, 8]) {
    for (const [a, b] of intervals(-18, 18, [-12, 0, 12], gap)) {
      const len = b - a;
      const z = (a + b) / 2;
      addSolid(shell, t, bodyH, len, x, bodyY, z, interior);
    }
    addBox(shell, t, headerH, 36, x, headerY, 0, interior);
    for (const z of [-12, 0, 12]) addDoorTrim(shell, x, z, Math.PI / 2, gap);
  }
  for (const z of [-6, 6]) {
    for (const [a, b] of intervals(-24, 24, [-16, 0, 16], gap)) {
      const len = b - a;
      const x = (a + b) / 2;
      addSolid(shell, len, bodyH, t, x, bodyY, z, interior);
    }
    addBox(shell, 48, headerH, t, 0, headerY, z, interior);
    for (const x of [-16, 0, 16]) addDoorTrim(shell, x, z, 0, gap);
  }
}

function addDoorTrim(shell, x, z, rotY, width) {
  const wood = 0x8d6a45;
  const h = 2.15;
  const y = FLOOR_Y + h / 2;
  const right = rotY === 0 ? { x: 1, z: 0 } : { x: 0, z: 1 };
  const jamb = 0.08;
  addBox(shell, jamb, h, 0.12, x - right.x * (width / 2), y, z - right.z * (width / 2), wood);
  addBox(shell, jamb, h, 0.12, x + right.x * (width / 2), y, z + right.z * (width / 2), wood);
  addBox(shell, rotY === 0 ? width : 0.12, 0.1, rotY === 0 ? 0.12 : width, x, FLOOR_Y + h, z, wood);
}

function intervals(start, end, gaps, width) {
  const cuts = gaps.map((g) => [g - width / 2, g + width / 2]).sort((a, b) => a[0] - b[0]);
  const out = [];
  let cursor = start;
  for (const [a, b] of cuts) {
    if (a > cursor + 0.05) out.push([cursor, a]);
    cursor = Math.max(cursor, b);
  }
  if (end > cursor + 0.05) out.push([cursor, end]);
  return out;
}

function addWindows() {
  const specs = [];
  for (const x of [-15, -5, 5, 15]) {
    specs.push([x, 1.55, 18.12, 0]);
    specs.push([x, 1.55, -18.12, Math.PI]);
  }
  for (const z of [-12, 0, 12]) {
    specs.push([24.12, 1.55, z, Math.PI / 2]);
    specs.push([-24.12, 1.55, z, -Math.PI / 2]);
  }
  const shell = [];
  for (const [x, y, z, rot] of specs) addWindow(shell, x, y, z, rot, 1.8, 1.15);
  if (shell.length) {
    const merged = mergeGeometries(shell, false);
    scene.add(new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ vertexColors: true })));
  }
}

function addWindow(shell, x, y, z, rotY, w, h) {
  const right = new THREE.Vector3(Math.cos(rotY), 0, -Math.sin(rotY));
  const normal = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY));
  const t = 0.08;
  const wood = 0xf7f1e6;
  const place = (px, py, pz, sx, sy, sz) => {
    shell.push(paint(BOX, wood, composed(px, py, pz, sx, sy, sz, rotY)));
  };
  place(x, y + h / 2, z, w + t, t, t);
  place(x, y - h / 2, z, w + t, t, t);
  place(x - right.x * (w / 2), y, z - right.z * (w / 2), t, h, t);
  place(x + right.x * (w / 2), y, z + right.z * (w / 2), t, h, t);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.14, h - 0.14), skyMat);
  pane.position.set(x, y, z).addScaledVector(normal, 0.03);
  pane.rotation.y = rotY;
  scene.add(pane);
}

function addFacade() {
  const title = makeSignMesh("BOT OFFICE", "#2c2416", "#fff6e8", 3.4, 0.55);
  title.position.set(0, 2.45, 18.28);
  scene.add(title);

  mottoMesh = makeSignMesh("Motto", "#2c2416", "#f4d36a", 2.2, 0.7);
  // Far wall of the first room, right of the inner door, facing the front door.
  // The wall face is z=6.09; x=2.25 keeps the whole sign in the doorway view.
  mottoMesh.position.set(2.25, 1.55, 6.14);
  mottoMesh.userData.pick = { type: "motto" };
  scene.add(mottoMesh);
  pickables.push(mottoMesh);
}

function addRoomSign(room) {
  const mesh = makeSignMesh(
    room.team || "Break room",
    cssHex(room.team ? TEAMS[room.team] : 0x8d6e63),
    inkOn(room.team ? TEAMS[room.team] : 0x8d6e63),
    2.4,
    0.42
  );
  mesh.position.set(room.x - 3.4, 1.7, room.z - ROOM_D / 2 + 0.32);
  scene.add(mesh);
}

function addCeiling() {
  roof = new THREE.Mesh(
    new THREE.PlaneGeometry(48.2, 36.2),
    new THREE.MeshLambertMaterial({ color: 0x4a433c, side: THREE.FrontSide })
  );
  roof.rotation.x = -Math.PI / 2;
  roof.position.y = 2.78;
  scene.add(roof);
}

function addOutdoor(shell) {
  addBox(shell, 54, 0.06, 8, 0, 0.04, 22, 0xc5bfb6);
  addBox(shell, 40, 0.05, 18, 0, 0.03, 33, 0x3c424a);
  for (let i = -2; i <= 2; i += 1) {
    addBox(shell, 0.08, 0.01, 4.2, i * 3.2, 0.07, 31, 0xe7e2d4);
  }
  const cars = [
    [-14, 30, 0xc0392b],
    [14, 30, 0x2471a3],
    [-14, 37, 0x7d3c98],
    [14, 37, 0xd4a017],
  ];
  for (const [x, z, color] of cars) {
    addSolid(shell, 1.7, 0.55, 3.4, x, 0.45, z, color);
    addBox(shell, 1.3, 0.4, 1.5, x, 0.85, z + 0.2, 0xd5e7ef);
  }
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.16, 0.7, 5);
  const leafGeo = new THREE.ConeGeometry(0.7, 1.5, 6);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshLambertMaterial({ color: 0x6b4423 }), 10);
  const leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshLambertMaterial({ color: 0x2f7d45 }), 10);
  const spots = [
    [-20, 26], [20, 26], [-22, 40], [22, 40], [-8, 42], [8, 42], [-28, 14], [28, 14], [-28, -8], [28, -8],
  ];
  spots.forEach(([x, z], i) => {
    dummy.position.set(x, 0.45, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 1.45, z);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
    addCollider(x, z, 0.7, 0.7);
  });
  trunks.instanceMatrix.needsUpdate = true;
  leaves.instanceMatrix.needsUpdate = true;
  scene.add(trunks, leaves);
}

function addDesk(shell, x, z, scale, color) {
  const topW = 1.16 * scale;
  const topD = 0.7 * scale;
  const topT = 0.07;
  const topY = FLOOR_Y + 0.58 + topT / 2;
  addBox(shell, topW, topT, topD, x, topY, z, 0xc4a574);
  addBox(shell, topW * 0.7, 0.02, topD * 0.52, x, topY + 0.045, z + 0.02, color);
  const legH = 0.58;
  const lx = topW / 2 - 0.08;
  const lz = topD / 2 - 0.08;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(shell, 0.07, legH, 0.07, x + sx * lx, FLOOR_Y + legH / 2, z + sz * lz, 0x6b4e34);
    }
  }
  addBox(shell, 0.32 * scale, 0.03, 0.12 * scale, x, topY + 0.06, z + 0.14 * scale, 0x22262b);
  const my = topY + 0.22;
  const mz = z - topD * 0.22;
  addBox(shell, 0.46 * scale, 0.3 * scale, 0.05, x, my, mz, 0x2c333a);
  addCollider(x, z, topW + 0.15, topD + 0.15);
  return { x, y: my, z: mz + 0.045, w: 0.36 * scale, h: 0.22 * scale };
}

function addChair(shell, x, z, color) {
  addBox(shell, 0.38, 0.07, 0.36, x, FLOOR_Y + 0.46, z, 0x3e3a38);
  addBox(shell, 0.38, 0.32, 0.07, x, FLOOR_Y + 0.68, z - 0.16, color);
}

function addPlant(shell, x, z) {
  addCyl(shell, 0.16, 0.22, x, FLOOR_Y + 0.11, z, 0xc47a4a);
  addSphere(shell, 0.26, x, FLOOR_Y + 0.4, z, 0x3f7d45);
  addSphere(shell, 0.16, x + 0.14, FLOOR_Y + 0.48, z + 0.06, 0x4e9a52);
}

function addBreakRoom(shell, room) {
  const cx = nodes.coffee.x;
  const cz = nodes.coffee.z - 0.7;
  addBox(shell, 1.2, 0.72, 0.48, cx, FLOOR_Y + 0.36, cz, 0x4a403c);
  addBox(shell, 0.28, 0.24, 0.22, cx - 0.22, FLOOR_Y + 0.84, cz, 0x2a2a2a);
  addCyl(shell, 0.07, 0.08, cx + 0.2, FLOOR_Y + 0.78, cz + 0.05, 0xf4f1ea);
  const ux = nodes.couch.x;
  const uz = nodes.couch.z + 0.7;
  addBox(shell, 1.55, 0.32, 0.55, ux, FLOOR_Y + 0.32, uz, 0x8d5a4a);
  addBox(shell, 1.55, 0.42, 0.12, ux, FLOOR_Y + 0.64, uz + 0.22, 0x7a4c3e);
  addBox(shell, 0.12, 0.32, 0.55, ux - 0.74, FLOOR_Y + 0.48, uz, 0x7a4c3e);
  addBox(shell, 0.12, 0.32, 0.55, ux + 0.74, FLOOR_Y + 0.48, uz, 0x7a4c3e);
  addCollider(cx, cz, 1.25, 0.6);
  addCollider(ux, uz, 1.7, 0.7);
}

function createBot(meta, room, x, z, screenInfo) {
  const teamHex = TEAMS[meta.team] || TEAMS.Utility;
  const bodyMat = new THREE.MeshLambertMaterial({ color: teamHex });
  const faceMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent: true,
    alphaTest: 0.45,
  });
  const model = new THREE.Group();
  const scale = meta.pos === "Boss" ? 1.12 : meta.pos === "Chief" ? 1.06 : 1;
  model.scale.setScalar(scale);

  const body = new THREE.Mesh(BODY_GEO, bodyMat);
  body.position.y = 0.67;
  const head = new THREE.Mesh(HEAD_GEO, bodyMat);
  head.position.y = 1.18;
  const screen = new THREE.Group();
  screen.position.set(0, 1.18, 0.02);
  const bezel = new THREE.Mesh(BEZEL_GEO, BEZEL_MAT);
  bezel.scale.set(0.7, 0.7, 1);
  bezel.position.z = 0.19;
  const face = new THREE.Mesh(FACE_GEO, faceMat);
  face.scale.set(0.78, 0.78, 1);
  face.position.z = 0.21;
  screen.add(bezel, face);

  const armL = limb(LIMB_ARM, bodyMat, -0.28, 0.86);
  const armR = limb(LIMB_ARM, bodyMat, 0.28, 0.86);
  const legL = limb(LIMB_LEG, bodyMat, -0.1, 0.32);
  const legR = limb(LIMB_LEG, bodyMat, 0.1, 0.32);
  model.add(body, head, screen, armL, armR, legL, legR);

  const hat = makeHat();
  model.add(hat);

  const rig = new THREE.Group();
  rig.position.set(x, FLOOR_Y, z);
  rig.add(model);
  scene.add(rig);

  const nameSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeNameTexture(meta.name), transparent: true, depthWrite: false })
  );
  nameSprite.position.y = 1.58;
  nameSprite.scale.set(1.05, 0.26, 1);
  nameSprite.center.set(0.5, 0);
  rig.add(nameSprite);

  const bang = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: bangTexture(),
      transparent: true,
      depthWrite: false,
      sizeAttenuation: false,
    })
  );
  bang.position.y = 2.05;
  bang.scale.set(0.055, 0.055, 1);
  bang.visible = false;
  rig.add(bang);

  const shadow = new THREE.Mesh(shadowGeo(), shadowMat());
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, FLOOR_Y + 0.02, z);
  scene.add(shadow);

  const screenMat = new THREE.MeshLambertMaterial({ color: 0x22262b, emissive: 0x111111, emissiveIntensity: 0.2 });
  const monitor = new THREE.Mesh(new THREE.PlaneGeometry(screenInfo.w, screenInfo.h), screenMat);
  monitor.position.set(screenInfo.x, screenInfo.y, screenInfo.z);
  scene.add(monitor);

  const bot = {
    ...meta,
    teamColor: new THREE.Color(teamHex),
    roomId: room.id,
    rig,
    model,
    screen,
    armL,
    armR,
    legL,
    legR,
    hat,
    bang,
    shadow,
    bodyMat,
    faceMat,
    screenMat,
    desk: { x, z },
    baseY: FLOOR_Y,
    status: "idle",
    note: "",
    phase: bots.length * 0.7,
    index: bots.length,
    moving: false,
    woohoo: 0,
    danceUntil: 0,
    bubble: null,
    nav: {
      mode: "desk",
      path: [],
      pathI: 0,
      wait: 0,
      think: 6 + Math.random() * 8,
      patrol: false,
      patrolI: (bots.length + 3) % PATROL.length,
      after: "desk",
      waitFor: 3,
      breakSpot: null,
    },
  };
  const pick = { type: "bot", name: meta.name };
  tagPick(rig, pick);
  pickables.push(rig);
  return bot;
}

function limb(geo, material, x, y) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = -geo.parameters.height / 2;
  pivot.add(mesh);
  return pivot;
}

function makeHat() {
  const g = new THREE.Group();
  const brim = new THREE.Mesh(HAT_BRIM, HAT_WHITE);
  const cone = new THREE.Mesh(HAT_CONE, HAT_RED);
  cone.position.y = 0.12;
  cone.rotation.z = 0.28;
  const pom = new THREE.Mesh(HAT_POM, HAT_WHITE);
  pom.position.set(0.08, 0.26, 0);
  g.add(brim, cone, pom);
  g.position.y = 1.36;
  return g;
}

function buildStackLights(poles) {
  const n = poles.length;
  const poleMat = new THREE.MeshBasicMaterial({ color: 0x6e5b49 });
  const poleMesh = new THREE.InstancedMesh(CYL, poleMat, n);
  lensMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    n * 3
  );
  ringMesh = new THREE.InstancedMesh(
    new THREE.RingGeometry(0.28, 0.48, 18),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
    n
  );
  lensMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3 * 3), 3);
  ringMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  poles.forEach((p, i) => {
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(p.x, FLOOR_Y + 0.62, p.z);
    dummy.scale.set(0.08, 1.24, 0.08);
    dummy.updateMatrix();
    poleMesh.setMatrixAt(i, dummy.matrix);
    const heights = [0.72, 0.96, 1.18];
    for (let k = 0; k < 3; k += 1) {
      dummy.position.set(p.x, FLOOR_Y + heights[k], p.z);
      dummy.scale.set(0.085, 0.085, 0.085);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      lensMesh.setMatrixAt(i * 3 + k, dummy.matrix);
    }
    dummy.position.set(p.x, FLOOR_Y + 0.03, p.z);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ringMesh.setMatrixAt(i, dummy.matrix);
  });
  poleMesh.instanceMatrix.needsUpdate = true;
  lensMesh.instanceMatrix.needsUpdate = true;
  ringMesh.instanceMatrix.needsUpdate = true;
  poleMesh.frustumCulled = false;
  lensMesh.frustumCulled = false;
  ringMesh.frustumCulled = false;
  scene.add(poleMesh, lensMesh, ringMesh);
}

function buildChristmas(br) {
  christmasRoot = new THREE.Group();
  const tx = br.x + 4.3;
  const tz = br.z + 3.1;
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.4, 6), new THREE.MeshBasicMaterial({ color: 0x6b4423 }));
  trunk.position.y = FLOOR_Y + 0.2;
  const low = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.35, 7), new THREE.MeshBasicMaterial({ color: 0x1e7a45 }));
  low.position.y = FLOOR_Y + 0.95;
  const high = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.0, 7), new THREE.MeshBasicMaterial({ color: 0x27a35a }));
  high.position.y = FLOOR_Y + 1.55;
  tree.add(trunk, low, high);
  const ornamentGeo = new THREE.SphereGeometry(0.07, 6, 5);
  const ornamentColors = [0xc0392b, 0xf1c40f, 0xfff6e8, 0x2471a3];
  for (let i = 0; i < 8; i += 1) {
    const ball = new THREE.Mesh(ornamentGeo, new THREE.MeshBasicMaterial({ color: ornamentColors[i % 4] }));
    const a = (i / 8) * Math.PI * 2;
    const r = i < 4 ? 0.45 : 0.28;
    const y = FLOOR_Y + (i < 4 ? 0.85 : 1.35);
    ball.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    tree.add(ball);
  }
  tree.position.set(tx, 0, tz);
  christmasRoot.add(tree);

  const lights = [];
  const garland = [];
  const lines = [
    { x: -8, z0: -18, z1: 18, axis: "z" },
    { x: 8, z0: -18, z1: 18, axis: "z" },
    { z: -6, x0: -24, x1: 24, axis: "x" },
    { z: 6, x0: -24, x1: 24, axis: "x" },
  ];
  for (const line of lines) {
    if (line.axis === "z") {
      for (let z = line.z0 + 1; z < line.z1; z += 1.5) {
        lights.push([line.x, 2.45, z]);
        garland.push([line.x, 2.28, z]);
      }
    } else {
      for (let x = line.x0 + 1; x < line.x1; x += 1.5) {
        lights.push([x, 2.45, line.z]);
        garland.push([x, 2.28, line.z]);
      }
    }
  }
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 3;
    const r = 0.6 * (1 - i / 12);
    lights.push([tx + Math.cos(a) * r, FLOOR_Y + 0.45 + i * 0.1, tz + Math.sin(a) * r]);
  }
  const palette = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0xfff4d6, 0xe67e22];
  lightBase = palette.map((hex, i) => new THREE.Color(palette[i % palette.length]));
  lightMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.055, 6, 5),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    lights.length
  );
  lightMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(lights.length * 3), 3);
  lights.forEach((p, i) => {
    dummy.position.set(p[0], p[1], p[2]);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lightMesh.setMatrixAt(i, dummy.matrix);
    const c = lightBase[i % lightBase.length];
    lightMesh.instanceColor.setXYZ(i, c.r, c.g, c.b);
  });
  lightMesh.instanceMatrix.needsUpdate = true;
  lightMesh.instanceColor.needsUpdate = true;
  lightMesh.frustumCulled = false;
  christmasRoot.add(lightMesh);

  const garlandMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.07, 5, 4),
    new THREE.MeshBasicMaterial({ color: 0x1e7a45 }),
    garland.length
  );
  garland.forEach((p, i) => {
    dummy.position.set(p[0], p[1], p[2]);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    garlandMesh.setMatrixAt(i, dummy.matrix);
  });
  garlandMesh.instanceMatrix.needsUpdate = true;
  garlandMesh.frustumCulled = false;
  christmasRoot.add(garlandMesh);
  scene.add(christmasRoot);
  christmasRoot.visible = false;
}

function buildSnow() {
  const count = state.lite ? 36 : 70;
  snowPos = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const p = outsidePoint();
    snowPos[i * 3] = p.x;
    snowPos[i * 3 + 1] = 2 + Math.random() * 7;
    snowPos[i * 3 + 2] = p.z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  snow = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.9, depthWrite: false })
  );
  snow.visible = false;
  scene.add(snow);
}

function outsidePoint() {
  return {
    x: -34 + Math.random() * 68,
    z: -28 + Math.random() * 56,
  };
}

function flakeInside(x, z) {
  return Math.abs(x) < 23.6 && Math.abs(z) < 17.6;
}

function buildEggs() {
  const kinds = ["duck", "gift", "radio", "cookie", "balloon", "star", "book"];
  const desks = bots.map((b) => b.desk);
  let made = 0;
  let guard = 0;
  while (made < kinds.length && guard < 80) {
    guard += 1;
    const room = rooms[Math.floor(Math.random() * rooms.length)];
    const x = room.x + (Math.random() - 0.5) * (ROOM_W - 4);
    const z = room.z + (Math.random() - 0.5) * (ROOM_D - 4);
    const clear = desks.every((d) => Math.hypot(d.x - x, d.z - z) > 1.7);
    const clearEgg = eggs.every((e) => Math.hypot(e.x - x, e.z - z) > 1.8);
    const clearFind = finds.every((e) => Math.hypot(e.x - x, e.z - z) > 1.6);
    if (!clear || !clearEgg || !clearFind) continue;
    const kind = kinds[made];
    const group = makeEgg(kind);
    group.position.set(x, FLOOR_Y, z);
    const egg = { id: made, kind, group, x, z, baseY: FLOOR_Y, pop: 0, spent: false };
    group.userData.pick = { type: "egg", id: made };
    tagPick(group, egg.group.userData.pick);
    scene.add(group);
    pickables.push(group);
    eggs.push(egg);
    made += 1;
  }
}

function makeEgg(kind) {
  const g = new THREE.Group();
  if (kind === "duck") {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe14a })));
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 5), new THREE.MeshBasicMaterial({ color: 0xe67e22 }));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.02, 0.16);
    g.add(beak);
    g.position.y = 0.16;
  } else if (kind === "gift") {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), new THREE.MeshBasicMaterial({ color: 0xc0392b }));
    box.position.y = 0.16;
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.3), new THREE.MeshBasicMaterial({ color: 0xf1c40f }));
    ribbon.position.y = 0.16;
    g.add(box, ribbon);
  } else if (kind === "radio") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.14), new THREE.MeshBasicMaterial({ color: 0x2471a3 }));
    body.position.y = 0.16;
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 4), new THREE.MeshBasicMaterial({ color: 0xdddddd }));
    ant.position.set(0.1, 0.38, 0);
    g.add(body, ant);
  } else if (kind === "cookie") {
    const cookie = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 8), new THREE.MeshBasicMaterial({ color: 0xc48a4a }));
    cookie.position.y = 0.08;
    g.add(cookie);
  } else if (kind === "balloon") {
    const balloon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe74c3c }));
    balloon.position.y = 0.55;
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.4, 4), new THREE.MeshBasicMaterial({ color: 0xeeeeee }));
    string.position.y = 0.28;
    g.add(balloon, string);
  } else if (kind === "star") {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xf4d36a }));
    star.position.y = 0.2;
    g.add(star);
  } else {
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.18), new THREE.MeshBasicMaterial({ color: 0x1f6aa5 }));
    book.position.y = 0.06;
    g.add(book);
  }
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 8, 6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.y = 0.22;
  g.add(hit);
  return g;
}

function buildFinds() {
  const school = rooms.find((room) => room.id === "school");
  const money = rooms.find((room) => room.id === "money");
  const fun = rooms.find((room) => room.id === "fun");
  const br = rooms.find((room) => room.id === "break");
  const auto = botByName.get("AutoBot");
  const brain = botByName.get("BrainStorm Bot");
  const plantX = fun.x + ROOM_W / 2 - 1.45;
  const plantZ = fun.z + ROOM_D / 2 - 1.35;
  const counterX = nodes.coffee.x;
  const counterZ = nodes.coffee.z - 0.7;

  addFind({
    id: "starship",
    kind: "starship",
    line: "Tiny Starship, tiny hop. The chopsticks caught it.",
    x: school.x - ROOM_W / 2 + 1.45,
    y: 1.78,
    z: school.z - ROOM_D / 2 + 0.46,
    view: { x: 0, z: 1 },
    viewDist: 1.9,
    aimY: 2.05,
    hit: 0.42,
    hitY: 0.22,
    build: buildStarship,
  });
  addFind({
    id: "mars",
    kind: "mars",
    line: "Mars: 0 reviews, 5 stars. The note says Wen Mars?",
    x: counterX + 0.46,
    y: FLOOR_Y + 0.72,
    z: counterZ + 0.02,
    view: { x: 0.15, z: 1 },
    viewDist: 1.25,
    aimY: 1.05,
    hit: 0.28,
    hitY: 0.1,
    build: buildMarsMug,
  });
  addFind({
    id: "cybertruck",
    kind: "cybertruck",
    line: "A toy Cybertruck. The window came pre-cracked.",
    x: auto.desk.x + 0.62,
    y: FLOOR_Y,
    z: auto.desk.z - 0.06,
    rotY: Math.PI / 2,
    view: { x: 1, z: -0.2 },
    viewDist: 1.55,
    aimY: 0.32,
    hit: 0.28,
    hitY: 0.16,
    build: buildCybertruck,
  });
  addFind({
    id: "doge",
    kind: "doge",
    line: "Much office. Very hidden. Wow.",
    x: plantX + 0.36,
    y: FLOOR_Y,
    z: plantZ + 0.42,
    view: { x: 0.2, z: -1 },
    viewDist: 1.45,
    aimY: 0.36,
    hit: 0.3,
    hitY: 0.18,
    build: buildDoge,
  });
  addFind({
    id: "flamethrower",
    kind: "flamethrower",
    line: "The box says Not a Flamethrower. It seems sincere.",
    x: brain.desk.x - 0.42,
    y: FLOOR_Y,
    z: brain.desk.z - 0.02,
    rotY: -Math.PI / 2,
    view: { x: -1, z: 0.15 },
    viewDist: 1.5,
    aimY: 0.28,
    hit: 0.3,
    hitY: 0.16,
    build: buildFlameBox,
  });
  addFind({
    id: "sticker",
    kind: "sticker",
    line: "A sticker with two favorite numbers. The budget team has not commented.",
    x: money.x - ROOM_W / 2 + 0.28,
    y: 0.52,
    z: money.z - 3.15,
    rotY: Math.PI / 2,
    view: { x: 1, z: 0 },
    viewDist: 1.15,
    aimY: 0.5,
    hit: 0.26,
    hitY: 0,
    build: buildSticker,
  });
  addFind({
    id: "rud",
    kind: "rud",
    line: "Rapid Unscheduled Disassembly. Please give the printer some room.",
    x: -5.8,
    y: FLOOR_Y,
    z: 14.5,
    rotY: Math.PI / 2,
    view: { x: 1, z: -0.2 },
    viewDist: 2.15,
    aimY: 0.85,
    hit: 0.55,
    hitY: 0.45,
    build: buildRud,
  });
  addFind({
    id: "banana",
    kind: "banana",
    line: "A banana, taped to the wall. The break room calls it a show.",
    x: br.x + ROOM_W / 2 - 0.36,
    y: 1.46,
    z: br.z + 4.55,
    rotY: Math.PI / 2,
    view: { x: -1, z: 0.2 },
    viewDist: 1.55,
    aimY: 1.5,
    hit: 0.28,
    hitY: 0,
    build: buildBanana,
  });

  const known = new Set(finds.map((find) => find.id));
  foundIds = new Set([...loadFoundIds()].filter((id) => known.has(id)));
  updateEggCount();
}

function addFind(spec) {
  const group = new THREE.Group();
  group.position.set(spec.x, spec.y, spec.z);
  if (spec.rotY) group.rotation.y = spec.rotY;
  const parts = spec.build(group) || {};
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(spec.hit || 0.3, 8, 6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.y = spec.hitY != null ? spec.hitY : 0.16;
  group.add(hit);
  tagPick(group, { type: "find", id: spec.id });
  scene.add(group);
  pickables.push(group);
  finds.push({
    id: spec.id,
    kind: spec.kind,
    line: spec.line,
    group,
    x: spec.x,
    z: spec.z,
    parts,
    hop: 0,
    hopT: 0,
    view: spec.view,
    viewDist: spec.viewDist,
    aimY: spec.aimY,
  });
}

function flatMesh(geo, color, x, y, z) {
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
  mesh.position.set(x, y, z);
  return mesh;
}

function buildStarship(group) {
  const wood = 0xc4a574;
  const steel = 0xd5d8dc;
  const dark = 0x2c333a;
  const white = 0xf7f4ef;
  const shelf = flatMesh(new THREE.BoxGeometry(0.86, 0.05, 0.3), wood, 0, 0, 0);
  const bracketL = flatMesh(new THREE.BoxGeometry(0.06, 0.14, 0.18), wood, -0.3, -0.08, 0.02);
  const bracketR = flatMesh(new THREE.BoxGeometry(0.06, 0.14, 0.18), wood, 0.3, -0.08, 0.02);
  group.add(shelf, bracketL, bracketR);

  const rocket = new THREE.Group();
  rocket.position.y = 0.2;
  const body = flatMesh(new THREE.CylinderGeometry(0.07, 0.08, 0.34, 8), steel, 0, 0.17, 0);
  const nose = flatMesh(new THREE.ConeGeometry(0.07, 0.14, 8), white, 0, 0.41, 0);
  const band = flatMesh(new THREE.CylinderGeometry(0.086, 0.086, 0.035, 8), dark, 0, 0.08, 0);
  const flame = flatMesh(new THREE.ConeGeometry(0.045, 0.14, 6), 0xe67e22, 0, -0.08, 0);
  flame.rotation.x = Math.PI;
  flame.visible = false;
  rocket.add(body, nose, band, flame);
  const finGeo = new THREE.BoxGeometry(0.025, 0.1, 0.09);
  for (let i = 0; i < 4; i += 1) {
    const fin = flatMesh(finGeo, dark, 0, 0.02, 0);
    const angle = (i / 4) * Math.PI * 2;
    fin.position.set(Math.cos(angle) * 0.09, 0.02, Math.sin(angle) * 0.09);
    rocket.add(fin);
  }

  const armL = chopstick(-0.24);
  const armR = chopstick(0.24);
  group.add(rocket, armL, armR);
  return { rocket, rocketBase: 0.2, armL, armR, flame };
}

function chopstick(x) {
  const arm = new THREE.Group();
  arm.position.set(x, 0, 0);
  const post = flatMesh(new THREE.BoxGeometry(0.045, 0.52, 0.045), 0x2c333a, 0, 0.26, 0);
  const claw = flatMesh(new THREE.BoxGeometry(0.1, 0.04, 0.07), 0xd5d8dc, x < 0 ? 0.04 : -0.04, 0.5, 0);
  arm.add(post, claw);
  return arm;
}

function buildMarsMug(group) {
  const globe = flatMesh(new THREE.SphereGeometry(0.09, 12, 10), 0xc0392b, 0, 0.13, 0);
  const spot = flatMesh(new THREE.SphereGeometry(0.028, 7, 6), 0x7b241c, 0.055, 0.16, 0.05);
  const saucer = flatMesh(new THREE.CylinderGeometry(0.11, 0.09, 0.028, 12), 0xf4f1ea, 0, 0.02, 0);
  const note = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 0.12),
    new THREE.MeshBasicMaterial({ map: paintNote(), side: THREE.DoubleSide })
  );
  note.position.set(-0.2, 0.1, 0.05);
  note.rotation.x = -0.55;
  group.add(globe, spot, saucer, note);
}

function buildCybertruck(group) {
  const steel = 0xc5c9ce;
  const body = flatMesh(new THREE.BoxGeometry(0.5, 0.1, 0.2), steel, 0, 0.1, 0);
  const cabin = flatMesh(new THREE.BoxGeometry(0.28, 0.1, 0.18), steel, -0.02, 0.18, 0);
  cabin.rotation.z = 0.22;
  const glass = flatMesh(new THREE.BoxGeometry(0.2, 0.08, 0.17), 0x1c1f24, 0.01, 0.2, 0);
  const crackA = flatMesh(new THREE.BoxGeometry(0.12, 0.016, 0.018), 0xf7f4ef, 0.04, 0.22, 0.09);
  crackA.rotation.z = 0.6;
  const crackB = flatMesh(new THREE.BoxGeometry(0.08, 0.014, 0.016), 0xf7f4ef, 0.08, 0.19, 0.09);
  crackB.rotation.z = -0.85;
  group.add(body, cabin, glass, crackA, crackB);
  const wheelGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.04, 8);
  for (const [x, z] of [[-0.15, 0.1], [-0.15, -0.1], [0.15, 0.1], [0.15, -0.1]]) {
    const wheel = flatMesh(wheelGeo, 0x1c1f24, x, 0.048, z);
    wheel.rotation.x = Math.PI / 2;
    group.add(wheel);
  }
}

function buildDoge(group) {
  const fur = 0xe6b15a;
  const body = flatMesh(new THREE.SphereGeometry(0.13, 10, 8), fur, 0, 0.15, 0);
  body.scale.set(1.05, 0.78, 0.9);
  const head = flatMesh(new THREE.SphereGeometry(0.1, 10, 8), fur, 0, 0.3, 0.05);
  const snout = flatMesh(new THREE.SphereGeometry(0.055, 8, 6), 0xfff6e4, 0, 0.27, 0.12);
  const nose = flatMesh(new THREE.SphereGeometry(0.022, 6, 5), 0x2c2416, 0, 0.28, 0.17);
  const earL = flatMesh(new THREE.ConeGeometry(0.048, 0.13, 6), fur, -0.06, 0.42, 0.02);
  earL.rotation.z = 0.45;
  const earR = flatMesh(new THREE.ConeGeometry(0.048, 0.13, 6), fur, 0.06, 0.42, 0.02);
  earR.rotation.z = -0.45;
  const eyeL = flatMesh(new THREE.SphereGeometry(0.02, 6, 5), 0x2c2416, -0.038, 0.32, 0.13);
  const eyeR = flatMesh(new THREE.SphereGeometry(0.02, 6, 5), 0x2c2416, 0.038, 0.32, 0.13);
  const paw = new THREE.SphereGeometry(0.032, 6, 5);
  group.add(
    body, head, snout, nose, earL, earR, eyeL, eyeR,
    flatMesh(paw, fur, -0.06, 0.04, 0.08),
    flatMesh(paw, fur, 0.06, 0.04, 0.08)
  );
}

function buildFlameBox(group) {
  const box = flatMesh(new THREE.BoxGeometry(0.36, 0.28, 0.3), 0xc4a06a, 0, 0.14, 0);
  const tape = flatMesh(new THREE.BoxGeometry(0.07, 0.29, 0.302), 0xe6d3a1, 0, 0.14, 0);
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.2),
    new THREE.MeshBasicMaterial({ map: paintBoxLabel(), side: THREE.DoubleSide })
  );
  label.position.set(0, 0.15, 0.16);
  group.add(box, tape, label);
}

function buildSticker(group) {
  const sticker = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.3),
    new THREE.MeshBasicMaterial({ map: paintSticker(), transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  group.add(sticker);
}

function buildRud(group) {
  const body = flatMesh(new THREE.BoxGeometry(0.48, 0.28, 0.36), 0x5d6d7e, 0, 0.2, 0);
  const top = flatMesh(new THREE.BoxGeometry(0.42, 0.06, 0.3), 0x34495e, 0, 0.36, 0);
  const paper = flatMesh(new THREE.BoxGeometry(0.28, 0.015, 0.18), 0xfffaf3, 0, 0.4, 0.14);
  const slot = flatMesh(new THREE.BoxGeometry(0.3, 0.045, 0.02), 0x1c2430, 0, 0.22, 0.185);
  const lamp = flatMesh(new THREE.SphereGeometry(0.025, 6, 5), 0x3dde6d, 0.16, 0.3, 0.16);
  const post = flatMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 6), 0x2c2416, -0.58, 0.46, 0);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.5),
    new THREE.MeshBasicMaterial({ map: paintWarning(), side: THREE.DoubleSide })
  );
  sign.position.set(-0.58, 0.92, 0);
  group.add(body, top, paper, slot, lamp, post, sign);
}

function buildBanana(group) {
  const curve = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.048, 8, 18, Math.PI * 0.78),
    new THREE.MeshBasicMaterial({ color: 0xf4d03f })
  );
  const arc = Math.PI * 0.78;
  const tip = flatMesh(new THREE.SphereGeometry(0.04, 8, 6), 0x6b4423, Math.cos(arc) * 0.18, Math.sin(arc) * 0.18, 0);
  const mid = arc / 2;
  const tape = flatMesh(new THREE.BoxGeometry(0.3, 0.055, 0.012), 0xd5d8dc, Math.cos(mid) * 0.16, Math.sin(mid) * 0.16, 0.06);
  tape.rotation.z = 1.05;
  curve.add(tip, tape);
  curve.rotation.z = -1.05;
  group.add(curve);
}

function loadFoundIds() {
  const raw = storageGet(EGG_STORE);
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id) => typeof id === "string"));
  } catch {
    return new Set();
  }
}

function saveFoundIds() {
  storageSet(EGG_STORE, JSON.stringify([...foundIds]));
}

function updateEggCount() {
  const total = finds.length || 8;
  const label = `Easter eggs found: ${foundIds.size}/${total}`;
  const el = document.getElementById("egg-count");
  if (el) el.textContent = label;
  document.documentElement.dataset.eggs = `${foundIds.size}/${total}`;
}

function rememberFind(id) {
  const fresh = !foundIds.has(id);
  if (!fresh) return { fresh: false, complete: false };
  foundIds.add(id);
  saveFoundIds();
  updateEggCount();
  return { fresh: true, complete: foundIds.size === finds.length };
}

function buildBubbles() {
  const map = bubbleTexture();
  for (const bot of bots) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, sizeAttenuation: false })
    );
    sprite.position.y = 2.15;
    sprite.scale.set(0.22, 0.06, 1);
    sprite.visible = false;
    bot.rig.add(sprite);
    bot.bubble = sprite;
  }
}

function layoutDesks(list) {
  const sorted = [...list].sort((a, b) => (RANK[a.pos] ?? 9) - (RANK[b.pos] ?? 9) || a.name.localeCompare(b.name));
  const n = sorted.length;
  const inset = { left: 1.7, right: 1.7, back: 2.6, front: 1.7 };
  const originX = -ROOM_W / 2 + inset.left;
  const originZ = -ROOM_D / 2 + inset.back;
  const usableW = ROOM_W - inset.left - inset.right;
  const usableD = ROOM_D - inset.back - inset.front;
  let best = null;
  for (let cols = 1; cols <= n; cols += 1) {
    const rows = Math.ceil(n / cols);
    const cellW = usableW / cols;
    const cellD = usableD / rows;
    if (cellW < 2.35 || cellD < 2.2) continue;
    const score = Math.abs(cellW / cellD - 1.15) + (cols * rows - n) * 0.2;
    if (!best || score < best.score) best = { cols, rows, cellW, cellD, score };
  }
  if (!best) {
    const cols = Math.max(1, Math.ceil(Math.sqrt(n)));
    best = { cols, rows: Math.ceil(n / cols), cellW: usableW / cols, cellD: usableD / Math.ceil(n / cols) };
  }
  const slots = [];
  for (let r = 0; r < best.rows; r += 1) {
    const count = Math.min(best.cols, n - r * best.cols);
    const shift = ((best.cols - count) * best.cellW) / 2;
    for (let c = 0; c < count; c += 1) {
      slots.push({
        x: originX + shift + best.cellW * (c + 0.5),
        z: originZ + best.cellD * (r + 0.5),
        r,
        c,
        corner: (r === 0 || r === best.rows - 1) && (c === 0 || c === count - 1),
      });
    }
  }
  const corners = slots.filter((s) => s.corner).sort((a, b) => a.r - b.r || a.c - b.c);
  const used = new Set();
  const placed = [];
  const leaders = sorted.filter((b) => b.pos === "Boss" || b.pos === "Chief");
  const rest = sorted.filter((b) => b.pos !== "Boss" && b.pos !== "Chief");
  for (let i = 0; i < leaders.length; i += 1) {
    const slot = corners[i] || slots.find((s) => !used.has(s));
    used.add(slot);
    placed.push({ bot: leaders[i], slot });
  }
  const free = slots.filter((s) => !used.has(s)).sort((a, b) => a.r - b.r || a.c - b.c);
  rest.forEach((bot, i) => placed.push({ bot, slot: free[i] }));
  return placed;
}

async function loadFaces() {
  await Promise.all(
    bots.map(async (bot) => {
      const tex = await loadTexture(avatarUrl(bot.name));
      bot.faceMat.map = tex;
      bot.faceMat.needsUpdate = true;
    })
  );
}

function loadTexture(url) {
  const loader = new THREE.TextureLoader();
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = state.lite ? 1 : 4;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      () => reject(new Error(`Missing avatar ${url}`))
    );
  });
}

function avatarUrl(name) {
  return new URL(`../avatars/${encodeURIComponent(name)}.png`, import.meta.url).href;
}

async function loadRoster() {
  const res = await fetch(new URL("../roster.json", import.meta.url));
  if (!res.ok) throw new Error("Roster failed to load");
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Roster has the wrong shape");
  return data;
}

async function fetchStatus(url) {
  const u = new URL(url, import.meta.url);
  u.searchParams.set("t", String(Date.now()));
  const res = await fetch(u, { cache: "no-store", credentials: "same-origin" });
  if (res.status === 401) {
    const err = new Error("locked");
    err.locked = true;
    throw err;
  }
  if (!res.ok) throw new Error("status");
  const data = await res.json();
  if (!data || typeof data !== "object" || !data.bots || typeof data.bots !== "object") throw new Error("shape");
  return data;
}

async function loadStatus() {
  let locked = false;
  try {
    const data = await fetchStatus("/api/status");
    hideLock();
    state.statusError = false;
    return data;
  } catch (err) {
    locked = Boolean(err && err.locked);
  }
  if (locked) showLock();
  else hideLock();
  try {
    const data = await fetchStatus("../status.json");
    state.statusError = false;
    return data;
  } catch {
    state.statusError = true;
    return { updated: null, bots: {} };
  }
}

function showLock() {
  const el = document.getElementById("lock");
  if (el) el.hidden = false;
}

function hideLock() {
  const el = document.getElementById("lock");
  if (!el) return;
  el.hidden = true;
  const msg = document.getElementById("lock-msg");
  if (msg) {
    msg.hidden = true;
    msg.textContent = "";
  }
}

function applyStatus(data) {
  state.updated = data.updated || null;
  for (const bot of bots) {
    const row = data.bots[bot.name];
    const next = normalizeStatus(row && row.status);
    const note = row && typeof row.note === "string" ? row.note.slice(0, 120) : "";
    const question = row && typeof row.question === "string" ? row.question.slice(0, 600) : "";
    const prev = bot.status;
    bot.note = note;
    bot.question = question;
    bot.status = next;
    paintVisual(bot);
    if (prev === next) continue;
    if (next === "needs_kyle") startPatrol(bot);
    else {
      bot.nav.patrol = false;
      releaseSpot(bot);
      goHome(bot);
      if (next === "idle") bot.nav.think = 7 + Math.random() * 8;
    }
  }
  updateHud();
  writeStackLights(performance.now() / 1000);
}

function normalizeStatus(value) {
  return value === "working" || value === "needs_kyle" || value === "idle" || value === "paused" ? value : "idle";
}

function paintVisual(bot) {
  if (bot.status === "paused") bot.bodyMat.color.set(0x8d969e);
  else if (bot.status === "idle") bot.bodyMat.color.copy(bot.teamColor).multiplyScalar(0.62);
  else bot.bodyMat.color.copy(bot.teamColor);

  if (bot.status === "paused") bot.faceMat.color.set(0x9aa2a8);
  else if (bot.status === "idle") bot.faceMat.color.set(0xa3a3a3);
  else bot.faceMat.color.set(0xffffff);

  bot.bang.visible = bot.status === "needs_kyle";
  const screen = { working: 0x1f9d55, needs_kyle: 0xe24a32, idle: 0x4a4232, paused: 0x2c3136 }[bot.status];
  bot.screenMat.color.set(screen);
  bot.screenMat.emissive.set(screen);
  bot.screenMat.emissiveIntensity = bot.status === "paused" ? 0.05 : bot.status === "idle" ? 0.18 : 0.9;
}

function writeStackLights(time) {
  if (!lensMesh) return;
  const pulse = 0.55 + 0.45 * Math.sin(time * 5);
  bots.forEach((bot, i) => {
    let active = null;
    if (bot.status === "working") active = "green";
    else if (bot.status === "needs_kyle") active = "red";
    else if (bot.status === "idle") active = "yellow";
    const order = ["green", "yellow", "red"];
    for (let k = 0; k < 3; k += 1) {
      const name = order[k];
      const on = name === active;
      const col = on ? COL[name] : COL.off;
      const boost = on && name === "red" ? pulse : 1;
      lensMesh.instanceColor.setXYZ(i * 3 + k, col.r * boost, col.g * boost, col.b * boost);
    }
    const ring = active ? COL[active] : COL.off;
    const rb = active === "red" ? pulse : active ? 1 : 0.4;
    ringMesh.instanceColor.setXYZ(i, ring.r * rb, ring.g * rb, ring.b * rb);
  });
  lensMesh.instanceColor.needsUpdate = true;
  ringMesh.instanceColor.needsUpdate = true;
}

function tick(now) {
  const dt = Math.min(0.05, (now - (tick.last || now)) / 1000);
  tick.last = now;
  const time = now / 1000;
  skyPhase = time;
  maybeSky(now, false);
  if (state.walking) {
    updatePlayer(dt);
    placeWalkCamera();
  } else if (flight.active) stepFlight(dt);
  else controls.update();

  for (const bot of bots) updateBot(bot, dt, time);
  writeStackLights(time);
  if (state.christmas) {
    twinkle(time);
    driftSnow(dt, time);
  }
  for (const egg of eggs) updateEgg(egg, dt, time);
  for (const find of finds) updateFind(find, dt);

  for (const bot of bots) bot.screen.lookAt(camera.position);
  renderer.render(scene, camera);
}

function updateBot(bot, dt, time) {
  bot.moving = false;
  if (bot.woohoo > 0) {
    const u = 1 - bot.woohoo / 1.5;
    const hop = Math.abs(Math.sin(u * Math.PI * 2));
    bot.rig.position.y = bot.baseY + hop * (reduceMotion ? 0.05 : 0.42);
    bot.armL.rotation.x = -2.15;
    bot.armR.rotation.x = -2.15;
    bot.legL.rotation.x = 0.25;
    bot.legR.rotation.x = -0.25;
    if (bot.bubble) bot.bubble.visible = bot.woohoo > 0.12;
    bot.woohoo -= dt;
    if (bot.woohoo <= 0 && bot.bubble) bot.bubble.visible = false;
  } else {
    if (bot.nav.mode === "move") stepPath(bot, dt);
    else if (bot.nav.mode === "wait") {
      bot.nav.wait -= dt;
      if (bot.nav.wait <= 0) {
        releaseSpot(bot);
        goHome(bot);
      }
    } else if (bot.status === "idle") {
      bot.nav.think -= dt;
      if (bot.nav.think <= 0) thinkIdle(bot);
    } else if (bot.status === "needs_kyle") startPatrol(bot);

    const dancing = time < bot.danceUntil;
    const bob = bot.moving && !reduceMotion ? Math.abs(Math.sin(time * 10 + bot.phase)) * 0.04 : 0;
    bot.rig.position.y = bot.baseY + bob;
    if (bot.moving) {
      const s = Math.sin(time * 8 + bot.phase) * 0.75;
      bot.legL.rotation.x = s;
      bot.legR.rotation.x = -s;
      bot.armL.rotation.x = -s * 0.85;
      bot.armR.rotation.x = s * 0.85;
    } else if (dancing) {
      bot.armL.rotation.x = Math.sin(time * 10) * 1.15;
      bot.armR.rotation.x = -Math.sin(time * 10) * 1.15;
      bot.legL.rotation.x = Math.sin(time * 10) * 0.3;
      bot.legR.rotation.x = -Math.sin(time * 10) * 0.3;
      bot.model.rotation.y = Math.sin(time * 4) * 0.5;
    } else if (bot.status === "working" && bot.nav.mode === "desk") {
      bot.legL.rotation.x = 0;
      bot.legR.rotation.x = 0;
      bot.armL.rotation.x = -1.05 + Math.sin(time * 14 + bot.phase) * 0.22;
      bot.armR.rotation.x = -1.05 + Math.sin(time * 14 + bot.phase + 1.3) * 0.22;
      bot.model.rotation.y *= 0.85;
    } else {
      const s = Math.sin(time * 1.4 + bot.phase) * 0.06;
      bot.armL.rotation.x = s;
      bot.armR.rotation.x = -s;
      bot.legL.rotation.x = 0;
      bot.legR.rotation.x = 0;
      bot.model.rotation.y *= 0.9;
    }
  }
  bot.shadow.position.x = bot.rig.position.x;
  bot.shadow.position.z = bot.rig.position.z;
  if (bot.bang.visible && !reduceMotion) {
    const p = 1 + 0.14 * Math.sin(time * 5 + bot.phase);
    bot.bang.scale.set(0.055 * p, 0.055 * p, 1);
  }
}

function stepPath(bot, dt) {
  const path = bot.nav.path;
  if (!path || bot.nav.pathI >= path.length) {
    arrive(bot);
    return;
  }
  const target = path[bot.nav.pathI];
  const dx = target.x - bot.rig.position.x;
  const dz = target.z - bot.rig.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.12) {
    bot.nav.pathI += 1;
    if (bot.nav.pathI >= path.length) arrive(bot);
    return;
  }
  const speed = bot.status === "needs_kyle" ? 2.25 : 1.45;
  const step = Math.min(speed * dt, dist);
  bot.rig.position.x += (dx / dist) * step;
  bot.rig.position.z += (dz / dist) * step;
  bot.moving = true;
  bot.model.rotation.y = Math.atan2(dx, dz);
}

function arrive(bot) {
  if (bot.status === "needs_kyle") {
    bot.nav.patrolI = (bot.nav.patrolI + 1) % PATROL.length;
    startPatrol(bot);
    return;
  }
  if (bot.nav.after === "wait") {
    bot.nav.mode = "wait";
    bot.nav.wait = bot.nav.waitFor || 3;
    return;
  }
  bot.nav.mode = "desk";
  bot.rig.position.x = bot.desk.x;
  bot.rig.position.z = bot.desk.z;
  bot.model.rotation.y = 0;
}

function startPatrol(bot) {
  releaseSpot(bot);
  bot.nav.patrol = true;
  bot.nav.after = "patrol";
  const id = PATROL[bot.nav.patrolI % PATROL.length];
  const start = nearestNode(bot.rig.position.x, bot.rig.position.z);
  bot.nav.path = route(start.id, id);
  bot.nav.pathI = 0;
  bot.nav.mode = "move";
}

function thinkIdle(bot) {
  bot.nav.think = 10 + Math.random() * 12;
  const moving = bots.filter((b) => b.status === "idle" && b.nav.mode !== "desk").length;
  if (moving >= (state.lite ? 2 : 4)) return;
  if (Math.random() < 0.45) {
    const spot = ["coffee", "couch"].find((name) => !spotBusy[name]);
    if (spot) {
      spotBusy[spot] = bot.name;
      bot.nav.breakSpot = spot;
      bot.nav.after = "wait";
      bot.nav.waitFor = 6 + Math.random() * 5;
      goTo(bot, spot);
      return;
    }
  }
  if (Math.random() < 0.8) {
    const choices = rooms.filter((r) => r.id !== bot.roomId);
    const dest = choices[Math.floor(Math.random() * choices.length)];
    bot.nav.after = "wait";
    bot.nav.waitFor = 2 + Math.random() * 3;
    goTo(bot, dest.id);
  }
}

function goTo(bot, nodeId) {
  const start = nearestNode(bot.rig.position.x, bot.rig.position.z);
  bot.nav.path = route(start.id, nodeId);
  bot.nav.pathI = 0;
  bot.nav.mode = "move";
}

function goHome(bot) {
  if (Math.hypot(bot.desk.x - bot.rig.position.x, bot.desk.z - bot.rig.position.z) < 0.25) {
    bot.nav.mode = "desk";
    bot.nav.after = "desk";
    bot.rig.position.x = bot.desk.x;
    bot.rig.position.z = bot.desk.z;
    return;
  }
  const start = nearestNode(bot.rig.position.x, bot.rig.position.z);
  const path = route(start.id, bot.roomId);
  path.push({ x: bot.desk.x, z: bot.desk.z });
  bot.nav.path = path;
  bot.nav.pathI = 0;
  bot.nav.mode = "move";
  bot.nav.after = "desk";
}

function releaseSpot(bot) {
  if (bot.nav.breakSpot && spotBusy[bot.nav.breakSpot] === bot.name) spotBusy[bot.nav.breakSpot] = null;
  bot.nav.breakSpot = null;
}

function nearestNode(x, z) {
  let best = null;
  let bestD = Infinity;
  for (const node of Object.values(nodes)) {
    const d = (node.x - x) ** 2 + (node.z - z) ** 2;
    if (d < bestD) {
      bestD = d;
      best = node;
    }
  }
  return best;
}

function route(fromId, toId) {
  if (!nodes[fromId] || !nodes[toId]) return [];
  if (fromId === toId) return [{ x: nodes[fromId].x, z: nodes[fromId].z }];
  const prev = new Map();
  const queue = [fromId];
  prev.set(fromId, null);
  while (queue.length) {
    const id = queue.shift();
    if (id === toId) break;
    for (const next of nodes[id].links) {
      if (!prev.has(next)) {
        prev.set(next, id);
        queue.push(next);
      }
    }
  }
  if (!prev.has(toId)) return [{ x: nodes[fromId].x, z: nodes[fromId].z }];
  const out = [];
  let cur = toId;
  while (cur) {
    out.push({ x: nodes[cur].x, z: nodes[cur].z });
    cur = prev.get(cur);
  }
  out.reverse();
  return out;
}

function updateEgg(egg, dt, time) {
  if (egg.pop > 0) {
    egg.pop -= dt;
    const s = 1 + (1 - Math.max(egg.pop, 0)) * 0.7;
    egg.group.scale.setScalar(s);
    if (egg.pop <= 0) egg.group.visible = false;
    return;
  }
  if (!egg.group.visible) return;
  egg.group.rotation.y += dt * 0.7;
  egg.group.position.y = egg.baseY + Math.sin(time * 2 + egg.id) * (reduceMotion ? 0 : 0.04);
}

function updateFind(find, dt) {
  if (find.kind !== "starship" || find.hop <= 0 || !find.parts.rocket) return;
  find.hopT += dt;
  const t = find.hopT;
  const rise = reduceMotion ? 0.1 : 0.32;
  const parts = find.parts;
  let y = 0;
  let swing = 0;
  let flame = false;
  if (t < 0.42) {
    y = Math.sin((t / 0.42) * Math.PI * 0.5) * rise;
    flame = true;
  } else if (t < 0.88) {
    const u = (t - 0.42) / 0.46;
    y = rise * (1 - u);
    swing = Math.sin(u * Math.PI) * (reduceMotion ? 0.08 : 0.24);
  } else if (t < 1.15) {
    y = 0;
  } else {
    find.hop = 0;
    find.hopT = 0;
  }
  parts.rocket.position.y = parts.rocketBase + y;
  parts.armL.rotation.z = -swing;
  parts.armR.rotation.z = swing;
  parts.flame.visible = flame;
  if (find.hop <= 0) {
    parts.rocket.position.y = parts.rocketBase;
    parts.armL.rotation.z = 0;
    parts.armR.rotation.z = 0;
    parts.flame.visible = false;
  }
}

function maybeSky(now, force) {
  if (!force && now - skyStamp < 1000) return;
  skyStamp = now;
  const parts = chicagoParts();
  const sun = sunInfo(parts);
  state.day = smoothstep(-0.08, 0.32, sun.elev);
  state.sunset = Math.exp(-((sun.elev - 0.06) ** 2) / 0.012);
  state.period = sun.elev > 0.22 ? "Day" : sun.elev > 0 ? (parts.frac < 12 ? "Sunrise" : "Sunset") : "Night";
  const monthOn = parts.month === 12;
  state.christmas = state.themeMode === "on" || (state.themeMode === "auto" && monthOn);
  applyChristmasVisibility();
  applyLights(sun);
  drawSky(sun);
  const clock = document.getElementById("clock");
  if (clock) {
    clock.textContent = `${new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(new Date())} · ${state.period}`;
  }
  document.documentElement.dataset.period = state.period.toLowerCase();
  document.documentElement.dataset.theme = state.christmas ? "christmas" : "off";
}

function applyLights(sun) {
  const day = state.day;
  const night = 1 - day;
  hemi.intensity = 0.8 + day * 0.4;
  hemi.color.set(mixHex("#243456", "#d7ecff", day));
  hemi.groundColor.set(mixHex("#6a4a32", "#e7d3b4", day));
  sunLight.intensity = day * 2.2 + state.sunset * 0.85;
  sunLight.color.set(mixHex("#fff5e8", "#ff8a45", state.sunset * (1 - day * 0.4)));
  sunLight.position.set(Math.sin(sun.az) * 36, Math.max(2.2, sun.elev * 32 + 6), Math.cos(sun.az) * 14);
  fillLight.intensity = night * (state.lite ? 1.15 : 0.95) + 0.15;
  fillLight.color.set(night > 0.45 ? 0xffc98a : 0xfff6ea);
  pointLight.intensity = state.lite ? 0 : night * 28;
  lampMat.color.setRGB(0.4 + night * 0.65, 0.32 + night * 0.42, 0.18 + night * 0.08);
  updateGroundColor();
  for (const bot of bots) {
    bot.bodyMat.emissive.copy(bot.bodyMat.color).multiplyScalar(night * (bot.status === "paused" ? 0.08 : 0.55));
  }
}

function applyChristmasVisibility() {
  if (christmasRoot) christmasRoot.visible = state.christmas;
  if (snow) snow.visible = state.christmas;
  for (const bot of bots) if (bot.hat) bot.hat.visible = state.christmas;
  updateGroundColor();
}

function updateGroundColor() {
  if (!groundMat) return;
  if (state.christmas) groundMat.color.set(state.day > 0.5 ? 0xd5e3ee : 0x2a3c52);
  else groundMat.color.set(state.day > 0.5 ? 0xc5d4a4 : 0x1c2c3e);
}

function drawSky(sun) {
  const g = skyCanvas.getContext("2d");
  const w = skyCanvas.width;
  const h = skyCanvas.height;
  const day = state.day;
  const sunset = state.sunset;
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, mixHex("#07101f", "#8ecaf0", day));
  grd.addColorStop(0.55, mixHex("#1a2744", "#f7d7b0", Math.min(1, day + sunset * 0.75)));
  grd.addColorStop(1, mixHex("#243044", sunset > 0.35 ? "#ff7a3c" : "#d7ecf8", Math.max(day, sunset)));
  g.globalAlpha = 1;
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  if (day > 0.12 || sunset > 0.2) {
    const sunY = h * (0.78 - Math.max(0, sun.elev) * 0.55);
    const sunX = w * (0.5 + Math.sin(sun.az) * 0.28);
    const radius = 26 + sunset * 16;
    const glow = g.createRadialGradient(sunX, sunY, 4, sunX, sunY, radius);
    glow.addColorStop(0, sunset > 0.35 ? "#fff1c9" : "#fffdf6");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(sunX, sunY, radius, 0, Math.PI * 2);
    g.fill();
  }
  if (day < 0.6) {
    const alpha = 1 - day;
    for (let i = 0; i < 80; i += 1) {
      const x = (i * 97) % w;
      const y = (i * 53) % Math.floor(h * 0.72);
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(skyPhase + i));
      g.globalAlpha = alpha * tw;
      g.fillStyle = "#fff8e8";
      const s = i % 7 === 0 ? 2.2 : 1.3;
      g.fillRect(x, y, s, s);
    }
    g.globalAlpha = 0.92 * alpha;
    g.fillStyle = "#fff6dc";
    g.beginPath();
    g.arc(w * 0.78, h * 0.24, 16, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }
  if (state.christmas) {
    g.fillStyle = "rgba(255,255,255,0.9)";
    const drift = (skyPhase * 18) % h;
    for (let i = 0; i < 46; i += 1) {
      const x = (i * 131) % w;
      const y = (i * 77 + drift) % h;
      g.fillRect(x, y, 2, 2);
    }
  }
  skyTex.needsUpdate = true;
}

function twinkle(time) {
  if (!lightMesh) return;
  const attr = lightMesh.instanceColor;
  for (let i = 0; i < lightBase.length || i < attr.count; i += 1) {
    if (i >= attr.count) break;
    const base = lightBase[i % lightBase.length];
    const w = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 3 + i * 1.3));
    attr.setXYZ(i, base.r * w, base.g * w, base.b * w);
  }
  attr.needsUpdate = true;
}

function driftSnow(dt) {
  if (!snowPos) return;
  const count = snowPos.length / 3;
  for (let i = 0; i < count; i += 1) {
    let y = snowPos[i * 3 + 1] - dt * (0.7 + (i % 5) * 0.12);
    const floor = flakeInside(snowPos[i * 3], snowPos[i * 3 + 2]) ? 1.7 : 0;
    if (y < floor) {
      const p = outsidePoint();
      snowPos[i * 3] = p.x;
      snowPos[i * 3 + 2] = p.z;
      y = 7 + Math.random() * 2;
    } else {
      snowPos[i * 3] += Math.sin(skyPhase + i) * dt * 0.15;
    }
    snowPos[i * 3 + 1] = y;
  }
  snow.geometry.attributes.position.needsUpdate = true;
}

function stepFlight(dt) {
  if (flight.track) {
    const bot = botByName.get(flight.track);
    if (bot) {
      flight.toTgt.set(bot.rig.position.x, 1.05, bot.rig.position.z);
      flight.toPos.set(flight.toTgt.x + 2.2, 4.4, flight.toTgt.z + 4.4);
    }
  }
  flight.t += dt;
  const k = Math.min(1, flight.t / flight.dur);
  const e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
  camera.position.lerpVectors(flight.fromPos, flight.toPos, e);
  controls.target.lerpVectors(flight.fromTgt, flight.toTgt, e);
  syncControls();
  if (k >= 1) flight.active = false;
}

function beginFlight(pos, target, track) {
  flight.active = true;
  flight.t = 0;
  flight.dur = reduceMotion ? 0.01 : 0.95;
  flight.fromPos.copy(camera.position);
  flight.toPos.copy(pos);
  flight.fromTgt.copy(controls.target);
  flight.toTgt.copy(target);
  flight.track = track || null;
}

function focusBot(name, open) {
  const bot = botByName.get(name);
  if (!bot) return;
  if (state.walking) standNear(bot);
  else {
    const target = new THREE.Vector3(bot.rig.position.x, 1.05, bot.rig.position.z);
    const pos = new THREE.Vector3(target.x + 2.2, 4.4, target.z + 4.4);
    beginFlight(pos, target, name);
  }
  if (open) openCard(name);
}

function focusRoom(room) {
  if (state.walking) {
    const spots = [
      [room.x, room.z],
      [room.x, room.z + 2.2],
      [room.x, room.z - 2.2],
      [room.x + 2.2, room.z],
      [room.x - 2.2, room.z],
    ];
    for (const [x, z] of spots) {
      if (!blocked(x, z)) {
        player.x = x;
        player.z = z;
        player.yaw = 0;
        player.pitch = 0;
        return;
      }
    }
    return;
  }
  const pose = poseFor(new THREE.Vector3(room.x, 0.6, room.z), ROOM_W + 2, ROOM_D + 2, 0.95);
  beginFlight(pose.pos, pose.target, null);
}

function homePose() {
  const narrow = window.innerWidth < 760;
  return poseFor(new THREE.Vector3(0, 0.4, narrow ? 0 : -1), narrow ? ROOM_W * 1.45 : 56, narrow ? 42 : 46, narrow ? 0.92 : 0.74);
}

function poseFor(target, spanX, spanZ, pitch) {
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(0.2, camera.aspect));
  const dist = Math.max((spanZ / 2) / Math.tan(vFov / 2), (spanX / 2) / Math.tan(hFov / 2)) * 1.12;
  return {
    pos: new THREE.Vector3(target.x, target.y + Math.sin(pitch) * dist, target.z + Math.cos(pitch) * dist),
    target,
  };
}

function syncControls() {
  const damping = controls.enableDamping;
  controls.enableDamping = false;
  controls.update();
  controls.enableDamping = damping;
}

function resize() {
  const w = window.innerWidth;
  const h = Math.max(1, window.innerHeight);
  camera.fov = state.walking ? (w < 760 ? 74 : 68) : (w < 760 ? 52 : 42);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelRatio());
  renderer.setSize(w, h, false);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
}

function bindUi() {
  const qualityBtn = document.getElementById("quality");
  const theme = document.getElementById("theme");
  theme.value = state.themeMode;
  paintQuality(qualityBtn);

  document.getElementById("reset").addEventListener("click", () => {
    if (state.walking) {
      player.x = 0;
      player.z = 21.4;
      player.yaw = 0;
      player.pitch = 0;
      return;
    }
    const home = homePose();
    beginFlight(home.pos, home.target, null);
  });
  document.getElementById("view-mode").addEventListener("click", () => {
    state.walking = !state.walking;
    applyViewMode();
  });
  bindSticks();
  window.addEventListener("keydown", (event) => {
    if (event.target.closest("input, textarea, select")) return;
    keysDown.add(event.key.toLowerCase());
    if (event.key.startsWith("Arrow")) event.preventDefault();
  });
  window.addEventListener("keyup", (event) => {
    keysDown.delete(event.key.toLowerCase());
  });
  window.addEventListener("blur", () => {
    keysDown.clear();
    releaseSticks();
  });
  qualityBtn.addEventListener("click", () => {
    state.lite = !state.lite;
    storageSet("bot-office-quality", state.lite ? "lite" : "high");
    paintQuality(qualityBtn);
    resize();
    maybeSky(performance.now(), true);
  });
  document.getElementById("refresh").addEventListener("click", async () => {
    applyStatus(await loadStatus());
  });
  theme.addEventListener("change", () => {
    state.themeMode = theme.value;
    storageSet("bot-office-theme", state.themeMode);
    maybeSky(performance.now(), true);
  });

  const help = document.getElementById("help");
  const helpPop = document.getElementById("help-pop");
  help.addEventListener("click", () => {
    helpPop.hidden = !helpPop.hidden;
    help.setAttribute("aria-expanded", String(!helpPop.hidden));
  });
  document.getElementById("lock-site").addEventListener("click", async () => {
    let res = null;
    try {
      res = await fetch(new URL("/api/lock", window.location.origin), {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } catch {
      res = null;
    }
    helpPop.hidden = true;
    help.setAttribute("aria-expanded", "false");
    if (!res || !res.ok) {
      toast("Lock is only on the private office.");
      return;
    }
    applyStatus(await loadStatus());
  });
  document.getElementById("lock-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const msg = document.getElementById("lock-msg");
    const passcode = document.getElementById("passcode").value;
    msg.hidden = false;
    msg.textContent = "Checking…";
    let res;
    try {
      res = await fetch(new URL("/api/unlock", window.location.origin), {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
    } catch {
      msg.textContent = "Could not reach the lock.";
      return;
    }
    if (res.status === 429) {
      msg.textContent = "Too many tries. Wait 15 minutes.";
      return;
    }
    if (!res.ok) {
      msg.textContent = "Wrong passcode.";
      return;
    }
    document.getElementById("passcode").value = "";
    applyStatus(await loadStatus());
  });

  const needsBtn = document.getElementById("needs-btn");
  const needsPanel = document.getElementById("needs-panel");
  needsBtn.addEventListener("click", () => {
    needsPanel.hidden = !needsPanel.hidden;
    needsBtn.setAttribute("aria-expanded", String(!needsPanel.hidden));
  });

  document.getElementById("card-close").addEventListener("click", closeCard);
  document.getElementById("joke-tell").addEventListener("click", showElonJoke);
  document.getElementById("joke-another").addEventListener("click", showElonJoke);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCard();
      needsPanel.hidden = true;
      helpPop.hidden = true;
    }
  });

  const teams = document.getElementById("teams");
  for (const room of rooms) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = room.team ? shortTeam(room.team) : "Break";
    const bg = room.team ? TEAMS[room.team] : 0xc4a484;
    btn.style.background = cssHex(bg);
    btn.style.color = inkOn(bg);
    btn.addEventListener("click", () => focusRoom(room));
    teams.appendChild(btn);
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    canvas._down = { x: event.clientX, y: event.clientY, id: event.pointerId, t: performance.now(), moved: 0 };
  });
  canvas.addEventListener("pointermove", (event) => {
    const down = canvas._down;
    if (!down || down.id !== event.pointerId || !state.walking) return;
    const dx = event.clientX - down.x;
    const dy = event.clientY - down.y;
    down.x = event.clientX;
    down.y = event.clientY;
    down.moved += Math.abs(dx) + Math.abs(dy);
    player.yaw -= dx * 0.0045;
    player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.0035, -1.05, 1.05);
  });
  canvas.addEventListener("pointerup", (event) => {
    const down = canvas._down;
    canvas._down = null;
    if (!down || down.id !== event.pointerId) return;
    const dx = event.clientX - down.x;
    const dy = event.clientY - down.y;
    if ((down.moved || 0) > 12 || dx * dx + dy * dy > 121 || performance.now() - down.t > 700) return;
    const hit = pick(event.clientX, event.clientY);
    if (!hit) {
      closeCard();
      return;
    }
    if (hit.type === "bot") openCard(hit.name);
    else if (hit.type === "egg") activateEgg(hit.id);
    else if (hit.type === "find") activateFind(hit.id);
    else if (hit.type === "motto") triggerMotto();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") loadStatus().then(applyStatus);
  });
  updateHud();
}

function bindSticks() {
  for (const el of document.querySelectorAll("#sticks .stick")) {
    const axis = el.dataset.stick;
    if (axis !== "move" && axis !== "look") continue;
    const knob = el.querySelector(".stick-knob");
    el._pointer = null;

    const reset = () => {
      el._pointer = null;
      stickInput[axis].x = 0;
      stickInput[axis].y = 0;
      el.classList.remove("is-active");
      if (knob) knob.style.transform = "translate(0px, 0px)";
    };
    el._resetStick = reset;

    const update = (clientX, clientY) => {
      const rect = el.getBoundingClientRect();
      const knobSize = knob ? knob.getBoundingClientRect().width : rect.width * 0.38;
      const limit = Math.max(8, rect.width / 2 - knobSize / 2 - 6);
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > limit) {
        dx = (dx / dist) * limit;
        dy = (dy / dist) * limit;
      }
      if (knob) knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const nx = dx / limit;
      const ny = -dy / limit;
      const mag = Math.hypot(nx, ny);
      if (mag < STICK_DEAD) {
        stickInput[axis].x = 0;
        stickInput[axis].y = 0;
        return;
      }
      const scale = ((mag - STICK_DEAD) / (1 - STICK_DEAD)) / mag;
      stickInput[axis].x = nx * scale;
      stickInput[axis].y = ny * scale;
    };

    el.addEventListener("pointerdown", (event) => {
      if (el._pointer !== null) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      el._pointer = event.pointerId;
      el.classList.add("is-active");
      try { el.setPointerCapture(event.pointerId); } catch { /* pointer already ended */ }
      update(event.clientX, event.clientY);
      event.preventDefault();
    }, { passive: false });

    el.addEventListener("pointermove", (event) => {
      if (event.pointerId !== el._pointer) return;
      update(event.clientX, event.clientY);
      event.preventDefault();
    }, { passive: false });

    const end = (event) => {
      if (event.pointerId !== el._pointer) return;
      try {
        if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
      } catch { /* already released */ }
      reset();
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("lostpointercapture", (event) => {
      if (el._pointer !== null && event.pointerId !== el._pointer) return;
      reset();
    });
    el.addEventListener("contextmenu", (event) => event.preventDefault());
  }
}

function releaseSticks() {
  for (const el of document.querySelectorAll("#sticks .stick")) {
    const id = el._pointer;
    if (id != null) {
      try {
        if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
      } catch { /* pointer already gone */ }
    }
    if (typeof el._resetStick === "function") el._resetStick();
  }
}

function paintQuality(button) {
  button.textContent = state.lite ? "Lite mode" : "Full detail";
  button.setAttribute("aria-pressed", String(state.lite));
}

function updateHud() {
  const needing = bots.filter((b) => b.status === "needs_kyle");
  const count = document.getElementById("needs-count");
  const label = document.getElementById("needs-label");
  const btn = document.getElementById("needs-btn");
  if (count) count.textContent = String(needing.length);
  if (label) label.textContent = needing.length === 1 ? "needs you" : needing.length === 0 ? "all clear" : "need you";
  if (btn) btn.classList.toggle("has-needs", needing.length > 0);
  const list = document.getElementById("needs-list");
  const empty = document.getElementById("needs-empty");
  if (list) {
    list.replaceChildren();
    for (const bot of needing) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      const strong = document.createElement("strong");
      strong.textContent = bot.name;
      const span = document.createElement("span");
      span.textContent = bot.note || "Needs you";
      b.append(strong, span);
      b.addEventListener("click", () => {
        focusBot(bot.name, true);
        document.getElementById("needs-panel").hidden = true;
        document.getElementById("needs-btn").setAttribute("aria-expanded", "false");
      });
      li.appendChild(b);
      list.appendChild(li);
    }
  }
  if (empty) empty.hidden = needing.length > 0;
  const updated = document.getElementById("updated");
  if (updated) {
    updated.textContent = state.statusError ? "unavailable" : formatUpdated(state.updated);
    updated.dateTime = state.updated || "";
  }
  document.documentElement.dataset.needs = String(needing.length);
  if (cardBot) fillCard(cardBot);
}

function openCard(name) {
  releaseSticks();
  cardBot = name;
  const card = document.getElementById("card");
  fillCard(name);
  card.hidden = false;
  document.body.classList.add("card-open");
  document.getElementById("card-close").focus();
}

function fillCard(name) {
  const bot = botByName.get(name);
  if (!bot) return;
  document.getElementById("card-name").textContent = bot.name;
  document.getElementById("card-title").textContent = bot.title || bot.pos || "";
  const team = document.getElementById("card-team");
  team.textContent = bot.team;
  const bg = TEAMS[bot.team] || 0x707b7c;
  team.style.background = cssHex(bg);
  team.style.color = inkOn(bg);
  const status = document.getElementById("card-status");
  status.textContent = STATUS_LABEL[bot.status] || "Idle";
  status.className = `status-pill status-${bot.status}`;
  document.getElementById("card-role").textContent = bot.role || "";
  document.getElementById("card-note").textContent = bot.note || "No note";
  const question = document.getElementById("card-question");
  if (bot.status === "needs_kyle" && bot.question) {
    question.hidden = false;
    question.textContent = bot.question;
  } else {
    question.hidden = true;
    question.textContent = "";
  }
  const reply = document.getElementById("card-reply");
  const mapped = AGENT_IDS[bot.name];
  const fromRoster = bot.id && bot.id !== "PLACEHOLDER" ? bot.id : "";
  const agentId = mapped && mapped !== "PLACEHOLDER" ? mapped : fromRoster || "PLACEHOLDER";
  reply.href = `grokbot://app/v1/agent?id=${encodeURIComponent(agentId)}`;
  reply.hidden = false;
  const img = document.getElementById("card-avatar");
  img.src = `avatars/${encodeURIComponent(bot.name)}.png`;
  img.alt = `${bot.name} avatar`;
  syncJokePanel(name);
}

function closeCard() {
  cardBot = null;
  document.getElementById("card").hidden = true;
  document.body.classList.remove("card-open");
  clearJokeLine();
  if (!mottoLock) stopSpeech();
}

function pick(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickables, true);
  for (const hit of hits) {
    let obj = hit.object;
    while (obj) {
      if (obj.userData.pick) return obj.userData.pick;
      obj = obj.parent;
    }
  }
  return null;
}

function activateEgg(id) {
  const egg = eggs.find((item) => item.id === id);
  if (!egg || egg.spent) return;
  if (egg.kind === "duck" || egg.kind === "cookie") {
    toast(JOKES[Math.floor(Math.random() * JOKES.length)]);
  } else if (egg.kind === "book") {
    toast("Fun fact: a group of bots is called a team. This one brought snacks.");
  } else if (egg.kind === "gift" || egg.kind === "star") {
    burst(egg.group.position, egg.kind === "star" ? 0xf4d36a : null);
    toast(egg.kind === "star" ? "You found a loose star. Make a wish." : "Confetti. You earned it.");
  } else if (egg.kind === "radio") {
    playArp();
    const until = performance.now() / 1000 + 4;
    for (const bot of bots) {
      if (Math.hypot(bot.rig.position.x - egg.x, bot.rig.position.z - egg.z) < 8) bot.danceUntil = until;
    }
    toast("Somebody found the radio.");
  } else if (egg.kind === "balloon") {
    playPop();
    egg.pop = 0.45;
    egg.spent = true;
    toast("Pop. The balloon did its best.");
  }
}

function activateFind(id) {
  const find = finds.find((item) => item.id === id);
  if (!find) return;
  if (find.kind === "starship") {
    find.hop = 1;
    find.hopT = 0;
  }
  const result = rememberFind(id);
  if (result.complete) {
    celebrateFind(find);
    return;
  }
  toast(`${find.line} Easter eggs found: ${foundIds.size}/${finds.length}`);
}

function celebrateFind(find) {
  burst(find.group.position, 0xf4d36a);
  playCheer();
  const toastEl = document.getElementById("toast");
  if (toastEl) toastEl.hidden = true;
  clearTimeout(toastTimer);
  const banner = document.getElementById("egg-banner");
  const text = document.getElementById("egg-banner-text");
  if (text) text.textContent = `${find.line} You found every Easter egg. Nice flying.`;
  if (banner) banner.hidden = false;
  speakLine("You found every Easter egg. Nice flying.");
  clearTimeout(celebrateTimer);
  celebrateTimer = setTimeout(() => {
    if (banner) banner.hidden = true;
  }, 5600);
}

function showElonJoke() {
  const line = document.getElementById("joke-line");
  if (!line) return;
  const text = pickElonJoke();
  line.textContent = text;
  line.hidden = false;
  const another = document.getElementById("joke-another");
  if (another) another.hidden = false;
  speakLine(text);
}

function pickElonJoke() {
  const total = ELON_JOKES.length;
  let index = Math.floor(Math.random() * total);
  if (total > 1 && index === lastJokeIndex) index = (index + 1) % total;
  lastJokeIndex = index;
  return ELON_JOKES[index];
}

function syncJokePanel(name) {
  const panel = document.getElementById("card-jokes");
  if (!panel) return;
  const on = name === "Joke Vault";
  panel.hidden = !on;
  if (!on) {
    clearJokeLine();
    if (!mottoLock) stopSpeech();
  }
}

function clearJokeLine() {
  const line = document.getElementById("joke-line");
  if (line) {
    line.textContent = "";
    line.hidden = true;
  }
  const another = document.getElementById("joke-another");
  if (another) another.hidden = true;
}

function speakLine(text) {
  if (mottoLock) return;
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance !== "function") return;
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    synth.cancel();
    synth.speak(utter);
  } catch {
    /* speech is optional */
  }
}

function stopSpeech() {
  try {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}

function burst(origin, tint) {
  const count = 48;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = [];
  const palette = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x5dade2, 0xf4d36a, 0xffffff];
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = origin.x;
    positions[i * 3 + 1] = origin.y + 0.4;
    positions[i * 3 + 2] = origin.z;
    const color = new THREE.Color(tint || palette[i % palette.length]);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    velocities.push(new THREE.Vector3((Math.random() - 0.5) * 3, 1.5 + Math.random() * 2.2, (Math.random() - 0.5) * 3));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, depthWrite: false })
  );
  scene.add(points);
  const started = performance.now();
  const step = (now) => {
    const t = (now - started) / 1000;
    if (t > 1.15) {
      scene.remove(points);
      geo.dispose();
      return;
    }
    for (let i = 0; i < count; i += 1) {
      velocities[i].y -= 4.5 * 0.016;
      positions[i * 3] += velocities[i].x * 0.016;
      positions[i * 3 + 1] += velocities[i].y * 0.016;
      positions[i * 3 + 2] += velocities[i].z * 0.016;
    }
    geo.attributes.position.needsUpdate = true;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function triggerMotto() {
  if (mottoLock) return;
  mottoLock = true;
  const banner = document.getElementById("motto-banner");
  banner.hidden = false;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    playCheer();
    for (const bot of bots) {
      bot.woohoo = 1.5;
      if (bot.bubble) bot.bubble.visible = true;
    }
    setTimeout(() => {
      banner.hidden = true;
      mottoLock = false;
    }, 4200);
  };
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance !== "function") {
    setTimeout(finish, 900);
    return;
  }
  try {
    const utter = new SpeechSynthesisUtterance("Bot teams are the future, we are the future");
    utter.rate = 0.96;
    utter.onend = finish;
    utter.onerror = finish;
    synth.cancel();
    synth.speak(utter);
    setTimeout(finish, 5200);
  } catch {
    setTimeout(finish, 900);
  }
}

function toast(text) {
  const el = document.getElementById("toast");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 4200);
}

function playCheer() {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => tone(ctx, freq, now + i * 0.02, 0.55, "triangle", 0.05));
}

function playPop() {
  const ctx = audio();
  if (!ctx) return;
  tone(ctx, 440, ctx.currentTime, 0.12, "sine", 0.05);
}

function playArp() {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [392, 494, 587, 784].forEach((freq, i) => tone(ctx, freq, now + i * 0.08, 0.16, "square", 0.03));
}

function tone(ctx, freq, start, dur, type, gain) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.03);
}

function audio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try {
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function registerSW() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("./sw.js", { scope: "./" }).then(
    () => {
      document.documentElement.dataset.sw = "on";
    },
    () => {
      document.documentElement.dataset.sw = "off";
    }
  );
}

function frameFind(id) {
  const find = finds.find((item) => item.id === id);
  if (!find) return null;
  const pos = new THREE.Vector3();
  find.group.getWorldPosition(pos);
  const view = find.view || { x: 0, z: 1 };
  const len = Math.hypot(view.x, view.z) || 1;
  const ux = view.x / len;
  const uz = view.z / len;
  const dist0 = find.viewDist || 2.2;
  let sx = pos.x + ux * dist0;
  let sz = pos.z + uz * dist0;
  for (const extra of [0, 0.6, 1.2, 1.8]) {
    const tx = pos.x + ux * (dist0 + extra);
    const tz = pos.z + uz * (dist0 + extra);
    if (!blocked(tx, tz)) {
      sx = tx;
      sz = tz;
      break;
    }
  }
  player.x = sx;
  player.z = sz;
  player.yaw = Math.atan2(-(pos.x - sx), -(pos.z - sz));
  const horiz = Math.hypot(pos.x - sx, pos.z - sz) || 1;
  const aimY = find.aimY != null ? find.aimY : pos.y;
  player.pitch = THREE.MathUtils.clamp(Math.atan2(aimY - 1.5, horiz), -1.05, 1.05);
  if (!state.walking) {
    state.walking = true;
    applyViewMode();
  } else placeWalkCamera();
  return projectObject(find.group);
}

function exposeDebug() {
  window.__botOffice = {
    ready: true,
    period: () => state.period,
    christmas: () => state.christmas,
    lite: () => state.lite,
    bots: () => bots.map((b) => ({
      name: b.name,
      status: b.status,
      x: b.rig.position.x,
      z: b.rig.position.z,
      deskX: b.desk.x,
      deskZ: b.desk.z,
      room: b.roomId,
    })),
    eggs: () => eggs.map((e) => ({ id: e.id, kind: e.kind, ...projectObject(e.group) })),
    finds: () => finds.map((find) => ({
      id: find.id,
      kind: find.kind,
      found: foundIds.has(find.id),
      ...projectObject(find.group),
    })),
    frameFind: (id) => frameFind(id),
    approach: (name) => {
      const bot = botByName.get(name);
      if (!bot) return null;
      if (!state.walking) {
        state.walking = true;
        applyViewMode();
      }
      standNear(bot);
      const horiz = Math.hypot(bot.rig.position.x - player.x, bot.rig.position.z - player.z) || 1;
      player.pitch = THREE.MathUtils.clamp(Math.atan2(1.15 - 1.5, horiz), -1.05, 1.05);
      placeWalkCamera();
      const point = new THREE.Vector3();
      bot.screen.getWorldPosition(point);
      return projectObjectAt(point);
    },
    jokeCount: () => ELON_JOKES.length,
    frameMotto: () => {
      player.x = 0.6;
      player.z = 8.5;
      player.yaw = Math.atan2(-(2.25 - player.x), -(6.14 - player.z));
      player.pitch = 0.05;
      if (!state.walking) {
        state.walking = true;
        applyViewMode();
      } else placeWalkCamera();
      return projectObject(mottoMesh);
    },
    projectMotto: () => projectObject(mottoMesh),
    projectBot: (name) => projectObject(botByName.get(name).rig),
    player: () => ({ x: player.x, z: player.z, yaw: player.yaw, pitch: player.pitch }),
    sticks: () => ({
      move: { x: stickInput.move.x, y: stickInput.move.y },
      look: { x: stickInput.look.x, y: stickInput.look.y },
    }),
  };
}

function projectObject(obj) {
  const v = new THREE.Vector3();
  obj.updateWorldMatrix(true, false);
  obj.getWorldPosition(v);
  return projectObjectAt(v);
}

function projectObjectAt(v) {
  camera.updateMatrixWorld();
  v.project(camera);
  const rect = canvas.getBoundingClientRect();
  return {
    x: rect.left + (v.x * 0.5 + 0.5) * rect.width,
    y: rect.top + (-v.y * 0.5 + 0.5) * rect.height,
    behind: v.z > 1,
  };
}

function chicagoParts(date = new Date()) {
  const parts = {};
  for (const part of new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)) {
    parts[part.type] = part.value;
  }
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  const minute = Number(parts.minute);
  const second = Number(parts.second);
  return {
    month: Number(parts.month),
    frac: hour + minute / 60 + second / 3600,
  };
}

function sunInfo(parts) {
  const decl = Math.cos(((parts.month - 6) / 12) * Math.PI * 2);
  const length = 12 + decl * 3.1;
  const sunrise = 12 - length / 2;
  const sunset = 12 + length / 2;
  const h = parts.frac;
  let elev;
  if (h >= sunrise && h <= sunset) elev = Math.sin(((h - sunrise) / (sunset - sunrise)) * Math.PI);
  else {
    const nightLen = 24 - (sunset - sunrise);
    const into = h < sunrise ? sunrise - h : h - sunset;
    elev = -Math.sin(Math.min(1, into / (nightLen * 0.5)) * Math.PI * 0.5) * 0.9;
  }
  return { elev, az: ((h - sunrise) / length - 0.5) * Math.PI };
}

function formatUpdated(iso) {
  if (!iso) return "unknown";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "unknown";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}

function addBox(list, w, h, d, x, y, z, color) {
  list.push(paint(BOX, color, composed(x, y, z, w, h, d, 0)));
}

function addSolid(shell, w, h, d, x, y, z, color) {
  addBox(shell, w, h, d, x, y, z, color);
  const bottom = y - h / 2;
  const top = y + h / 2;
  if (top > 0.35 && bottom < 1.75) addCollider(x, z, w, d);
}

function addCollider(x, z, w, d) {
  colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
}

function blocked(x, z) {
  if (x < -34 || x > 34 || z < -26 || z > 46) return true;
  const radius = 0.32;
  for (const box of colliders) {
    if (x > box.minX - radius && x < box.maxX + radius && z > box.minZ - radius && z < box.maxZ + radius) return true;
  }
  return false;
}

function updatePlayer(dt) {
  const forward = (keysDown.has("w") || keysDown.has("arrowup") ? 1 : 0) - (keysDown.has("s") || keysDown.has("arrowdown") ? 1 : 0) + stickInput.move.y;
  const strafe = (keysDown.has("d") || keysDown.has("arrowright") ? 1 : 0) - (keysDown.has("a") || keysDown.has("arrowleft") ? 1 : 0) + stickInput.move.x;
  const turn = (keysDown.has("e") ? 1 : 0) - (keysDown.has("q") ? 1 : 0) + stickInput.look.x;
  player.yaw -= turn * 2.1 * dt;
  player.pitch = THREE.MathUtils.clamp(player.pitch + stickInput.look.y * 1.25 * dt, -1.05, 1.05);
  const speed = 3.3 * dt;
  const sin = Math.sin(player.yaw);
  const cos = Math.cos(player.yaw);
  const dx = (cos * strafe - sin * forward) * speed;
  const dz = (-sin * strafe - cos * forward) * speed;
  const nx = player.x + dx;
  const nz = player.z + dz;
  if (!blocked(nx, player.z)) player.x = nx;
  if (!blocked(player.x, nz)) player.z = nz;
}

function placeWalkCamera() {
  camera.position.set(player.x, 1.62, player.z);
  camera.rotation.order = "YXZ";
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
  camera.rotation.z = 0;
}

function applyViewMode() {
  const sticks = document.getElementById("sticks");
  const toggle = document.getElementById("view-mode");
  controls.enabled = !state.walking;
  if (roof) roof.visible = state.walking;
  if (sticks) sticks.hidden = !state.walking;
  if (!state.walking) releaseSticks();
  if (toggle) toggle.textContent = state.walking ? "Overview" : "Walk";
  document.body.classList.toggle("walking", state.walking);
  resize();
  if (state.walking) placeWalkCamera();
  else {
    const home = homePose();
    camera.position.copy(home.pos);
    controls.target.copy(home.target);
    syncControls();
  }
}

function standNear(bot) {
  const options = [
    [bot.rig.position.x, bot.rig.position.z + 1.7],
    [bot.rig.position.x, bot.rig.position.z - 1.7],
    [bot.rig.position.x + 1.7, bot.rig.position.z],
    [bot.rig.position.x - 1.7, bot.rig.position.z],
  ];
  for (const [x, z] of options) {
    if (!blocked(x, z)) {
      player.x = x;
      player.z = z;
      player.yaw = Math.atan2(-(bot.rig.position.x - x), -(bot.rig.position.z - z));
      player.pitch = 0;
      return;
    }
  }
}

function addCyl(list, r, h, x, y, z, color) {
  list.push(paint(CYL, color, composed(x, y, z, r * 2, h, r * 2, 0)));
}

function addSphere(list, r, x, y, z, color) {
  list.push(paint(SPH, color, composed(x, y, z, r, r, r, 0)));
}

function composed(x, y, z, sx, sy, sz, rotY) {
  const m = new THREE.Matrix4();
  m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(Y_AXIS, rotY), new THREE.Vector3(sx, sy, sz));
  return m;
}

function paint(src, color, matrix) {
  const geo = src.clone();
  geo.applyMatrix4(matrix);
  const c = new THREE.Color(color);
  const n = geo.getAttribute("position").count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return geo;
}

function addSign(x, y, z, text, bg, w, h) {
  const mesh = makeSignMesh(text, cssHex(bg), inkOn(bg), w, h);
  mesh.position.set(x, y, z);
  mesh.rotation.x = -0.65;
  scene.add(mesh);
}

function makeSignMesh(text, bg, fg, w, h) {
  const mat = new THREE.MeshBasicMaterial({ map: makeSignTexture(text, bg, fg), transparent: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  return mesh;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function makeSignTexture(text, bg, fg) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 1024, 256);
  g.fillStyle = bg;
  roundRect(g, 8, 16, 1008, 224, 48);
  g.fill();
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 92;
  do {
    g.font = `700 ${size}px sans-serif`;
    if (g.measureText(text).width <= 940) break;
    size -= 2;
  } while (size > 36);
  g.fillText(text, 512, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function paintNote() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 280;
  const g = canvas.getContext("2d");
  g.fillStyle = "#fff4b0";
  g.fillRect(0, 0, 512, 280);
  g.fillStyle = "#2c2416";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 84px sans-serif";
  g.fillText("Wen Mars?", 256, 140);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function paintBoxLabel() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const g = canvas.getContext("2d");
  g.fillStyle = "#f7f1e4";
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#2c2416";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 72px sans-serif";
  g.fillText("NOT A", 256, 118);
  g.font = "800 48px sans-serif";
  g.fillText("FLAMETHROWER", 256, 200);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function paintSticker() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 420;
  const g = canvas.getContext("2d");
  g.clearRect(0, 0, 512, 420);
  g.fillStyle = "#ffe27a";
  roundRect(g, 12, 12, 488, 396, 56);
  g.fill();
  g.strokeStyle = "#2c2416";
  g.lineWidth = 14;
  roundRect(g, 28, 28, 456, 364, 44);
  g.stroke();
  g.fillStyle = "#2c2416";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 148px sans-serif";
  g.fillText("420", 256, 168);
  g.font = "800 128px sans-serif";
  g.fillText("69", 256, 308);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function paintWarning() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const g = canvas.getContext("2d");
  g.fillStyle = "#1a1408";
  g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#f1c40f";
  g.fillRect(36, 36, 952, 568);
  g.fillStyle = "#1a1408";
  g.fillRect(36, 36, 952, 128);
  g.fillStyle = "#f1c40f";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 72px sans-serif";
  g.fillText("WARNING", 512, 100);
  g.fillStyle = "#1a1408";
  g.font = "800 70px sans-serif";
  g.fillText("RAPID UNSCHEDULED", 512, 292);
  g.fillText("DISASSEMBLY", 512, 392);
  g.font = "700 40px sans-serif";
  g.fillText("Stand back from the printer", 512, 510);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNameTexture(text) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 512, 128);
  g.fillStyle = "rgba(28, 24, 20, 0.88)";
  roundRect(g, 6, 28, 500, 72, 36);
  g.fill();
  g.fillStyle = "#fffaf3";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 42;
  do {
    g.font = `600 ${size}px sans-serif`;
    if (g.measureText(text).width <= 470) break;
    size -= 2;
  } while (size > 18);
  g.fillText(text, 256, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let bangTex = null;
function bangTexture() {
  if (bangTex) return bangTex;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#ff4d2e";
  g.beginPath();
  g.arc(64, 64, 56, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = "#fff6ea";
  g.stroke();
  g.fillStyle = "#2c2416";
  g.font = "800 78px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("!", 64, 70);
  bangTex = new THREE.CanvasTexture(c);
  bangTex.colorSpace = THREE.SRGBColorSpace;
  return bangTex;
}

function bubbleTexture() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 160;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,250,243,0.96)";
  roundRect(g, 8, 8, 624, 144, 40);
  g.fill();
  g.fillStyle = "#2c2416";
  g.font = "700 42px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("Woohoo! The future!", 320, 80);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let sharedShadowGeo = null;
let sharedShadowMat = null;
function shadowGeo() {
  if (!sharedShadowGeo) sharedShadowGeo = new THREE.CircleGeometry(0.32, 14);
  return sharedShadowGeo;
}
function shadowMat() {
  if (sharedShadowMat) return sharedShadowMat;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  grd.addColorStop(0, "rgba(0,0,0,0.35)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  sharedShadowMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  return sharedShadowMat;
}

function tagPick(root, pick) {
  root.traverse((obj) => {
    obj.userData.pick = pick;
  });
}

function shortTeam(name) {
  if (name === "Home and Food") return "Home";
  if (name === "Family and Faith") return "Family";
  if (name === "School and Career") return "School";
  if (name === "Time and Travel") return "Time";
  return name;
}

function cssHex(hex) {
  return `#${hex.toString(16).padStart(6, "0")}`;
}

function inkOn(hex) {
  const c = new THREE.Color(hex);
  const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return l > 0.62 ? "#2c2416" : "#fffaf3";
}

function mixHex(a, b, t) {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  ca.lerp(cb, THREE.MathUtils.clamp(t, 0, 1));
  return `#${ca.getHexString()}`;
}

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function pixelRatio() {
  const dpr = window.devicePixelRatio || 1;
  if (state.lite) return 1;
  return Math.min(dpr, window.innerWidth < 800 ? 1.35 : 1.75);
}

function detectLite() {
  const conn = navigator.connection;
  if (conn && conn.saveData) return true;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
  const cores = navigator.hardwareConcurrency || 8;
  return window.matchMedia("(max-width: 800px)").matches && cores <= 4;
}

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore private mode */
  }
}

function showFatal(text) {
  const loader = document.getElementById("loader");
  if (loader) loader.hidden = true;
  const fatal = document.getElementById("fatal");
  document.getElementById("fatal-text").textContent = text;
  fatal.hidden = false;
}

window.addEventListener("resize", () => {
  if (renderer) resize();
});
