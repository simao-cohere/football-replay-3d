# Football Replay 3D

An interactive Three.js reconstruction of Lautaro Martínez's goal in the
England–Argentina match, built as a prototype for browser-based football replay
visualization.

The demo includes:

- A stylized 3D football pitch, stadium, players, goalkeeper, and goal
- Animated player movement, ball trajectory, goalkeeper dive, and net impact
- Broadcast, behind-goal, tactical, and orbit camera views
- Timeline scrubbing, play/pause, looping, and playback-speed controls
- An optional synchronized view showing the source video beside the 3D replay

The current scene is a manually authored reconstruction based on frames from the
broadcast clip. It is not an automated video-to-3D reconstruction pipeline and
does not use optical tracking data.

## Project structure

```text
index.html             Animation-only demo
synced.html            Side-by-side source video and 3D demo
main.js                Three.js scene and animation logic
synced.js              Video/animation synchronization
style.css              Shared interface styling
synced.css             Side-by-side layout styling
public/three.module.js  Local Three.js runtime
public/three.core.js    Three.js core module
```

## Requirements

- Python 3, used only to serve the static files
- A modern browser with WebGL support

No package installation or build step is required.

## Source video

The source footage is intentionally excluded from Git. To use the synchronized
demo, provide the video at:

```text
public/reference.mp4
```

The animation-only demo works without this file.

Only use or distribute source footage for which you have the appropriate
permissions.

## Launch the demos

From the repository root, start a local server:

```bash
python -m http.server 4173 --bind 127.0.0.1
```

Then open one of the following URLs:

- Animation only: <http://127.0.0.1:4173/>
- Synchronized video and 3D: <http://127.0.0.1:4173/synced.html>

Keep the terminal running while viewing the demos. Stop the server with
`Ctrl+C`.

## Controls

- Use the bottom timeline to seek through the replay.
- Use the play button to pause or resume.
- Use the speed button to cycle through playback speeds.
- Select a camera view from the controls on the right.
- Drag the 3D view to enter orbit mode.
- Scroll over the 3D view to zoom.
- In the synchronized demo, the shared controls drive both the source video and
  the animation.
