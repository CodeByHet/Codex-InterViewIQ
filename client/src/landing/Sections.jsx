import React, { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "./gsap";
import { MODES, PLANS, CREDITS_PER_INTERVIEW } from "./data";

// Section headlines rise in line by line once, the pace of a question read aloud
function useReveal(ref, enabled) {
  useLayoutEffect(() => {
    if (!enabled) return;
    const ctx = gsap.context(() => {
      gsap.from(ref.current.querySelectorAll("[data-a=hline]"), {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.08,
        ease: "iq",
        scrollTrigger: { trigger: ref.current, start: "top 80%", once: true },
      });
    }, ref);
    return () => ctx.revert();
  }, [ref, enabled]);
}

function Heading({ lines, children }) {
  return (
    <div>
      <h2 className="display text-[40px] leading-[1.04] md:text-[52px] md:leading-[1.02]">
        {lines.map((l) => (
          <span key={l} className="line">
            <span data-a="hline">{l}</span>
          </span>
        ))}
      </h2>
      <p className="mt-5 max-w-[26rem] text-[17px] leading-[26px] text-[var(--fg-2)]">{children}</p>
    </div>
  );
}

export function Modes({ motion }) {
  const ref = useRef(null);
  const [mode, setMode] = useState("Technical");
  useReveal(ref, motion);
  const keys = Object.keys(MODES);
  const idx = keys.indexOf(mode);

  return (
    <section ref={ref} className="mx-auto grid max-w-[1200px] gap-12 px-6 pb-32 pt-16 md:px-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <Heading lines={["Two kinds", "of interview"]}>
        Pick one before you start. Both use the same five timed questions and the same three scores.
      </Heading>

      <div>
        <div role="tablist" aria-label="Interview mode" className="relative inline-grid grid-cols-2 rounded-[10px] bg-[var(--raised-2)] p-1">
          {/* One indicator that slides between the options */}
          <span
            aria-hidden
            className="absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-[7px] bg-[var(--raised)] shadow-[0_1px_2px_rgba(0,0,0,0.08),inset_0_0_0_1px_var(--line)] transition-transform duration-[240ms] ease-[var(--ease)]"
            style={{ transform: `translateX(${idx * 100}%)` }}
          />
          {keys.map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={mode === k}
              onClick={() => setMode(k)}
              className={`relative h-9 px-5 text-[14px] transition-colors duration-150 ${mode === k ? "text-[var(--fg)]" : "text-[var(--fg-2)] hover:text-[var(--fg)]"}`}
            >
              {k === "HR" ? "HR" : "Technical"}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="mt-6 rounded-[16px] border border-[var(--line)] bg-[var(--raised)] p-6 md:p-8">
          <div key={mode} className="fade-rise">
            <p className="text-[18px] leading-[28px]">{MODES[mode].summary}</p>
            <div className="mt-8 border-t border-[var(--line)] pt-6">
              <div className="text-[13px] text-[var(--fg-3)]">Sample question</div>
              <p className="mt-2 text-[17px] leading-[26px] text-[var(--fg-2)]">{MODES[mode].sample}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Pricing({ motion, onStart, onBuy }) {
  const ref = useRef(null);
  useReveal(ref, motion);

  return (
    <section ref={ref} className="mx-auto grid max-w-[1200px] gap-12 px-6 pb-32 md:px-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <Heading lines={["Pay per interview,", "not per month"]}>
        Every interview uses {CREDITS_PER_INTERVIEW} credits. You get 100 when you sign up, enough for two.
      </Heading>

      <div>
        <div className="overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--raised)]">
          <div className="hidden h-11 grid-cols-[1.4fr_1fr_1fr_1fr_112px] items-center gap-4 border-b border-[var(--line)] px-6 text-[13px] text-[var(--fg-3)] sm:grid">
            <span>Plan</span>
            <span className="text-right">Credits</span>
            <span className="text-right">Interviews</span>
            <span className="text-right">Price</span>
            <span />
          </div>
          {PLANS.map((p, i) => (
            <div
              key={p.name}
              className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-6 py-5 sm:h-[72px] sm:grid-cols-[1.4fr_1fr_1fr_1fr_112px] sm:py-0 ${i ? "border-t border-[var(--line)]" : ""}`}
            >
              <span className="text-[15px]">
                {p.name}
                {p.note && <span className="ml-2 text-[13px] text-[var(--fg-3)]">{p.note}</span>}
              </span>
              <span className="figure hidden text-right text-[14px] text-[var(--fg-2)] sm:block">{p.credits}</span>
              <span className="figure hidden text-right text-[14px] text-[var(--fg-2)] sm:block">{p.credits / CREDITS_PER_INTERVIEW}</span>
              <span className="figure text-right text-[15px]">{p.price}</span>
              <span className="figure text-[13px] text-[var(--fg-3)] sm:hidden">
                {p.credits} credits · {p.credits / CREDITS_PER_INTERVIEW} interviews
              </span>
              <span className="flex justify-end">
                {p.price === "₹0" ? (
                  <button onClick={onStart} className="btn btn-primary btn-sm">Start free</button>
                ) : (
                  <button onClick={onBuy} className="btn btn-secondary btn-sm">Buy</button>
                )}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-[var(--fg-3)]">Prices in Indian rupees. Payments go through Razorpay.</p>
      </div>
    </section>
  );
}
