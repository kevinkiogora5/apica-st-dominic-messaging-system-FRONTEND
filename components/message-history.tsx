"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Search,
  Download,
  MoreHorizontal,
  Eye,
  RotateCcw,
  Copy,
  Calendar,
  MessageSquare,
  TrendingUp,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
} from "lucide-react"

interface Message {
  id: number
  subject: string
  content: string
  recipients: string[]
  recipientCount: number
  status: "Delivered" | "Failed" | "Pending" | "Scheduled"
  priority: "High" | "Normal" | "Low"
  sentAt: string
  sentBy: string
  deliveryRate: number
  openRate: number
  clickRate: number
  category: string
}

export function MessageHistory() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedPriority, setSelectedPriority] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true)
        const res = await fetch("/api/messages")
        const data = await res.json()
        setMessages(data)
      } catch (error) {
        console.error("Failed to fetch messages:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchMessages()
  }, [])

  const categories = Array.from(new Set(messages.map((m) => m.category)))

  const filteredMessages = messages.filter((message) => {
    const matchesSearch =
      message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.sentBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === "all" || message.status === selectedStatus
    const matchesPriority = selectedPriority === "all" || message.priority === selectedPriority
    const matchesCategory = selectedCategory === "all" || message.category === selectedCategory

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-800"
      case "Failed":
        return "bg-red-100 text-red-800"
      case "Pending":
        return "bg-yellow-100 text-yellow-800"
      case "Scheduled":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-800"
      case "Normal":
        return "bg-blue-100 text-blue-800"
      case "Low":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-blue-100 text-blue-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Delivered":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "Failed":
        return <XCircle className="w-4 h-4 text-red-600" />
      case "Pending":
        return <Clock className="w-4 h-4 text-yellow-600" />
      case "Scheduled":
        return <Calendar className="w-4 h-4 text-blue-600" />
      default:
        return <Clock className="w-4 h-4 text-gray-600" />
    }
  }

  const handleViewDetails = (message: Message) => {
    setSelectedMessage(message)
    setIsDetailsOpen(true)
  }

  const handleResendMessage = async (messageId: number) => {
    try {
      await fetch(`/api/messages/${messageId}/resend`, { method: "POST" })
      alert("Message resent successfully")
    } catch (error) {
      console.error("Resend failed", error)
    }
  }

  const handleDuplicateMessage = (messageId: number) => {
    console.log("Duplicating message:", messageId)
    // Navigate to composer with pre-filled data
  }

  // Summary stats
  const totalMessages = messages.length
  const deliveredMessages = messages.filter((m) => m.status === "Delivered").length
  const avgDeliveryRate =
    messages.length > 0 ? messages.reduce((acc, m) => acc + m.deliveryRate, 0) / messages.length : 0
  const avgOpenRate =
    deliveredMessages > 0
      ? messages.filter((m) => m.status === "Delivered").reduce((acc, m) => acc + m.openRate, 0) /
        deliveredMessages
      : 0

  const stats = [
    { title: "Total Messages", value: totalMessages.toString(), icon: MessageSquare, color: "text-blue-600", bgColor: "bg-blue-50" },
    { title: "Successfully Delivered", value: deliveredMessages.toString(), icon: CheckCircle, color: "text-green-600", bgColor: "bg-green-50" },
    { title: "Avg Delivery Rate", value: `${avgDeliveryRate.toFixed(1)}%`, icon: TrendingUp, color: "text-purple-600", bgColor: "bg-purple-50" },
    { title: "Avg Open Rate", value: `${avgOpenRate.toFixed(1)}%`, icon: BarChart3, color: "text-amber-600", bgColor: "bg-amber-50" },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Message History</h1>
          <p className="text-slate-600">Track and analyze your sent messages</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="border-0 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">{stat.title}</CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-800">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filters and Search */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-slate-800">Message History</CardTitle>
          <CardDescription>View and manage sent messages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search messages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Failed">Failed</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPriority} onValueChange={setSelectedPriority}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Normal">Normal</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Messages Table */}
          <div className="rounded-md border">
            {loading ? (
              <div className="text-center py-8 text-slate-500">Loading...</div>
            ) : filteredMessages.length === 0 ? (
              <div className="text-center py-8 text-slate-500">No messages found.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Message</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMessages.map((message) => (
                    <TableRow key={message.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium text-slate-800">{message.subject}</div>
                          <div className="text-sm text-slate-500">
                            By {message.sentBy} • {message.category}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-slate-400" />
                          <span className="text-sm">{message.recipientCount}</span>
                        </div>
                        <div className="text-xs text-slate-500">{message.recipients.join(", ")}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(message.status)}
                          <Badge className={getStatusColor(message.status)}>{message.status}</Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(message.priority)}>{message.priority}</Badge>
                      </TableCell>
                      <TableCell>
                        {message.status === "Delivered" ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500">Delivery:</span>
                              <Progress value={message.deliveryRate} className="flex-1 h-1" />
                              <span className="text-xs font-medium">{message.deliveryRate}%</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500">Open:</span>
                              <Progress value={message.openRate} className="flex-1 h-1" />
                              <span className="text-xs font-medium">{message.openRate}%</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {new Date(message.sentAt).toLocaleDateString()}
                        <br />
                        <span className="text-xs text-slate-400">
                          {new Date(message.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleViewDetails(message)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDuplicateMessage(message.id)}>
                              <Copy className="mr-2 h-4 w-4" />
                              Duplicate
                            </DropdownMenuItem>
                            {message.status === "Failed" && (
                              <DropdownMenuItem onClick={() => handleResendMessage(message.id)}>
                                <RotateCcw className="mr-2 h-4 w-4" />
                                Resend
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Message Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Message Details</DialogTitle>
            <DialogDescription>Complete information about this message</DialogDescription>
          </DialogHeader>
          {selectedMessage && (
            <Tabs defaultValue="content" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="recipients">Recipients</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>
              <TabsContent value="content" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-800">Subject</h4>
                    <p className="text-slate-600">{selectedMessage.subject}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-800">Content</h4>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-slate-700 whitespace-pre-wrap">{selectedMessage.content}</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="recipients" className="space-y-4">
                <div>
                  <h4 className="font-medium text-slate-800">Recipient Groups</h4>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedMessage.recipients.map((recipient, index) => (
                      <Badge key={index} variant="outline">
                        {recipient}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="analytics" className="space-y-4">
                <div>
                  <h4 className="font-medium text-slate-800 mb-3">Performance</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-slate-600">Delivery Rate</span>
                        <span className="text-sm font-medium">{selectedMessage.deliveryRate}%</span>
                      </div>
                      <Progress value={selectedMessage.deliveryRate} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-slate-600">Open Rate</span>
                        <span className="text-sm font-medium">{selectedMessage.openRate}%</span>
                      </div>
                      <Progress value={selectedMessage.openRate} className="h-2" />
                    </div>
                                        <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-slate-600">Click Rate</span>
                        <span className="text-sm font-medium">{selectedMessage.clickRate}%</span>
                      </div>
                      <Progress value={selectedMessage.clickRate} className="h-2" />
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
