"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Users,
  Crown,
  MessageSquare,
  Send,
  TrendingUp,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle,
  UserPlus,
  MessageCircle,
  BarChart3,
  Activity,
} from "lucide-react"
import { API_BASE_URL } from "@/lib/api"

interface DashboardProps {
  onNavigate: React.Dispatch<React.SetStateAction<string>>
}

interface Stat {
  title: string
  value: string | number
  description?: string
  icon: any
  color: string
  bgColor: string
  trend?: string
}

interface Message {
  id: number
  title: string
  recipients: string
  sentAt: string
  status: string
  deliveryRate: number
  priority: string
}

interface Event {
  id: number
  title: string
  date: string
  attendees: number
  reminderSent: boolean
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [stats] = useState<Stat[]>([])
  const [recentMessages, setRecentMessages] = useState<Message[]>([])
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])

  // ✅ Fetch recent messages & upcoming events from backend
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/messages`)
        const data = await res.json()
        if (Array.isArray(data)) {
          setRecentMessages(data)
        }
      } catch (error) {
        console.error("Failed to fetch recent messages:", error)
      }
    }

    const fetchEvents = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/events`)
        const data = await res.json()
        if (Array.isArray(data)) {
          setUpcomingEvents(data)
        }
      } catch (error) {
        console.error("Failed to fetch upcoming events:", error)
      }
    }

    fetchMessages()
    fetchEvents()
  }, [])

  const quickActions = [
    {
      title: "SMS Balance",
      description: "Check remaining SMS credits",
      icon: MessageCircle,
      color: "bg-blue-600 hover:bg-blue-700",
      action: "balance",
    },
    {
      title: "Add New Member",
      description: "Register new church member",
      icon: UserPlus,
      color: "bg-green-600 hover:bg-green-700",
      action: "members",
    },
    {
      title: "leaders Board",
      description: "Manage church leaders",
      icon: Users,
      color: "bg-purple-600 hover:bg-purple-700",
      action: "leaders",
    },
    {
      title: "Manage Ministries",
      description: "Organize member ministries",
      icon: Users,
      color: "bg-amber-600 hover:bg-amber-700",
      action: "settings",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-800"
      case "Pending":
        return "bg-yellow-100 text-yellow-800"
      case "Failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-800"
      case "Medium":
        return "bg-yellow-100 text-yellow-800"
      case "Low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-600">Welcome back! Here's what's happening with your church messaging.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onNavigate("reports")}>
            <Activity className="w-4 h-4 mr-2" />
            View Reports
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => onNavigate("compose")}>
            <Send className="w-4 h-4 mr-2" />
            Quick Send Message
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">{stat.title}</CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-800">{stat.value}</div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-slate-500">{stat.description}</p>
                  <span className="text-xs font-medium text-green-600">{stat.trend}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-slate-800">Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon
              return (
                <Button
                  key={index}
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-center space-y-2 hover:bg-slate-50 bg-transparent"
                  onClick={() => onNavigate(action.action)}
                >
                  <div className={`p-3 rounded-lg text-white ${action.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-slate-800">{action.title}</p>
                    <p className="text-xs text-slate-500">{action.description}</p>
                  </div>
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Messages */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-slate-800">Recent Messages</CardTitle>
                <CardDescription>Your latest sent messages and their status</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => onNavigate("history")}>
                <Clock className="w-4 h-4 mr-2" />
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentMessages.length === 0 ? (
                <p className="text-sm text-slate-500">No recent messages found.</p>
              ) : (
                recentMessages.map((message) => (
                  <div key={message.id} className="p-4 bg-slate-50 rounded-lg space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-slate-800">{message.title}</h4>
                          <Badge variant="outline" className={getPriorityColor(message.priority)}>
                            {message.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-500">To: {message.recipients}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-600">{message.sentAt}</p>
                        <Badge className={getStatusColor(message.status)}>{message.status}</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Delivery Rate:</span>
                      <Progress value={message.deliveryRate} className="flex-1 h-2" />
                      <span className="text-xs font-medium text-slate-700">{message.deliveryRate}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-slate-800">Upcoming Events</CardTitle>
                <CardDescription>Events that may need messaging</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => onNavigate("settings")}>
                <Calendar className="w-4 h-4 mr-2" />
                View Calendar
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingEvents.length === 0 ? (
                <p className="text-sm text-slate-500">No upcoming events found.</p>
              ) : (
                upcomingEvents.map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-slate-800">{event.title}</h4>
                      <p className="text-sm text-slate-500">{event.date}</p>
                      <p className="text-xs text-slate-400">{event.attendees} expected attendees</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {event.reminderSent ? (
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-xs">Reminder Sent</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-amber-600">
                          <AlertCircle className="w-4 h-4" />
                          <span className="text-xs">No Reminder</span>
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="ml-2 bg-transparent"
                        onClick={() => onNavigate("compose")}
                      >
                        Send Reminder
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
