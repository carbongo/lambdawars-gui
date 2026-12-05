import { ThemeSwitcher } from './dev/ThemeSwitcher'
import { HomeScreen } from './features/home/HomeScreen'
import { useTheme } from './theme/useTheme'

export function App() {
  const [theme, setTheme] = useTheme()

  return (
    <>
      <HomeScreen />
      <ThemeSwitcher value={theme} onChange={setTheme} />
    </>
  )
}
