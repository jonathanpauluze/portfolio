'use client'

import { useRef } from 'react'
import { useTranslations } from 'next-intl'
import { X } from 'react-feather'

export default function Credits() {
  const dialog = useRef<HTMLDialogElement>(null)
  const t = useTranslations('credits')
  const close = useTranslations('egg')
  return (
    <>
      <button
        className="credits-link"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal()
          dialog.current?.scrollTo(0, 0)
        }}
      >
        {t('link')}
      </button>
      <dialog
        className="overlay credits-dialog"
        ref={dialog}
        aria-labelledby="credits-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div>
          <header>
            <h2 id="credits-title">{t('title')}</h2>
            <button
              className="overlay-close"
              aria-label={close('close')}
              onClick={() => dialog.current?.close()}
            >
              <X size={18} />
            </button>
          </header>
          <section>
            <h3>{t('art')}</h3>
            <p>
              <a href="https://www.loudersound.com/features/the-story-behind-every-avenged-sevenfold-album-cover-art">
                Deathbat · Avenged Sevenfold
              </a>
              <br />
              {t('deathbat')}
            </p>
            <p>
              <a href="https://www.celestegame.com/">Celeste</a> · Maddy
              Thorson, Noel Berry, Amora B., Pedro “Saint11” Medeiros
              <br />
              {t('celeste')}
            </p>
            <p>
              <a href="https://www.viz.com/jujutsu-kaisen">
                Jujutsu Kaisen · Satoru Gojo
              </a>
              <br />
              {t('gojo')}{' '}
              <a href="https://www.instagram.com/p/C_4uNkYPaLu/">@mattcomms</a>.
            </p>
            <p>
              {t('instruments')}
              <br />
              <a href="https://otamatone.jp/en/">Otamatone</a> · Maywa Denki
              &amp; Cube
              <br />
              <a href="https://bastl-instruments.com/">Kastle 2 Alchemist</a> ·
              Bastl Instruments
            </p>
          </section>
          <section>
            <h3>{t('music')}</h3>
            <p>
              <a href="https://www.youtube.com/watch?v=IxX_QHay02M">
                OIIA OIIA (Spinning Cat)
              </a>{' '}
              · W&amp;W
            </p>
            <p>
              <a href="https://skfb.ly/pyYNA">Oiiaioooooiai Cat!!!!!</a> · HUH ·{' '}
              <a href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
              <br />
              {t('model')}
            </p>
          </section>
          <section>
            <h3>{t('design')}</h3>
            <p>
              Figtree · The Figtree Project Authors ·{' '}
              <a href="/fonts/Figtree-OFL.txt">SIL OFL 1.1</a>
              <br />
              Feather · Cole Bemis · React Feather ·{' '}
              <a href="/licenses/react-feather.txt">Carmelo Pullara (MIT)</a>
              <br />
              Three.js ·{' '}
              <a href="/licenses/three.txt">Three.js authors (MIT)</a>
              <br />
              GitHub · GitHub, Inc. · LinkedIn · LinkedIn Corporation
            </p>
          </section>
          <p className="credits-note">{t('rights')}</p>
        </div>
      </dialog>
    </>
  )
}
