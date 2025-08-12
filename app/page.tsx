"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Users,
  UserCheck,
  FileSpreadsheet,
  Calendar,
  DollarSign,
  LayoutDashboard,
  LogOut,
  TrendingUp,
  Clock,
  QrCode,
} from "lucide-react"
import Link from "next/link"
import { database } from "@/lib/database"
import { logout } from "@/app/login/actions"
import { Button } from "@/components/ui/button"

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalBatches: 0,
    todayAttendance: 0,
    attendanceRate: 0,
    totalFees: 0,
    totalFeesPaid: 0,
    totalFeesDue: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const dashboardStats = await database.getDashboardStats()
        setStats(dashboardStats)
      } catch (error) {
        console.error("Error loading dashboard stats:", error)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto mb-6"></div>
          <p className="text-xl font-medium text-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200/50 dark:border-slate-700/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <LayoutDashboard className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  LINKCODE ATTENDANCE
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">Student Management System</p>
              </div>
            </div>
            <form action={logout}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium">Total Students</p>
                    <p className="text-3xl font-bold mt-2">{stats.totalStudents}</p>
                  </div>
                  <Users className="h-12 w-12 text-blue-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-emerald-100 text-sm font-medium">Today's Attendance</p>
                    <p className="text-3xl font-bold mt-2">{stats.todayAttendance}</p>
                  </div>
                  <UserCheck className="h-12 w-12 text-emerald-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm font-medium">Attendance Rate</p>
                    <p className="text-3xl font-bold mt-2">{stats.attendanceRate}%</p>
                  </div>
                  <TrendingUp className="h-12 w-12 text-purple-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-amber-100 text-sm font-medium">Active Batches</p>
                    <p className="text-3xl font-bold mt-2">{stats.totalBatches}</p>
                  </div>
                  <Calendar className="h-12 w-12 text-amber-200" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  Financial Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <p className="text-sm text-slate-600 dark:text-slate-400">Total Assigned</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      ₹{stats.totalFees.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-sm text-green-600 dark:text-green-400">Collected</p>
                    <p className="text-2xl font-bold text-green-700 dark:text-green-400 mt-1">
                      ₹{stats.totalFeesPaid.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <p className="text-sm text-red-600 dark:text-red-400">Outstanding</p>
                    <p className="text-2xl font-bold text-red-700 dark:text-red-400 mt-1">
                      ₹{stats.totalFeesDue.toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <Link href="/students" className="block">
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer border border-blue-200/50 dark:border-blue-700/50">
                      <Users className="h-8 w-8 text-blue-600 dark:text-blue-400 mb-2" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">Students</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Manage profiles</p>
                    </div>
                  </Link>

                  <Link href="/batches" className="block">
                    <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer border border-purple-200/50 dark:border-purple-700/50">
                      <Calendar className="h-8 w-8 text-purple-600 dark:text-purple-400 mb-2" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">Batches</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Organize groups</p>
                    </div>
                  </Link>

                  <Link href="/attendance" className="block">
                    <div className="p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer border border-emerald-200/50 dark:border-emerald-700/50">
                      <UserCheck className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mb-2" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">Attendance</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Mark present</p>
                    </div>
                  </Link>

                  <Link href="/reports" className="block">
                    <div className="p-4 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer border border-amber-200/50 dark:border-amber-700/50">
                      <FileSpreadsheet className="h-8 w-8 text-amber-600 dark:text-amber-400 mb-2" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">Reports</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Export data</p>
                    </div>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-slate-600" />
                  Today's Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Students Present</span>
                  <span className="font-semibold">{stats.todayAttendance}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Total Students</span>
                  <span className="font-semibold">{stats.totalStudents}</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${stats.totalStudents > 0 ? (stats.todayAttendance / stats.totalStudents) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="text-center">
                  <QrCode className="h-12 w-12 text-white/80 mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">QR Scanner</h3>
                  <p className="text-white/80 text-sm mb-4">Quick attendance marking</p>
                  <Link href="/attendance/scan">
                    <Button variant="secondary" size="sm" className="w-full">
                      Open Scanner
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-slate-600 dark:text-slate-400">Attendance marked for today</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-slate-600 dark:text-slate-400">Dashboard updated</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span className="text-slate-600 dark:text-slate-400">System ready</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
