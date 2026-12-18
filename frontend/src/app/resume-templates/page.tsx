import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFAQJsonLd, buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: '50+ Free Professional Resume Templates – ATS-Optimized',
  description:
    'Download free professional resume templates that pass ATS systems. Choose from Modern, Classic, Creative, Technical, and Executive designs. Fully customizable and printer-ready.',
  keywords: [
    'resume templates',
    'free resume templates',
    'professional resume templates',
    'ATS resume templates',
    'modern resume templates',
    'creative resume templates',
    'resume template download',
    'best resume templates',
    'resume template 2024',
    'word resume templates',
  ],
  alternates: { canonical: `${APP_URL}/resume-templates` },
  openGraph: {
    title: '50+ Free Professional Resume Templates – ATS-Optimized',
    description: 'Browse 50+ free resume templates. All ATS-friendly, fully customizable.',
    url: `${APP_URL}/resume-templates`,
  },
}

const categories = [
  { name: 'Modern', count: 12, desc: 'Clean, contemporary designs for forward-thinking professionals.' },
  { name: 'Classic', count: 10, desc: 'Timeless formats trusted by traditional industries like law, finance, and consulting.' },
  { name: 'Creative', count: 8, desc: 'Bold, visual templates for designers, marketers, and creatives.' },
  { name: 'Technical', count: 10, desc: 'Developer and engineer-focused layouts emphasizing skills and projects.' },
  { name: 'Executive', count: 8, desc: 'Senior-level templates highlighting leadership, strategy, and achievements.' },
  { name: 'Entry Level', count: 6, desc: 'Perfect for students and recent graduates highlighting education and potential.' },
]

const faq = buildFAQJsonLd([
  {
    question: 'Are these resume templates really free?',
    answer: 'Yes. All templates are free to use. Create an account to save, customize, and download as PDF — no credit card required.',
  },
  {
    question: 'Are the templates ATS-compatible?',
    answer: 'Every template is tested against major ATS systems. They use clean formatting, standard fonts, and structured layouts that parsing software can read correctly.',
  },
  {
    question: 'Can I customize the resume templates?',
    answer: 'Completely. Change colors, fonts, section order, and content. Our drag-and-drop editor makes customization easy and instant.',
  },
  {
    question: 'What format can I download the resume in?',
    answer: 'Download as PDF (print-ready and ATS-safe) or DOCX (editable in Microsoft Word).',
  },
])

export default function ResumeTemplatesLandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebPageJsonLd({ name: 'Free Resume Templates', description: 'Free professional, ATS-optimized resume templates.', url: '/resume-templates' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', href: '/' }, { name: 'Resume Templates', href: '/resume-templates' }])) }} />

      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-block-lime/10 px-4 py-1.5 text-xs font-semibold text-block-mint border border-block-lime/20">
              🎨 50+ templates · All ATS-tested · Free
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Professional Resume Templates<br />
              <span className="text-gradient">That Actually Work</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              50+ professionally designed resume templates tested against real ATS systems.
              Pick your style, fill in your details, and download a perfect PDF.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all"
            >
              Browse All Templates Free →
            </Link>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">Template Categories</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <div key={cat.name} className="group relative rounded-2xl border border-border/40 bg-card/50 p-6 hover:border-border/80 transition-all">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-semibold">{cat.name}</h3>
                    <span className="rounded-full bg-muted/50 px-2.5 py-0.5 text-xs font-medium">{cat.count} templates</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{cat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-muted/20 py-20 px-4">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-8 text-center text-3xl font-bold tracking-tight">All Templates Include</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                'ATS-tested and verified',
                'One-click PDF & DOCX export',
                'Fully customizable colors and fonts',
                'Drag-and-drop section reordering',
                'AI writing assistant included',
                'Real-time ATS score preview',
                'Mobile-responsive editor',
                'Multiple resume versions',
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3 rounded-xl border border-border/30 bg-card/40 px-4 py-3">
                  <span className="text-block-lime">✓</span>
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-10 text-center text-3xl font-bold tracking-tight">FAQ: Resume Templates</h2>
            <div className="space-y-4">
              {[
                { q: 'Are these templates really ATS-compatible?', a: 'Yes. Every template is tested against Taleo, Greenhouse, Lever, Workday, and other major ATS platforms to ensure your resume gets parsed correctly.' },
                { q: 'Can I edit the templates online?', a: 'Yes, entirely in-browser. No downloads or software needed. Our drag-and-drop editor makes it easy.' },
                { q: 'Which template is best for me?', a: 'For most corporate jobs: Modern or Classic. For tech: Technical. For creative roles: Creative. For senior roles: Executive. For new grads: Entry Level.' },
                { q: 'Can I use the same template for different jobs?', a: 'Yes — clone a template and customize it for each application. Tailored resumes get 3x more interviews than generic ones.' },
              ].map((item) => (
                <details key={item.q} className="group rounded-xl border border-border/40 bg-card/50 px-5 py-4">
                  <summary className="cursor-pointer font-medium list-none flex items-center justify-between">
                    {item.q}
                    <span className="ml-2 text-muted-foreground transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-foreground py-20 px-4 text-center text-background">
          <h2 className="mb-4 text-3xl font-bold">Your Perfect Template is Waiting</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">
            Browse all 50+ templates and start customizing yours in under a minute.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all"
          >
            Choose My Template →
          </Link>
        </section>
      </main>
    </>
  )
}
