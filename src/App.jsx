import React, { useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useLocation,
} from "react-router-dom";
import "./App.css";

// Automatically discover images from src/assets folders.
const assetModules = import.meta.glob(
  "./assets/**/*.{png,jpg,jpeg,webp,avif}",
  { eager: true, query: "?url", import: "default" },
);

const assetList = Object.entries(assetModules)
  .map(([path, src]) => ({
    path,
    src,
    file: path
      .split("/")
      .pop()
      .replace(/\.[^.]+$/, ""),
    folder: path.split("/")[2],
  }))
  .sort((a, b) => a.file.localeCompare(b.file));

const byFolder = (folder) => assetList.filter((item) => item.folder === folder);

// Character order requested for the character archive and homepage previews.
const CHARACTER_ORDER = [
  "thomas",
  "newt",
  "minho",
  "teresa",
  "gally",
  "alby",
  "chuck",
  "brenda",
  "jorge",
];

const orderedCharacters = () => {
  const characters = byFolder("characters");
  return CHARACTER_ORDER.map((name) =>
    characters.find((item) => normalise(item.file) === name),
  ).filter(Boolean);
};

const homeBackground = assetList.find((item) =>
  item.path.toLowerCase().endsWith("/home/home-bg.jpg"),
)?.src;

const worlds = [
  {
    path: "glade",
    folder: "glade",
    title: "The Glade",
    kicker: "A fragile sanctuary inside impossible walls",
    cardDescription:
      "Inside the towering Maze walls, the Gladers turn an open patch of land into a fragile community. Their routines offer a sense of safety, but every sunrise reminds them that the way out is still unknown.",
    description:
      "A green refuge hidden at the centre of the Maze. The Gladers have built a life here, but the towering walls make one truth impossible to forget: this place is a prison as much as it is a home.",
    theme: "glade",
  },
  {
    path: "maze",
    folder: "maze",
    title: "The Maze",
    kicker: "The walls move. The rules change.",
    cardDescription:
      "The stone corridors rearrange themselves beyond the Glade, turning every expedition into a race against time. The Runners search for patterns in the moving walls while hoping to uncover an exit that has never stayed in one place.",
    description:
      "An immense stone labyrinth surrounds the Glade. Every passage is a puzzle, every closing gate a warning, and every expedition a test of courage and trust.",
    theme: "maze",
  },
  {
    path: "grievers",
    folder: "grievers",
    title: "The Grievers",
    kicker: "Something hunts beyond the walls",
    cardDescription:
      "When darkness falls, the Grievers emerge from the Maze and make the outer corridors terrifyingly unpredictable. Their presence is a constant reminder that the Gladers are not alone inside the walls.",
    description:
      "Nightmarish biomechanical creatures roam the Maze. Their arrival turns the familiar corridors into a place of fear and makes every second outside the Glade matter.",
    theme: "grievers",
  },
  {
    path: "scorch",
    folder: "scorch",
    title: "The Scorch",
    kicker: "Beyond the Maze, the world is broken",
    cardDescription:
      "Beyond the Maze lies a sun-scorched landscape of abandoned places and unfamiliar threats. The survivors must cross the Scorch, face the effects of the Flare, and decide whom they can trust.",
    description:
      "A brutal wasteland of heat, dust and ruined places. The survivors must navigate a world where the dangers are no longer confined by stone walls.",
    theme: "scorch",
  },
  {
    path: "last-city",
    folder: "last-city",
    title: "The Last City",
    kicker: "The final stand for humanity",
    cardDescription:
      "Behind the Last City's fortified walls, WCKD holds power while the outside world continues to suffer. Thomas and his friends push toward the heart of the organisation for answers, freedom, and a chance to change humanity's future.",
    description:
      "A fortress of power and division. The last stage of the journey and the final stand for humanity.",
    theme: "last-city",
  },
];

