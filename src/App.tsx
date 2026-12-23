import { tracks } from './data/music'
import { Frame } from './features/menu/Frame'
import { usePath } from './features/menu/open'
import { Shell } from './features/menu/Shell'
import { useArrowNavigation } from './hooks/useArrowNavigation'
import { useIdle } from './hooks/useIdle'
import { useMusic } from './hooks/useMusic'
import { usePageActive } from './hooks/usePageActive'
import { useUiSounds } from './hooks/useUiSounds'

export function App() {
  const path = usePath()
  const active = usePageActive()
  const track = useMusic(tracks, active && !/^(loading|game)\b/.test(path))
  useArrowNavigation()
  useUiSounds()
  useIdle(active)

  return (
    <Frame>
      <Shell path={path} playing={active} track={track ?? undefined} />
    </Frame>
  )
}
