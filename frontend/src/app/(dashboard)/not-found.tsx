'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { FileQuestion, ArrowLeft, LayoutDashboard } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function DashboardNotFound() {
  const router = useRouter()

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md text-center"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-block-lilac/10">
          <FileQuestion className="h-8 w-8 text-block-lilac" />
        </div>
        <h2 className="mb-2 text-xl font-bold font-[family-name:var(--font-display)]">
          Page not found
        </h2>
        <p className="mb-6 text-sm text-muted-foreground">
          This page doesn&apos;t exist or hasn&apos;t been built yet.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="h-3.5 w-3.5" />
            Go Back
          </Button>
          <Link href="/dashboard">
            <Button size="sm" className="gap-2">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
