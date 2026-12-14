import React, { useLayoutEffect, useRef } from "react";
import { LuFileText, LuDownload } from "react-icons/lu";
import { gsap, ScrollTrigger } from "./gsap";
import { Arc, SegmentRow, StaticTrack } from "./parts";
import { setArc } from "./hooks";
import { initialSeq } from "./story";
import { SAMPLE, FINAL, OVERALL, SKILLS } from "./data";
import { setTheme, resetThemeCache } from "./theme";

const STEPS = [
  {
    title: ["It reads your", "resume first"],
    body: "Drop in a PDF and InterviewIQ pulls out your role, experience, projects and skills. No resume? Type your role and years of experience instead.",
    status: "Setup",
  },
  {
    title: ["Five questions,", "asked out loud"],
    body: "The interviewer speaks each question and you answer by voice or text. Two easy, two medium and one hard, with 60, 90 or 120 seconds to answer.",
    status: "Question 3 of 5",
  },
  {
    title: ["Every answer gets", "three scores"],
    body: "Confidence, communication and correctness, each out of 10, with a short note on what to change next time.",
    status: "Scoring",
  },
  {
    title: ["A report", "you can keep"],
    body: "See how each of the five answers scored, then download the report as a PDF or come back to it from your history.",
    status: "Report",
  },
];

const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/* ---------- Panels: the real product screens, with sample data ---------- */

function Field({ label, children }) {
  return (
    <div data-a="field" className="grid grid-cols-[104px_1fr] items-baseline gap-4">
      <dt className="text-[13px] text-[var(--fg-3)]">{label}</dt>
      <dd className="min-w-0 text-[14px] leading-[20px]">{children}</dd>
    </div>
  );
}

function ResumePanel() {
  return (
    <div className="flex flex-col gap-5">
      <div className="relative flex h-14 items-center gap-3 overflow-hidden rounded-[10px] bg-[var(--raised-2)] px-4">
        <LuFileText size={18} strokeWidth={1.5} className="shrink-0 text-[var(--fg-3)]" />
        <span className="truncate text-[14px]">{SAMPLE.file}</span>
        <span className="figure ml-auto shrink-0 text-[12px] text-[var(--fg-3)]">{SAMPLE.fileMeta}</span>
        <span data-a="progress" className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[var(--accent)]" />
      </div>
      <dl className="flex flex-col gap-3">
        <Field label="Role">{SAMPLE.role}</Field>
        <Field label="Experience">{SAMPLE.experience}</Field>
        <Field label="Mode">
          <span className="inline-flex rounded-[8px] bg-[var(--raised-2)] p-0.5 text-[13px]">
            <span className="px-2.5 py-0.5 text-[var(--fg-3)]">HR</span>
            <span className="rounded-[6px] bg-[var(--raised)] px-2.5 py-0.5 shadow-[inset_0_0_0_1px_var(--line)]">Technical</span>
          </span>
        </Field>
        <Field label="Projects">
          {SAMPLE.projects.map((p) => (
            <span key={p} className="block truncate">{p}</span>
          ))}
        </Field>
        <Field label="Skills">
          <span className="flex flex-wrap gap-1.5">
            {SAMPLE.skills.map((s) => (
              <span key={s} className="rounded-[6px] border border-[var(--line-strong)] px-2 py-0.5 text-[12px] text-[var(--fg-2)]">
                {s}
              </span>
            ))}
          </span>
        </Field>
      </dl>
    </div>
  );
}

function QuestionPanel({ timerRef, timerTextRef }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="figure text-[12px] text-[var(--fg-3)]">Question 3 of 5</div>
          <div className="mt-1 text-[13px] text-[var(--fg-2)]">Medium · 90 seconds to answer</div>
        </div>
        <Arc value={0.64} size={48} stroke={3} color="var(--accent)" arcRef={timerRef}>
          <span ref={timerTextRef} className="figure text-[12px]">58s</span>
        </Arc>
      </div>
      <p className="mt-5 text-[19px] leading-[28px]">
        {SAMPLE.question.split(" ").map((w, i) => (
          <span key={i} data-a="qword">{w} </span>
        ))}
      </p>
      <div className="mt-6 border-t border-[var(--line)] pt-4">
        <div className="flex items-center gap-2 text-[13px] text-[var(--fg-3)]">
          <span className="size-1.5 rounded-full bg-[var(--accent)]" />
          Your answer, transcribed as you speak
        </div>
        <p className="mt-2 text-[15px] leading-[22px] text-[var(--fg-2)]">
          {SAMPLE.answer.split(" ").map((w, i) => (
            <span key={i} data-a="aword">{w} </span>
          ))}
        </p>
      </div>
    </div>
  );
}

