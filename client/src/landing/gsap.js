import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(ScrollTrigger, CustomEase);

// One easing curve for the whole page, the same one CSS uses (--ease)
CustomEase.create("iq", "0.22,1,0.36,1");

export { gsap, ScrollTrigger };