function worldImageDescription(world, item) {
  const file = normalise(item.file);
  const displayName = item.file.replace(/[-_]/g, " ").trim();
  const subject = displayName.charAt(0).toUpperCase() + displayName.slice(1);

  const descriptions = {
    glade: [
      [
        /(homestead|settlement|camp|village)/,
        "The Gladers shape this settlement into a place of routine and belonging, even though the Maze surrounds them on every side.",
      ],
      [
        /(box|elevator|lift)/,
        "The Box rises into the Glade carrying a new arrival and another mystery about the world beyond the walls.",
      ],
      [
        /(runner|running|minho)/,
        "The Runners prepare for another dangerous expedition, relying on memory, speed, and teamwork to read the Maze before its gates close.",
      ],
      [
        /(garden|field|farm|crop)/,
        "The cultivated ground shows how the Gladers make use of the little space they have, building a working community inside their prison.",
      ],
      [
        /(hut|house|shelter|wood)/,
        "The shelters of the Glade give the survivors a fragile sense of home in a place designed to keep them contained.",
      ],
      [
        /(group|glader|thomas|newt|alby|chuck)/,
        "The people gathered here are the heart of the Glade: a community held together by shared rules, difficult choices, and the hope of escape.",
      ],
    ],
    maze: [
      [
        /(gate|door|entrance|opening)/,
        "The Maze gates mark the narrow boundary between the Gladers' refuge and the shifting corridors where every delay can become dangerous.",
      ],
      [
        /(map|pattern|route|plan)/,
        "This record reflects the Runners' attempt to turn repeated journeys into a map of the Maze's changing structure.",
      ],
      [
        /(wall|stone|corridor|passage)/,
        "The towering stone passages make the Maze feel endless, hiding turns and routes that can change before the Runners return.",
      ],
      [
        /(aerial|overhead|top|wide)/,
        "Seen from above, the scale of the labyrinth becomes clear: a vast puzzle of walls that keeps the Glade cut off from the outside world.",
      ],
      [
        /(runner|minho|thomas)/,
        "A Runner ventures into the labyrinth to study its layout and search for a route that could lead the Gladers beyond the walls.",
      ],
    ],
    grievers: [
      [
        /(close|face|head|detail)/,
        "The close view reveals the Griever's unsettling mechanical form, a creature built to make the Maze's night hours especially dangerous.",
      ],
      [
        /(sting|needle|tail|claw)/,
        "The Griever's weapons make even a brief encounter a serious threat, turning a routine run into a desperate fight to get back to safety.",
      ],
      [
        /(night|dark|shadow)/,
        "The darkness is when the Grievers become most feared, forcing the Gladers to reach the safety of the Glade before the gates shut.",
      ],
      [
        /(attack|fight|chase|battle)/,
        "This moment captures the danger of meeting a Griever in the Maze, where quick decisions can mean the difference between escape and capture.",
      ],
      [
        /(maze|corridor|wall)/,
        "Against the Maze's stone corridors, the Griever becomes a constant reminder that the labyrinth is more than a puzzle to solve.",
      ],
    ],
    scorch: [
      [
        /(city|ruin|building|street|urban)/,
        "The abandoned structures of the Scorch show what remains of civilisation after the Flare devastated the world beyond the Maze.",
      ],
      [
        /(crank|infect|flare)/,
        "The Cranks reveal the human cost of the Flare, making the survivors' journey through the Scorch as much about trust as survival.",
      ],
      [
        /(desert|sand|scorch|wasteland|dune)/,
        "The exposed wasteland offers little shelter from the heat, leaving the group to cross open ground while searching for their next safe place.",
      ],
      [
        /(storm|lightning|weather)/,
        "The violent conditions make the Scorch itself an obstacle, testing the survivors before they even reach their next destination.",
      ],
      [
        /(tunnel|underground|subway)/,
        "The underground route offers a brief break from the open wasteland, but the darkness brings its own uncertainty and danger.",
      ],
      [
        /(mountain|cliff|rock)/,
        "The rough terrain forces the group to find a way through the remains of a broken landscape with few reliable paths ahead.",
      ],
    ],
    "last-city": [
      [
        /(wckd|wicked|lab|facility)/,
        "WCKD's facilities represent the organisation's attempt to control the crisis and find a cure, even as its methods divide the survivors.",
      ],
      [
        /(skyline|tower|skyscraper|main)/,
        "The Last City's skyline presents a protected stronghold rising above a world in collapse, with safety and control concentrated behind its walls.",
      ],
      [
        /(street|road|district|city)/,
        "The city's streets reveal the divide between those protected inside the stronghold and the people left struggling beyond it.",
      ],
      [
        /(wall|barrier|gate|fortress)/,
        "The fortified barriers keep the Last City isolated and turn the final conflict into a fight over who gets to decide humanity's future.",
      ],
      [
        /(final|battle|thomas|rescue)/,
        "The final confrontation brings Thomas and his allies closer to WCKD's centre of power and the truth behind its experiments.",
      ],
      [
        /(lab|cure|research)/,
        "Inside WCKD's research world, the search for a cure raises difficult questions about sacrifice, consent, and the value of every life.",
      ],
    ],
  };

  const rules = descriptions[world.path] || [];
  const match = rules.find(([pattern]) => pattern.test(file));
  if (match) {
    return `${match[1]} This particular frame is catalogued as “${subject}” in the visual archive.`;
  }

  const fallbackByWorld = {
    glade: `The ${subject} frame focuses on daily life inside the Glade, where the survivors try to protect their community while the Maze keeps their escape uncertain.`,
    maze: `The ${subject} frame belongs to the Runners' search for a pattern in the Maze, a shifting labyrinth that keeps changing the route ahead.`,
    grievers: `The ${subject} frame documents another part of the Griever threat, showing why the Gladers fear the Maze after its gates close for the night.`,
    scorch: `The ${subject} frame captures a stage of the journey across the Scorch, where the survivors face the wreckage and dangers left by the Flare.`,
    "last-city": `The ${subject} frame explores the Last City, where WCKD's power and the survivors' fight for freedom meet in the saga's final chapter.`,
  };
  const fallback =
    fallbackByWorld[world.path] ||
    `This ${subject} archive frame records a distinct moment from ${world.title} in the Maze Runner films.`;
  return `${fallback} The selected image is filed under “${subject}”.`;
}

