"use client"

import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Send, Save, Eye, Users, Crown, FileText, Paperclip, CheckCircle } from "lucide-react"

interface MessageTemplate {
  id: number
  title: string
  content: string
}

interface Recipient {
  id: number
  name: string
  type: "Member" | "Leader" | "Guest" | "Ministry"
}

export function MessageComposer() {
  const [subject, setSubject] = useState("")
  const [content, setContent] = useState("")
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([])
  const [priority, setPriority] = useState("normal")
  const [scheduleType, setScheduleType] = useState("now")
  const [scheduledDate, setScheduledDate] = useState("")
  const [scheduledTime, setScheduledTime] = useState("")
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [isSendConfirmOpen, setIsSendConfirmOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState("")

  const [recipients, setRecipients] = useState<Recipient[]>([])
  const [filteredRecipients, setFilteredRecipients] = useState<Recipient[]>([])
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  // Fetch recipients and templates from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [membersRes, leadersRes, guestsRes, ministriesRes, templatesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/members`),
          fetch(`${API_BASE_URL}/leaders`),
          fetch(`${API_BASE_URL}/guests`),
          fetch(`${API_BASE_URL}/ministries`),
          fetch(`${API_BASE_URL}/templates`),
        ])

        if (!membersRes.ok || !leadersRes.ok || !guestsRes.ok || !ministriesRes.ok || !templatesRes.ok)
          throw new Error("Failed to fetch data")

        const [membersData, leadersData, guestsData, ministriesData, templatesData] = await Promise.all([
          membersRes.json(),
          leadersRes.json(),
          guestsRes.json(),
          ministriesRes.json(),
          templatesRes.json(),
        ])

        const formattedRecipients = [
          ...(membersData || []).map((m: any) => ({ id: m.id, name: m.name, type: "Member" })),
          ...(leadersData || []).map((l: any) => ({ id: l.id, name: l.full_name, type: "Leader" })),
          ...(guestsData || []).map((g: any) => ({ id: g.id, name: g.name, type: "Guest" })),
          ...(ministriesData || []).map((m: any) => ({ id: m.id, name: m.name, type: "Ministry" })),
        ]

        setRecipients(formattedRecipients)
        setFilteredRecipients(formattedRecipients)
        setMessageTemplates(templatesData)
      } catch (err) {
        console.error("Error fetching data:", err)
      }
    }

    fetchData()
  }, [])

  // Filter recipients based on search
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredRecipients(recipients)
    } else {
      setFilteredRecipients(
        recipients.filter((r) =>
          r.name.toLowerCase().includes(searchTerm.toLowerCase()) || r.type.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }
  }, [searchTerm, recipients])

  const handleRecipientToggle = (recipientId: string) => {
    setSelectedRecipients((prev) =>
      prev.includes(recipientId) ? prev.filter((id) => id !== recipientId) : [...prev, recipientId]
    )
  }

  const handleTemplateSelect = (templateId: string) => {
    const template = messageTemplates.find((t) => t.id === Number(templateId))
    if (template) {
      setSubject(template.title)
      setContent(template.content)
      setSelectedTemplate(templateId)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "normal":
        return "bg-blue-100 text-blue-800"
      case "low":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-blue-100 text-blue-800"
    }
  }

  const getRecipientTypeIcon = (type: string) => {
    switch (type) {
      case "Member":
        return <Users className="w-4 h-4" />
      case "Leader":
        return <Crown className="w-4 h-4" />
      case "Ministry":
        return <Users className="w-4 h-4" />
      default:
        return <Users className="w-4 h-4" />
    }
  }

  const getTotalRecipients = () => selectedRecipients.length

  // Bulk select for Members & Leaders
  const handleSelectAllByType = (type: "Member" | "Leader") => {
    const idsOfType = recipients
      .filter((r) => r.type === type)
      .map((r) => `${r.type}-${r.id}`)

    const allSelected = idsOfType.every((id) => selectedRecipients.includes(id))

    if (allSelected) {
      setSelectedRecipients((prev) => prev.filter((id) => !idsOfType.includes(id)))
    } else {
      setSelectedRecipients((prev) => Array.from(new Set([...prev, ...idsOfType])))
    }
  }

  const isAllSelectedByType = (type: "Member" | "Leader") => {
    const idsOfType = recipients.filter((r) => r.type === type).map((r) => `${r.type}-${r.id}`)
    return idsOfType.length > 0 && idsOfType.every((id) => selectedRecipients.includes(id))
  }

  const handleSendMessage = async () => {
    if (!subject.trim() || !content.trim() || selectedRecipients.length === 0)
      return alert("Fill subject, content and select recipients.")

    try {
      const res = await fetch(`${API_BASE_URL}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          content,
          recipients: selectedRecipients,
          priority,
          scheduleType,
          scheduledDate,
          scheduledTime,
        }),
      })

      if (!res.ok) throw new Error("Failed to send message")

      setIsSendConfirmOpen(false)
      setSubject("")
      setContent("")
      setSelectedRecipients([])
      setSearchTerm("")
      alert("Message sent successfully!")
    } catch (err) {
      console.error(err)
      alert("Failed to send message.")
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Message Composer</h1>
          <p className="text-slate-600">Create and send messages to your church community</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Save className="w-4 h-4 mr-2" />
            Save Draft
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsPreviewOpen(true)}>
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Composer */}
        <div className="lg:col-span-2 space-y-6">
          {/* Templates */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5" /> Message Templates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a template (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {messageTemplates.map((t) => (
                    <SelectItem key={t.id} value={t.id.toString()}>
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Message Content */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-slate-800">Message Content</CardTitle>
              <CardDescription>Compose your message</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="subject">Subject Line</Label>
                <Input
                  id="subject"
                  placeholder="Enter message subject..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="content">Message Content</Label>
                <Textarea
                  id="content"
                  placeholder="Write your message here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="mt-1 min-h-[200px]"
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Paperclip className="w-4 h-4" />
                <Button variant="link" className="p-0 h-auto text-sm">
                  Add Attachment
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-slate-800">Message Settings</CardTitle>
              <CardDescription>Configure priority and delivery options</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="priority" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="priority">Priority & Type</TabsTrigger>
                  <TabsTrigger value="schedule">Schedule</TabsTrigger>
                </TabsList>
                <TabsContent value="priority" className="space-y-4">
                  <div>
                    <Label>Message Priority</Label>
                    <RadioGroup value={priority} onValueChange={setPriority} className="mt-2 space-y-2">
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="high" id="high" />
                        <Label htmlFor="high" className="flex items-center gap-2">
                          <Badge className="bg-red-100 text-red-800">High</Badge>
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="normal" id="normal" />
                        <Label htmlFor="normal" className="flex items-center gap-2">
                          <Badge className="bg-blue-100 text-blue-800">Normal</Badge>
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="low" id="low" />
                        <Label htmlFor="low" className="flex items-center gap-2">
                          <Badge className="bg-gray-100 text-gray-800">Low</Badge>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </TabsContent>
                <TabsContent value="schedule" className="space-y-4">
                  <div>
                    <Label>Delivery Schedule</Label>
                    <RadioGroup value={scheduleType} onValueChange={setScheduleType} className="mt-2 space-y-2">
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="now" id="now" />
                        <Label htmlFor="now">Send immediately</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="scheduled" id="scheduled" />
                        <Label htmlFor="scheduled">Schedule for later</Label>
                      </div>
                    </RadioGroup>
                  </div>
                  {scheduleType === "scheduled" && (
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <Label htmlFor="date">Date</Label>
                        <Input
                          id="date"
                          type="date"
                          value={scheduledDate}
                          onChange={(e) => setScheduledDate(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="time">Time</Label>
                        <Input
                          id="time"
                          type="time"
                          value={scheduledTime}
                          onChange={(e) => setScheduledTime(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Recipients Panel */}
        <div className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-slate-800">Recipients</CardTitle>
              <CardDescription>Select recipients</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Search bar */}
              <Input
                placeholder="Search recipients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mb-2"
              />

              {/* Bulk toggle for Members & Leaders */}
              <div className="flex flex-wrap gap-2 mb-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSelectAllByType("Member")}
                >
                  {isAllSelectedByType("Member") ? "Unselect Members" : "Select All Members"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSelectAllByType("Leader")}
                >
                  {isAllSelectedByType("Leader") ? "Unselect Leaders" : "Select All Leaders"}
                </Button>
              </div>

              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {filteredRecipients.map((r) => {
                  const idStr = `${r.type}-${r.id}`
                  return (
                    <div key={idStr} className="flex items-center justify-between p-2 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={idStr}
                          checked={selectedRecipients.includes(idStr)}
                          onCheckedChange={() => handleRecipientToggle(idStr)}
                        />
                        {getRecipientTypeIcon(r.type)}
                        <Label htmlFor={idStr} className="cursor-pointer">
                          {r.name} ({r.type})
                        </Label>
                      </div>
                    </div>
                  )
                })}
              </div>

              {selectedRecipients.length > 0 && (
                <Alert className="mt-4">
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>{getTotalRecipients()} recipients</strong> selected
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Send Actions */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-slate-800">Send Message</CardTitle>
              <CardDescription>Review and send your message</CardDescription>
            </CardHeader>
            <CardContent>
              <Dialog open={isSendConfirmOpen} onOpenChange={setIsSendConfirmOpen}>
                <DialogTrigger asChild>
                  <Button
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    disabled={selectedRecipients.length === 0 || !subject.trim() || !content.trim()}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {scheduleType === "now" ? "Send Message" : "Schedule Message"}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirm Message Send</DialogTitle>
                    <DialogDescription>Please review your message before sending.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="flex justify-between gap-2">
                    <Button variant="outline" onClick={() => setIsSendConfirmOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSendMessage} className="bg-green-600 hover:bg-green-700">
                      <Send className="w-4 h-4 mr-2" /> Confirm Send
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Message Preview</DialogTitle>
            <DialogDescription>Preview how your message will appear</DialogDescription>
          </DialogHeader>
          <div className="p-4 border rounded-lg bg-slate-50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-lg">{subject || "No Subject"}</h3>
              <Badge className={getPriorityColor(priority)}>{priority} priority</Badge>
            </div>
            <div className="whitespace-pre-wrap text-slate-700">{content || "No content"}</div>
            <div className="mt-4 pt-3 border-t text-sm text-slate-500">
              <p>From: AIPCA ST.DOMINIC</p>
              <p>To: {getTotalRecipients()} recipient{getTotalRecipients() > 1 ? "s" : ""}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
              Close Preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