function ScorePanel() {
  const q = SAMPLE.scores[2];
  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="figure text-[12px] text-[var(--fg-3)]">Question 3 of 5</div>
          <div className="mt-1 text-[13px] text-[var(--fg-2)]">Scored out of 10</div>
        </div>
        <div className="flex items-baseline gap-1">
          <span data-a="final" data-to={FINAL[2]} className="figure text-[32px] leading-none text-[var(--accent)]">
            {FINAL[2]}
          </span>
          <span className="figure text-[13px] text-[var(--fg-3)]">/10</span>
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-4">
        {SKILLS.map((s) => (
          <div key={s.key}>
            <div className="flex items-baseline justify-between text-[14px]">
              <span>{s.label}</span>
              <span data-a="count" data-to={q[s.key]} className="figure text-[13px] text-[var(--fg-2)]">
                {q[s.key]}
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-[2px] bg-[var(--raised-2)]">
              <div data-a="bar" className="h-full origin-left rounded-[2px] bg-[var(--fg-2)]" style={{ width: `${q[s.key] * 10}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div data-a="feedback" className="mt-6 rounded-[10px] bg-[var(--raised-2)] px-4 py-3">
        <div className="text-[12px] text-[var(--fg-3)]">Feedback</div>
        <p className="mt-1 text-[14px] leading-[20px]">{SAMPLE.feedback}</p>
      </div>
    </div>
  );
}

function ReportHead({ arcRef }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <div className="flex items-center gap-3">
        <Arc value={OVERALL / 10} size={44} stroke={3} color="var(--accent)" arcRef={arcRef} />
        <div>
          <div className="flex items-baseline gap-1">
            <span data-a="overall" data-to={OVERALL} className="figure text-[26px] leading-none">{fmt(OVERALL)}</span>
            <span className="figure text-[13px] text-[var(--fg-3)]">/10</span>
          </div>
          <div className="mt-1 text-[13px] text-[var(--fg-2)]">Overall, five questions</div>
        </div>
      </div>
      <div className="ml-auto grid grid-cols-3 gap-6">
        {SKILLS.map((s) => (
          <div key={s.key}>
            <div className="text-[12px] text-[var(--fg-3)]">{s.label}</div>
            <div className="figure mt-1 text-[16px]">{fmt(s.value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Chart frame for the report. In the pinned version the WebGL track draws
// the steps inside [data-track="report"]; the static version draws them in SVG.
function ReportChart({ staticSteps, className = "" }) {
  return (
    <div className={className}>
      <div className="relative flex-1">
        {[10, 5, 0].map((v) => (
          <div key={v} data-a="grid" className="absolute inset-x-0 flex items-center" style={{ top: `${100 - v * 10}%` }}>
            <span className="figure absolute -left-8 w-5 -translate-y-1/2 text-right text-[11px] text-[var(--fg-3)]">{v}</span>
            <span className="h-px w-full -translate-y-1/2 bg-[var(--line)]" />
          </div>
        ))}
        <div data-track={staticSteps ? undefined : "report"} className="absolute inset-0">
          {staticSteps && <StaticTrack mode="steps" />}
        </div>
        <SegmentRow className="pointer-events-none absolute inset-0">
          {(q, i) => (
            <span
              data-a="score"
              className="figure absolute left-0 text-[12px] text-[var(--fg-2)]"
              style={{ bottom: `calc(${FINAL[i] * 10}% + 6px)` }}
            >
              {FINAL[i]}
            </span>
          )}
        </SegmentRow>
      </div>
      <SegmentRow className="mt-3">
        {(q) => <span data-a="qlabel" className="figure block text-[12px] text-[var(--fg-3)]">Q{q.n}</span>}
      </SegmentRow>
    </div>
  );
}

function TrackLabels({ active = -1 }) {
  return (
    <SegmentRow>
      {(q, i) => (
        <span className={`figure block truncate text-[12px] ${i === active ? "text-[var(--fg)]" : "text-[var(--fg-3)]"}`}>
          Q{q.n}
          <span className="hidden sm:inline text-[var(--fg-3)]"> · {q.seconds}s</span>
        </span>
      )}
    </SegmentRow>
  );
}

function WindowHead({ statusRef, status }) {
  return (
    <div className="flex h-12 items-center justify-between gap-4 border-b border-[var(--line)] px-5">
      <span className="truncate text-[13px] text-[var(--fg-2)]">
        {SAMPLE.role} · {SAMPLE.mode}
      </span>
      <span ref={statusRef} className="figure shrink-0 text-[12px] text-[var(--fg-3)]">{status}</span>
    </div>
  );
}

const windowClass =
  "overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--raised)]";

function StepText({ step, index, pinned }) {
  return (
    <div data-step={pinned ? index : undefined} className={pinned ? "absolute inset-x-0 top-0" : ""}>
      <h2 className="display text-[40px] leading-[1.04] md:text-[52px] md:leading-[1.02]">
        {step.title.map((l) => (
          <span key={l} className="line">
            <span data-a="tline">{l}</span>
          </span>
        ))}
      </h2>
      <p data-a="tbody" className="mt-5 max-w-[26rem] text-[17px] leading-[26px] text-[var(--fg-2)]">
        {step.body}
      </p>
    </div>
  );
}

/* ---------- Pinned walkthrough (desktop, motion allowed) ---------- */

function PinnedSequence({ storyRef, rootRef }) {
  const ref = useRef(null);
  const progressRef = useRef(null);
  const stepTextRef = useRef(null);
  const statusRef = useRef(null);
  const timerRef = useRef(null);
  const timerTextRef = useRef(null);
  const overallArcRef = useRef(null);

  useLayoutEffect(() => {
    // The page root's ref is attached after this child's layout effect, so read it lazily
    const root = () => rootRef.current || ref.current?.closest(".landing");
    const story = storyRef.current;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(ref);
      const steps = q("[data-step]");
      const panels = q("[data-panel]");
      const seq = story.seq;

      // The ribbon travels from the hero into the interview window
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top bottom",
        end: "top top",
        scrub: true,
        onUpdate: (s) => {
          story.seqBlend = gsap.parseEase("power2.inOut")(s.progress);
        },
        onLeaveBack: () => (story.seqBlend = 0),
      });

      gsap.set([...steps.slice(1), ...panels.slice(1)], { autoAlpha: 0 });
      gsap.set(q("[data-a=report-only]"), { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: "+=380%",
          pin: true,
          scrub: true,
          anticipatePin: 1,
        },
        onUpdate: () => {
          const i = Math.min(3, Math.floor(tl.time()));
          if (stepTextRef.current.dataset.i !== String(i)) {
            stepTextRef.current.dataset.i = i;
            stepTextRef.current.textContent = `Step ${i + 1} of 4`;
            statusRef.current.textContent = STEPS[i].status;
          }
        },
      });

      const arc = { v: 0.25 };
      const drawArc = () => setArc(progressRef.current, arc.v);
      drawArc();

      const swap = (from, to, at) => {
        tl.to(steps[from], { autoAlpha: 0, y: -16, duration: 0.18 }, at);
        tl.to(panels[from], { autoAlpha: 0, y: -8, duration: 0.18 }, at);
        tl.fromTo(steps[to], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at + 0.12);
        tl.fromTo(
          steps[to].querySelectorAll("[data-a=tline]"),
          { yPercent: 105 },
          { yPercent: 0, duration: 0.28, stagger: 0.05, ease: "iq" },
          at + 0.12
        );
        tl.fromTo(
          steps[to].querySelector("[data-a=tbody]"),
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.2 },
          at + 0.24
        );
        tl.fromTo(panels[to], { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.22 }, at + 0.14);
        tl.to(arc, { v: (to + 1) / 4, duration: 0.3, ease: "iq", onUpdate: drawArc }, at);
      };

      // 1. Resume: the file is read, then each extracted field lands
      tl.fromTo(q("[data-a=progress]"), { scaleX: 0 }, { scaleX: 1, duration: 0.35 }, 0.05);
      tl.fromTo(
        q("[data-a=field]"),
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.12, stagger: 0.07 },
        0.32
      );

      // 2. Question: Q1 and Q2 are behind you, Q3 is live
      swap(0, 1, 1);
      tl.to(seq, { a0: 0.42, a1: 0.42, p0: 0, p1: 0, duration: 0.25 }, 1.05);
      tl.to(seq, { a2: 1, c2: 1, p2: 0, duration: 0.3 }, 1.15);
      tl.fromTo(q("[data-a=qword]"), { opacity: 0.12 }, { opacity: 1, duration: 0.04, stagger: 0.014 }, 1.25);
      const timer = { s: 90 };
      tl.fromTo(
        timer,
        { s: 90 },
        {
          s: 58,
          duration: 0.62,
          onUpdate: () => {
            setArc(timerRef.current, timer.s / 90);
            timerTextRef.current.textContent = `${Math.round(timer.s)}s`;
          },
        },
        1.3
      );
      tl.fromTo(q("[data-a=aword]"), { opacity: 0 }, { opacity: 1, duration: 0.04, stagger: 0.016 }, 1.55);

      // 3. Scores: the live answer settles and gets its three numbers
      swap(1, 2, 2);
      tl.to(seq, { a2: 0.42, c2: 0, duration: 0.25 }, 2.05);
      tl.fromTo(q("[data-a=bar]"), { scaleX: 0 }, { scaleX: 1, duration: 0.3, stagger: 0.08, ease: "iq" }, 2.25);
      q("[data-a=count], [data-a=final]").forEach((el, i) => {
        const o = { v: 0 };
        const to = parseFloat(el.dataset.to);
        tl.fromTo(o, { v: 0 }, {
          v: to,
          duration: 0.3,
          onUpdate: () => (el.textContent = Math.round(o.v)),
        }, 2.25 + i * 0.08);
      });
      tl.fromTo(q("[data-a=feedback]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 2.6);

      // 4. Report: the room gives way to paper, every answer becomes its score
      swap(2, 3, 3);
      const theme = { t: 0 };
      tl.fromTo(theme, { t: 0 }, {
        t: 1,
        duration: 0.45,
        onUpdate: () => {
          setTheme(root(), theme.t);
          story.ink = theme.t;
        },
      }, 3);
      tl.to(seq, { a3: 0.42, a4: 0.42, p3: 0, p4: 0, duration: 0.2 }, 3.0);
      tl.to(q("[data-a=track-labels]"), { autoAlpha: 0, duration: 0.15 }, 3.05);
      tl.fromTo(story, { reportBlend: 0 }, { reportBlend: 1, duration: 0.45, ease: "power2.inOut" }, 3.15);
      tl.fromTo(story, { flat: 0 }, { flat: 1, duration: 0.4, ease: "power2.inOut" }, 3.25);
      tl.to(q("[data-a=report-only]"), { autoAlpha: 1, duration: 0.2 }, 3.45);
      const overall = { v: 0 };
      const overallEl = q("[data-a=overall]")[0];
      tl.fromTo(overall, { v: 0 }, {
        v: OVERALL,
        duration: 0.35,
        onUpdate: () => {
          overallEl.textContent = overall.v.toFixed(1);
          setArc(overallArcRef.current, overall.v / 10);
        },
      }, 3.35);
      tl.fromTo(q("[data-a=score]"), { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.15, stagger: 0.04 }, 3.6);
      tl.to({}, { duration: 0.01 }, 3.99);
    }, ref);

    return () => {
      ctx.revert();
      Object.assign(story.seq, initialSeq());
      Object.assign(story, { seqBlend: 0, reportBlend: 0, flat: 0, ink: 0 });
      resetThemeCache();
      setTheme(root(), 0);
    };
  }, [storyRef, rootRef]);

  return (
    <section ref={ref} aria-label="How an interview works" className="relative h-svh min-h-[680px]">
      <div className="mx-auto grid h-full max-w-[1200px] grid-cols-[5fr_7fr] items-center gap-16 px-8 pt-16">
        <div>
          <div className="mb-8 flex items-center gap-3">
            <Arc value={0.25} size={24} stroke={2.5} color="var(--accent)" arcRef={progressRef} />
            <span ref={stepTextRef} data-i="0" className="figure text-[12px] text-[var(--fg-2)]">Step 1 of 4</span>
          </div>
          <div className="relative h-[300px]">
            {STEPS.map((s, i) => (
              <StepText key={i} step={s} index={i} pinned />
            ))}
          </div>
        </div>

        <div className={windowClass}>
          <WindowHead statusRef={statusRef} status={STEPS[0].status} />
          <div className="relative h-[464px]">
            <div className="absolute inset-x-6 top-6">
              <div data-panel="0" className="absolute inset-x-0 top-0"><ResumePanel /></div>
              <div data-panel="1" className="absolute inset-x-0 top-0"><QuestionPanel timerRef={timerRef} timerTextRef={timerTextRef} /></div>
              <div data-panel="2" className="absolute inset-x-0 top-0"><ScorePanel /></div>
              <div data-panel="3" className="absolute inset-x-0 top-0"><ReportHead arcRef={overallArcRef} /></div>
            </div>

            {/* Answer track, drawn by WebGL into this box during steps 1 to 3 */}
            <div data-track="seq" className="absolute inset-x-6 top-[352px] h-[56px]" />
            <div data-a="track-labels" className="absolute inset-x-6 top-[420px]">
              <TrackLabels />
            </div>

            {/* Report chart, step 4 */}
            <div data-a="report-only" className="absolute left-[56px] right-6 top-[112px] flex h-[240px] flex-col">
              <ReportChart className="flex h-full flex-col" />
            </div>
            <div data-a="report-only" className="absolute inset-x-6 bottom-6 flex items-center justify-between gap-4">
              <span className="text-[13px] text-[var(--fg-2)]">Strongest in communication, weakest in correctness</span>
              <span className="btn btn-secondary btn-sm pointer-events-none">
                <LuDownload size={16} strokeWidth={1.5} />
                Download PDF
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Static walkthrough (small screens, reduced motion) ---------- */

function StaticSequence({ rootRef }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const root = () => rootRef.current || ref.current?.closest(".landing");
    const ctx = gsap.context(() => {
      // Colour only: the page turns to paper as the report comes into view
      ScrollTrigger.create({
        trigger: "[data-static-report]",
        start: "top 85%",
        end: "top 35%",
        scrub: true,
        onUpdate: (s) => setTheme(root(), s.progress),
      });
    }, ref);
    return () => {
      ctx.revert();
      resetThemeCache();
      setTheme(root(), 0);
    };
  }, [rootRef]);

  return (
    <section ref={ref} aria-label="How an interview works" className="mx-auto flex max-w-[1200px] flex-col gap-24 px-6 py-24 md:px-8">
      {STEPS.map((s, i) => (
        <div key={i} data-static-report={i === 3 ? "" : undefined} className="grid items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <Arc value={(i + 1) / 4} size={24} stroke={2.5} color="var(--accent)" />
              <span className="figure text-[12px] text-[var(--fg-2)]">Step {i + 1} of 4</span>
            </div>
            <StepText step={s} index={i} />
          </div>
          <div className={windowClass}>
            <WindowHead status={s.status} />
            <div className="p-5 md:p-6">
              {i === 0 && <ResumePanel />}
              {i === 1 && <QuestionPanel />}
              {i === 2 && <ScorePanel />}
              {i === 3 && <ReportHead />}
              {(i === 1 || i === 2) && (
                <div className="mt-8">
                  <div className="relative h-14">
                    <StaticTrack active={i === 1 ? 2 : -1} recorded={i === 1 ? [0, 1] : [0, 1, 2]} />
                  </div>
                  <div className="mt-3"><TrackLabels active={i === 1 ? 2 : -1} /></div>
                </div>
              )}
              {i === 3 && (
                <>
                  <div className="mt-8 pl-8">
                    <ReportChart staticSteps className="flex h-[200px] flex-col" />
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-[13px] text-[var(--fg-2)]">Strongest in communication, weakest in correctness</span>
                    <span className="btn btn-secondary btn-sm pointer-events-none">
                      <LuDownload size={16} strokeWidth={1.5} />
                      Download PDF
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

export default function Sequence({ pinned, storyRef, rootRef }) {
  return pinned ? <PinnedSequence storyRef={storyRef} rootRef={rootRef} /> : <StaticSequence rootRef={rootRef} />;
}
