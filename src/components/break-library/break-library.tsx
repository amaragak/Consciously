import { X } from "lucide-react"

interface BreakLibraryProps {
  isOpen: boolean
  onToggle: () => void
  onBreakSelect: (breakItem: any) => void
  selectedBreak: any
  shouldCollapse: boolean
}

export default function BreakLibrary({ isOpen, onToggle, onBreakSelect, selectedBreak, shouldCollapse }: BreakLibraryProps) {
  const breakActivities = [
    { name: "Stretching", bgColor: "bg-yellow-100", textColor: "text-gray-800", duration: 5 },
    { name: "Mindfulness", bgColor: "bg-green-100", textColor: "text-gray-800", duration: 10 },
    { name: "Journaling", bgColor: "bg-blue-100", textColor: "text-gray-800", duration: 15 },
    { name: "Deep Breathing", bgColor: "bg-purple-100", textColor: "text-gray-800", duration: 5 },
    { name: "Quick Walk", bgColor: "bg-orange-100", textColor: "text-gray-800", duration: 10 },
    { name: "Meditation", bgColor: "bg-blue-200", textColor: "text-gray-800", duration: 15 },
    { name: "Power Nap", bgColor: "bg-gray-100", textColor: "text-gray-800", duration: 20 },
    { name: "Creative Writing", bgColor: "bg-pink-100", textColor: "text-gray-800", duration: 15 }
  ]

  const handleBreakSelect = (activity: any) => {
    onBreakSelect(activity)
  }

  return (
    <div className={`fixed left-0 top-1/2 transform -translate-y-1/2 z-30 transition-transform duration-500 ease-in-out font-['Poppins'] ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <div className="w-80">
        <div className="bg-white rounded-r-3xl p-6 shadow-2xl relative">
          <div className="relative mb-6">
            <h1 className="text-2xl font-bold text-gray-900 text-center font-['Poppins']">Break Library</h1>
            <div 
              className="absolute top-0 right-0 bg-gray-100 rounded-full w-7 h-7 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
              onClick={onToggle}
            >
              <X className="w-4 h-4 text-gray-600" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {breakActivities.map((activity, index) => (
              <div
                key={index}
                onClick={() => handleBreakSelect(activity)}
                className={`${activity.bgColor} ${activity.textColor} h-20 rounded-2xl shadow-inner transition-transform hover:scale-105 cursor-pointer flex items-center justify-center ${
                  selectedBreak?.name === activity.name ? 'ring-2 ring-blue-500 ring-offset-2' : ''
                }`}
              >
                <div className="text-base font-medium text-center font-['Poppins']">
                  {activity.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
