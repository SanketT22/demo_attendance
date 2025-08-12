"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Scan, CheckCircle, XCircle, Camera, Keyboard, Loader2, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { database } from "@/lib/database"
import { format } from "date-fns"
import { QrReader } from "react-qr-reader"

export default function ScanAttendancePage() {
  const [qrCodeInput, setQrCodeInput] = useState<string>("")
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error" | "info"; message: string } | null>(
    null,
  )
  const [isProcessing, setIsProcessing] = useState(false)
  const [isCameraActive, setIsCameraActive] = useState(true)
  const [showCameraError, setShowCameraError] = useState(false)

  const markAttendance = useCallback(
    async (scannedData: string) => {
      if (!scannedData.trim()) {
        setStatusMessage({ type: "error", message: "No QR code data detected." })
        return
      }

      setIsProcessing(true)
      setStatusMessage({ type: "info", message: `Processing scan for: ${scannedData}...` })

      try {
        // 1. Find student by QR code data (email)
        const student = await database.getStudentByQrCodeData(scannedData.trim())

        if (!student) {
          setStatusMessage({ type: "error", message: `Student not found for QR data: ${scannedData}.` })
          return
        }

        // 2. Mark attendance for the current date
        const today = format(new Date(), "yyyy-MM-dd")

        // Check if attendance already marked for today
        const existingRecords = await database.getAttendanceByDateAndBatch(today, student.batch_id || "")
        const alreadyMarked = existingRecords.some((record) => record.student_id === student.id && record.present)

        if (alreadyMarked) {
          setStatusMessage({ type: "info", message: `${student.name}'s attendance already marked for today.` })
          return
        }

        await database.saveAttendance([
          {
            student_id: student.id,
            date: today,
            present: true,
          },
        ])

        setStatusMessage({
          type: "success",
          message: `Attendance marked for ${student.name} (${student.email}) on ${today}.`,
        })
        setQrCodeInput("") // Clear input after successful scan
      } catch (error) {
        console.error("Error marking attendance:", error)
        setStatusMessage({ type: "error", message: "Error marking attendance. Please try again." })
      } finally {
        setIsProcessing(false)
      }
    },
    [], // Dependencies for useCallback
  )

  // Handler for manual input (simulated hardware scanner)
  const handleManualScan = () => {
    markAttendance(qrCodeInput)
  }

  // Handler for QR Reader results
  const handleQrResult = useCallback(
    (result: any, error: any) => {
      if (result) {
        const scannedText = result?.text
        if (scannedText && !isProcessing) {
          // Only process if not already processing a scan
          markAttendance(scannedText)
        }
      }

      if (error) {
        console.info("QR Reader info:", error)
      }
    },
    [isProcessing, markAttendance],
  )

  const handleQrError = useCallback((error: any) => {
    console.error("QR Reader Error:", error)
    // Only show error after a delay to allow camera to initialize
    setTimeout(() => {
      if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
        setShowCameraError(true)
        setStatusMessage({
          type: "error",
          message: "Camera access denied. Please grant permission and refresh the page.",
        })
      } else if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
        setShowCameraError(true)
        setStatusMessage({ type: "error", message: "No camera found on this device." })
      }
    }, 2000)
  }, [])

  useEffect(() => {
    if (isCameraActive) {
      setShowCameraError(false)
      setStatusMessage(null)
    }
  }, [isCameraActive])

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-gray-700 dark:text-gray-300">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">QR Attendance Scan</h1>
              <p className="text-gray-600 dark:text-gray-400">LINKCODE - Scan QR codes to mark student attendance</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <Card className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-xl border-2 border-primary/20 dark:border-primary/30 overflow-hidden">
          <CardHeader className="pb-4 border-b border-gray-200 dark:border-gray-700">
            <CardTitle className="flex items-center gap-3 text-2xl font-semibold text-gray-900 dark:text-gray-100">
              <Scan className="h-7 w-7 text-primary" />
              Scan QR Code
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              {isCameraActive
                ? "Point your device's camera at the student's QR code."
                : "Enter the student's unique QR code data (email) manually."}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="flex justify-center gap-3">
              <Button
                variant={isCameraActive ? "default" : "outline"}
                onClick={() => {
                  setIsCameraActive(true)
                  setStatusMessage(null)
                  setShowCameraError(false)
                }}
                disabled={isProcessing}
                className="flex-1"
              >
                <Camera className="h-4 w-4 mr-2" />
                Camera Scan
              </Button>
              <Button
                variant={!isCameraActive ? "default" : "outline"}
                onClick={() => {
                  setIsCameraActive(false)
                  setStatusMessage(null)
                }}
                disabled={isProcessing}
                className="flex-1"
              >
                <Keyboard className="h-4 w-4 mr-2" />
                Manual Input
              </Button>
            </div>

            {isCameraActive ? (
              <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600">
                {!showCameraError ? (
                  <>
                    <QrReader
                      key={`qr-reader-${isCameraActive}`}
                      onResult={handleQrResult}
                      onError={handleQrError}
                      constraints={{
                        facingMode: "environment",
                        width: { ideal: 1280, min: 640 },
                        height: { ideal: 720, min: 480 },
                      }}
                      scanDelay={300}
                      videoContainerStyle={{
                        width: "100%",
                        height: "100%",
                        position: "relative",
                        padding: 0,
                        margin: 0,
                      }}
                      videoStyle={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "0.5rem",
                        display: "block",
                      }}
                      ViewFinder={() => (
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                          <div className="relative w-48 h-48">
                            {/* Corner guides */}
                            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-400 rounded-tl-lg"></div>
                            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-400 rounded-tr-lg"></div>
                            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-400 rounded-bl-lg"></div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-400 rounded-br-lg"></div>
                            {/* Instruction text */}
                            <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 text-white text-sm font-medium bg-black/70 px-3 py-1 rounded-full whitespace-nowrap">
                              Position QR code here
                            </div>
                          </div>
                        </div>
                      )}
                    />

                    {isProcessing && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 text-white">
                        <Loader2 className="h-8 w-8 animate-spin mb-2" />
                        <span className="text-lg font-medium">Scanning...</span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-4">
                    <AlertTriangle className="h-12 w-12 mb-4 text-yellow-400" />
                    <p className="text-center font-semibold mb-2">Camera Access Required</p>
                    <p className="text-sm text-center mb-4 text-gray-300">
                      Please allow camera access and refresh the page to scan QR codes.
                    </p>
                    <div className="text-xs text-center text-gray-400 bg-black/50 p-2 rounded">
                      <p className="mb-1">For mobile devices: Ensure you're using HTTPS</p>
                      <p>Deploy to Vercel for reliable mobile scanning</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="qr-input" className="text-gray-700 dark:text-gray-300">
                    Student Email (QR Data)
                  </Label>
                  <Input
                    id="qr-input"
                    placeholder="e.g., student@example.com"
                    value={qrCodeInput}
                    onChange={(e) => {
                      setQrCodeInput(e.target.value)
                      setStatusMessage(null) // Clear status on input change
                    }}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleManualScan()
                      }
                    }}
                    disabled={isProcessing}
                    className="bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-primary"
                  />
                </div>
                <Button onClick={handleManualScan} className="w-full" disabled={isProcessing}>
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Marking Attendance...
                    </>
                  ) : (
                    "Mark Attendance"
                  )}
                </Button>
              </div>
            )}

            {statusMessage && (
              <div
                className={`flex items-center gap-3 p-4 rounded-lg transition-all duration-300 ease-in-out ${
                  statusMessage.type === "success"
                    ? "bg-green-50 border border-green-200 text-green-800 dark:bg-green-950 dark:border-green-800 dark:text-green-200"
                    : statusMessage.type === "error"
                      ? "bg-red-50 border border-red-200 text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200"
                      : "bg-blue-50 border border-blue-200 text-blue-800 dark:bg-blue-950 dark:border-blue-800 dark:text-blue-200"
                }`}
              >
                {statusMessage.type === "success" && <CheckCircle className="h-6 w-6 flex-shrink-0" />}
                {statusMessage.type === "error" && <XCircle className="h-6 w-6 flex-shrink-0" />}
                {statusMessage.type === "info" && <Scan className="h-6 w-6 flex-shrink-0" />}
                <p className="text-sm font-medium">{statusMessage.message}</p>
              </div>
            )}

            <div className="text-xs text-muted-foreground mt-4 p-2 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600">
              <p className="mb-1">
                **Important:** For camera scanning to work on mobile, your site **must be served over HTTPS**. This
                usually means deploying it to a platform like Vercel.
              </p>
              <p className="mb-1">
                **Tip:** Ensure your browser has permission to access the camera. On mobile, it will attempt to use the
                rear camera for convenience.
              </p>
              <p>
                **Hardware Scanners:** Most hardware QR scanners act like a keyboard. Simply scan the QR code while the
                manual input field is active, and it will automatically enter the data and press Enter.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
