"use client"

import type React from "react"
import { useState } from "react"
import { FileText, UploadCloud, X, ListChecks, Loader2 } from "lucide-react"

export default function UploadLogs() {
  const [uploading, setUploading] = useState(false)
  const [fileName, setFileName] = useState("")

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setFileName(file.name)

    // Simulate upload process
    setTimeout(() => {
      console.log("Uploaded:", file.name)
      setUploading(false)
    }, 1500)
  }

  const clearUpload = () => {
    setFileName("")
    setUploading(false)
  }

  return (
    <div className="px-12 py-10 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <ListChecks size={28} /> Upload Logs
      </h2>

      <div className="bg-white rounded-xl shadow-lg border p-8 space-y-6">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-sm text-gray-600 mb-1">Choose a file to upload logs or activity records</p>
          <p className="text-xs text-gray-500 mb-4">Accepted format: .csv, .xlsx, .json</p>

          <input type="file" accept=".csv,.xlsx,.json" onChange={handleFileUpload} className="hidden" id="log-upload" />
          <label
            htmlFor="log-upload"
            className="inline-flex items-center px-5 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 cursor-pointer transition-colors"
          >
            <UploadCloud size={18} className="mr-2" /> Browse Files
          </label>

          {uploading && (
            <div className="mt-4 text-sm text-gray-600 flex items-center justify-center gap-2">
              <Loader2 className="animate-spin" size={16} /> Uploading {fileName}...
            </div>
          )}

          {fileName && !uploading && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="text-sm text-green-600 flex items-center justify-center gap-2">
                ✅ Successfully uploaded <span className="font-medium">{fileName}</span>
                <button onClick={clearUpload} className="ml-2 text-gray-400 hover:text-gray-600">
                  <X size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Upload History/Preview Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Recent Uploads</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-500 text-center">No recent uploads. Upload a file to see it here.</div>
          </div>
        </div>

        {/* Upload Instructions */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Upload Instructions</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <ul className="text-sm text-blue-800 space-y-2">
              <li>• CSV files should contain user activity logs with timestamps</li>
              <li>• Excel files (.xlsx) should have properly formatted headers</li>
              <li>• JSON files should follow the expected schema for log entries</li>
              <li>• Maximum file size: 10MB</li>
              <li>• Files will be processed automatically after upload</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
