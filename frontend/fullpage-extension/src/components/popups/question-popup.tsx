import { useEffect, useState } from "react"
import { X } from "lucide-react"

interface QuestionPopupProps {
  isOpen: boolean
  onClose: () => void
  question: string
  options: Array<{ value: string | number; label: string }>
  onSelect: (value: string | number) => void
  title?: string
}

export default function QuestionPopup({
  isOpen,
  onClose,
  question,
  options,
  onSelect,
  title = "Quick Check-in",
}: QuestionPopupProps) {
  const [selectedValue, setSelectedValue] = useState<string | number | null>(null)

  const handleSelect = (value: string | number) => {
    setSelectedValue(value)
    setTimeout(() => {
      onSelect(value)
      setSelectedValue(null)
    }, 200)
  }


  // Break library state
  const [showEnergyPopup, setShowEnergyPopup] = useState(false);
  const [energyPromptType, setEnergyPromptType] = useState<"start" | "end">("start");
  const [energyCallback, setEnergyCallback] = useState<((energy: number) => void) | null>(null);

  // Persistent break goal state
  const [breakGoal, setBreakGoal] = useState(90); // Default 90 minutes
  const [breakGoalLoaded, setBreakGoalLoaded] = useState(false);

  // Load break goal from localStorage on mount
  useEffect(() => {
    const savedBreakGoal = localStorage.getItem('conciously_breakGoal');
    if (savedBreakGoal) {
      setBreakGoal(parseInt(savedBreakGoal)); // treat as minutes
    }
    setBreakGoalLoaded(true);
  }, []);

  // Save break goal to localStorage when it changes
  useEffect(() => {
    if (breakGoalLoaded) {
      localStorage.setItem('conciously_breakGoal', breakGoal.toString());
    }
  }, [breakGoal, breakGoalLoaded]);

  const handleEnergySelect = (energy: string | number) => {
    if (energyCallback) {
      energyCallback(typeof energy === 'string' ? parseInt(energy) : energy);
    }
  };

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 shadow-2xl w-96 border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center mb-8">
          <p className="text-lg text-gray-700 mb-6">{question}</p>

          <div className="grid grid-cols-5 gap-3">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleSelect(option.value)}
                className={`w-12 h-12 rounded-full border-2 transition-all duration-200 flex items-center justify-center font-semibold ${
                  selectedValue === option.value
                    ? "bg-teal-500 border-teal-500 text-white scale-110"
                    : "border-gray-300 text-gray-700 hover:border-teal-400 hover:bg-teal-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-500">Select a number to continue</p>
        </div>
      </div>
    </div>
  )
}
