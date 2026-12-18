/**
 * SEO utility library for ResumeForge.
 * Provides helpers for generating consistent, rich metadata across all pages.
 */

import type { Metadata } from 'next'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'
const SITE_NAME = 'ResumeForge'
// Runtime-generated OG image (src/app/opengraph-image.tsx).
const DEFAULT_OG_IMAGE = `${APP_URL}/opengraph-image`

export interface SEOConfig {
  title: string
  description: string
  keywords?: string[]
  image?: string
  imageAlt?: string
  noIndex?: boolean
  canonical?: string
  type?: 'website' | 'article' | 'profile'
  publishedTime?: string
  modifiedTime?: string
}

/**
 * Generate a full Metadata object for any page.
 */
export function generateMetadata(config: SEOConfig): Metadata {
  const {
    title,
    description,
    keywords = [],
    image = DEFAULT_OG_IMAGE,
    imageAlt,
    noIndex = false,
    canonical,
    type = 'website',
    publishedTime,
    modifiedTime,
  } = config

  const fullTitle = `${title} | ${SITE_NAME}`
  const resolvedCanonical = canonical ? `${APP_URL}${canonical}` : undefined
  const ogImageAlt = imageAlt || title

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    alternates: resolvedCanonical ? { canonical: resolvedCanonical } : undefined,
    openGraph: {
      type,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: resolvedCanonical,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: ogImageAlt,
          type: 'image/png',
        },
      ],
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },
    twitter: {
      card: 'summary_large_image',
      site: '@ResumeForge',
      title: fullTitle,
      description,
      images: [image],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
  }
}

/** ──────────────────────────────────────────────────────────────────────────
 * JSON-LD structured data builders
 * ──────────────────────────────────────────────────────────────────────────*/

export interface JsonLdOrganization {
  name: string
  url: string
  logo?: string
  sameAs?: string[]
  contactPoint?: {
    type: string
    email?: string
    areaServed?: string
    availableLanguage?: string
  }
}

export function buildOrganizationJsonLd(): JsonLdOrganization {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: APP_URL,
    logo: `${APP_URL}/icons/icon-512x512.png`,
    sameAs: [
      'https://twitter.com/ResumeForge',
      'https://linkedin.com/company/resumeforge',
      'https://github.com/resumeforge',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'support@resumeforge.dev',
      areaServed: 'Worldwide',
      availableLanguage: 'English',
    },
  } as unknown as JsonLdOrganization
}

export function buildWebApplicationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: APP_URL,
    description:
      'AI-powered resume builder, ATS checker, and career operating system. Build ATS-optimized resumes, generate cover letters, and land your dream job.',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web Browser',
    browserRequirements: 'Requires JavaScript',
    permissions: 'internet',
    softwareVersion: '2.0',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: 'Free plan available. Premium plans starting at $9/month.',
    },
    author: buildOrganizationJsonLd(),
    featureList: [
      'AI Resume Builder',
      'ATS Score Checker',
      'Cover Letter Generator',
      'Job Application Tracker',
      'Interview Coach',
      'Skill Gap Analysis',
      'Resume Templates',
      'LinkedIn Profile Optimizer',
      'Salary Negotiation Coach',
      'GitHub Portfolio Builder',
    ],
  }
}

export function buildSoftwareApplicationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    operatingSystem: 'Web',
    applicationCategory: 'BusinessApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  }
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; href: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${APP_URL}${item.href}`,
    })),
  }
}

export function buildFAQJsonLd(
  questions: Array<{ question: string; answer: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.answer,
      },
    })),
  }
}

export function buildHowToJsonLd(config: {
  name: string
  description: string
  steps: Array<{ name: string; text: string; imageUrl?: string }>
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: config.name,
    description: config.description,
    step: config.steps.map((step, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: step.name,
      text: step.text,
      ...(step.imageUrl && {
        image: { '@type': 'ImageObject', url: step.imageUrl },
      }),
    })),
  }
}

export function buildProductJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'ResumeForge AI Resume Builder',
    description:
      'Build ATS-optimized resumes with AI assistance. Get instant feedback, beat resume screeners, and land your dream job.',
    image: DEFAULT_OG_IMAGE,
    brand: {
      '@type': 'Brand',
      name: SITE_NAME,
    },
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: '0',
      highPrice: '29',
      priceCurrency: 'USD',
      offerCount: '3',
      offers: [
        {
          '@type': 'Offer',
          name: 'Free',
          price: '0',
          priceCurrency: 'USD',
          description: 'Create up to 3 resumes with basic templates',
        },
        {
          '@type': 'Offer',
          name: 'Pro',
          price: '9',
          priceCurrency: 'USD',
          description: 'Unlimited resumes, all templates, AI features',
        },
        {
          '@type': 'Offer',
          name: 'Team',
          price: '29',
          priceCurrency: 'USD',
          description: 'Everything in Pro plus team management',
        },
      ],
    },
  }
}

export function buildWebPageJsonLd(config: {
  name: string
  description: string
  url: string
  breadcrumbs?: Array<{ name: string; href: string }>
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: config.name,
    description: config.description,
    url: `${APP_URL}${config.url}`,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: APP_URL,
    },
    ...(config.breadcrumbs && {
      breadcrumb: buildBreadcrumbJsonLd(config.breadcrumbs),
    }),
  }
}

/** Serialize one or more JSON-LD objects into a <script> tag string (use dangerouslySetInnerHTML) */
export function serializeJsonLd(data: object | object[]): string {
  const schemas = Array.isArray(data) ? data : [data]
  return schemas.map((s) => JSON.stringify(s)).join('\n')
}
