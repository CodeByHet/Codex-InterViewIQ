import { QUESTIONS } from "./data";

const N = QUESTIONS.length;

// Per-question state of the answer track inside the walkthrough:
// a = amplitude, c = accent (live), p = pending (not answered yet)
export function initialSeq() {
  const s = {};
  QUESTIONS.forEach((_, i) => {
    s[`a${i}`] = 0;
    s[`c${i}`] = 0;
    s[`p${i}`] = 1;
  });
  return s;
}

// One mutable object shared by the WebGL loop and the GSAP timelines.
// It lives in a ref and is only touched in effects and event handlers.
export function createStory() {
  return {
    intro: 0,
    hover: -1,
    micOn: false,
    mic: 0,
    heroAmp: new Array(N).fill(0),
    heroAct: new Array(N).fill(0),
    seq: initialSeq(),
    seqBlend: 0,
    reportBlend: 0,
    flat: 0,
    ink: 0,
  };
}
