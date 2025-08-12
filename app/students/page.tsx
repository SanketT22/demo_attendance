"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, ArrowLeft, QrCode } from "lucide-react"
import Link from "next/link"
import { database } from "@/lib/database"
import type { Student, Batch } from "@/lib/supabase"
import QRCode from "qrcode" // Import qrcode library

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    parent_mobile: "",
    address: "",
    batch_id: "",
    total_fees: "0",
    fees_paid: "0",
    qr_code_data: "", // Add qr_code_data to form state
  })
  const [generatedQrCode, setGeneratedQrCode] = useState<string | null>(null)

  // Load data on component mount
  useEffect(() => {
    loadData()
  }, [])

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

  const generateQrCode = async (email: string) => {
    try {
      const qrDataUrl = await QRCode.toDataURL(email, { errorCorrectionLevel: "H", width: 256 })
      setGeneratedQrCode(qrDataUrl)
      return qrDataUrl
    } catch (err) {
      console.error("Error generating QR code:", err)
      setGeneratedQrCode(null)
      return null
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      // Use email as the QR code data
      const qrData = formData.email
      const qrCodeBase64 = await generateQrCode(qrData)

      if (qrCodeBase64 === null) {
        alert("Failed to generate QR code. Please check the email format.")
        return
      }

      const studentData = {
        ...formData,
        total_fees: Number.parseFloat(formData.total_fees),
        fees_paid: Number.parseFloat(formData.fees_paid),
        qr_code_data: qrData, // Store the email as the QR code identifier
      }

      if (editingStudent) {
        await database.updateStudent(editingStudent.id, studentData)
      } else {
        await database.addStudent({
          ...studentData,
          enrollment_date: new Date().toISOString().split("T")[0],
        })
      }

      // Refresh data
      await loadData()
      resetForm()
      alert(editingStudent ? "Student updated successfully!" : "Student added successfully!")
    } catch (error: any) {
      console.error("Error saving student:", error)
      // Check for unique constraint violation on email or qr_code_data
      if (error.code === "23505") {
        // PostgreSQL unique violation error code
        if (error.message.includes("email")) {
          alert("Error: A student with this email already exists. Please use a different email.")
        } else if (error.message.includes("qr_code_data")) {
          alert(
            "Error: A student with this QR code data (email) already exists. This should not happen if emails are unique.",
          )
        } else {
          alert("Error saving student: Duplicate entry found. Please check email or other unique fields.")
        }
      } else {
        alert("Error saving student. Please try again.")
      }
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      mobile: "",
      parent_mobile: "",
      address: "",
      batch_id: "",
      total_fees: "0",
      fees_paid: "0",
      qr_code_data: "",
    })
    setEditingStudent(null)
    setIsDialogOpen(false)
    setGeneratedQrCode(null)
  }

  const handleEdit = (student: Student) => {
    setEditingStudent(student)
    setFormData({
      name: student.name,
      email: student.email,
      mobile: student.mobile,
      parent_mobile: student.parent_mobile,
      address: student.address,
      batch_id: student.batch_id || "",
      total_fees: student.total_fees.toString(),
      fees_paid: student.fees_paid.toString(),
      qr_code_data: student.qr_code_data || "",
    })
    // Generate QR code for editing student if data exists
    if (student.qr_code_data) {
      generateQrCode(student.qr_code_data)
    } else {
      setGeneratedQrCode(null)
    }
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this student?")) {
      try {
        await database.deleteStudent(id)
        await loadData()
        alert("Student deleted successfully!")
      } catch (error) {
        console.error("Error deleting student:", error)
        alert("Error deleting student. Please try again.")
      }
    }
  }

  const getBatchName = (batchId: string | null) => {
    if (!batchId) return "No Batch"
    return batches.find((batch) => batch.id === batchId)?.name || "Unknown Batch"
  }

  const getFeeStatusBadge = (feesDue: number) => {
    if (feesDue <= 0) {
      return (
        <Badge variant="default" className="bg-green-500 hover:bg-green-500">
          Paid
        </Badge>
      )
    } else {
      return <Badge variant="destructive">Pending</Badge>
    }
  }

  const handleDownloadQrCode = (qrCodeDataUrl: string, studentName: string) => {
    const link = document.createElement("a")
    link.href = qrCodeDataUrl
    link.download = `${studentName.replace(/\s/g, "_")}_QR_Code.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading students...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-6">
              <Link href="/">
                <Button variant="ghost" size="sm" className="hover:bg-blue-100/50">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Student Management
                </h1>
                <p className="text-gray-600 font-medium">LINKCODE - Add and manage student information</p>
              </div>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => setEditingStudent(null)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Student
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingStudent ? "Edit Student" : "Add New Student"}</DialogTitle>
                  <DialogDescription>
                    {editingStudent ? "Update student information" : "Enter student details to add them to a batch"}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value })
                          setGeneratedQrCode(null) // Clear QR on email change
                        }}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="mobile">Mobile Number</Label>
                      <Input
                        id="mobile"
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="parent_mobile">Parent's Mobile</Label>
                      <Input
                        id="parent_mobile"
                        value={formData.parent_mobile}
                        onChange={(e) => setFormData({ ...formData, parent_mobile: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="batch">Batch</Label>
                      <Select
                        value={formData.batch_id}
                        onValueChange={(value) => setFormData({ ...formData, batch_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a batch" />
                        </SelectTrigger>
                        <SelectContent>
                          {batches.map((batch) => (
                            <SelectItem key={batch.id} value={batch.id}>
                              {batch.name} (Capacity: {batch.capacity})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Fee Fields */}
                    <div className="grid gap-2">
                      <Label htmlFor="total_fees">Total Fees</Label>
                      <Input
                        id="total_fees"
                        type="number"
                        step="0.01"
                        value={formData.total_fees}
                        onChange={(e) => setFormData({ ...formData, total_fees: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="fees_paid">Fees Paid</Label>
                      <Input
                        id="fees_paid"
                        type="number"
                        step="0.01"
                        value={formData.fees_paid}
                        onChange={(e) => setFormData({ ...formData, fees_paid: e.target.value })}
                        required
                      />
                    </div>
                    {generatedQrCode && (
                      <div className="grid gap-2 mt-4">
                        <Label>Generated QR Code</Label>
                        <img
                          src={generatedQrCode || "/placeholder.svg"}
                          alt="Generated QR Code"
                          className="w-32 h-32 border p-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleDownloadQrCode(generatedQrCode, formData.name || "student")}
                        >
                          Download QR Code
                        </Button>
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                    <Button type="submit">{editingStudent ? "Update Student" : "Add Student"}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Students</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{students.length}</div>
              </CardContent>
            </Card>
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Fees Paid</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {students.filter((s) => s.fees_due <= 0).length}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Fees Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">
                  {students.filter((s) => s.fees_due > 0).length}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">
                  ₹{students.reduce((sum, s) => sum + s.fees_paid, 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-t-lg">
              <CardTitle className="text-xl font-bold text-gray-800">Students Directory</CardTitle>
              <CardDescription className="text-gray-600">
                Manage all student information, fees, and QR codes • Total: {students.length} students
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-200">
                      <TableHead className="font-semibold text-gray-700">Name</TableHead>
                      <TableHead className="font-semibold text-gray-700">Email</TableHead>
                      <TableHead className="font-semibold text-gray-700">Mobile</TableHead>
                      <TableHead className="font-semibold text-gray-700">Batch</TableHead>
                      <TableHead className="font-semibold text-gray-700">Enrollment Date</TableHead>
                      <TableHead className="font-semibold text-gray-700">Fees Due</TableHead>
                      <TableHead className="font-semibold text-gray-700">Fee Status</TableHead>
                      <TableHead className="font-semibold text-gray-700">QR Code</TableHead>
                      <TableHead className="font-semibold text-gray-700">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.id} className="hover:bg-blue-50/50 transition-colors">
                        <TableCell className="font-medium text-gray-900">{student.name}</TableCell>
                        <TableCell className="text-gray-600">{student.email}</TableCell>
                        <TableCell className="text-gray-600">{student.mobile}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                            {getBatchName(student.batch_id)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-600">{student.enrollment_date}</TableCell>
                        <TableCell className="font-medium">₹{student.fees_due.toFixed(2)}</TableCell>
                        <TableCell>{getFeeStatusBadge(student.fees_due)}</TableCell>
                        <TableCell>
                          {student.qr_code_data ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="hover:bg-blue-50 bg-transparent"
                              onClick={async () => {
                                const qrDataUrl = await generateQrCode(student.qr_code_data!)
                                if (qrDataUrl) handleDownloadQrCode(qrDataUrl, student.name)
                              }}
                            >
                              <QrCode className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Badge variant="secondary">N/A</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(student)}
                              className="hover:bg-blue-50"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(student.id)}
                              className="hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
