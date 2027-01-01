function resolveAssetPath(path) {
  const clean = String(path || "").replace(/^\//, "");
  const root = typeof siteRootUrl === "function" ? siteRootUrl() : document.baseURI || window.location.href;
  return new URL(clean, root).href;
}

async function musicFileExists(src) {
  if (!src) return false;

  const url = resolveAssetPath(src);

  try {
    const head = await fetch(url, { method: "HEAD" });
    if (head.ok) return true;
    if (head.status !== 405 && head.status !== 501) return false;
  } catch (error) {
    // Some hosts reject HEAD; fall through to a ranged GET.
  }

  try {
    const probe = await fetch(url, { headers: { Range: "bytes=0-0" } });
    return probe.ok;
  } catch (error) {
    return false;
  }
}

function createMusicPlayer(config = {}) {
  const audio = document.getElementById("wedding-audio");
  const player = document.getElementById("music-player");
  const toggle = document.getElementById("music-toggle");
  const mute = document.getElementById("music-mute");
  const label = document.getElementById("music-toggle-label");

  const playLabel = config.playLabel || "Play our song";
  const pauseLabel = config.pauseLabel || "Pause music";
  const muteLabel = config.muteLabel || "Mute";
  const unmuteLabel = config.unmuteLabel || "Unmute";
  const src = config.src || "assets/music/wedding-song.mp3";

  let available = false;
  let gestureArmed = false;

  audio.loop = true;
  audio.preload = "auto";

  function syncUi() {
    const playing = !audio.paused && !audio.ended;
    player.classList.toggle("is-playing", playing);
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.setAttribute("aria-label", playing ? pauseLabel : playLabel);
    label.textContent = playing ? pauseLabel : playLabel;
    mute.setAttribute("aria-pressed", String(audio.muted));
    mute.textContent = audio.muted ? unmuteLabel : muteLabel;
  }

  async function prepare() {
    available = await musicFileExists(src);
    if (!available) {
      player.hidden = true;
      audio.removeAttribute("src");
      return false;
    }

    audio.src = resolveAssetPath(src);
    return true;
  }

  async function play() {
    if (!available) return false;

    try {
      await audio.play();
      player.classList.remove("is-blocked");
      syncUi();
      return true;
    } catch (error) {
      player.classList.add("is-blocked");
      syncUi();
      return false;
    }
  }

  function pause() {
    audio.pause();
    syncUi();
  }

  function togglePlay() {
    if (audio.paused) play();
    else pause();
  }

  function toggleMute() {
    audio.muted = !audio.muted;
    syncUi();
  }

  function armAutoplay() {
    if (!available || gestureArmed) return;
    gestureArmed = true;

    const start = () => {
      play();
    };

    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
  }

  toggle.addEventListener("click", togglePlay);
  mute.addEventListener("click", toggleMute);
  audio.addEventListener("play", syncUi);
  audio.addEventListener("pause", syncUi);
  audio.addEventListener("ended", syncUi);

  return {
    prepare,
    isAvailable: () => available,
    show() {
      if (!available) {
        player.hidden = true;
        return;
      }
      player.hidden = false;
      syncUi();
    },
    play,
    pause,
    togglePlay,
    armAutoplay,
  };
}
