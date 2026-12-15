import { useLocation } from 'react-router-dom'

/**
 * Decorative vector-line pattern behind the top of Home and the case studies.
 * Sits behind all content (-z-10 inside the isolated layout wrapper) and never
 * takes clicks. Fades out at the bottom so it does not cut off hard.
 */
export default function HeaderPattern() {
  const { pathname } = useLocation()
  const show = pathname === '/' || pathname.startsWith('/case-studies')
  if (!show) return null

  return (
    <img
      src="/images/header-pattern.png"
      alt=""
      aria-hidden="true"
      className="pointer-events-none select-none absolute left-0 top-0 w-full h-[480px] md:h-[720px] object-cover object-left-top opacity-60 -z-10"
      style={{ maskImage: 'linear-gradient(to bottom, #000 55%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, #000 55%, transparent 100%)' }}
    />
  )
}
