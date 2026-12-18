import { ImageResponse } from 'next/og'
import { OgImage } from '@/components/og-image'

// File-convention Open Graph image — auto-injected as og:image for every
// route that doesn't define its own. Replaces the static /og-image.png.

export const alt = 'ResumeForge – AI-Powered Resume Builder & Career Platform'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(<OgImage />, {
    ...size,
  })
}
