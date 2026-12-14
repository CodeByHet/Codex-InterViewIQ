import React from 'react'
import { Logo } from '../landing/parts'

function Footer({ onStart, onHistory, onPricing }) {
  return (
    <footer className="border-t border-[var(--line)]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 py-12 md:flex-row md:items-start md:justify-between md:px-8">
        <div>
          <Logo onClick={() => window.scrollTo({ top: 0 })} />
          <p className="mt-4 max-w-sm text-[14px] leading-[20px] text-[var(--fg-2)]">
            Mock interviews built from your resume, with timed questions and scored feedback.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3 text-[14px]">
          <button onClick={onStart} className="link">Start an interview</button>
          <button onClick={onHistory} className="link">History</button>
          <button onClick={onPricing} className="link">Pricing</button>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
