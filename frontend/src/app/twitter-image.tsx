import { ImageResponse } from 'next/og'
import { OgImage } from '@/components/og-image'

// File-convention Twitter/X card image — auto-injected as twitter:image.
// Reuses the same branded design as opengraph-image.tsx.

export const alt = 'ResumeForge – AI-Powered Resume Builder & Career Platform'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default function TwitterImage() {
  return new ImageResponse(<OgImage />, {
    ...size,
  })
}
