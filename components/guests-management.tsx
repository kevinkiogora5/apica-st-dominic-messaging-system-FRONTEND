"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"

interface Guest {
  id: number
  name: string
  email?: string
  phone: string
  visit_date: string
  notes?: string
  event_id?: number
  event?: { id: number; title: string }
}

interface Event {
  id: number
  title: string
}

export function GuestsManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [guests, setGuests] = useState<Guest[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null)

  // ✅ Fetch guests
  const fetchGuests = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/guests`)
      const data = await res.json()

      if (Array.isArray(data)) {
        setGuests(data)
      } else if (data.guests && Array.isArray(data.guests)) {
        setGuests(data.guests)
      } else {
        setGuests([])
      }
    } catch (error) {
      console.error("Failed to fetch guests:", error)
      setGuests([])
    }
  }

  // ✅ Fetch events for dropdown
  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/events`)
      const data = await res.json()
      if (Array.isArray(data)) {
        setEvents(data)
      } else if (data.events && Array.isArray(data.events)) {
        setEvents(data.events)
      } else {
        setEvents([])
      }
    } catch (error) {
      console.error("Failed to fetch events:", error)
      setEvents([])
    }
  }

  useEffect(() => {
    fetchGuests()
    fetchEvents()
  }, [])

  // ✅ Handle save (create / update)
  const handleSaveGuest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    const guestData = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      visit_date: formData.get("visit_date") as string,
      notes: formData.get("notes") as string,
      event_id: formData.get("event_id") ? Number(formData.get("event_id")) : null,
    }

    try {
      let response
      if (editingGuest) {
        response = await fetch(`${API_BASE_URL}/guests/${editingGuest.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(guestData),
        })
      } else {
        response = await fetch(`${API_BASE_URL}/guests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(guestData),
        })
      }

      if (!response.ok) throw new Error("Failed to save guest")

      setIsDialogOpen(false)
      setEditingGuest(null)
      event.currentTarget.reset()
      fetchGuests()
    } catch (error) {
      console.error("Error saving guest:", error)
    }
  }

  // ✅ Handle delete
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this guest?")) return
    try {
      const res = await fetch(`${API_BASE_URL}/guests/${id}`, { method: "DELETE" })
      if (res.ok) {
        fetchGuests()
      }
    } catch (error) {
      console.error("Failed to delete guest:", error)
    }
  }

  return (
    <div className="bg-white shadow rounded-lg p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Guest Management</h2>
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open)
            if (!open) setEditingGuest(null)
          }}
        >
          <DialogTrigger asChild>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
              onClick={() => setEditingGuest(null)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Guest
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleSaveGuest}>
              <DialogHeader>
                <DialogTitle>
                  {editingGuest ? "Edit Guest" : "Add New Guest"}
                </DialogTitle>
                <DialogDescription>
                  {editingGuest
                    ? "Update the guest details below."
                    : "Fill in the details to add a new guest."}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    className="col-span-3"
                    defaultValue={editingGuest?.name || ""}
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    className="col-span-3"
                    defaultValue={editingGuest?.email || ""}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="phone" className="text-right">Phone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    className="col-span-3"
                    defaultValue={editingGuest?.phone || ""}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="visit_date" className="text-right">Visit Date</Label>
                  <Input
                    id="visit_date"
                    name="visit_date"
                    type="date"
                    className="col-span-3"
                    defaultValue={editingGuest?.visit_date || ""}
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="notes" className="text-right">Notes</Label>
                  <Input
                    id="notes"
                    name="notes"
                    className="col-span-3"
                    defaultValue={editingGuest?.notes || ""}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="event_id" className="text-right">Event</Label>
                  <select
                    id="event_id"
                    name="event_id"
                    className="col-span-3 border rounded px-2 py-1"
                    defaultValue={editingGuest?.event_id || ""}
                  >
                    <option value="">-- Select Event --</option>
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                  {editingGuest ? "Update Guest" : "Save Guest"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* ✅ Guests List */}
      <div className="space-y-3">
        {guests.length === 0 ? (
          <div className="border rounded-lg p-4 text-gray-500">
            No guests have been added yet.
          </div>
        ) : (
          <ul className="space-y-2">
            {guests.map((guest) => (
              <li
                key={guest.id}
                className="border rounded-lg p-3 flex flex-col sm:flex-row sm:justify-between sm:items-center"
              >
                <div>
                  <p className="font-medium text-gray-800">{guest.name}</p>
                  <p className="text-sm text-gray-600">
                    {guest.email} | {guest.phone}
                  </p>
                  <p className="text-sm text-gray-500">
                    Visit Date: {guest.visit_date}
                  </p>
                  {guest.event && (
                    <p className="text-sm text-indigo-600">
                      Event: {guest.event.title}
                    </p>
                  )}
                  {guest.notes && (
                    <p className="text-sm text-gray-400 italic">
                      Notes: {guest.notes}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 mt-2 sm:mt-0">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      setEditingGuest(guest)
                      setIsDialogOpen(true)
                    }}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => handleDelete(guest.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
