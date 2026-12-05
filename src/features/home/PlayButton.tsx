import styles from './PlayButton.module.css'

type PlayButtonProps = { modes: string[]; onClick?: () => void }

export function PlayButton({ modes, onClick }: PlayButtonProps) {
  return (
    <div className={styles.frame}>
      <span className={styles.glow} aria-hidden />
      <button type="button" className={styles.play} onClick={onClick}>
        <span className={styles.label}>Play</span>
        <span className={styles.modes}>{modes.join('  ·  ')}</span>
      </button>
    </div>
  )
}
