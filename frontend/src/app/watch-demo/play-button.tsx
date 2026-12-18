'use client'

import { Play } from 'lucide-react'

/**
 * The play overlay on /watch-demo.
 *
 * Extracted into its own client component because the page itself must stay a
 * Server Component (it exports `metadata`). Passing `onClick` from a server
 * component to the <button> fails the production build with:
 *   "Event handlers cannot be passed to Client Component props."
 * Dev mode tolerates it, which is why `npm run dev` worked while
 * `npm run build` (and therefore the Docker image) did not.
 */
export default function DemoPlayButton() {
  return (
    <button
      aria-label="Play demo"
      className="relative z-20 w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-[#6d28d9] to-[#a78bfa] flex items-center justify-center shadow-[0_0_60px_rgba(109,40,217,0.6)] hover:scale-105 transition-transform duration-300 ring-2 ring-white/20"
      onClick={() => {
        const el = document.getElementById('demo-video') as HTMLVideoElement | null
        el?.play()
      }}
    >
      <Play className="w-8 h-8 md:w-10 md:h-10 text-white ml-1" fill="currentColor" />
    </button>
  )
}
