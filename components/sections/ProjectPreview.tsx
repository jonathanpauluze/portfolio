'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Play, Square, VolumeX } from 'react-feather'

const directory = '/projects/otamaroll'

/** The recording and still are from the Otamaroll repository, not a mock UI. */
export default function ProjectPreview() {
  const t = useTranslations('work')
  const [playing, setPlaying] = useState(false)
  const figureRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const figure = figureRef.current
    const stop = () => {
      if (document.hidden) setPlaying(false)
    }
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              if (!entry.isIntersecting) setPlaying(false)
            },
            { threshold: 0 },
          )
        : null

    if (figure) observer?.observe(figure)
    document.addEventListener('visibilitychange', stop)
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', stop)
    }
  }, [])

  return (
    <figure className="project-recording" ref={figureRef} data-reveal="media">
      <div className="recording-stage">
        <Image
          src={`${directory}/${playing ? 'demo.gif' : 'poster.png'}`}
          width={960}
          height={540}
          unoptimized
          alt={t('previewAlt')}
          className="recording-image"
        />
      </div>
      <figcaption className="recording-caption">
        <button
          type="button"
          className="recording-play"
          onClick={() => setPlaying((value) => !value)}
        >
          {playing ? (
            <Square size={15} aria-hidden="true" />
          ) : (
            <Play size={15} aria-hidden="true" />
          )}
          {t(playing ? 'previewStop' : 'previewPlay')}
        </button>
        <span>
          <VolumeX size={15} aria-hidden="true" /> {t('previewCaption')}
        </span>
      </figcaption>
    </figure>
  )
}
