import "./main.js";

const video = document.querySelector("#sync-video");
const audioButton = document.querySelector("#audio-toggle");
const replayDuration = 10;

function sourceDuration() {
  return Number.isFinite(video.duration) && video.duration > 0 ? video.duration : replayDuration;
}

function toVideoTime(replayTime) {
  return (replayTime / replayDuration) * sourceDuration();
}

function syncPlaybackRate() {
  const normalizedRate = sourceDuration() / replayDuration;
  video.playbackRate = window.goalReplay.getSpeed() * normalizedRate;
}

function syncVideoTime(replayTime, force = false) {
  if (video.readyState < HTMLMediaElement.HAVE_METADATA) return;
  const desiredTime = Math.min(toVideoTime(replayTime), Math.max(0, sourceDuration() - 0.01));
  const drift = Math.abs(video.currentTime - desiredTime);
  if (force || drift > 0.12) {
    video.currentTime = desiredTime;
  }
}

async function syncPlayingState(playing) {
  if (!playing) {
    video.pause();
    return;
  }
  syncVideoTime(window.goalReplay.getTime(), true);
  syncPlaybackRate();
  try {
    await video.play();
  } catch {
    window.goalReplay.pause();
  }
}

window.addEventListener("replaytimeupdate", (event) => {
  syncVideoTime(event.detail.time, !window.goalReplay.isPlaying());
});

window.addEventListener("replaystatechange", (event) => {
  syncPlayingState(event.detail.playing);
});

window.addEventListener("replayspeedchange", () => {
  syncPlaybackRate();
});

video.addEventListener("loadedmetadata", () => {
  syncPlaybackRate();
  syncVideoTime(window.goalReplay.getTime(), true);
});

video.addEventListener("canplay", () => {
  if (window.goalReplay.isPlaying() && video.paused) {
    syncPlayingState(true);
  }
});

video.addEventListener("click", () => {
  window.goalReplay.toggle();
});

audioButton.addEventListener("click", () => {
  video.muted = !video.muted;
  audioButton.classList.toggle("enabled", !video.muted);
  audioButton.textContent = video.muted ? "AUDIO OFF" : "AUDIO ON";
  audioButton.setAttribute("aria-label", video.muted ? "Enable source audio" : "Mute source audio");
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    video.pause();
  } else if (window.goalReplay.isPlaying()) {
    syncPlayingState(true);
  }
});
