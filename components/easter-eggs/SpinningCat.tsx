import { useEffect, useRef, type RefObject } from 'react'
import { useTranslations } from 'next-intl'

export default function SpinningCat({
  audio,
}: {
  audio: RefObject<HTMLAudioElement | null>
}) {
  const lights = useRef<HTMLCanvasElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const t = useTranslations('commands')
  useEffect(() => {
    const target = canvas.current
    const beat = audio.current
    const stage = lights.current
    if (!target || !beat || !stage) return
    const controller = new AbortController()
    let dispose: (() => void) | undefined
    import('./oiiaScene')
      .then(async ({ mountCat }) => {
        if (controller.signal.aborted) return
        dispose = await mountCat(target, stage, beat, controller.signal)
        if (dispose) target.classList.add('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) target.classList.remove('ready')
      })
    return () => {
      controller.abort()
      dispose?.()
    }
  }, [audio])
  return (
    <>
      <canvas
        ref={lights}
        className="oiia-lights"
        width={480}
        height={360}
        aria-hidden="true"
      />
      <canvas
        width={960}
        height={960}
        ref={canvas}
        className="oiia"
        aria-hidden="true"
      />
      <footer className="oiia-credit">
        <a href="https://skfb.ly/pyYNA" target="_blank" rel="noreferrer">
          Oiiaioooooiai Cat!!!!!
        </a>{' '}
        · HUH ·{' '}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY 4.0
        </a>{' '}
        · {t('adaptation')}
        <br />
        <a
          href="https://www.youtube.com/watch?v=IxX_QHay02M"
          target="_blank"
          rel="noreferrer"
        >
          W&amp;W · OIIA OIIA (Spinning Cat)
        </a>
      </footer>
    </>
  )
}