function collectionImageDescription(folder, item, index = 0) {
  const key = normalise(item.file);
  const displayName = item.file.replace(/[-_]/g, " ").trim();
  const subject = displayName.charAt(0).toUpperCase() + displayName.slice(1);

  if (folder === "posters") {
    if (/(scorch|trials)/.test(key))
      return "The Scorch Trials poster marks the next chapter, as Thomas and the Gladers leave the Maze behind and discover that the world outside is no safer.";
    if (/(deathcure|death|cure|last)/.test(key))
      return "The Death Cure poster represents the final chapter, bringing Thomas's struggle against WCKD and the search for a future to a conclusion.";
    if (/(maze|runner|first)/.test(key))
      return "The original Maze Runner poster introduces the Glade, the towering walls, and Thomas's first attempt to uncover why the boys were imprisoned.";
    return `This ${subject} poster belongs to the film collection and preserves a visual piece of the Maze Runner saga's story and atmosphere.`;
  }

  const locationRules = [
    [
      /(glade|clearing|homestead)/,
      "The Glade is the enclosed clearing where the boys establish their first community and begin searching for a way through the Maze.",
    ],
    [
      /(maze|labyrinth|corridor|wall)/,
      "The Maze is a shifting network of stone corridors whose changing layout keeps the Glade isolated and challenges every Runner.",
    ],
    [
      /(scorch|desert|wasteland|sand)/,
      "The Scorch is a vast, exposed wasteland where heat, ruins, and the effects of the Flare shape the survivors' route.",
    ],
    [
      /(lastcity|last|city|district|downtown)/,
      "The Last City is a fortified centre of power and one of the final major settings in the struggle against WCKD.",
    ],
    [
      /(mountain|cliff|ridge)/,
      "The rugged high ground offers a different view of the broken world and the difficult routes the survivors must navigate.",
    ],
    [
      /(facility|lab|wckd|headquarters)/,
      "This WCKD location connects the survivors' journey to the organisation's experiments and its search for a Flare cure.",
    ],
    [
      /(tunnel|subway|station|underground)/,
      "The underground passages provide a route through the damaged world, but their enclosed spaces leave the group with limited visibility and few exits.",
    ],
    [
      /(safe|haven|camp|settlement)/,
      "This refuge offers the possibility of shelter in a world where safe places are rare and trust is difficult to earn.",
    ],
  ];
  const match = locationRules.find(([pattern]) => pattern.test(key));
  if (match) {
    return `${match[1]} This specific view is filed in the archive as “${subject}”.`;
  }

  const locationPerspectives = [
    `The ${subject} location adds another stop to the survivors' route, showing how far their world extends beyond the original Glade.`,
    `This view of ${displayName} places the setting within the wider journey from the Maze to the conflict surrounding WCKD.`,
    `The ${subject} record highlights a different environment the characters must understand before they can decide where to go next.`,
    `As part of the locations archive, ${displayName} helps trace the changing landscape and growing stakes across the film series.`,
  ];
  return locationPerspectives[index % locationPerspectives.length];
}

