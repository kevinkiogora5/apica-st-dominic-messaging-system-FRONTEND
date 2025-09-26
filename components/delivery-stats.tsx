"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart2, CheckCircle, Clock } from "lucide-react"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts"
import { API_BASE_URL } from "@/lib/api"

interface DeliveryStatsData {
  delivered: number
  pending: number
  successRate: number
  daily: { name: string; delivered: number; pending: number }[]
}

export function DeliveryStats() {
  const [stats, setStats] = useState<DeliveryStatsData>({
    delivered: 0,
    pending: 0,
    successRate: 0,
    daily: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/stats/delivery`)
        if (!res.ok) throw new Error("Failed to fetch delivery stats")
        const data = await res.json()
        setStats(data)
      } catch (err) {
        console.error("Error fetching stats:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Delivery Stats</h1>
      <p className="text-slate-600">Monitor SMS delivery performance</p>

      {loading ? (
        <p className="text-slate-500">Loading stats...</p>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-5 h-5" /> Delivered
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.delivered}</p>
                <p className="text-sm text-slate-500">in the last 7 days</p>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-600">
                  <Clock className="w-5 h-5" /> Pending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.pending}</p>
                <p className="text-sm text-slate-500">awaiting delivery</p>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-600">
                  <BarChart2 className="w-5 h-5" /> Success Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.successRate}%</p>
                <p className="text-sm text-slate-500">delivery success</p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Messages Delivered vs Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.daily}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="delivered" fill="#4f46e5" />
                  <Bar dataKey="pending" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
