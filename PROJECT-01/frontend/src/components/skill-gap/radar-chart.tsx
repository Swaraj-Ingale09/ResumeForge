'use client'

import * as React from 'react'

interface RadarChartProps {
  scores: {
    technical_depth: number
    technical_breadth: number
    domain_knowledge: number
    tooling_proficiency: number
    soft_skills: number
    leadership: number
  }
  size?: number
  label?: string
}

const AXES = [
  { key: 'technical_depth', label: 'Technical Depth' },
  { key: 'technical_breadth', label: 'Technical Breadth' },
  { key: 'domain_knowledge', label: 'Domain Knowledge' },
  { key: 'tooling_proficiency', label: 'Tooling' },
  { key: 'soft_skills', label: 'Soft Skills' },
  { key: 'leadership', label: 'Leadership' },
]

export function RadarChart({ scores, size = 300, label }: RadarChartProps) {
  const cx = size / 2
  const cy = size / 2
  const maxRadius = (size / 2) - 40
  const sides = AXES.length
  const angleStep = (2 * Math.PI) / sides
  const startAngle = -Math.PI / 2

  const getPoint = (index: number, value: number) => {
    const angle = startAngle + index * angleStep
    const r = (value / 100) * maxRadius
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    }
  }

  const gridLevels = [20, 40, 60, 80, 100]

  const polygonPoints = AXES.map((axis, i) => {
    const val = scores[axis.key as keyof typeof scores] || 0
    const pt = getPoint(i, val)
    return `${pt.x},${pt.y}`
  }).join(' ')

  return (
    <div className="flex flex-col items-center">
      {label && <p className="mb-2 text-sm font-medium text-gray-600">{label}</p>}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Grid circles */}
        {gridLevels.map((level) => {
          const points = AXES.map((_, i) => {
            const pt = getPoint(i, level)
            return `${pt.x},${pt.y}`
          }).join(' ')
          return (
            <polygon
              key={level}
              points={points}
              fill="none"
              stroke="#e5e7eb"
              strokeWidth={level === 100 ? 1.5 : 0.8}
              opacity={level === 100 ? 0.8 : 0.5}
            />
          )
        })}

        {/* Axis lines */}
        {AXES.map((_, i) => {
          const pt = getPoint(i, 100)
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={pt.x}
              y2={pt.y}
              stroke="#d1d5db"
              strokeWidth={0.8}
            />
          )
        })}

        {/* Data polygon */}
        <polygon
          points={polygonPoints}
          fill="rgba(124, 58, 237, 0.15)"
          stroke="#7c3aed"
          strokeWidth={2}
        />

        {/* Data points */}
        {AXES.map((axis, i) => {
          const val = scores[axis.key as keyof typeof scores] || 0
          const pt = getPoint(i, val)
          return (
            <g key={axis.key}>
              <circle cx={pt.x} cy={pt.y} r={4} fill="#7c3aed" stroke="white" strokeWidth={2} />
              <text
                x={pt.x}
                y={pt.y - 10}
                textAnchor="middle"
                className="fill-purple-700 text-xs font-bold"
                fontSize={11}
              >
                {val}
              </text>
            </g>
          )
        })}

        {/* Axis labels */}
        {AXES.map((axis, i) => {
          const pt = getPoint(i, 115)
          const angle = startAngle + i * angleStep
          const isRight = Math.cos(angle) > 0.1
          const isLeft = Math.cos(angle) < -0.1
          const anchor = isRight ? 'start' : isLeft ? 'end' : 'middle'

          return (
            <text
              key={axis.key}
              x={pt.x}
              y={pt.y}
              textAnchor={anchor}
              className="fill-gray-600"
              fontSize={11}
              fontWeight={500}
            >
              {axis.label}
            </text>
          )
        })}

        {/* Center dot */}
        <circle cx={cx} cy={cy} r={2} fill="#9ca3af" />
      </svg>
    </div>
  )
}
