// The landing page moves from the interview room (dark) to the scorecard
// (paper) as the report arrives. setTheme(el, t) blends every token at once,
// so navigation, surfaces and text all change together with the story.

const room = {
  bg: [20, 19, 18, 1],
  raised: [28, 27, 25, 1],
  "raised-2": [37, 35, 32, 1],
  line: [242, 238, 230, 0.09],
  "line-strong": [242, 238, 230, 0.16],
  fg: [242, 238, 230, 1],
  "fg-2": [180, 172, 159, 1],
  "fg-3": [127, 120, 109, 1],
  accent: [124, 199, 159, 1],
};

const paper = {
  bg: [242, 238, 229, 1],
  raised: [250, 248, 243, 1],
  "raised-2": [232, 227, 217, 1],
  line: [28, 26, 23, 0.1],
  "line-strong": [28, 26, 23, 0.18],
  fg: [28, 26, 23, 1],
  "fg-2": [87, 81, 74, 1],
  "fg-3": [128, 121, 111, 1],
  accent: [27, 110, 69, 1],
};

const lerp = (a, b, t) => a + (b - a) * t;

export function mixColor(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
    +lerp(a[3], b[3], t).toFixed(3),
  ];
}

let last = -1;
export function setTheme(el, t) {
  if (!el) return;
  const k = Math.min(1, Math.max(0, t));
  if (Math.abs(k - last) < 0.001) return;
  last = k;
  for (const key of Object.keys(room)) {
    const [r, g, b, a] = mixColor(room[key], paper[key], k);
    el.style.setProperty(`--${key}`, `rgba(${r}, ${g}, ${b}, ${a})`);
  }
}

export function resetThemeCache() {
  last = -1;
}

export const palettes = { room, paper };
