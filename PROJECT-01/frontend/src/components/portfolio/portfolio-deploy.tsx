'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Globe, Loader2, CheckCircle2, Copy, ExternalLink, Share2 } from 'lucide-react'
import { useUIStore } from '@/stores/ui-store'

interface PortfolioDeployProps {
  portfolio: {
    resumeId: string
    theme: string
    sections: { id: string; label: string; enabled: boolean }[]
  }
}

export function PortfolioDeploy({ portfolio }: PortfolioDeployProps) {
  const [subdomain, setSubdomain] = React.useState('johndoe')
  const [customDomain, setCustomDomain] = React.useState('')
  const [isDeploying, setIsDeploying] = React.useState(false)
  const [isDeployed, setIsDeployed] = React.useState(false)
  const [deployedUrl, setDeployedUrl] = React.useState('')
  const { addToast } = useUIStore()

  const handleDeploy = async () => {
    if (!subdomain.trim()) return
    setIsDeploying(true)
    await new Promise((resolve) => setTimeout(resolve, 3000))
    setIsDeployed(true)
    setDeployedUrl(`https://${subdomain}.resumeforge.dev`)
    setIsDeploying(false)
    addToast({ title: 'Portfolio deployed successfully!', variant: 'success' })
  }

  const copyUrl = () => {
    navigator.clipboard.writeText(deployedUrl)
    addToast({ title: 'URL copied to clipboard', variant: 'success' })
  }

  const sharePortfolio = () => {
    if (navigator.share) {
      navigator.share({ title: 'My Portfolio', url: deployedUrl })
    } else {
      copyUrl()
    }
  }

  if (isDeployed) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            Portfolio Deployed
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <Globe className="mx-auto mb-2 h-8 w-8 text-green-600" />
            <p className="text-sm text-gray-600">Your portfolio is live at:</p>
            <a
              href={deployedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-lg font-bold text-green-700 hover:underline"
            >
              {deployedUrl}
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 gap-2" onClick={copyUrl}>
              <Copy className="h-4 w-4" />
              Copy URL
            </Button>
            <Button variant="outline" className="flex-1 gap-2" onClick={sharePortfolio}>
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Custom Domain (Optional)</label>
            <div className="flex gap-2">
              <Input
                placeholder="www.yourdomain.com"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
              />
              <Button variant="outline">Connect</Button>
            </div>
            <p className="text-xs text-gray-500">
              Point your domain CNAME to {subdomain}.resumeforge.dev
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="h-5 w-5" />
          Deploy Portfolio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Subdomain</label>
          <div className="flex items-center">
            <Input
              placeholder="yourname"
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              className="rounded-r-none"
            />
            <div className="flex items-center rounded-r-lg border border-l-0 border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500">
              .resumeforge.dev
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <h4 className="mb-2 text-sm font-medium">Deployment Summary</h4>
          <div className="space-y-1 text-sm text-gray-600">
            <p>Theme: <span className="font-medium capitalize">{portfolio.theme}</span></p>
            <p>Sections: <span className="font-medium">{portfolio.sections.filter((s) => s.enabled).length} active</span></p>
            <p>URL: <span className="font-medium">{subdomain || 'yourname'}.resumeforge.dev</span></p>
          </div>
        </div>

        <Button
          onClick={handleDeploy}
          disabled={!subdomain.trim() || isDeploying}
          className="w-full gap-2"
          size="lg"
        >
          {isDeploying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Deploying...
            </>
          ) : (
            <>
              <Globe className="h-4 w-4" />
              Deploy Portfolio
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
