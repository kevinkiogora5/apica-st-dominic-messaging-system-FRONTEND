"use client"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Wallet, PlusCircle } from "lucide-react"

interface SmsPackage {
  id: string
  name: string
  sms: number
  price: number
}

export function SmsBalance() {
  const [balance, setBalance] = useState<number>(0)
  const [loading, setLoading] = useState(false)

  const [packages, setPackages] = useState<SmsPackage[]>([])
  const [selectedPackage, setSelectedPackage] = useState<string>("")
  const [phone, setPhone] = useState("")

  // Fetch balance
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/sms/balance`)
        const data = await res.json()
        setBalance(data.balance)
      } catch (error) {
        console.error("Failed to fetch balance:", error)
      }
    }
    fetchBalance()
  }, [])

  // Fetch SMS packages
  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/sms/packages`)
        const data = await res.json()
        setPackages(data)
      } catch (error) {
        console.error("Failed to fetch packages:", error)
      }
    }
    fetchPackages()
  }, [])

  // Handle Top-up
  const handleTopUp = async () => {
    if (!phone) {
      alert("Please enter your phone number")
      return
    }
    if (!selectedPackage) {
      alert("Please select an SMS package")
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/sms/topup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId: selectedPackage, phone }),
      })
      const data = await res.json()

      if (data.success) {
        setBalance(data.newBalance)
        setPhone("")
        setSelectedPackage("")
        alert("Top-up successful! 🎉")
      } else {
        alert("Top-up failed: " + data.message)
      }
    } catch (error) {
      console.error("Top-up error:", error)
      alert("Something went wrong during top-up")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">SMS Balance</h1>
      <p className="text-slate-600">Manage and top-up your SMS credits</p>

      <Card className="shadow-sm border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-600">
            <Wallet className="w-5 h-5" /> Current Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold">{balance.toLocaleString()} SMS</p>
          <p className="text-sm text-slate-500 mt-1">Credits available for sending messages</p>

          <div className="mt-6 space-y-4">
            {/* Phone */}
            <Input
              type="tel"
              placeholder="Enter phone number (07XXXXXXXX)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            {/* Packages */}
            <Select onValueChange={(val) => setSelectedPackage(val)} value={selectedPackage}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select SMS Package" />
              </SelectTrigger>
              <SelectContent>
                {packages.map((pkg) => (
                  <SelectItem key={pkg.id} value={pkg.id}>
                    {pkg.name} - {pkg.sms.toLocaleString()} SMS @ KES {pkg.price}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              onClick={handleTopUp}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white w-full"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              {loading ? "Processing Payment..." : "Top Up with MPESA"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
