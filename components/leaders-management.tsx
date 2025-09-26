"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Plus, Edit, Trash2 } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"

interface Ministry {
  id: number
  name: string
}

interface Leader {
  id: number
  full_name: string
  phone: string
  role: string
  created_at: string
  ministry?: Ministry | null
}

export function LeadersManagement() {
  const [leaders, setLeaders] = useState<Leader[]>([])
  const [ministries, setMinistries] = useState<Ministry[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingLeader, setEditingLeader] = useState<Leader | null>(null)

  // Form states
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    role: "",
    ministry_id: "",
  })

  // Fetch leaders
  const fetchLeaders = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/leaders`)
      const data = await res.json()
      setLeaders(data)
    } catch (err) {
      console.error("Error fetching leaders:", err)
    }
  }

  // Fetch ministries
  const fetchMinistries = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/ministries`)
      const data = await res.json()
      setMinistries(data)
    } catch (err) {
      console.error("Error fetching ministries:", err)
    }
  }

  useEffect(() => {
    fetchLeaders()
    fetchMinistries()
  }, [])

  // Create leader
  const handleAddLeader = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/leaders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        await fetchLeaders()
        setIsAddDialogOpen(false)
        setFormData({ full_name: "", phone: "", role: "", ministry_id: "" })
      }
    } catch (err) {
      console.error("Error adding leader:", err)
    }
  }

  // Update leader
  const handleUpdateLeader = async () => {
    if (!editingLeader) return
    try {
      const res = await fetch(`${API_BASE_URL}/leaders/${editingLeader.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        await fetchLeaders()
        setIsEditDialogOpen(false)
        setEditingLeader(null)
      }
    } catch (err) {
      console.error("Error updating leader:", err)
    }
  }

  // Delete leader
  const handleDeleteLeader = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE_URL}/leaders/${id}`, {
        method: "DELETE",
      })
      if (res.ok) {
        await fetchLeaders()
      }
    } catch (err) {
      console.error("Error deleting leader:", err)
    }
  }

  const filteredLeaders = leaders.filter((leader) =>
    leader.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Leaders Management</h1>
          <p className="text-slate-600">Manage your church leadership team</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Leader
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Leader</DialogTitle>
              <DialogDescription>Fill in details for the new leader.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label>Full Name</Label>
                <Input
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label>Phone</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label>Role</Label>
                <Input
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label>Ministry</Label>
                <Select
                  value={formData.ministry_id}
                  onValueChange={(value) => setFormData({ ...formData, ministry_id: value })}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select ministry" />
                  </SelectTrigger>
                  <SelectContent>
                    {ministries.map((m) => (
                      <SelectItem key={m.id} value={m.id.toString()}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddLeader} className="bg-purple-600 hover:bg-purple-700">
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
        <Input
          placeholder="Search leaders..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Leaders Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Leader</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Ministry</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLeaders.map((leader) => (
              <TableRow key={leader.id}>
                <TableCell>{leader.full_name}</TableCell>
                <TableCell>{leader.phone}</TableCell>
                <TableCell>{leader.role}</TableCell>
                <TableCell>{leader.ministry?.name || "-"}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingLeader(leader)
                      setFormData({
                        full_name: leader.full_name,
                        phone: leader.phone,
                        role: leader.role,
                        ministry_id: leader.ministry?.id?.toString() || "",
                      })
                      setIsEditDialogOpen(true)
                    }}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteLeader(leader.id)}>
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      {editingLeader && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Leader</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label>Name</Label>
                <Input
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label>Phone</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label>Role</Label>
                <Input
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label>Ministry</Label>
                <Select
                  value={formData.ministry_id}
                  onValueChange={(value) => setFormData({ ...formData, ministry_id: value })}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select ministry" />
                  </SelectTrigger>
                  <SelectContent>
                    {ministries.map((m) => (
                      <SelectItem key={m.id} value={m.id.toString()}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleUpdateLeader} className="bg-purple-600 hover:bg-purple-700">
                Update
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
