import { ThemeProvider } from "@/components/theme-provider"
import FocusScreen from "./focus-screen"

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="consciously-ui-theme">
      <FocusScreen />
    </ThemeProvider>
  )
}

export default App 