const characterProfiles = {
  thomas: [
    "Thomas",
    "The newcomer who refuses to accept the rules. Curious, determined and driven to uncover the truth behind the Maze.",
  ],
  teresa: [
    "Teresa",
    "The only girl to arrive in the Glade for a long time. Her connection to the Maze and Thomas makes her arrival change everything.",
  ],
  newt: [
    "Newt",
    "A thoughtful and steady Glader who helps hold the group together. He often becomes the voice of reason when fear takes over.",
  ],
  minho: [
    "Minho",
    "The Keeper of the Runners. Fast-thinking, fearless and experienced, he knows the Maze better than almost anyone.",
  ],
  alby: [
    "Alby",
    "The first leader of the Gladers. He protects the community and insists that its rules are followed for everyone's survival.",
  ],
  gally: [
    "Gally",
    "A strong-willed Glader who believes order is the only way to survive. His distrust of change puts him at odds with Thomas.",
  ],
  chuck: [
    "Chuck",
    "A younger Glader who becomes one of Thomas's first friends. His warmth brings humanity to a harsh environment.",
  ],
  frypan: [
    "Frypan",
    "The Glade's cook. Practical and dependable, he helps keep daily life functioning despite the danger around them.",
  ],
  brenda: [
    "Brenda",
    "A resourceful survivor Thomas meets in the Scorch. Tough and quick-thinking, she knows how to adapt to a dangerous world.",
  ],
  jorge: [
    "Jorge",
    "A hardened survivor and leader in the Scorch. He is cautious, capable and not easily impressed.",
  ],
  ava: [
    "Ava Paige",
    "A senior figure connected to WCKD. Her decisions shape the experiments and the fate of the survivors.",
  ],
  default: [
    "Glader",
    "A survivor in the Maze Runner world. Open this character's story to learn more about their place in the journey.",
  ],
};

const normalise = (name) => name.toLowerCase().replace(/[^a-z]/g, "");

const getProfile = (file) => {
  const key = normalise(file);
  return (
    characterProfiles[key] ||
    characterProfiles.default.map((value, index) =>
      index === 0 ? file.replace(/[-_]/g, " ") : value,
    )
  );
};

// Last City gallery order is intentionally curated rather than alphabetical.
const LAST_CITY_ORDER = [
  "last-city-main",
  "last-city-skyline",
  "last-city-wckd",
  "last-city-streets",
  "last-city-walls",
  "last-city-final",
];

// Intro is shown only once per browser tab session.
const INTRO_KEY = "maze-runner-intro-complete";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  return null;
}

// One global music player for the entire website.
function GlobalMusic({ audioRef, playing, onToggle }) {
  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/salior.mp3"
        loop
        preload="auto"
        onError={(event) =>
          console.error(
            "Sailor Song failed to load. Check public/audio/salior.mp3",
            event.currentTarget.error,
          )
        }
      />

      <button
        className={`music-control ${playing ? "is-on" : ""}`}
        onClick={onToggle}
        aria-label={playing ? "Pause Sailor Song" : "Play Sailor Song"}
      >
        <span className="music-control-dot" />
        <span>{playing ? "MUSIC OFF" : "MUSIC ON"}</span>
      </button>
    </>
  );
}

function Header() {
  const links = [
    ["/", "Home"],
    ["/glade", "The Glade"],
    ["/maze", "The Maze"],
    ["/grievers", "The Grievers"],
    ["/scorch", "The Scorch"],
    ["/last-city", "Last City"],
    ["/characters", "Characters"],
    ["/locations", "Locations"],
    ["/posters", "Posters"],
  ];

  return (
    <header className="site-header">
      <Link to="/" className="wordmark">
        <span className="wordmark-mark">MR</span>
        <span>MAZE RUNNER</span>
      </Link>

      <nav className="main-nav" aria-label="Main navigation">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === "/"}>
            {label}
          </NavLink>
        ))}
      </nav>

      <span className="header-mark" aria-hidden="true">
        WCKD // ARCHIVE
      </span>
    </header>
  );
}

