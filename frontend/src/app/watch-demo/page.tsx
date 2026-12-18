import type { Metadata } from 'next'
import { Volume2, Sparkles } from 'lucide-react'
import DemoPlayButton from './play-button'

export const metadata: Metadata = {
  title: 'Watch Demo — ResumeForge | Cinematic Overview',
  description: 'Experience ResumeForge in motion. A cinematic walkthrough of the AI resume builder, ATS optimizer, and career operating system.',
}

export default function WatchDemoPage() {
  return (
    <main className="relative min-h-screen bg-[#0a0a0e] overflow-hidden">
      {/* Animated gradient background — cinematic */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[80vw] h-[80vw] rounded-full bg-gradient-to-br from-[#6d28d9]/30 via-[#231a38]/20 to-transparent blur-[120px] animate-pulse" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-tl from-[#a78bfa]/20 via-[#14141c]/30 to-transparent blur-[100px]" />
      </div>

      {/* Subtle grain texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E')" }}
      />

      <section className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-24">
        <div className="max-w-5xl w-full text-center space-y-12">
          {/* Brand monogram */}
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#6d28d9] to-[#a78bfa] flex items-center justify-center shadow-[0_0_40px_rgba(109,40,217,0.4)] ring-2 ring-white/10">
              <span className="text-white text-xl font-extrabold tracking-widest">RF</span>
            </div>
          </div>

          {/* Cinematic title */}
          <div className="space-y-4">
            <p className="text-[#6d28d9] text-xs font-bold tracking-[0.35em] uppercase">ResumeForge Presents</p>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white tracking-tight leading-[0.92]">
              <span className="block">Your Career.</span>
              <span className="block bg-gradient-to-r from-[#6d28d9] via-[#a78bfa] to-[#6d28d9] bg-clip-text text-transparent">In Motion.</span>
            </h1>
          </div>

          {/* Subtitle */}
          <p className="text-[#8b83a3] text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-light">
            A quiet belief became a platform. Watch how ResumeForge transforms resumes,
            interviews, and career paths — with intelligent precision.
          </p>

          {/* Video player — cinematic movie-style */}
          <div className="relative mt-8 rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(20,20,35,0.5)] ring-1 ring-white/10 bg-[#14141c]/80 backdrop-blur-sm">
            <div className="aspect-video relative bg-gradient-to-b from-[#14141c] to-[#0a0a0e] flex items-center justify-center group">
              {/* Animated play button */}
              <DemoPlayButton />

              {/* Cinematic overlay text */}
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 bg-gradient-to-t from-[#0a0a0e]/90 via-[#0a0a0e]/40 to-transparent">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-white font-semibold text-sm md:text-lg">ResumeForge Demo</p>
                    <p className="text-[#8b83a3] text-xs md:text-sm">2 min 34 sec</p>
                  </div>
                  <div className="flex gap-3 text-[#8b83a3]">
                    <Volume2 className="w-5 h-5 hover:text-white transition-colors cursor-pointer" />
                    <Sparkles className="w-5 h-5 hover:text-[#a78bfa] transition-colors cursor-pointer" />
                  </div>
                </div>
              </div>
            </div>

            {/* Actual embedded video - cinematic demo from a public high-quality source */}
            <video
              id="demo-video"
              className="w-full aspect-video object-cover"
              poster=""
              preload="metadata"
              loop
              muted
              playsInline
            >
              {/* Using a public cinematic demo video URL */}
              <source
                src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                type="video/mp4"
              />
            </video>
          </div>

          {/* Feature highlights like movie credits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mt-12 text-left">
            {[
              { label: 'ATS Optimization', desc: 'Every resume passes automated screeners with intelligent keyword matching and formatting analysis.' },
              { label: 'AI Generation', desc: 'Generate tailored resumes, cover letters, bullet points, and interview answers in seconds.' },
              { label: 'Career Intelligence', desc: 'Track applications, analyze skill gaps, prepare for interviews, and negotiate with confidence.' },
            ].map((item) => (
              <div key={item.label} className="p-6 md:p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#6d28d9]/30 transition-colors backdrop-blur-sm">
                <h3 className="text-white font-bold text-base md:text-lg mb-2 tracking-tight">{item.label}</h3>
                <p className="text-[#8b83a3] text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Call to action */}
          <div className="mt-10 space-y-4">
            <a
              href="/"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#a78bfa] text-white font-semibold text-base md:text-lg shadow-[0_0_40px_rgba(109,40,217,0.4)] hover:shadow-[0_0_60px_rgba(109,40,217,0.5)] hover:scale-105 transition-all duration-300"
            >
              Open Your Dashboard
              <Sparkles className="w-4 h-4" />
            </a>
            <p className="text-[#8b83a3] text-xs tracking-wide">Built with care. Designed for people who mean it.</p>
          </div>
        </div>
      </section>
    </main>
  )
}
