"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { FileText, UploadCloud, X, ListChecks, Loader2, Trash2, CheckCircle, XCircle, Clock } from "lucide-react"

interface UploadLog {
  id: string
  file_name: string
  upload_time: string
  status: 'pending' | 'completed' | 'failed'
  log_details: string | null
}

export default function UploadLogs() {
  const [uploading, setUploading] = useState(false)
  const [fileName, setFileName] = useState("")
  const [uploadType, setUploadType] = useState<'breaks' | 'skillup'>('breaks')
  const [logs, setLogs] = useState<UploadLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [uploadResult, setUploadResult] = useState<any>(null)

  useEffect(() => {
    fetchUploadLogs()
  }, [])

  const fetchUploadLogs = async () => {
    try {
      const response = await fetch('/api/admin/upload-logs')
      if (response.ok) {
        const data = await response.json()
        setLogs(data.logs || [])
      }
    } catch (error) {
      console.error('Failed to fetch upload logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setFileName(file.name)
    setError("")

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', uploadType)

      const response = await fetch('/api/admin/upload-csv', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (response.ok) {
        console.log('Upload successful:', result)
        setUploadResult(result)
        await fetchUploadLogs() // Refresh logs
      } else {
        setError(result.error || 'Upload failed')
        if (result.details) {
          console.error('Upload error details:', result.details)
        }
      }
    } catch (error) {
      console.error('Upload error:', error)
      setError('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const clearUpload = () => {
    setFileName("")
    setUploading(false)
    setError("")
    setUploadResult(null)
  }

  const deleteLog = async (logId: string) => {
    try {
      const response = await fetch(`/api/admin/upload-logs?id=${logId}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        await fetchUploadLogs()
      }
    } catch (error) {
      console.error('Failed to delete log:', error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={16} />
      case 'failed':
        return <XCircle className="text-red-500" size={16} />
      case 'pending':
        return <Clock className="text-yellow-500" size={16} />
      default:
        return <Clock className="text-gray-500" size={16} />
    }
  }

  return (
    <div className="px-12 py-10 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <ListChecks size={28} /> Upload CSV Data
      </h2>

      <div className="bg-white rounded-xl shadow-lg border p-8 space-y-6">
        {/* Upload Type Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Upload Type</label>
          <select
            value={uploadType}
            onChange={(e) => setUploadType(e.target.value as 'breaks' | 'skillup')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          >
            <option value="breaks">Breaks Library</option>
            <option value="skillup">SkillUp Data</option>
          </select>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-sm text-gray-600 mb-1">Choose a CSV file to upload {uploadType} data</p>
          <p className="text-xs text-gray-500 mb-4">Accepted format: .csv only</p>

          <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" id="log-upload" />
          <label
            htmlFor="log-upload"
            className="inline-flex items-center px-5 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 cursor-pointer transition-colors"
          >
            <UploadCloud size={18} className="mr-2" /> Browse CSV Files
          </label>

          {uploading && (
            <div className="mt-4 text-sm text-gray-600 flex items-center justify-center gap-2">
              <Loader2 className="animate-spin" size={16} /> Uploading {fileName}...
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="text-sm text-red-600 flex items-center justify-center gap-2">
                <XCircle size={16} /> {error}
                <button onClick={clearUpload} className="ml-2 text-gray-400 hover:text-gray-600">
                  <X size={16} />
                </button>
              </div>
            </div>
          )}

          {uploadResult && !uploading && !error && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="text-sm text-green-600">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CheckCircle size={16} /> Successfully uploaded <span className="font-medium">{fileName}</span>
                  <button onClick={clearUpload} className="ml-2 text-gray-400 hover:text-gray-600">
                    <X size={16} />
                  </button>
                </div>
                {uploadResult.processed_data && (
                  <div className="text-center text-xs">
                    Processed: {uploadResult.processed_data.pillars || 0} pillars, {uploadResult.processed_data.subPillars || 0} sub-pillars, {uploadResult.processed_data.breaks || 0} breaks
                  </div>
                )}
                {uploadResult.errors && uploadResult.errors.length > 0 && (
                  <div className="text-center text-xs text-orange-600 mt-1">
                    {uploadResult.errors.length} warnings/errors occurred
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Upload History */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Upload History</h3>
          {loading ? (
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <Loader2 className="animate-spin mx-auto mb-2" size={20} />
              <div className="text-sm text-gray-500">Loading upload history...</div>
            </div>
          ) : logs.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-500 text-center">No uploads yet. Upload a CSV file to see it here.</div>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log.id} className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(log.status)}
                    <div>
                      <div className="font-medium text-gray-800">{log.file_name}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(log.upload_time).toLocaleString()} • Status: {log.status}
                      </div>
                      {log.log_details && (
                        <div className="text-xs text-gray-600 mt-1">
                          {(() => {
                            try {
                              const details = JSON.parse(log.log_details)
                              if (details.processed_data) {
                                const { pillars, subPillars, breaks } = details.processed_data
                                return `${pillars || 0} pillars, ${subPillars || 0} sub-pillars, ${breaks || 0} breaks processed`
                              }
                              return `${details.inserted_count || 0} records processed`
                            } catch {
                              return 'Processing details unavailable'
                            }
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteLog(log.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upload Instructions */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">CSV Format Instructions</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <ul className="text-sm text-blue-800 space-y-2">
              <li>• <strong>Expected columns:</strong> skill_up_pillar, sub_pillar, break_name, duration, Category, Status, etc.</li>
              <li>• The system will automatically create pillars, sub-pillars, and breaks from your CSV</li>
              <li>• Duration can be text like "5 Minutes: Short pause" or numeric</li>
              <li>• Boolean fields: is_public (Yes/true), admin_created (checked/Yes/true)</li>
              <li>• Tags should be comma-separated</li>
              <li>• Maximum file size: 10MB</li>
              <li>• <strong>Note:</strong> Upload type selection doesn't affect processing - all data types are handled automatically</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
