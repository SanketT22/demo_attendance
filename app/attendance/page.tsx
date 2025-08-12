"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ArrowLeft, CalendarIcon, Save, UserCheck, UserX, QrCode } from "lucide-react" // Added QrCode icon
import { format } from "date-fns"
import Link from "next/link"
import { database } from "@/lib/database"
import type { Student, Batch, AttendanceRecord } from "@/lib/supabase"

export default function AttendancePage() {
  const [students, setStudents] = useState<Student[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBatch, setSelectedBatch] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [attendance, setAttendance] = useState<{ [key: string]: boolean }>({})

  // Load data on component mount
  useEffect(() => {
    loadData()
  }, [])

  // Load existing attendance when batch or date changes
  useEffect(() => {
    if (selectedBatch && selectedDate) {
      loadExistingAttendance()
    }
  }, [selectedBatch, selectedDate])

  const loadData = async () => {
    try {
      setLoading(true)
      const [studentsData, batchesData] = await Promise.all([database.getStudents(), database.getBatches()])
      setStudents(studentsData)
      setBatches(batchesData)
    } catch (error) {
      console.error("Error loading data:", error)
      alert("Error loading data. Please refresh the page.")
    } finally {
      setLoading(false)
    }
  }

  const loadExistingAttendance = async () => {
    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd")
      const existingRecords = await database.getAttendanceByDateAndBatch(dateStr, selectedBatch)

      const attendanceMap: { [key: string]: boolean } = {}
      existingRecords.forEach((record) => {
        attendanceMap[record.student_id] = record.present
      })
      setAttendance(attendanceMap)
    } catch (error) {
      console.error("Error loading existing attendance:", error)
    }
  }

  const filteredStudents = students.filter((student) => (selectedBatch ? student.batch_id === selectedBatch : false))

  const handleAttendanceChange = (studentId: string, present: boolean) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: present,
    }))
  }

  const handleSaveAttendance = async () => {
    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd")
      const newRecords: Omit<AttendanceRecord, "id" | "created_at" | "updated_at">[] = filteredStudents.map(
        (student) => ({
          student_id: student.id,
          date: dateStr,
          present: attendance[student.id] || false,
        }),
      )

      await database.saveAttendance(newRecords)
      alert("Attendance saved successfully!")
    } catch (error) {
      console.error("Error saving attendance:", error)
      alert("Error saving attendance. Please try again.")
    }
  }

  const markAllPresent = () => {
    const newAttendance: { [key: string]: boolean } = {}
    filteredStudents.forEach((student) => {
      newAttendance[student.id] = true
    })
    setAttendance(newAttendance)
  }

  const markAllAbsent = () => {
    const newAttendance: { [key: string]: boolean } = {}
    filteredStudents.forEach((student) => {
      newAttendance[student.id] = false
    })
    setAttendance(newAttendance)
  }

  const getPresentCount = () => {
    return Object.values(attendance).filter((present) => present).length
  }

  const getAbsentCount = () => {
    return filteredStudents.length - getPresentCount()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading attendance data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-6">
              <Link href="/">
                <Button variant="ghost" size="sm" className="hover:bg-green-100/50">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <Link href="/attendance/scan">
                <Button variant="outline" size="sm" className="border-green-200 hover:bg-green-50 bg-transparent">
                  <QrCode className="h-4 w-4 mr-2" />
                  Scan QR for Attendance
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  Mark Attendance
                </h1>
                <p className="text-gray-600 font-medium">LINKCODE - Record daily student attendance</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <Card className="mb-8 bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-t-lg">
              <CardTitle className="text-xl font-bold text-gray-800">Attendance Controls</CardTitle>
              <CardDescription className="text-gray-600">Select batch and date to mark attendance</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-gray-700">Select Batch</label>
                  <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                    <SelectTrigger className="w-[200px] bg-white/50">
                      <SelectValue placeholder="Choose batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map((batch) => (
                        <SelectItem key={batch.id} value={batch.id}>
                          {batch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-gray-700">Select Date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-[200px] justify-start text-left font-normal bg-white/50">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {format(selectedDate, "PPP")}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => date && setSelectedDate(date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {selectedBatch && (
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={markAllPresent}
                      className="bg-green-50 border-green-200 hover:bg-green-100 text-green-700"
                    >
                      <UserCheck className="h-4 w-4 mr-2" />
                      Mark All Present
                    </Button>
                    <Button
                      variant="outline"
                      onClick={markAllAbsent}
                      className="bg-red-50 border-red-200 hover:bg-red-100 text-red-700"
                    >
                      <UserX className="h-4 w-4 mr-2" />
                      Mark All Absent
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {selectedBatch && filteredStudents.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Students</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-800">{filteredStudents.length}</div>
                </CardContent>
              </Card>
              <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Present</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{getPresentCount()}</div>
                </CardContent>
              </Card>
              <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Absent</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">{getAbsentCount()}</div>
                </CardContent>
              </Card>
            </div>
          )}

          {selectedBatch && filteredStudents.length > 0 ? (
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-t-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-800">
                      Attendance for {batches.find((b) => b.id === selectedBatch)?.name}
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      Date: {format(selectedDate, "PPP")} • Students: {filteredStudents.length}
                    </CardDescription>
                  </div>
                  <Button
                    onClick={handleSaveAttendance}
                    disabled={filteredStudents.length === 0}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Attendance
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-200">
                        <TableHead className="font-semibold text-gray-700">Student Name</TableHead>
                        <TableHead className="font-semibold text-gray-700">Email</TableHead>
                        <TableHead className="font-semibold text-gray-700">Mobile</TableHead>
                        <TableHead className="font-semibold text-gray-700">Status</TableHead>
                        <TableHead className="font-semibold text-gray-700">Present</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => (
                        <TableRow key={student.id} className="hover:bg-green-50/50 transition-colors">
                          <TableCell className="font-medium text-gray-900">{student.name}</TableCell>
                          <TableCell className="text-gray-600">{student.email}</TableCell>
                          <TableCell className="text-gray-600">{student.mobile}</TableCell>
                          <TableCell>
                            <Badge
                              variant={attendance[student.id] ? "default" : "destructive"}
                              className={attendance[student.id] ? "bg-green-100 text-green-800" : ""}
                            >
                              {attendance[student.id] ? "Present" : "Absent"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Checkbox
                              checked={attendance[student.id] || false}
                              onCheckedChange={(checked) => handleAttendanceChange(student.id, checked as boolean)}
                              className="data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
              <CardContent className="flex items-center justify-center py-16">
                <div className="text-center">
                  <UserCheck className="h-16 w-16 text-green-300 mx-auto mb-6" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-3">
                    {selectedBatch ? "No students in this batch" : "Select a batch to mark attendance"}
                  </h3>
                  <p className="text-gray-500 max-w-md">
                    {selectedBatch
                      ? "Add students to this batch from the Student Management page."
                      : "Choose a batch from the dropdown above to view and mark student attendance."}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
