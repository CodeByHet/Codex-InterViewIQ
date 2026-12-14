import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { LuCoins, LuLogOut, LuHistory } from 'react-icons/lu'
import { ServerUrl } from '../App'
import { setUserData } from '../redux/userSlice'
import { Logo } from '../landing/parts'

// Menus fade and rise a few pixels from the corner they open from
function Menu({ open, children, className = '' }) {
  return (
    <div
      role="menu"
      aria-hidden={!open}
      className={`absolute right-0 top-full z-50 mt-2 origin-top-right rounded-[12px] border border-[var(--line)] bg-[var(--raised)] p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.4)] transition-[opacity,transform,visibility] duration-150 ease-[var(--ease)] ${open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-1 scale-[0.98] opacity-0'} ${className}`}
    >
      {children}
    </div>
  )
}

const itemClass =
  'flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-left text-[14px] text-[var(--fg-2)] transition-colors duration-150 hover:bg-[var(--raised-2)] hover:text-[var(--fg)]'

function Navbar({ onRequireAuth }) {
  const { userData } = useSelector((state) => state.user)
  const [menu, setMenu] = useState(null) // 'credits' | 'user' | null
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const wrapRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menu) return
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setMenu(null)
    }
    const onKey = (e) => e.key === 'Escape' && setMenu(null)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menu])

  const handleLogout = async () => {
    try {
      await axios.get(ServerUrl + '/api/auth/logout', { withCredentials: true })
      dispatch(setUserData(null))
      setMenu(null)
      navigate('/')
    } catch (error) {
      console.log(error)
    }
  }

  const start = () => (userData ? navigate('/interview') : onRequireAuth())

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-200 ${scrolled ? 'border-[var(--line)] bg-[var(--bg)]' : 'border-transparent bg-transparent'}`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center px-6 md:px-8">
        <Logo onClick={() => window.scrollTo({ top: 0 })} />

        <nav ref={wrapRef} className="ml-auto flex items-center gap-5 text-[14px]">
          <button onClick={() => navigate('/pricing')} className="link hidden sm:block">
            Pricing
          </button>

          {userData ? (
            <>
              <button onClick={() => navigate('/history')} className="link hidden sm:block">
                History
              </button>

              <div className="relative">
                <button
                  onClick={() => setMenu(menu === 'credits' ? null : 'credits')}
                  aria-expanded={menu === 'credits'}
                  className="flex h-9 items-center gap-2 rounded-[8px] border border-[var(--line-strong)] px-3 text-[var(--fg-2)] transition-colors duration-150 hover:bg-[var(--raised-2)] hover:text-[var(--fg)]"
                >
                  <LuCoins size={16} strokeWidth={1.5} />
                  <span className="figure text-[13px]">{userData?.credits ?? 0}</span>
                  <span className="sr-only">credits</span>
                </button>
                <Menu open={menu === 'credits'} className="w-64 p-4">
                  <p className="text-[14px] leading-[20px] text-[var(--fg-2)]">
                    Each interview uses 50 credits. You have{' '}
                    <span className="figure text-[var(--fg)]">{userData?.credits ?? 0}</span>.
                  </p>
                  <button onClick={() => navigate('/pricing')} className="btn btn-primary btn-sm mt-4 w-full">
                    Buy credits
                  </button>
                </Menu>
              </div>

              <div className="relative">
                <button
                  onClick={() => setMenu(menu === 'user' ? null : 'user')}
                  aria-expanded={menu === 'user'}
                  aria-label="Account"
                  className="grid size-8 place-items-center rounded-full bg-[var(--raised-2)] text-[13px] font-medium transition-colors duration-150 hover:bg-[var(--line-strong)]"
                >
                  {userData?.name?.slice(0, 1).toUpperCase()}
                </button>
                <Menu open={menu === 'user'} className="w-56">
                  <div className="truncate px-2.5 pb-2 pt-1.5 text-[13px] text-[var(--fg-3)]">{userData?.name}</div>
                  <button onClick={() => navigate('/history')} className={itemClass}>
                    <LuHistory size={16} strokeWidth={1.5} />
                    Interview history
                  </button>
                  <button onClick={handleLogout} className={itemClass}>
                    <LuLogOut size={16} strokeWidth={1.5} />
                    Log out
                  </button>
                </Menu>
              </div>
            </>
          ) : (
            <>
              <button onClick={onRequireAuth} className="link">
                Sign in
              </button>
              <button onClick={start} className="btn btn-primary btn-sm hidden sm:inline-flex">
                Start an interview
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
