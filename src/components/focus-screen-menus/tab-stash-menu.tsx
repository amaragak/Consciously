import { Button } from "@/components/ui/button"
import { X, Archive } from "lucide-react"

interface TabStashMenuProps {
  isOpen: boolean
  onClose: () => void
}

export default function TabStashMenu({ isOpen, onClose }: TabStashMenuProps) {
  if (!isOpen) return null

  return (
    <div className="fixed top-20 left-6 w-80 bg-white rounded-2xl p-6 shadow-2xl z-40 border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900 flex items-center">
          <Archive className="w-6 h-6 mr-3" />
          Tab Stash
        </h3>
        <Button onClick={onClose} className="bg-transparent text-gray-600 hover:text-gray-900 rounded-full p-1">
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Archive className="w-8 h-8 text-amber-600" />
        </div>
        <p className="text-gray-600 mb-2">Stash your tabs for later</p>
        <p className="text-gray-600">so you can focus</p>
      </div>

      <div className="space-y-3">
        <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white rounded-lg px-6 py-3 text-base font-medium">
          Stash all tabs
        </Button>

        <div className="text-center">
          <p className="text-xs text-gray-500">Currently open: 8 tabs</p>
        </div>
      </div>
    </div>
  )
}
