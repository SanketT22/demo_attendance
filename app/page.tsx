"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Users,
  UserCheck,
  FileSpreadsheet,
  Calendar,
  DollarSign,
  Wallet,
  ReceiptText,
  LayoutDashboard,
  LogOut,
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
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <LayoutDashboard className="h-10 w-10 text-primary-foreground" />
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-md">LINKCODE ATTENDANCE SYSTEM</h1>
              <p className="text-lg opacity-90 mt-1">Comprehensive student attendance and fee management</p>
            </div>
          </div>
          <form action={logout}>
            <Button type="submit" variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/20">
              <LogOut className="h-5 w-5 mr-2" />
              Logout
            </Button>
          </form>
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto w-full py-8 px-4 sm:px-6 lg:px-8">
        {/* Changed bg-card/90 to bg-card for full opacity and removed backdrop-blur-sm */}
        <div className="bg-card rounded-xl shadow-2xl border border-border/70 p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern z-0"></div>
          <div className="relative z-10 space-y-10">
            {/* Stats Section */}
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6 border-b pb-3 border-gray-200 dark:border-gray-700">
                Overall Performance
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {/* Changed bg-card/80 to bg-card for full opacity */}
                <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out border border-border rounded-lg bg-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
                    <Users className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-extrabold text-foreground">{stats.totalStudents}</div>
                    <p className="text-xs text-muted-foreground mt-1">Enrolled across all batches</p>
                  </CardContent>
                </Card>

                {/* Changed bg-card/80 to bg-card for full opacity */}
                <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out border border-border rounded-lg bg-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Batches</CardTitle>
                    <Calendar className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-extrabold text-foreground">{stats.totalBatches}</div>
                    <p className="text-xs text-muted-foreground mt-1">Currently active</p>
                  </CardContent>
                </Card>

                {/* Changed bg-card/80 to bg-card for full opacity */}
                <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out border border-border rounded-lg bg-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Today's Attendance</CardTitle>
                    <UserCheck className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-extrabold text-foreground">{stats.todayAttendance}</div>
                    <p className="text-xs text-muted-foreground mt-1">Students marked present</p>
                  </CardContent>
                </Card>

                {/* Changed bg-card/80 to bg-card for full opacity */}
                <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out border border-border rounded-lg bg-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Attendance Rate</CardTitle>
                    <FileSpreadsheet className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-extrabold text-foreground">{stats.attendanceRate}%</div>
                    <p className="text-xs text-muted-foreground mt-1">Average for current month</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Fees Section */}
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6 border-b pb-3 border-gray-200 dark:border-gray-700">
                Financial Overview
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Changed bg-card/80 to bg-card for full opacity */}
                <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out border border-border rounded-lg bg-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Fees Assigned</CardTitle>
                    <DollarSign className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-extrabold text-foreground">₹{stats.totalFees.toFixed(2)}</div>
                    <p className="text-xs text-muted-foreground mt-1">Total projected revenue</p>
                  </CardContent>
                </Card>

                {/* Changed bg-card/80 to bg-card for full opacity */}
                <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out border border-border rounded-lg bg-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Fees Collected</CardTitle>
                    <Wallet className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-extrabold text-green-600 dark:text-green-400">
                      ₹{stats.totalFeesPaid.toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Amount successfully received</p>
                  </CardContent>
                </Card>

                {/* Changed bg-card/80 to bg-card for full opacity */}
                <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out border border-border rounded-lg bg-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Fees Outstanding</CardTitle>
                    <ReceiptText className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-extrabold text-red-600 dark:text-red-400">
                      ₹{stats.totalFeesDue.toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Remaining amount to be collected</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Quick Actions Section */}
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6 border-b pb-3 border-gray-200 dark:border-gray-700">
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Link href="/students" className="block">
                  {/* Changed bg-gradient-to-br from-card to-card/90 to bg-card for full opacity */}
                  <Card className="h-full flex flex-col justify-between hover:shadow-lg hover:border-primary transition-all duration-300 ease-in-out cursor-pointer border-2 border-transparent hover:border-primary/50 rounded-lg bg-card">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 text-lg text-foreground">
                        <Users className="h-7 w-7 text-primary" />
                        Manage Students
                      </CardTitle>
                      <CardDescription className="mt-2">Add, edit, and view student profiles</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>

                <Link href="/batches" className="block">
                  {/* Changed bg-gradient-to-br from-card to-card/90 to bg-card for full opacity */}
                  <Card className="h-full flex flex-col justify-between hover:shadow-lg hover:border-primary transition-all duration-300 ease-in-out cursor-pointer border-2 border-transparent hover:border-primary/50 rounded-lg bg-card">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 text-lg text-foreground">
                        <Calendar className="h-7 w-7 text-primary" />
                        Manage Batches
                      </CardTitle>
                      <CardDescription className="mt-2">Create and organize student learning groups</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>

                <Link href="/attendance" className="block">
                  {/* Changed bg-gradient-to-br from-card to-card/90 to bg-card for full opacity */}
                  <Card className="h-full flex flex-col justify-between hover:shadow-lg hover:border-primary transition-all duration-300 ease-in-out cursor-pointer border-2 border-transparent hover:border-primary/50 rounded-lg bg-card">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 text-lg text-foreground">
                        <UserCheck className="h-7 w-7 text-primary" />
                        Mark Attendance
                      </CardTitle>
                      <CardDescription className="mt-2">Record daily student presence easily</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>

                <Link href="/reports" className="block">
                  {/* Changed bg-gradient-to-br from-card to-card/90 to bg-card for full opacity */}
                  <Card className="h-full flex flex-col justify-between hover:shadow-lg hover:border-primary transition-all duration-300 ease-in-out cursor-pointer border-2 border-transparent hover:border-primary/50 rounded-lg bg-card">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 text-lg text-foreground">
                        <FileSpreadsheet className="h-7 w-7 text-primary" />
                        Generate Reports
                      </CardTitle>
                      <CardDescription className="mt-2">Export comprehensive attendance reports</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
