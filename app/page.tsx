"use client"

import { useState } from "react"
import { Dashboard } from "@/components/dashboard"
import { MembersManagement } from "@/components/members-management"
import { LeadersManagement } from "@/components/leaders-management"
import { MessageComposer } from "@/components/message-composer"
import { MessageHistory } from "@/components/message-history"
import { Settings } from "@/components/settings"
import { Reports } from "@/components/reports"
import { DeliveryStats } from "@/components/delivery-stats"
import { SmsBalance } from "@/components/sms-balance"
import { GuestsManagement } from "@/components/guests-management"

import {
  LayoutDashboard,
  Users,
  UserCheck,
  MessageSquare,
  History,
  Settings as SettingsIcon,
  FileBarChart,
  BarChart2,
  Wallet,
  UserPlus,
} from "lucide-react"

export default function Home() {
  const [currentPage, setCurrentPage] = useState("dashboard")

  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "members", label: "Members", icon: Users },
    { key: "leaders", label: "Leaders", icon: UserCheck },
    { key: "guests", label: "Guests", icon: UserPlus },
    { key: "compose", label: "Compose", icon: MessageSquare },
    { key: "history", label: "History", icon: History },
    { key: "reports", label: "Reports", icon: FileBarChart },
    { key: "stats", label: "Delivery Stats", icon: BarChart2 },
    { key: "balance", label: "SMS Balance", icon: Wallet },
    { key: "settings", label: "Settings", icon: SettingsIcon },
  ]

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={setCurrentPage} />
      case "members":
        return <MembersManagement />
      case "leaders":
        return <LeadersManagement />
      case "guests":
        return <GuestsManagement />
      case "compose":
        return <MessageComposer />
      case "history":
        return <MessageHistory />
      case "reports":
        return <Reports />
      case "stats":
        return <DeliveryStats />
      case "balance":
        return <SmsBalance />
      case "settings":
        return <Settings />
      default:
        return <Dashboard onNavigate={setCurrentPage} />
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 h-screen w-64 bg-white shadow-lg flex flex-col">
        {/* Logo + Name */}
        <div className="h-25 flex items-center justify-center border-b font-bold text-lg text-indigo-600 px-4 gap-2">
          <img
            src="/logo1.png" // <-- place your church logo in /public/logo.png
            alt="AIPCA Logo"
            className="h-15 w-15 object-contain"
          />
          <span>AIPCA ST.DOMINIC</span>
        </div>

        {/* Menu */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {menuItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setCurrentPage(key)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                currentPage === key
                  ? "bg-indigo-600 text-white shadow"
                  : "text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t text-xs text-gray-500">
          © 2025 AIPCA Messaging
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-64 flex-1 p-6 overflow-y-auto">{renderPage()}</main>
    </div>
  )
}
