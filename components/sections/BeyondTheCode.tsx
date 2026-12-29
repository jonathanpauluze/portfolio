'use client'

import PadScene from '../artwork/PadScene'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  Headphones,
  Sunset,
  Music,
  Heart,
  Layers,
  Award,
  Smile,
  Film,
  Star,
} from 'react-feather'

const pads = [
  Headphones,
  Sunset,
  Music,
  Heart,
  Layers,
  Award,
  Smile,
  Film,
  Star,
]
type Pad = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export default function BeyondTheCode() {
  const t = useTranslations('about')
  const [selected, select] = useState<Pad>(0)
  return (
    <section
      id="about"
      className="section sampler"
      tabIndex={-1}
      aria-labelledby="about-heading"
    >
      <div className="section-head" data-reveal>
        <h2 id="about-heading">{t('heading')}</h2>
        <p id="pad-hint">{t('hint')}</p>
      </div>
      <div className="sampler-body" data-reveal>
        <div className="sampler-readout" aria-live="polite" aria-atomic="true">
          <div className="pad-display">
            <PadScene pad={selected} />
          </div>
          <div className="sample-stories">
            {pads.map((_, index) => (
              <div key={index} aria-hidden={index !== selected}>
                <h3>{t(`pads.${index as Pad}.title`)}</h3>
                <p>{t(`pads.${index as Pad}.story`)}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="sample-pads" role="group" aria-labelledby="pad-hint">
          {pads.map((Icon, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={selected === index}
              onClick={() => select(index as Pad)}
            >
              <Icon size={22} aria-hidden="true" />
              {t(`pads.${index as Pad}.label`)}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
