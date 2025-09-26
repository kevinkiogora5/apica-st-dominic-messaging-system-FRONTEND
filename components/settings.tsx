"use client"

import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Save,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Church,
  Bell,
  Shield,
  Download,
  Upload,
  CheckCircle,
} from "lucide-react"

interface AdminUser {
  id: number
  username: string
  email: string
}

interface MessageTemplate {
  id: number
  title: string
  content: string
}

interface Ministry {
  id: number
  name: string
  description: string
  leader?: string
}

interface Event {
  id: number
  title: string
  description: string
  date: string
  location: string
}

export function Settings() {
  const [activeTab, setActiveTab] = useState("events")

  // ---------- USERS ----------
  const [users, setUsers] = useState<AdminUser[]>([])
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false)
  const [newUser, setNewUser] = useState({ username: "", email: "", password: "" })

  const fetchUsers = async () => {
    const res = await fetch(`${API_BASE_URL}/users`)
    const data = await res.json()
    setUsers(data)
  }

  const handleAddUser = async () => {
    await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    })
    setIsUserDialogOpen(false)
    setNewUser({ username: "", email: "", password: "" })
    fetchUsers()
  }

  const handleDeleteUser = async (id: number) => {
    await fetch(`${API_BASE_URL}/users/${id}`, { method: "DELETE" })
    fetchUsers()
  }

  // ---------- TEMPLATES ----------
  const [templates, setTemplates] = useState<MessageTemplate[]>([])
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null)
  const [isEditTemplateOpen, setIsEditTemplateOpen] = useState(false)
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false)
  const [newTemplate, setNewTemplate] = useState({ title: "", content: "" })

  const fetchTemplates = async () => {
    const res = await fetch(`${API_BASE_URL}/templates`)
    const data = await res.json()
    setTemplates(data)
  }

  const handleAddTemplate = async () => {
    await fetch(`${API_BASE_URL}/templates`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTemplate),
    })
    setIsTemplateDialogOpen(false)
    setNewTemplate({ title: "", content: "" })
    fetchTemplates()
  }

  const handleUpdateTemplate = async (id: number, data: Partial<MessageTemplate>) => {
  await fetch(`${API_BASE_URL}/templates/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  setIsEditTemplateOpen(false)
  setEditingTemplate(null)
  fetchTemplates()
}


  const handleDeleteTemplate = async (id: number) => {
    await fetch(`${API_BASE_URL}/templates/${id}`, { method: "DELETE" })
    fetchTemplates()
  }

  // ---------- MINISTRIES ----------
  const [ministries, setMinistries] = useState<Ministry[]>([])
  const [loadingMinistries, setLoadingMinistries] = useState(false)
  const [isAddMinistryOpen, setIsAddMinistryOpen] = useState(false)
  const [isEditMinistryOpen, setIsEditMinistryOpen] = useState(false)
  const [editingMinistry, setEditingMinistry] = useState<Ministry | null>(null)

  const fetchMinistries = async () => {
    try {
      setLoadingMinistries(true)
      const res = await fetch(`${API_BASE_URL}/ministries`)
      const data = await res.json()
      setMinistries(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingMinistries(false)
    }
  }

  const handleAddMinistry = async (data: Partial<Ministry>) => {
    const res = await fetch(`${API_BASE_URL}/ministries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    const newMinistry = await res.json()
    setMinistries(prev => [...prev, newMinistry])
    setIsAddMinistryOpen(false)
  }

  const handleEditMinistry = async (id: number, data: Partial<Ministry>) => {
    const res = await fetch(`${API_BASE_URL}/ministries/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    const updated = await res.json()
    setMinistries(prev => prev.map(m => (m.id === id ? updated : m)))
    setIsEditMinistryOpen(false)
    setEditingMinistry(null)
  }

  const handleDeleteMinistry = async (id: number) => {
    await fetch(`${API_BASE_URL}/ministries/${id}`, { method: "DELETE" })
    setMinistries(prev => prev.filter(m => m.id !== id))
  }

  // ---------- EVENTS ----------
  const [events, setEvents] = useState<Event[]>([])
  const [isAddEventOpen, setIsAddEventOpen] = useState(false)
  const [isEditEventOpen, setIsEditEventOpen] = useState(false)
  const [newEvent, setNewEvent] = useState({ title: "", description: "", date: "", location: "" })
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)

  const fetchEvents = async () => {
    const res = await fetch(`${API_BASE_URL}/events`)
    const data = await res.json()
    setEvents(data)
  }

  const handleAddEvent = async () => {
    await fetch(`${API_BASE_URL}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEvent),
    })
    setIsAddEventOpen(false)
    setNewEvent({ title: "", description: "", date: "", location: "" })
    fetchEvents()
  }

  const handleEditEvent = async (id: number, data: Partial<Event>) => {
    await fetch(`${API_BASE_URL}/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    setIsEditEventOpen(false)
    setEditingEvent(null)
    fetchEvents()
  }

  const handleDeleteEvent = async (id: number) => {
    await fetch(`${API_BASE_URL}/events/${id}`, { method: "DELETE" })
    fetchEvents()
  }

  // ---------- Preferences ----------
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    autoSave: true,
    defaultPriority: "normal",
    messageRetention: "1year",
    requireApproval: false,
    allowScheduling: true,
    maxRecipients: 500,
  })

  const handleSavePreferences = () => {
    console.log("Saving preferences:", preferences)
    // Implement API call if needed
  }

  // Fetch data on mount
  useEffect(() => {
    fetchUsers()
    fetchTemplates()
    fetchMinistries()
    fetchEvents()
  }, [])

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Settings</h1>
          <p className="text-slate-600">Configure your church messaging system</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Settings
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Import Settings
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6">
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="users">Admin Users</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="ministries">Ministries</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* ---------- EVENTS TAB ---------- */}
        <TabsContent value="events">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Church Events</CardTitle>
                  <CardDescription>Manage church events</CardDescription>
                </div>
                <Dialog open={isAddEventOpen} onOpenChange={setIsAddEventOpen}>
                  <DialogTrigger asChild>
                    <Button><Plus className="w-4 h-4 mr-2" /> Add Event</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Event</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                      <Input placeholder="Title" value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} />
                      <Textarea placeholder="Description" value={newEvent.description} onChange={e => setNewEvent({ ...newEvent, description: e.target.value })} />
                      <Input type="datetime-local" value={newEvent.date} onChange={e => setNewEvent({ ...newEvent, date: e.target.value })} />
                      <Input placeholder="Location" value={newEvent.location} onChange={e => setNewEvent({ ...newEvent, location: e.target.value })} />
                    </div>
                    <DialogFooter>
                      <Button onClick={handleAddEvent}>Save</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>

            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map(event => (
                    <TableRow key={event.id}>
                      <TableCell>{event.title}</TableCell>
                      <TableCell>{new Date(event.date).toLocaleString()}</TableCell>
                      <TableCell>{event.location}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingEvent(event)
                                setIsEditEventOpen(true)
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteEvent(event.id)}>
                              <Trash2 className="mr-2 h-4 w-4 text-red-600" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Edit Event Dialog */}
          <Dialog open={isEditEventOpen} onOpenChange={setIsEditEventOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Event</DialogTitle>
              </DialogHeader>
              {editingEvent && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const formData = new FormData(e.currentTarget)
                    handleEditEvent(editingEvent.id, {
                      title: formData.get("title") as string,
                      description: formData.get("description") as string,
                      date: formData.get("date") as string,
                      location: formData.get("location") as string,
                    })
                  }}
                  className="space-y-4"
                >
                  <div>
                    <Label>Title</Label>
                    <Input name="title" defaultValue={editingEvent.title} required />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea name="description" defaultValue={editingEvent.description} />
                  </div>
                  <div>
                    <Label>Date</Label>
                    <Input type="datetime-local" name="date" defaultValue={editingEvent.date} />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input name="location" defaultValue={editingEvent.location} />
                  </div>
                  <DialogFooter>
                    <Button type="submit">Save Changes</Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* ---------- USERS TAB ---------- */}
        <TabsContent value="users">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Admin Users</CardTitle>
              <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
                <DialogTrigger asChild>
                  <Button><Plus className="w-4 h-4 mr-2" /> Add User</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add New User</DialogTitle></DialogHeader>
                  <div className="space-y-4">
                    <Input placeholder="Username" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} />
                    <Input placeholder="Email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} />
                    <Input type="password" placeholder="Password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddUser}>Save</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <ul>
                {users.map(u => (
                  <li key={u.id} className="flex justify-between items-center border-b py-2">
                    <div>{u.username} ({u.email})</div>
                    <Button variant="ghost" onClick={() => handleDeleteUser(u.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- TEMPLATES TAB ---------- */}
<TabsContent value="templates">
  <Card>
    <CardHeader className="flex justify-between items-center">
      <CardTitle>Templates</CardTitle>
      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogTrigger asChild>
          <Button><Plus className="w-4 h-4 mr-2" /> Add Template</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Template</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Title"
              value={newTemplate.title}
              onChange={e => setNewTemplate({ ...newTemplate, title: e.target.value })}
            />
            <Textarea
              placeholder="Content"
              value={newTemplate.content}
              onChange={e => setNewTemplate({ ...newTemplate, content: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button onClick={handleAddTemplate}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CardHeader>
    <CardContent>
      <ul>
        {templates.map(t => (
          <li key={t.id} className="flex justify-between items-center border-b py-2">
            <div>
              <div className="font-medium">{t.title}</div>
              <div className="text-sm text-muted-foreground">{t.content}</div>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setEditingTemplate(t)
                  setIsEditTemplateOpen(true)
                }}
              >
                <Edit className="h-4 w-4 text-blue-600" />
              </Button>
              <Button variant="ghost" onClick={() => handleDeleteTemplate(t.id)}>
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>

  {/* Edit Template Dialog */}
  <Dialog open={isEditTemplateOpen} onOpenChange={setIsEditTemplateOpen}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit Template</DialogTitle>
      </DialogHeader>
      {editingTemplate && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const formData = new FormData(e.currentTarget)
            handleUpdateTemplate(editingTemplate.id, {
              title: formData.get("title") as string,
              content: formData.get("content") as string,
            })
          }}
          className="space-y-4"
        >
          <div>
            <Label>Title</Label>
            <Input name="title" defaultValue={editingTemplate.title} required />
          </div>
          <div>
            <Label>Content</Label>
            <Textarea name="content" defaultValue={editingTemplate.content} />
          </div>
          <DialogFooter>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      )}
    </DialogContent>
  </Dialog>
</TabsContent>


        {/* ---------- MINISTRIES TAB ---------- */}
        <TabsContent value="ministries">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex items-center justify-between">
              <div>
                <CardTitle className="text-slate-800 flex items-center gap-2">
                  <Church className="w-5 h-5" /> Ministries
                </CardTitle>
                <CardDescription>Manage church ministries</CardDescription>
              </div>
              <Dialog open={isAddMinistryOpen} onOpenChange={setIsAddMinistryOpen}>
                <DialogTrigger asChild>
                                   <Button className="bg-blue-600 text-white hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" /> Add Ministry
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Ministry</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-2">
                    <Input
                      placeholder="Ministry Name"
                      onChange={e => setEditingMinistry?.({ ...editingMinistry, name: e.target.value } as Ministry)}
                    />
                    <Textarea
                      placeholder="Description"
                      onChange={e => setEditingMinistry?.({ ...editingMinistry, description: e.target.value } as Ministry)}
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={() =>
                        handleAddMinistry(editingMinistry || { name: "", description: "" })
                      }
                    >
                      Save
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ministries.map(min => (
                    <TableRow key={min.id}>
                      <TableCell>{min.name}</TableCell>
                      <TableCell>{min.description}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingMinistry(min)
                                setIsEditMinistryOpen(true)
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteMinistry(min.id)}>
                              <Trash2 className="mr-2 h-4 w-4 text-red-600" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Edit Ministry Dialog */}
          <Dialog open={isEditMinistryOpen} onOpenChange={setIsEditMinistryOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Ministry</DialogTitle>
              </DialogHeader>
              {editingMinistry && (
                <form
                  onSubmit={e => {
                    e.preventDefault()
                    handleEditMinistry(editingMinistry.id, editingMinistry)
                  }}
                  className="space-y-4"
                >
                  <Input
                    placeholder="Name"
                    value={editingMinistry.name}
                    onChange={e => setEditingMinistry({ ...editingMinistry, name: e.target.value })}
                  />
                  <Textarea
                    placeholder="Description"
                    value={editingMinistry.description}
                    onChange={e =>
                      setEditingMinistry({ ...editingMinistry, description: e.target.value })
                    }
                  />
                  <DialogFooter>
                    <Button type="submit">Save Changes</Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* ---------- PREFERENCES TAB ---------- */}
        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Manage system preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Email Notifications</Label>
                <Switch
                  checked={preferences.emailNotifications}
                  onCheckedChange={val => setPreferences({ ...preferences, emailNotifications: val })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>SMS Notifications</Label>
                <Switch
                  checked={preferences.smsNotifications}
                  onCheckedChange={val => setPreferences({ ...preferences, smsNotifications: val })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Auto Save</Label>
                <Switch
                  checked={preferences.autoSave}
                  onCheckedChange={val => setPreferences({ ...preferences, autoSave: val })}
                />
              </div>
              <div>
                <Label>Default Priority</Label>
                <Select
                  value={preferences.defaultPriority}
                  onValueChange={val => setPreferences({ ...preferences, defaultPriority: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Message Retention</Label>
                <Select
                  value={preferences.messageRetention}
                  onValueChange={val => setPreferences({ ...preferences, messageRetention: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1month">1 Month</SelectItem>
                    <SelectItem value="6months">6 Months</SelectItem>
                    <SelectItem value="1year">1 Year</SelectItem>
                    <SelectItem value="forever">Forever</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label>Require Approval</Label>
                <Switch
                  checked={preferences.requireApproval}
                  onCheckedChange={val => setPreferences({ ...preferences, requireApproval: val })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Allow Scheduling</Label>
                <Switch
                  checked={preferences.allowScheduling}
                  onCheckedChange={val => setPreferences({ ...preferences, allowScheduling: val })}
                />
              </div>
              <div>
                <Label>Max Recipients</Label>
                <Input
                  type="number"
                  value={preferences.maxRecipients}
                  onChange={e => setPreferences({ ...preferences, maxRecipients: parseInt(e.target.value) })}
                />
              </div>
              <Button onClick={handleSavePreferences} className="mt-4">
                <CheckCircle className="w-4 h-4 mr-2" /> Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- SECURITY TAB ---------- */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Configure your security options</CardDescription>
            </CardHeader>
            <CardContent>
              <Alert variant="destructive">
                <AlertDescription>Security features are under construction.</AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
