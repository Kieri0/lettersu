function wireMusic(button, track) {
  // A single player stays mounted through every page change.
  track.volume = 0.45;
  function reflectPlayback() {
    const playing = !track.paused && !track.ended;
    button.setAttribute("aria-pressed", String(playing));
    const text = (playing ? "Pause" : "Play") + " Alexandra by Reality Club";
    button.setAttribute("aria-label", text);
    button.title = text;
  }

  function play() {
    track.play().catch(() => {
      reflectPlayback();
      button.title = "Tap to play Alexandra by Reality Club";
    });
  }

  function reset() {
    track.pause();
    track.currentTime = 0;
  }

  button.addEventListener("click", () => track.paused ? play() : track.pause());
  for (const event of ["playing", "pause", "ended", "error"]) {
    track.addEventListener(event, reflectPlayback);
  }
  window.addEventListener("pagehide", () => track.pause());
  reflectPlayback();
  return {play, reset};
}
