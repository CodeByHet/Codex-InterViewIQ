// Facts come from the product itself (server/controllers/interview.controller.js
// and pages/Pricing.jsx). Sample content is illustrative and labelled as such.

// Five questions, two easy, two medium, one hard, with these time limits
export const QUESTIONS = [
  { n: 1, level: "Easy", seconds: 60 },
  { n: 2, level: "Easy", seconds: 60 },
  { n: 3, level: "Medium", seconds: 90 },
  { n: 4, level: "Medium", seconds: 90 },
  { n: 5, level: "Hard", seconds: 120 },
];

export const TOTAL_SECONDS = QUESTIONS.reduce((s, q) => s + q.seconds, 0);

// Gap between question segments, shared by the WebGL track and its HTML labels
export const TRACK_GAP = 16;

// Sample interview used in the walkthrough
export const SAMPLE = {
  file: "meera-iyer-resume.pdf",
  fileMeta: "2 pages",
  role: "Frontend Developer",
  experience: "2 years",
  mode: "Technical",
  projects: ["Expense tracker in React", "College fest registration portal"],
  skills: ["React", "JavaScript", "Node.js", "MongoDB", "Tailwind CSS"],
  question:
    "You built a fest registration portal in React, so how did you handle hundreds of students submitting forms at the same time?",
  answer:
    "I validated on the client first, then queued the submissions on the server and wrote them to MongoDB in small batches",
  // Scores out of 10 per question: confidence, communication, correctness
  scores: [
    { confidence: 8, communication: 8, correctness: 8 },
    { confidence: 7, communication: 8, correctness: 7 },
    { confidence: 7, communication: 8, correctness: 6 },
    { confidence: 6, communication: 7, correctness: 5 },
    { confidence: 5, communication: 6, correctness: 4 },
  ],
  feedback: "Good structure. Name the actual batch size and the load you tested next time",
};

// finalScore per question = rounded average of the three scores, as on the server
export const FINAL = SAMPLE.scores.map((s) =>
  Math.round((s.confidence + s.communication + s.correctness) / 3)
);

const avg = (k) =>
  SAMPLE.scores.reduce((sum, s) => sum + s[k], 0) / SAMPLE.scores.length;

export const OVERALL = FINAL.reduce((a, b) => a + b, 0) / FINAL.length;
export const SKILLS = [
  { key: "confidence", label: "Confidence", value: avg("confidence") },
  { key: "communication", label: "Communication", value: avg("communication") },
  { key: "correctness", label: "Correctness", value: avg("correctness") },
];

export const PLANS = [
  { name: "Free", credits: 100, price: "₹0", note: "On sign-up" },
  { name: "Starter Pack", credits: 150, price: "₹100" },
  { name: "Pro Pack", credits: 650, price: "₹500" },
];
export const CREDITS_PER_INTERVIEW = 50;

export const MODES = {
  Technical: {
    summary:
      "Questions on the tools, projects and decisions in your resume, pitched at the role and experience you choose.",
    sample:
      "Your expense tracker stores data in MongoDB, so how would you change the schema if users wanted shared budgets?",
  },
  HR: {
    summary:
      "Behavioral questions about how you work with people, handle pressure and talk about your own experience.",
    sample:
      "Tell me about a time a teammate disagreed with your approach on a project, and how you settled it.",
  },
};
