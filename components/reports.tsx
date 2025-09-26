"use client"

import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Report {
  id: number
  category: string
  recipients: number
  status: "Completed" | "Pending" | "Failed"
  date: string
}

export function Reports() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [filterCategory, setFilterCategory] = useState("All")
  const [filterStatus, setFilterStatus] = useState("All")

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true)
        const res = await fetch(`${API_BASE_URL}/reports`)
        if (!res.ok) throw new Error("Failed to fetch reports")
        const data = await res.json()
        setReports(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchReports()
  }, [])

  const filteredReports = reports.filter((report) => {
    const matchCategory = filterCategory === "All" || report.category === filterCategory
    const matchStatus = filterStatus === "All" || report.status === filterStatus
    return matchCategory && matchStatus
  })

  // Export to CSV
  const exportCSV = () => {
    const csv = [
      ["Category", "Recipients", "Status", "Date"],
      ...filteredReports.map((r) => [r.category, r.recipients, r.status, r.date]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "reports.csv"
    a.click()
  }

  const printReport = () => {
    window.print()
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
          <p className="text-slate-600">Overview of all sent messages and notifications</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={printReport}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={exportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Select onValueChange={(val) => setFilterCategory(val)} defaultValue="All">
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Categories</SelectItem>
            <SelectItem value="SMS Broadcast">SMS Broadcast</SelectItem>
            <SelectItem value="Leaders Notification">Leaders Notification</SelectItem>
            <SelectItem value="Members Reminder">Members Reminder</SelectItem>
            <SelectItem value="Guest Outreach">Guest Outreach</SelectItem>
          </SelectContent>
        </Select>

        <Select onValueChange={(val) => setFilterStatus(val)} defaultValue="All">
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Status</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle>Message Reports</CardTitle>
          <CardDescription>Track message deliveries and outcomes</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-slate-500">Loading reports...</p>
          ) : error ? (
            <p className="text-center text-red-500">{error}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Recipients</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.length > 0 ? (
                  filteredReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>{report.category}</TableCell>
                      <TableCell>{report.recipients}</TableCell>
                      <TableCell>{report.status}</TableCell>
                      <TableCell>{new Date(report.date).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-slate-500">
                      No reports available for this filter
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
