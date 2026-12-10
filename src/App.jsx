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
    description:
      "A green refuge hidden at the centre of the Maze. The Gladers have built a life here, but the towering walls make one truth impossible to forget: this place is a prison as much as it is a home.",
    theme: "glade",
  },
  {
    path: "maze",
    folder: "maze",
    title: "The Maze",
    kicker: "The walls move. The rules change.",
    description:
      "An immense stone labyrinth surrounds the Glade. Every passage is a puzzle, every closing gate a warning, and every expedition a test of courage and trust.",
    theme: "maze",
  },
  {
    path: "grievers",
    folder: "grievers",
    title: "The Grievers",
    kicker: "Something hunts beyond the walls",
    description:
      "Nightmarish biomechanical creatures roam the Maze. Their arrival turns the familiar corridors into a place of fear and makes every second outside the Glade matter.",
    theme: "grievers",
  },
  {
    path: "scorch",
    folder: "scorch",
    title: "The Scorch",
    kicker: "Beyond the Maze, the world is broken",
    description:
      "A brutal wasteland of heat, dust and ruined places. The survivors must navigate a world where the dangers are no longer confined by stone walls.",
    theme: "scorch",
  },
  {
    path: "last-city",
    folder: "last-city",
    title: "The Last City",
    kicker: "The final stand for humanity",
    description:
      "A fortress of power and division. The last stage of the journey and the final stand for humanity.",
    theme: "last-city",
  },
];

const characterProfiles = {
  thomas: [
    "Thomas",
    "The newcomer who refuses to accept the rules. Curious, determined and driven to uncover the truth behind the Maze. Across the trilogy, he becomes central to WCKD’s experiments and leads the fight for freedom.",
  ],
  teresa: [
    "Teresa",
    "The only girl to arrive in the Glade for a long time. Her connection to the Maze and Thomas makes her arrival change everything. Her story continues through The Scorch Trials and The Death Cure, where loyalty and difficult choices become central.",
  ],
  newt: [
    "Newt",
    "A thoughtful and steady Glader who helps hold the group together. He often becomes the voice of reason when fear takes over. His loyalty to the Gladers remains a defining part of the first film and the trials that follow.",
  ],
  minho: [
    "Minho",
    "The Keeper of the Runners. Fast-thinking, fearless and experienced, he knows the Maze better than almost anyone. His experience as a Runner makes him essential to the escape and the dangerous journey through the Scorch.",
  ],
  alby: [
    "Alby",
    "The first leader of the Gladers. He protects the community and insists that its rules are followed for everyone's survival. His leadership establishes the rules and routines that shape life in the Glade in the first film.",
  ],
  gally: [
    "Gally",
    "A strong-willed Glader who believes order is the only way to survive. His distrust of change puts him at odds with Thomas. His role challenges the group’s trust as the mystery of the Maze begins to unravel.",
  ],
  chuck: [
    "Chuck",
    "A younger Glader who becomes one of Thomas's first friends. His warmth brings humanity to a harsh environment. His friendship with Thomas gives the Glade an important sense of family in the first film.",
  ],
  frypan: [
    "Frypan",
    "The Glade's cook. Practical and dependable, he helps keep daily life functioning despite the danger around them.",
  ],
  brenda: [
    "Brenda",
    "A resourceful survivor Thomas meets in the Scorch. Tough and quick-thinking, she knows how to adapt to a dangerous world. She becomes an important ally during the events of The Scorch Trials and The Death Cure.",
  ],
  jorge: [
    "Jorge",
    "A hardened survivor and leader in the Scorch. He is cautious, capable and not easily impressed. He helps guide the survivors through the Scorch and becomes a key ally in their struggle against WCKD.",
  ],
  ava: [
    "Ava Paige",
    "A senior figure connected to WCKD. Her decisions shape the experiments and the fate of the survivors. She is a major authority figure behind the trials and the search for a cure throughout the film series.",
  ],
  default: [
    "Glader",
    "A survivor in the Maze Runner world. Open this character's story to learn more about their place in the journey.",
  ],
};

const normalise = (name) => name.toLowerCase().replace(/[^a-z]/g, "");

