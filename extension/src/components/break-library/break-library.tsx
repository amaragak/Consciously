import { useState, useEffect } from "react"
import { X, ChevronLeft, ChevronRight, Volume2, Video } from "lucide-react"
import { getAuthenticatedClient } from "../../lib/supabase"

export interface Break {
  id: string
  title: string
  duration: number
  description: string
  short_description?: string
  break_type: string
  category?: string
  tags?: string[]
  audio_url?: string
  video_url?: string
  media_type?: string
  energy_goal?: string
  mental_state?: string
  environment?: string
  sensory_preference?: string
}

interface BreakLibraryProps {
  isOpen: boolean
  onToggle: () => void
  onBreakSelect: (breakItem: Break) => void
  selectedBreak: Break | null
  shouldCollapse: boolean
}

const BREAK_TYPES = ['All', 'Mindfulness', 'Creative', 'Reset', 'Physical']
const ITEMS_PER_PAGE = 8

export default function BreakLibrary({ isOpen, onToggle, onBreakSelect, selectedBreak, shouldCollapse }: BreakLibraryProps) {
  const [breaks, setBreaks] = useState<Break[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Calculate pagination
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE

  // Fetch breaks from Supabase with pagination
  const fetchBreaks = async (breakType = 'All', page = 1) => {
    setLoading(true)
    
    try {
      const authClient = await getAuthenticatedClient()
      
      if (!authClient) {
        console.error('No authenticated session found')
        return
      }

      let query = authClient
        .from('breaks')
        .select('id, title, duration, description, short_description, break_type, category, tags, audio_url, video_url, media_type, energy_goal, mental_state, environment, sensory_preference, created_at, is_public', { count: 'exact' })
        .eq('is_public', true)
        .order('created_at', { ascending: false })

      // Apply break type filter
      if (breakType && breakType !== 'All') {
        query = query.eq('break_type', breakType)
      }

      // Apply pagination
      const from = (page - 1) * ITEMS_PER_PAGE
      const to = from + ITEMS_PER_PAGE - 1
      query = query.range(from, to)

      const { data, error, count } = await query

      if (error) {
        console.error('Error fetching breaks:', error)
        return
      }

      setBreaks(data || [])
      setTotalCount(count || 0)
    } catch (err) {
      console.error('Error fetching breaks:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      fetchBreaks(selectedFilter, currentPage)
    }
  }, [isOpen, selectedFilter, currentPage])

  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter)
    setCurrentPage(1) // Reset to first page when filter changes
  }

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const getBreakTypeColor = (type: string) => {
    const colors = {
      'Mindfulness': 'bg-green-500',
      'Creative': 'bg-purple-500',
      'Reset': 'bg-blue-500',
      'Physical': 'bg-orange-500'
    }
    return colors[type as keyof typeof colors] || 'bg-gray-500'
  }

  const getFilterButtonColor = (type: string) => {
    const colors = {
      'All': 'bg-gray-500',
      'Mindfulness': 'bg-green-500',
      'Creative': 'bg-purple-500',
      'Reset': 'bg-blue-500',
      'Physical': 'bg-orange-500'
    }
    return colors[type as keyof typeof colors] || 'bg-gray-500'
  }

  return (
    <div className={`fixed left-0 top-1/2 transform -translate-y-1/2 z-30 transition-transform duration-500 ease-in-out ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    } ${shouldCollapse ? 'scale-75 opacity-50' : ''}`}>
      <div className="w-80">
        <div className="bg-white rounded-r-3xl p-6 shadow-2xl relative max-h-[80vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Break Library</h2>
            <button
              onClick={onToggle}
              className="bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2 mb-6">
            {BREAK_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => handleFilterChange(type)}
                className={`
                  px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 text-white
                  ${selectedFilter === type 
                    ? `${getFilterButtonColor(type)} scale-105 shadow-md` 
                    : 'bg-gray-300 hover:bg-gray-400'
                  }
                `}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Breaks Grid */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="text-center py-8">
                <div className="text-gray-500">Loading breaks...</div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 mb-4">
                {breaks.map((breakItem) => (
                  <div
                    key={breakItem.id}
                    onClick={() => onBreakSelect(breakItem)}
                    className={`
                      ${getBreakTypeColor(breakItem.break_type)} 
                      rounded-xl p-4 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg
                      flex flex-col items-center justify-center text-center h-24 relative
                      ${selectedBreak?.id === breakItem.id ? 'ring-4 ring-white ring-opacity-50 scale-105' : ''}
                    `}
                  >
                    {/* Media type indicators */}
                    <div className="absolute top-2 right-2 flex gap-1">
                      {breakItem.audio_url && (
                        <Volume2 className="w-3 h-3 text-white/80" />
                      )}
                      {breakItem.video_url && (
                        <Video className="w-3 h-3 text-white/80" />
                      )}
                    </div>
                    
                    <h3 className="text-white font-semibold text-sm leading-tight mb-1">
                      {breakItem.title}
                    </h3>
                    
                    {/* Duration indicator */}
                    <div className="text-white/80 text-xs">
                      {Math.floor(breakItem.duration / 60)}:{(breakItem.duration % 60).toString().padStart(2, '0')}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!loading && breaks.length === 0 && (
              <div className="text-center py-8">
                <div className="text-gray-500">No breaks found for {selectedFilter}</div>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-500">
                Page {currentPage} of {totalPages} ({totalCount} total)
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`
                    p-2 rounded-lg transition-colors
                    ${currentPage === 1 
                      ? 'text-gray-300 cursor-not-allowed' 
                      : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                {/* Page numbers */}
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`
                        w-8 h-8 rounded-lg text-sm font-medium transition-colors
                        ${currentPage === pageNum
                          ? 'bg-blue-500 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                        }
                      `}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`
                    p-2 rounded-lg transition-colors
                    ${currentPage === totalPages 
                      ? 'text-gray-300 cursor-not-allowed' 
                      : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
