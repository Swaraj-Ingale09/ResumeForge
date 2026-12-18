'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Route, ArrowRight, Clock, Target, Rocket, Star, ChevronRight
} from 'lucide-react'
import type { CareerTrajectory } from '@/lib/skill-gap-api'

interface CareerTrajectoryProps {
  data: CareerTrajectory
  targetRole: string
}

export function CareerTrajectoryPanel({ data, targetRole }: CareerTrajectoryProps) {
  const intermediate_roles = data?.intermediate_roles ?? []
  const acceleration_opportunities = data?.acceleration_opportunities ?? []

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Route className="h-5 w-5 text-indigo-500" />
          Career Trajectory
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current → Target */}
        <div className="flex items-center justify-between rounded-xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50 p-4">
          <div className="text-center">
            <p className="text-[10px] uppercase text-gray-500">Current Level</p>
            <p className="mt-1 text-sm font-bold text-indigo-700">{data.current_level_assessment}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-0.5 w-12 bg-indigo-300" />
            <div className="rounded-full bg-indigo-100 p-2">
              <ArrowRight className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="h-0.5 w-12 bg-indigo-300" />
          </div>
          <div className="text-center">
            <p className="text-[10px] uppercase text-gray-500">Target Role</p>
            <p className="mt-1 text-sm font-bold text-indigo-700">{targetRole}</p>
          </div>
        </div>

        {/* Readiness Score */}
        <div className="rounded-lg border p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">Readiness Score</span>
            <span className={`text-lg font-bold ${
              data.readiness_score >= 70 ? 'text-green-600' :
              data.readiness_score >= 40 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {data.readiness_score}%
            </span>
          </div>
          <Progress value={data.readiness_score} className="h-3" />
          <p className="mt-2 text-xs text-gray-500">
            {data.target_level_assessment}
          </p>
        </div>

        {/* Estimated Timeline */}
        <div className="flex items-center gap-3 rounded-lg bg-indigo-50 p-4">
          <Clock className="h-5 w-5 text-indigo-500" />
          <div>
            <p className="text-sm font-medium">Estimated Time to Readiness</p>
            <p className="text-lg font-bold text-indigo-700">{data.estimated_full_readiness}</p>
          </div>
        </div>

        {/* Intermediate Roles */}
        {intermediate_roles.length > 0 && (
          <div className="space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-bold">
              <Star className="h-4 w-4 text-yellow-500" />
              Stepping Stone Roles
            </h4>
            <div className="space-y-3">
              {intermediate_roles.map((role, i) => (
                <div key={i} className="relative rounded-lg border border-l-4 border-l-indigo-400 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-semibold">{role.role}</h5>
                      <p className="mt-1 text-xs text-gray-500">{role.why}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <Clock className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{role.estimated_timeframe}</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {(role.skills_to_gain ?? []).map((skill) => (
                      <Badge key={skill} variant="outline" className="text-[10px]">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                  {i < intermediate_roles.length - 1 && (
                    <div className="absolute -bottom-3 left-8 h-3 w-0.5 bg-indigo-200" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Acceleration Opportunities */}
        {acceleration_opportunities.length > 0 && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-green-700">
              <Rocket className="h-4 w-4" />
              Acceleration Opportunities
            </h4>
            <ul className="space-y-1.5">
              {acceleration_opportunities.map((opp, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-green-700">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                  {opp}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