const archiveImageDescription = (folder, file, title) => {
  const cleanName = file
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const key = normalise(file);
  const specific = {
    lastcitymain:
      "A defining view of the Last City, the heavily fortified centre of WCKD's power. Its imposing scale reflects the control and inequality at the heart of the final chapter.",
    lastcityskyline:
      "The skyline presents the Last City as a symbol of order and security, while the story reveals the cost of the world WCKD is trying to preserve.",
    lastcitywckd:
      "A glimpse of WCKD's influence in the Last City, where scientific ambition, authority and the search for a cure shape the fate of the survivors.",
    lastcityfinal:
      "A visual from the saga's final chapter, The Death Cure, as Thomas and his allies confront WCKD and fight for a future beyond the walls.",
    lastcitystreets:
      "The streets of the Last City form the setting for the final conflict, where the resistance moves through a city divided by privilege and fear.",
    lastcitywalls:
      "The city's barriers represent the separation between those protected inside and the people left to struggle outside.",
  };
  if (specific[key]) return specific[key];
  const descriptions = {
    glade: `This ${cleanName} image belongs to the Glade, the enclosed settlement where the Gladers build a community while trying to understand the Maze. In The Maze Runner (2014), the Glade is both their home and the starting point of their escape.`,
    maze: `This ${cleanName} frame explores the shifting stone labyrinth surrounding the Glade. The Maze is the central mystery of The Maze Runner (2014), testing the Runners' memory, teamwork and courage as they search for a way out.`,
    grievers: `This ${cleanName} image connects to the Grievers, the terrifying creatures that patrol the Maze after dark. Their presence raises the stakes for the Gladers and makes every expedition beyond the walls dangerous.`,
    scorch: `This ${cleanName} image comes from the Scorch, the harsh and devastated landscape explored in Maze Runner: The Scorch Trials (2015). Beyond the Maze, the survivors face new threats, uncertainty and the truth about the world outside.`,
    "last-city": `This ${cleanName} image belongs to the Last City, the setting of Maze Runner: The Death Cure (2018). It reflects the final struggle against WCKD and the survivors' fight to choose their own future.`,
    locations: `This location appears within the wider Maze Runner universe. Its environment helps establish the scale of the world beyond the Glade and the journey the survivors undertake across the three films.`,
    posters: `This poster or promotional image represents the Maze Runner film saga, from the mystery of the Maze to the final confrontation in The Death Cure.`,
  };
  return (
    descriptions[folder] ||
    `A visual archive entry titled ${cleanName}. This image is part of ${title || "the Maze Runner universe"} and captures another detail of the world, its characters and their struggle to survive.`
  );
};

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
        block: "end",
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

function ImageGallery({ items, onSelect, label = "VISUAL ARCHIVE" }) {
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
  const location = useLocation();
  const [selected, setSelected] = useState(null);
  useEffect(() => setSelected(null), [location.pathname]);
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
    description: archiveImageDescription(
      world.folder,
      selected.item.file,
      world.title,
    ),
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
  const location = useLocation();
  const [selected, setSelected] = useState(null);
  useEffect(() => setSelected(null), [location.pathname]);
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
                <span className="tile-meta">CHARACTER DOSSIER</span>
                <span className="tile-title">{data[0]}</span>
                <span className="tile-open">OPEN DOSSIER ↗</span>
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
  const location = useLocation();
  const [selected, setSelected] = useState(null);
  useEffect(() => setSelected(null), [location.pathname]);
  const items = byFolder(folder);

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
        />
      </section>

      <ImageDetail
        item={selected?.item}
        title={selected?.item.file.replace(/[-_]/g, " ")}
        description={
          selected
            ? archiveImageDescription(folder, selected.item.file, title)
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
    sessionStorage.setItem(INTRO_KEY, "true");
    setPhase("home");
    // Start Sailor Song only after the intro video has completely finished.
    onIntroFinished?.();
  };

  const enterWorld = async () => {
    const video = videoRef.current;

    if (!video) return;

    try {
      // Start the music element silently during this click. Browsers may block
      // audio playback if its first play() call happens only after the video ends.
      // It will be reset to the beginning and made audible when the video ends.
      await onPrepareMusic?.();

      // Play the intro with its original audio first.
      video.pause();
      video.currentTime = 0;
      video.muted = false;
      video.volume = 1;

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
                      <b>{data[0]}</b>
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
    document.title = "THE MAZE RUNNER | Enter the World";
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
            element={<WorldPage world={world} />}
          />
        ))}

        <Route path="/characters" element={<CharactersPage />} />

        <Route
          path="/locations"
          element={
            <CollectionPage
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
