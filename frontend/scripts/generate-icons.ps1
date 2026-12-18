#Requires -Version 5.1
<#
.SYNOPSIS
  Generates ResumeForge PWA icons and manifest screenshot placeholders.

.DESCRIPTION
  Uses .NET System.Drawing (GDI+) to render branded PNGs:

    public/icons/icon-192x192.png       (PWA / maskable icon)
    public/icons/icon-512x512.png       (PWA splash / install icon)
    public/icons/apple-touch-icon.png   (180x180, iOS home screen)
    public/screenshots/desktop.png      (1280x800, manifest screenshot)
    public/screenshots/mobile.png       (390x844, manifest screenshot)

  Brand: dark navy background, magenta (#e81d6a) -> electric blue (#2f80ff)
  gradient tile with a bold "R" monogram.

.EXAMPLE
  npm run icons
  # or
  powershell -ExecutionPolicy Bypass -File scripts/generate-icons.ps1
#>
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

# Resolve frontend/ root from scripts/
$root = Split-Path -Parent $PSScriptRoot
$iconsDir = Join-Path $root 'public\icons'
$screensDir = Join-Path $root 'public\screenshots'
New-Item -ItemType Directory -Force -Path $iconsDir | Out-Null
New-Item -ItemType Directory -Force -Path $screensDir | Out-Null

# ── Brand palette ──────────────────────────────────────────────────────────
$Magenta   = [System.Drawing.Color]::FromArgb(232, 29, 106)    # #e81d6a
$Blue      = [System.Drawing.Color]::FromArgb(47, 128, 255)    # #2f80ff
$Navy      = [System.Drawing.Color]::FromArgb(11, 15, 26)      # #0b0f1a
$NavyLight = [System.Drawing.Color]::FromArgb(20, 26, 46)      # #141a2e
$Panel     = [System.Drawing.Color]::FromArgb(30, 41, 59)      # #1e293b
$White     = [System.Drawing.Color]::White
$Slate     = [System.Drawing.Color]::FromArgb(148, 163, 184)   # slate-400

# ── Helpers ────────────────────────────────────────────────────────────────

function New-RoundedRectPath {
    param(
        [System.Drawing.RectangleF]$Rect,
        [float]$Radius
    )
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $Radius * 2
    $path.AddArc($Rect.X, $Rect.Y, $d, $d, 180, 90)
    $path.AddArc($Rect.Right - $d, $Rect.Y, $d, $d, 270, 90)
    $path.AddArc($Rect.Right - $d, $Rect.Bottom - $d, $d, $d, 0, 90)
    $path.AddArc($Rect.X, $Rect.Bottom - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Fill-RoundedRect {
    param(
        $G,
        [System.Drawing.RectangleF]$Rect,
        [float]$Radius,
        $Brush
    )
    $path = New-RoundedRectPath -Rect $Rect -Radius $Radius
    $G.FillPath($Brush, $path)
    $path.Dispose()
}

function Draw-Text {
    param(
        $G,
        [string]$Text,
        [System.Drawing.RectangleF]$Rect,
        [float]$FontSize,
        $Color,
        [string]$Style = 'Regular',
        [string]$Align = 'Near'
    )
    $font = New-Object System.Drawing.Font('Segoe UI', $FontSize, ([System.Drawing.FontStyle]::$Style), [System.Drawing.GraphicsUnit]::Pixel)
    $fmt = New-Object System.Drawing.StringFormat
    $fmt.Alignment = [System.Drawing.StringAlignment]::$Align
    $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
    $brush = New-Object System.Drawing.SolidBrush($Color)
    try {
        $G.DrawString($Text, $font, $brush, $Rect, $fmt)
    } finally {
        $brush.Dispose()
        $fmt.Dispose()
        $font.Dispose()
    }
}

function New-Canvas {
    param([int]$Width, [int]$Height)
    $bmp = New-Object System.Drawing.Bitmap($Width, $Height)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    return @($bmp, $g)
}

function Save-Canvas {
    param($Bitmap, $Graphics, [string]$Path)
    $Graphics.Dispose()
    $Bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
    $Bitmap.Dispose()
    Write-Host "  generated: $Path"
}

# ── App icon ───────────────────────────────────────────────────────────────

function New-Icon {
    param([int]$Size, [string]$Path)

    $items = New-Canvas -Width $Size -Height $Size
    $bmp = $items[0]; $g = $items[1]
    try {
        $full = New-Object System.Drawing.RectangleF(0, 0, $Size, $Size)

        # Full-bleed dark gradient background (safe under any mask shape)
        $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($full, $Navy, $NavyLight, [float]45)
        $g.FillRectangle($bgBrush, $full)
        $bgBrush.Dispose()

        # Inner gradient tile, inset 10% to stay inside the maskable safe zone
        $inset = [int]($Size * 0.10)
        $tile = New-Object System.Drawing.RectangleF($inset, $inset, ($Size - 2 * $inset), ($Size - 2 * $inset))
        $tileBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($tile, $Magenta, $Blue, [float]45)
        Fill-RoundedRect -G $g -Rect $tile -Radius ($Size * 0.20) -Brush $tileBrush
        $tileBrush.Dispose()

        # Bold "R" monogram with a soft drop shadow
        $font = New-Object System.Drawing.Font('Segoe UI', ([float]($Size * 0.46)), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
        $fmt = New-Object System.Drawing.StringFormat
        $fmt.Alignment = [System.Drawing.StringAlignment]::Center
        $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
        $shadow = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(90, 0, 0, 0))
        $white = New-Object System.Drawing.SolidBrush($White)
        try {
            $g.DrawString('R', $font, $shadow, (New-Object System.Drawing.RectangleF(0, [float]($Size * 0.012), $Size, $Size)), $fmt)
            $g.DrawString('R', $font, $white, $full, $fmt)
        } finally {
            $white.Dispose(); $shadow.Dispose(); $fmt.Dispose(); $font.Dispose()
        }

        Save-Canvas -Bitmap $bmp -Graphics $g -Path $Path
    } finally {
        $g.Dispose(); $bmp.Dispose()
    }
}

# ── Manifest screenshot placeholders ───────────────────────────────────────

function New-DesktopScreenshot {
    param([string]$Path)
    $W = 1280; $H = 800
    $items = New-Canvas -Width $W -Height $H
    $bmp = $items[0]; $g = $items[1]
    try {
        $full = New-Object System.Drawing.RectangleF(0, 0, $W, $H)

        # Page background
        $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($full, $Navy, $NavyLight, [float]45)
        $g.FillRectangle($bgBrush, $full)
        $bgBrush.Dispose()

        # Browser window chrome
        $win = New-Object System.Drawing.RectangleF(60, 50, ($W - 120), ($H - 100))
        $winBrush = New-Object System.Drawing.SolidBrush($NavyLight)
        Fill-RoundedRect -G $g -Rect $win -Radius 14 -Brush $winBrush
        $winBrush.Dispose()

        $bar = New-Object System.Drawing.RectangleF(60, 50, ($W - 120), 52)
        $barBrush = New-Object System.Drawing.SolidBrush($Panel)
        Fill-RoundedRect -G $g -Rect $bar -Radius 14 -Brush $barBrush
        $g.FillRectangle($barBrush, (New-Object System.Drawing.RectangleF(60, 88, ($W - 120), 16)))
        $barBrush.Dispose()

        # Traffic lights
        $dotColors = @($Magenta, $Blue, $Slate)
        for ($i = 0; $i -lt 3; $i++) {
            $db = New-Object System.Drawing.SolidBrush($dotColors[$i])
            $g.FillEllipse($db, (84 + $i * 24), 68, 14, 14)
            $db.Dispose()
        }

        # URL pill
        $pill = New-Object System.Drawing.RectangleF(180, 62, 420, 26)
        $pillBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 11, 15, 26))
        Fill-RoundedRect -G $g -Rect $pill -Radius 13 -Brush $pillBrush
        $pillBrush.Dispose()
        Draw-Text -G $g -Text 'resumeforge.dev' -Rect (New-Object System.Drawing.RectangleF(196, 62, 388, 26)) -FontSize 13 -Color $Slate

        # Sidebar
        $side = New-Object System.Drawing.RectangleF(80, 122, 240, ($H - 192))
        $sideBrush = New-Object System.Drawing.SolidBrush($Panel)
        Fill-RoundedRect -G $g -Rect $side -Radius 12 -Brush $sideBrush
        $sideBrush.Dispose()
        Draw-Text -G $g -Text 'ResumeForge' -Rect (New-Object System.Drawing.RectangleF(104, 142, 200, 34)) -FontSize 20 -Color $Magenta -Style Bold

        # Sidebar menu items (first one active)
        for ($i = 0; $i -lt 6; $i++) {
            $y = 200 + ($i * 52)
            if ($i -eq 0) {
                $activeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(70, 232, 29, 106))
                Fill-RoundedRect -G $g -Rect (New-Object System.Drawing.RectangleF(100, $y, 200, 40)) -Radius 10 -Brush $activeBrush
                $activeBrush.Dispose()
                $lineColor = $White
            } else {
                $lineColor = $Slate
            }
            Draw-Text -G $g -Text @('Dashboard', 'My Resumes', 'ATS Checker', 'Cover Letters', 'Job Tracker', 'Settings')[$i] `
                -Rect (New-Object System.Drawing.RectangleF(124, $y, 172, 40)) -FontSize 15 -Color $lineColor
        }

        # Main content: mock resume document
        $doc = New-Object System.Drawing.RectangleF(360, 122, ($W - 440), ($H - 192))
        $docBrush = New-Object System.Drawing.SolidBrush($White)
        Fill-RoundedRect -G $g -Rect $doc -Radius 12 -Brush $docBrush
        $docBrush.Dispose()

        # Resume header band
        $headBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
            (New-Object System.Drawing.RectangleF(360, 122, ($W - 440), 110)), $Magenta, $Blue, [float]0)
        Fill-RoundedRect -G $g -Rect (New-Object System.Drawing.RectangleF(360, 122, ($W - 440), 120)) -Radius 12 -Brush $headBrush
        $headBrush.Dispose()
        Draw-Text -G $g -Text 'Alex Johnson' -Rect (New-Object System.Drawing.RectangleF(396, 140, 500, 40)) -FontSize 26 -Color $White -Style Bold
        Draw-Text -G $g -Text 'Senior Software Engineer' -Rect (New-Object System.Drawing.RectangleF(396, 180, 500, 30)) -FontSize 16 -Color $White

        # ATS score badge
        $badge = New-Object System.Drawing.RectangleF(($W - 320), 148, 130, 56)
        $badgeBrush = New-Object System.Drawing.SolidBrush($White)
        Fill-RoundedRect -G $g -Rect $badge -Radius 14 -Brush $badgeBrush
        $badgeBrush.Dispose()
        Draw-Text -G $g -Text 'ATS 94' -Rect $badge -FontSize 22 -Color $Magenta -Style Bold -Align Center

        # Mock content lines
        $rng = New-Object System.Random(42)
        $lineX = 396; $lineMax = $W - 480
        for ($i = 0; $i -lt 12; $i++) {
            $y = 272 + ($i * 36)
            if ($y -gt ($H - 150)) { break }
            $lineW = $rng.Next(220, $lineMax)
            $c = if ($i % 4 -eq 0) { [System.Drawing.Color]::FromArgb(255, 203, 213, 225) } else { [System.Drawing.Color]::FromArgb(255, 226, 232, 240) }
            $lb = New-Object System.Drawing.SolidBrush($c)
            Fill-RoundedRect -G $g -Rect (New-Object System.Drawing.RectangleF($lineX, $y, $lineW, 12)) -Radius 6 -Brush $lb
            $lb.Dispose()
        }

        # CTA button
        $cta = New-Object System.Drawing.RectangleF(($W - 640), ($H - 140), 240, 52)
        $ctaBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($cta, $Magenta, $Blue, [float]45)
        Fill-RoundedRect -G $g -Rect $cta -Radius 26 -Brush $ctaBrush
        $ctaBrush.Dispose()
        Draw-Text -G $g -Text 'Improve with AI' -Rect $cta -FontSize 18 -Color $White -Style Bold -Align Center

        Save-Canvas -Bitmap $bmp -Graphics $g -Path $Path
    } finally {
        $g.Dispose(); $bmp.Dispose()
    }
}

function New-MobileScreenshot {
    param([string]$Path)
    $W = 390; $H = 844
    $items = New-Canvas -Width $W -Height $H
    $bmp = $items[0]; $g = $items[1]
    try {
        $full = New-Object System.Drawing.RectangleF(0, 0, $W, $H)

        # App header
        $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
            (New-Object System.Drawing.RectangleF(0, 0, $W, 220)), $Navy, $NavyLight, [float]90)
        $g.FillRectangle($bgBrush, $full)
        $bgBrush.Dispose()

        # Status bar
        Draw-Text -G $g -Text '9:41' -Rect (New-Object System.Drawing.RectangleF(20, 8, 80, 32)) -FontSize 14 -Color $White -Style Bold

        # Brand header
        Draw-Text -G $g -Text 'ResumeForge' -Rect (New-Object System.Drawing.RectangleF(20, 56, 260, 40)) -FontSize 24 -Color $Magenta -Style Bold
        Draw-Text -G $g -Text 'ATS Score: 94' -Rect (New-Object System.Drawing.RectangleF(20, 98, 260, 30)) -FontSize 15 -Color $Slate

        # Resume card
        $card = New-Object System.Drawing.RectangleF(20, 150, ($W - 40), 470)
        $cardBrush = New-Object System.Drawing.SolidBrush($White)
        Fill-RoundedRect -G $g -Rect $card -Radius 16 -Brush $cardBrush
        $cardBrush.Dispose()

        # Card header band
        $headBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
            (New-Object System.Drawing.RectangleF(20, 150, ($W - 40), 80)), $Magenta, $Blue, [float]45)
        Fill-RoundedRect -G $g -Rect (New-Object System.Drawing.RectangleF(20, 150, ($W - 40), 90)) -Radius 16 -Brush $headBrush
        $headBrush.Dispose()
        Draw-Text -G $g -Text 'Alex Johnson' -Rect (New-Object System.Drawing.RectangleF(40, 162, 220, 34)) -FontSize 20 -Color $White -Style Bold
        Draw-Text -G $g -Text 'Software Engineer' -Rect (New-Object System.Drawing.RectangleF(40, 196, 220, 26)) -FontSize 13 -Color $White

        # Mock content lines
        $rng = New-Object System.Random(7)
        for ($i = 0; $i -lt 11; $i++) {
            $y = 262 + ($i * 30)
            if ($y -gt 580) { break }
            $lineW = $rng.Next(120, ($W - 90))
            $c = if ($i % 4 -eq 0) { [System.Drawing.Color]::FromArgb(255, 203, 213, 225) } else { [System.Drawing.Color]::FromArgb(255, 226, 232, 240) }
            $lb = New-Object System.Drawing.SolidBrush($c)
            Fill-RoundedRect -G $g -Rect (New-Object System.Drawing.RectangleF(40, $y, $lineW, 10)) -Radius 5 -Brush $lb
            $lb.Dispose()
        }

        # CTA button
        $cta = New-Object System.Drawing.RectangleF(20, 650, ($W - 40), 56)
        $ctaBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($cta, $Magenta, $Blue, [float]45)
        Fill-RoundedRect -G $g -Rect $cta -Radius 28 -Brush $ctaBrush
        $ctaBrush.Dispose()
        Draw-Text -G $g -Text 'Improve with AI' -Rect $cta -FontSize 18 -Color $White -Style Bold -Align Center

        # Bottom tab bar
        $tab = New-Object System.Drawing.RectangleF(0, ($H - 84), $W, 84)
        $tabBrush = New-Object System.Drawing.SolidBrush($Panel)
        $g.FillRectangle($tabBrush, $tab)
        $tabBrush.Dispose()
        Draw-Text -G $g -Text 'Home     Resumes     Jobs     Profile' `
            -Rect (New-Object System.Drawing.RectangleF(10, ($H - 60), ($W - 20), 40)) -FontSize 13 -Color $Slate -Align Center

        Save-Canvas -Bitmap $bmp -Graphics $g -Path $Path
    } finally {
        $g.Dispose(); $bmp.Dispose()
    }
}

# ── Generate everything ────────────────────────────────────────────────────
Write-Host 'Generating ResumeForge icons and screenshots...'
New-Icon -Size 192 -Path (Join-Path $iconsDir 'icon-192x192.png')
New-Icon -Size 512 -Path (Join-Path $iconsDir 'icon-512x512.png')
New-Icon -Size 180 -Path (Join-Path $iconsDir 'apple-touch-icon.png')
New-DesktopScreenshot -Path (Join-Path $screensDir 'desktop.png')
New-MobileScreenshot -Path (Join-Path $screensDir 'mobile.png')
Write-Host 'Done.'