function ImageDetail({ item, title, description, category, onClose }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (item && panelRef.current) {
      panelRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [item]);

  if (!item) return null;

  return (
    <section className="detail-section" ref={panelRef} aria-live="polite">
      <div className="detail-topline">
        <span>{category || "FROM THE ARCHIVES"}</span>
        <button onClick={onClose} aria-label="Close details">
          CLOSE ×
        </button>
      </div>

      <div className="detail-layout">
        <div className="detail-image-wrap">
          <img src={item.src} alt={title} />
        </div>

        <div className="detail-copy">
          <span className="detail-index">
            SELECTED FRAME / {item.file.toUpperCase()}
          </span>
          <h2>{title}</h2>
          <p>{description}</p>
          <div className="detail-rule" />
          <span className="detail-note">THE MAZE RUNNER UNIVERSE</span>
        </div>
      </div>
    </section>
  );
}

function ImageGallery({
  items,
  onSelect,
  label = "VISUAL ARCHIVE",
  descriptionFor,
}) {
  if (!items.length) {
    return (
      <p className="empty-state">No images found in this asset folder yet.</p>
    );
  }

  return (
    <div className="image-gallery">
      {items.map((item) => (
        <button
          className="image-tile"
          key={item.path}
          onClick={() => onSelect(item)}
          aria-label={`View ${item.file}`}
        >
          <img
            src={item.src}
            alt={item.file.replace(/[-_]/g, " ")}
            loading="lazy"
          />
          <span className="tile-shade" />
          <span className="tile-meta">{label}</span>
          <span className="tile-title">{item.file.replace(/[-_]/g, " ")}</span>
          <span className="tile-open">VIEW FRAME ↗</span>
        </button>
      ))}
    </div>
  );
}

