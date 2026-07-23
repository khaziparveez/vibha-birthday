# Premium Cinematic Birthday Animation Website

A high-performance, modular, responsive, and visually stunning interactive birthday greeting card website. It is designed to feel like watching a short animated movie rather than looking at a standard greeting page.

Developed using **HTML5, CSS3, and Vanilla JavaScript only**—no framework overhead, no backend requirements, and zero dependencies.

---

## Cinematic Scene Timeline

*   **Scene 1 – Cinematic Night Sky**: Starts with a beautiful deep space gradient sky featuring twinkling stars, volumetric drifting clouds, glowing fireflies, a crescent moon, and an animated Aurora Borealis curtain. The camera slowly zooms in.
*   **Scene 2 – Dual Shooting Stars**: Two realistic shooting stars fly diagonally from opposing corners and collide in the center. The collision triggers a bright flash, lens flare, screen shake, and expanding shockwave ring.
*   **Scene 3 – Magical Portal**: At the collision point, a glowing runic portal opens, swirling with golden energy and rotating mystical rings.
*   **Scene 4 – Gift Box Arrival**: A luxury 3D royal gift box drops down from the portal. It bounces on landing, producing a heavy thud, dust particles, ground ripple, and camera vibration.
*   **Scene 5 – Gift Opening**: Clicking on the box triggers an untying of the gold ribbon. The lid flies upward, and the four side panels fold flat on the floor, emitting a burst of gold dust, floating hearts, flowers, and flapping 3D butterflies.
*   **Scene 6 – Friend Photo Reveal**: A circular frame containing a portrait rises from the box, rotating and floating gently with a soft glowing halo.
*   **Scene 7 – Vintage Letter**: The photo floats upward, and a realistic vintage parchment letter unfolds. Clicking on the wax seal splits it open. The letter displays the greeting using a realistic typewriter animation, followed by a golden-ink calligraphic signature drawing.
*   **Scene 8 – Grand Celebration**: Fireworks explode in multiple shapes (peony, ring, willow, crackle), warm paper lanterns drift skyward, balloons rise, confetti falls, and a glowing gold-gradient neon birthday title is revealed.
*   **Scene 9 – Final Ending**: Everything fades out slowly, returning to a peaceful night sky. A final shooting star passes, a poetic quote fades in, and the viewport fades to black.

---

## Key Features

1.  **Procedural Audio Synthesizer (Web Audio API)**: The entire audio experience (wind sweeps, magic sparkles, landing thuds, ribbon slides, crinkled paper, fireworks explosions, and the ambient dreamlike piano loops) is synthesised in real time on your browser's audio nodes. This ensures it runs offline out-of-the-box without broken 440/404 file errors.
2.  **60 FPS Performance**: Powered by optimized Canvas drawing contexts and hardware-accelerated 3D CSS transitions (using `will-change` and matrix translates).
3.  **Glassmorphism & High-end UI**: Utilizes modern styling patterns (backdrop-filters, gradients, radial overlays, drop-shadow blooms).
4.  **Responsive Layout**: Fully responsive, scaling details (gift sizes, letter boundaries, fonts) down to compact mobile phones.

---

## How to Customize

All customization options are located at the top of [js/main.js](file:///c:/Users/khazi%20parveez/Desktop/vibha%20bdy/js/main.js):

```javascript
const config = {
  friendName: "Vibha",
  yourName: "Khazi",
  birthdayMessage: "Today is not just another day...",
  photo: "assets/images/friend.jpg",
  backgroundMusic: "assets/audio/bg.mp3"
};
```

*   **`friendName`**: Change this string to personalize the typewriter greeting and final celebration banner.
*   **`yourName`**: Adjusts who the letter is signed from.
*   **`birthdayMessage`**: Edit the typewriter greetings. Supports multi-line templates (`\n`).
*   **`photo`**: Path to your friend's photo. Place their picture in `assets/images/friend.jpg` (or overwrite the existing file) to display it inside the circular frame.
*   **`backgroundMusic`**: Paths to override the background track if you choose to load an actual MP3 music file.

---

## Running the Project

To launch:
1. Simply open [index.html](file:///c:/Users/khazi%20parveez/Desktop/vibha%20bdy/index.html) in any modern web browser.
2. For the absolute best performance and sound synchronization, run a lightweight local server (e.g., using `Live Server` in VS Code or running `npx serve .` in the terminal).
