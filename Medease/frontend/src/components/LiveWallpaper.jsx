import { useEffect, useState } from 'react'

export default function LiveWallpaper() {
  const [mouse, setMouse] = useState({ x: 50, y: 35 })

  useEffect(() => {
    const handleMove = (e) => {
      const x = Math.round((e.clientX / window.innerWidth) * 100)
      const y = Math.round((e.clientY / window.innerHeight) * 100)
      setMouse({ x, y })
    }
    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  return (
    <div className="live-wallpaper" aria-hidden="true">
      <div
        className="wallpaper-spotlight"
        style={{
          background: `radial-gradient(620px circle at ${mouse.x}% ${mouse.y}%, rgba(20, 184, 166, 0.14), transparent 60%)`,
        }}
      />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Subtle floating medical shapes */}
      <svg className="float-shape shape-1" viewBox="0 0 48 48">
        <rect x="19" y="6" width="10" height="36" rx="5" fill="currentColor" />
        <rect x="6" y="19" width="36" height="10" rx="5" fill="currentColor" />
      </svg>
      <svg className="float-shape shape-2" viewBox="0 0 64 32">
        <rect x="2" y="2" width="60" height="28" rx="14" fill="none" stroke="currentColor" strokeWidth="3" />
        <line x1="32" y1="2" x2="32" y2="30" stroke="currentColor" strokeWidth="3" />
      </svg>
      <svg className="float-shape shape-3" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="24" cy="24" r="6" fill="currentColor" />
      </svg>
      <svg className="float-shape shape-4" viewBox="0 0 48 48">
        <rect x="19" y="6" width="10" height="36" rx="5" fill="currentColor" />
        <rect x="6" y="19" width="36" height="10" rx="5" fill="currentColor" />
      </svg>
    </div>
  )
}
