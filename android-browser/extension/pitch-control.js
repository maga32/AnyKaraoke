window.PitchControl = Object.freeze({
  setPitch(value) {
    const semitones = Number.isFinite(value)
      ? Math.max(-6, Math.min(6, Math.trunc(value)))
      : 0;
    window.dispatchEvent(
      new CustomEvent("anykaraoke-set-pitch", { detail: { semitones } })
    );
  }
});