function WorldPage({ world }) {
  const [selected, setSelected] = useState(null);
  const folderItems = byFolder(world.folder);
  const items =
    world.folder === "last-city"
      ? LAST_CITY_ORDER.map((file) =>
          folderItems.find((item) => normalise(item.file) === normalise(file)),
        ).filter(Boolean)
      : folderItems;
  const hero = items[0];

  const detail = selected && {
    item: selected.item,
    title: selected.item.file.replace(/[-_]/g, " "),
    description: worldImageDescription(world, selected.item),
  };

  return (
    <main className={`world-page theme-${world.theme}`}>
      <section className="world-hero">
        {hero && (
          <img className="world-hero-image" src={hero.src} alt={world.title} />
        )}

        <div className="hero-vignette" />

        <div className="hero-content">
          <span className="eyebrow">THE MAZE RUNNER / WORLD ARCHIVE</span>
          <h1>{world.title}</h1>
          <h2>{world.kicker}</h2>
          <p>{world.description}</p>
          <a className="outline-link" href="#world-gallery">
            ENTER THIS WORLD <span>↓</span>
          </a>
        </div>

        <div className="vertical-caption">WCKD // CLASSIFIED ARCHIVE</div>

        <div className="hero-foot">
          <span>THE WORLD IS NOT WHAT IT SEEMS</span>
          <span>SCROLL TO EXPLORE</span>
        </div>
      </section>

      <section className="gallery-section" id="world-gallery">
        <div className="section-intro">
          <span>FIELD RECORDINGS</span>
          <h2>FRAGMENTS OF {world.title.toUpperCase()}</h2>
          <p>Select any frame to reveal its story.</p>
        </div>

        <ImageGallery
          items={items}
          onSelect={(item) => setSelected({ item })}
          label={`${world.title.toUpperCase()} ARCHIVE`}
          descriptionFor={(item) => worldImageDescription(world, item)}
        />
      </section>

      <ImageDetail
        item={detail?.item}
        title={detail?.title}
        description={detail?.description}
        category={world.title.toUpperCase()}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}

function CharactersPage() {
  const [selected, setSelected] = useState(null);
  const items = orderedCharacters();
  const profile = selected ? getProfile(selected.item.file) : null;

  return (
    <main className="content-page theme-glade">
      <PageHero
        eyebrow="THE PEOPLE WHO SURVIVED"
        title="THE GLADERS"
        description="They arrived with no memories. They built a home between the walls. Each of them has a story worth remembering."
        image={orderedCharacters()[0]?.src}
      />

      <section className="gallery-section">
        <div className="section-intro">
          <span>CHARACTER DOSSIERS</span>
          <h2>MEET THE SURVIVORS</h2>
          <p>Select a portrait to open its character dossier below.</p>
        </div>

        <div className="image-gallery character-gallery">
          {items.map((item) => {
            const data = getProfile(item.file);

            return (
              <button
                className="image-tile character-tile"
                key={item.path}
                onClick={() => setSelected({ item, data })}
              >
                <img src={item.src} alt={data[0]} loading="lazy" />
                <span className="tile-shade" />
                <span className="tile-meta">CHARACTER PROFILE</span>
                <span className="tile-title">{data[0]}</span>
                <span className="tile-open">VIEW PROFILE ↗</span>
              </button>
            );
          })}
        </div>
      </section>

      <ImageDetail
        item={selected?.item}
        title={profile?.[0]}
        description={profile?.[1]}
        category="CHARACTER DOSSIER"
        onClose={() => setSelected(null)}
      />
    </main>
  );
}

function PageHero({ eyebrow, title, description, image }) {
  return (
    <section className="page-hero">
      {image && <img src={image} alt="" />}
      <div className="hero-vignette" />

      <div className="page-hero-copy">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}

function CollectionPage({ folder, title, eyebrow, description }) {
  const [selected, setSelected] = useState(null);
  const folderItems = byFolder(folder);
  // Keep the movie posters in saga order, regardless of filename sorting.
  const posterOrder = ["maze-runner", "scorch-trials", "death-cure"];
  const items =
    folder === "posters"
      ? posterOrder
          .map((movie) =>
            folderItems.find((item) => {
              const file = normalise(item.file);
              return (
                file === normalise(movie) || file.includes(normalise(movie))
              );
            }),
          )
          .filter(Boolean)
          .concat(
            folderItems.filter(
              (item) =>
                !posterOrder.some((movie) => {
                  const file = normalise(item.file);
                  return (
                    file === normalise(movie) || file.includes(normalise(movie))
                  );
                }),
            ),
          )
      : folderItems;

  return (
    <main className="content-page theme-glade">
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        image={items[0]?.src}
      />

      <section className="gallery-section">
        <div className="section-intro">
          <span>{eyebrow}</span>
          <h2>{title.toUpperCase()}</h2>
          <p>Select an image to reveal its details.</p>
        </div>

        <ImageGallery
          items={items}
          onSelect={(item) => setSelected({ item })}
          label={folder === "posters" ? "MOVIE POSTER" : "LOCATION ARCHIVE"}
          descriptionFor={(item) =>
            collectionImageDescription(
              folder,
              item,
              items.findIndex((entry) => entry.path === item.path),
            )
          }
        />
      </section>

      <ImageDetail
        item={selected?.item}
        title={selected?.item.file.replace(/[-_]/g, " ")}
        description={
          selected
            ? collectionImageDescription(
                folder,
                selected.item,
                items.findIndex((entry) => entry.path === selected.item.path),
              )
            : ""
        }
        category={eyebrow}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}

// Intro and homepage.
function HomePage({ onPrepareMusic, onIntroFinished }) {
  const videoRef = useRef(null);

  const [phase, setPhase] = useState(() =>
    sessionStorage.getItem(INTRO_KEY) === "true" ? "home" : "intro",
  );

  const [videoError, setVideoError] = useState(false);

  const featuredCharacters = orderedCharacters().slice(0, 6);

  const finishIntro = () => {
    const video = videoRef.current;
    if (video) video.pause();
    sessionStorage.setItem(INTRO_KEY, "true");
    setPhase("home");
    // Start Sailor Song only after the intro video has finished or was skipped.
    onIntroFinished?.();
  };

  const skipIntro = () => {
    finishIntro();
  };

  const enterWorld = async () => {
    const video = videoRef.current;

    if (!video) return;

    try {
      // Start the music element silently during this click. Browsers may block
      // audio playback if its first play() call happens only after the video ends.
      // It will be reset to the beginning and made audible when the video ends.
      await onPrepareMusic?.();

      // Load the video's metadata BEFORE the title card, so there is no
      // black-screen pause after the phrase fades away.
      video.pause();
      video.muted = false;
      video.volume = 1;
      if (video.readyState < 1) {
        await new Promise((resolve, reject) => {
          const onLoaded = () => {
            cleanup();
            resolve();
          };
          const onError = () => {
            cleanup();
            reject(new Error("Intro video metadata could not be loaded."));
          };
          const cleanup = () => {
            video.removeEventListener("loadedmetadata", onLoaded);
            video.removeEventListener("error", onError);
          };
          video.addEventListener("loadedmetadata", onLoaded, { once: true });
          video.addEventListener("error", onError, { once: true });
        });
      }
      if (!videoRef.current || sessionStorage.getItem(INTRO_KEY) === "true")
        return;

      // Start the title-card fade only after the video is ready to play.
      setPhase("prelude");
      await new Promise((resolve) => window.setTimeout(resolve, 2600));
      if (!videoRef.current || sessionStorage.getItem(INTRO_KEY) === "true")
        return;

      // Seek and play immediately as the black title card finishes fading.
      video.currentTime = 105;
      setPhase("transitioning");
      await video.play();
    } catch (error) {
      console.error("Intro video could not play:", error);
      setVideoError(true);
      setPhase("intro");
    }
  };

  return (
    <main className="home-page">
      {phase !== "home" ? (
        <section className={`intro-screen intro-${phase}`}>
          {homeBackground && (
            <img className="intro-background" src={homeBackground} alt="" />
          )}
          <video
            ref={videoRef}
            className="intro-video"
            playsInline
            preload="auto"
            src="/video/intro/maze-runner-intro.mp4"
            onEnded={finishIntro}
            onError={() => setVideoError(true)}
          />

          <div className="intro-vignette" />

          {phase === "prelude" && (
            <div className="intro-opening-phrase" aria-live="polite">
              WHERE IT ALL BEGAN!
            </div>
          )}

          <div className="intro-title">
            <span className="eyebrow">WCKD IS WATCHING</span>
            <h1>THE MAZE RUNNER</h1>
            <p>THE WORLD HAS CHANGED. SURVIVAL HAS BEGUN.</p>

            {videoError && (
              <p className="video-warning">
                Intro video could not be played. Check
                public/video/intro/maze-runner-intro.mp4
              </p>
            )}

            <button
              className="outline-link intro-enter"
              onClick={enterWorld}
              disabled={phase === "transitioning"}
            >
              ENTER THE WORLD <span>↗</span>
            </button>
          </div>

          {(phase === "prelude" || phase === "transitioning") && (
            <button className="skip-intro-button" onClick={skipIntro}>
              SKIP INTRO <span>↗</span>
            </button>
          )}

          <div className="hero-foot">
            <span>THE BOX IS RISING</span>
            <span>THE WORLD AWAITS</span>
          </div>
        </section>
      ) : (
        <>
          <section className="home-landing home-cinematic-hero">
            {homeBackground && (
              <img
                className="home-background-image"
                src={homeBackground}
                alt=""
              />
            )}

            <div className="hero-vignette" />

            <div className="home-landing-copy">
              <span className="eyebrow">WELCOME TO THE</span>
              <h1>MAZE RUNNER</h1>

              <div className="home-tagline">
                SURVIVE <i /> DISCOVER <i /> ENDURE
              </div>

              <p>
                A journey through the Maze, beyond the walls, and into a world
                where survival is the only rule.
              </p>

              <Link className="outline-link" to="/glade">
                THE JOURNEY AWAITS <span>›</span>
              </Link>
            </div>

            <div className="home-side-caption">THE MAZE RUNNER</div>

            <div className="hero-foot">
              <span>THE MAZE RUNNER SAGA</span>
              <span>BASED ON THE BEST-SELLING NOVELS</span>
            </div>
          </section>

          <section className="home-worlds-section">
            <div className="home-section-heading">
              <span>THE MAZE RUNNER SAGA</span>
              <b>THE WORLDS</b>
            </div>

            <div className="home-world-grid">
              {worlds.map((world) => {
                const image = byFolder(world.folder)[0]?.src;

                return (
                  <Link
                    to={`/${world.path}`}
                    className={`home-world-card theme-${world.theme}`}
                    key={world.path}
                  >
                    {image && <img src={image} alt="" loading="lazy" />}
                    <span className="home-card-shade" />

                    <span className="home-card-copy">
                      <b>{world.title}</b>
                      <small>{world.kicker}</small>
                      <span className="home-card-description">
                        {world.cardDescription}
                      </span>
                    </span>

                    <span className="home-card-arrow">›</span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="home-characters-section">
            <div className="home-character-heading">
              <span>THE PEOPLE WHO SURVIVED</span>
              <h2>MEET THE CHARACTERS</h2>
            </div>

            <div className="home-character-layout">
              <div className="home-character-grid">
                {featuredCharacters.map((item) => {
                  const data = getProfile(item.file);

                  return (
                    <Link
                      to="/characters"
                      className="home-character-card"
                      key={item.path}
                    >
                      <img src={item.src} alt={data[0]} loading="lazy" />
                      <span className="home-character-shade" />
                      <span className="home-character-copy">
                        <b>{data[0]}</b>
                      </span>
                      <small>CHARACTER DOSSIER</small>
                    </Link>
                  );
                })}
              </div>

              <div className="home-character-feature">
                {featuredCharacters[0] && (
                  <img src={featuredCharacters[0].src} alt="" loading="lazy" />
                )}

                <div>
                  <span>FEATURED DOSSIER</span>

                  <h3>
                    {featuredCharacters[0]
                      ? getProfile(featuredCharacters[0].file)[0]
                      : "THE GLADERS"}
                  </h3>

                  <p>
                    {featuredCharacters[0]
                      ? getProfile(featuredCharacters[0].file)[1]
                      : "Meet the survivors of the Maze."}
                  </p>

                  <Link to="/characters" className="outline-link">
                    VIEW ALL PROFILES <span>›</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">NO PATH FOUND</span>
      <h1>LOST IN THE MAZE</h1>
      <Link to="/">RETURN TO THE BOX ↗</Link>
    </main>
  );
}

function AppShell() {
  const location = useLocation();

  const audioRef = useRef(null);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // This audio element remains mounted while routes change.
  // Called directly from the ENTER button click to satisfy browser autoplay rules.
  // The track plays silently until the intro video has finished.
  const prepareMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return false;

    try {
      // Start the audio during the button click, but at zero volume.
      // Unlike muted=true, keeping the media element unmuted avoids some
      // browsers treating the later volume change as a new autoplay request.
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      audio.volume = 0;
      await audio.play();
      setMusicPlaying(false);
      return true;
    } catch (error) {
      console.warn("Sailor Song could not be prepared:", error);
      audio.muted = false;
      audio.volume = 1;
      setMusicPlaying(false);
      return false;
    }
  };

  // Reveal Sailor Song only after the intro video reaches its end.
  const startMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      // The track was already started at zero volume from the Enter click.
      // If that preparation failed, retry playback here as a fallback.
      audio.muted = false;
      // Always restart Sailor Song from the first second after the intro.
      // The audio element was already started silently from the Enter click,
      // so seeking it back to zero avoids a second autoplay request.
      audio.currentTime = 0;
      audio.volume = 1;
      if (audio.paused) {
        await audio.play();
      }
      setMusicPlaying(true);
    } catch (error) {
      console.warn("Sailor Song playback was blocked:", error);
      setMusicPlaying(false);
    }
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      setMusicPlaying(false);
    } else {
      await startMusic();
    }
  };

  useEffect(() => {
    document.title = "MAZE RUNNER | Created by NITIN DEVKAR";
  }, [location.pathname]);

  return (
    <>
      <ScrollToTop />

      <Header />

      <GlobalMusic
        audioRef={audioRef}
        playing={musicPlaying}
        onToggle={toggleMusic}
      />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              onPrepareMusic={prepareMusic}
              onIntroFinished={startMusic}
            />
          }
        />

        {worlds.map((world) => (
          <Route
            key={world.path}
            path={`/${world.path}`}
            element={<WorldPage key={world.path} world={world} />}
          />
        ))}

        <Route path="/characters" element={<CharactersPage />} />

        <Route
          path="/locations"
          element={
            <CollectionPage
              key="locations"
              folder="locations"
              title="The Locations"
              eyebrow="MAPS & PLACES"
              description="Explore the places scattered across the Maze Runner world."
            />
          }
        />

        <Route
          path="/posters"
          element={
            <CollectionPage
              key="posters"
              folder="posters"
              title="The Archives"
              eyebrow="THE COLLECTION"
              description="Posters and visual records from the Maze Runner universe."
            />
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>

      <footer className="site-footer">
        <h2>WCKD IS GOOD.</h2>
        <p>THE MAZE RUNNER UNIVERSE</p>
        <span>UNOFFICIAL FAN-MADE WEBSITE · CREATED BY NITIN DEVKAR</span>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
