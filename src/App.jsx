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
        <span>{playing ? "MUSIC ON" : "MUSIC OFF"}</span>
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
    description: `A visual fragment from ${world.title}. Explore the image and its atmosphere as part of this chapter of the Maze Runner universe.`,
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
        />
      </section>

      <ImageDetail
        item={selected?.item}
        title={selected?.item.file.replace(/[-_]/g, " ")}
        description={`An archived visual from ${title}. A piece of the world beyond the Maze.`}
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
              HERE IT ALL BEGAN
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
