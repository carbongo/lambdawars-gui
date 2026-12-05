import bg1 from '../../assets/bg/bg1.jpg'
import bg2 from '../../assets/bg/bg2.jpg'
import bg3 from '../../assets/bg/bg3.jpg'
import bg4 from '../../assets/bg/bg4.jpg'
import { KeyArt } from '../../components/layout/KeyArt'
import { TopBar } from '../../components/layout/TopBar'
import { chat, discord, friends, lastGame, liveStats, modes, news, player } from '../../data/mock'
import { Social } from '../social/Social'
import { ContinueCard } from './ContinueCard'
import { LiveActivity } from './LiveActivity'
import { NewsCard } from './NewsCard'
import { PlayButton } from './PlayButton'
import styles from './HomeScreen.module.css'

export function HomeScreen() {
  return (
    <div className={styles.screen}>
      <KeyArt images={[bg4, bg2, bg3, bg1]} />
      <TopBar player={player} />
      <main className={styles.main}>
        <section className={styles.hero}>
          <PlayButton modes={modes} />
          <LiveActivity stats={liveStats} />
        </section>
        <div className={styles.bottom}>
          <ContinueCard game={lastGame} />
          <NewsCard items={news} />
        </div>
      </main>
      <Social playerName={player.name} friends={friends} chat={chat} discord={discord} />
    </div>
  )
}
