'use client'

import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '../i18n/navigation'
import { Command, Moon, Sun } from 'react-feather'
import { makeSeed, Pattern, pickPattern } from '../lib/artwork'
import { links } from '../lib/profile'
import GenerativeArt from './artwork/GenerativeArt'
import CommandPalette, { CommandAction } from './CommandPalette'
import Credits from './ui/Credits'
import SocialIcon from './ui/SocialIcon'

export default function Portfolio({ children }: { children: ReactNode }) {
  const t = useTranslations()
  const locale = useLocale()
  const alternateLocale = locale === 'pt-BR' ? 'en' : 'pt-BR'
  const [pattern, setPattern] = useState<Pattern | null>(null)
  const [seed, setSeed] = useState(1)
  const [motion, setMotion] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [shortcut, setShortcut] = useState('Ctrl K')
  const nameRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => {
      if (reduced.matches) setMotion(false)
    }
    const onTheme = () => {
      if (!document.documentElement.dataset.theme)
        setTheme(dark.matches ? 'dark' : 'light')
    }
    reduced.addEventListener('change', onMotion)
    dark.addEventListener('change', onTheme)
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!document.querySelector('dialog[open]')) setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    const handleScroll = () => {
      const name = nameRef.current
      if (name) setExpanded(name.getBoundingClientRect().bottom < 72)
    }
    const frame = window.requestAnimationFrame(() => {
      let previousPattern: string | null = null
      let savedTheme: string | null = null
      try {
        savedTheme = localStorage.getItem('jp-theme')
      } catch {
        /* Unavailable storage. */
      }
      if (savedTheme === 'light' || savedTheme === 'dark') {
        document.documentElement.dataset.theme = savedTheme
      } else {
        savedTheme = null
      }
      setTheme(
        savedTheme === 'dark' || (!savedTheme && dark.matches)
          ? 'dark'
          : 'light',
      )
      try {
        previousPattern = sessionStorage.getItem('jp-last-art-pattern')
      } catch {
        /* Unavailable storage. */
      }
      const nextPattern = pickPattern(previousPattern)
      setPattern(nextPattern)
      try {
        sessionStorage.setItem('jp-last-art-pattern', nextPattern)
      } catch {
        /* Random selection still works without storage. */
      }
      setSeed(makeSeed())
      setMotion(!reduced.matches)
      setShortcut(/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K')
      handleScroll()
    })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    const revealElements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]'),
    )
    let observer: IntersectionObserver | undefined
    if ('IntersectionObserver' in window) {
      document.documentElement.classList.add('motion-ready')
      observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            const element = entry.target as HTMLElement
            if (entry.isIntersecting) element.classList.add('is-revealed')
            else {
              element.style.setProperty(
                '--reveal-offset',
                entry.boundingClientRect.bottom <= 0 ? '-16px' : '20px',
              )
              element.classList.remove('is-revealed')
            }
          }),
        { threshold: 0 },
      )
      revealElements.forEach((el) => observer?.observe(el))
    }
    return () => {
      window.cancelAnimationFrame(frame)
      observer?.disconnect()
      document.documentElement.classList.remove('motion-ready')
      reduced.removeEventListener('change', onMotion)
      dark.removeEventListener('change', onTheme)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])
  const changePattern = useCallback((value: Pattern) => {
    setPattern(value)
    try {
      sessionStorage.setItem('jp-last-art-pattern', value)
    } catch {
      /* Unavailable storage. */
    }
  }, [])
  const reseed = useCallback(() => setSeed(makeSeed()), [])
  const toggleMotion = useCallback(() => setMotion((value) => !value), [])
  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('jp-theme', next)
    } catch {
      /* Unavailable storage. */
    }
    setTheme(next)
  }
  function navigate(id: string) {
    const target = document.getElementById(id)
    if (!target) return
    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    })
    target.focus({ preventScroll: true })
  }
  function runCommand(command: {
    action: CommandAction
    pattern?: Pattern
    url?: string
  }) {
    if (command.action === 'external' && command.url) {
      window.open(command.url, '_blank', 'noopener,noreferrer')
      return
    }
    if (command.action === 'theme') toggleTheme()
    else if (command.action === 'motion') toggleMotion()
    else if (command.action === 'art' || command.action === 'pattern') {
      if (command.pattern) changePattern(command.pattern)
      else reseed()
      navigate('artwork')
      document
        .querySelector<HTMLCanvasElement>('.art-field')
        ?.focus({ preventScroll: true })
    } else navigate(command.action)
  }
  return (
    <div className="editorial" id="home">
      <a className="skip-link" href="#content">
        {t('nav.skip')}
      </a>
      <header className="site-header">
        <nav
          className={`site-nav wrap ${expanded ? 'brand-expanded' : ''}`}
          aria-label={t('nav.label')}
        >
          <a className="brand" href="#home" aria-label={t('nav.home')}>
            <span className="brand-short" aria-hidden="true">
              jp<span className="name-period">.</span>
            </span>
            <span className="brand-long" aria-hidden="true">
              Jonathan Pauluze
            </span>
          </a>
          <div className="navlinks">
            <a href="#work">{t('nav.work')}</a>
            <a href="#experience">{t('nav.experience')}</a>
            <a href="#about">{t('nav.about')}</a>
            <Link
              className="language-toggle"
              href="/"
              locale={alternateLocale}
              lang={alternateLocale}
              hrefLang={alternateLocale}
              aria-label={t('nav.language')}
              title={t('nav.language')}
            >
              {alternateLocale === 'en' ? 'EN' : 'PT'}
            </Link>
            <button
              className="theme-toggle"
              type="button"
              aria-label={t(
                theme === 'light' ? 'nav.darkMode' : 'nav.lightMode',
              )}
              onClick={toggleTheme}
            >
              {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
            </button>
            <button
              className="command-trigger"
              type="button"
              aria-haspopup="dialog"
              aria-label={t('nav.openCommands')}
              onClick={() => setPaletteOpen(true)}
            >
              <Command size={16} className="command-icon" />
              <span>{t('nav.commands')}</span>
              <kbd>{shortcut}</kbd>
            </button>
          </div>
        </nav>
      </header>
      <main className="wrap" id="content" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-name">
          <div className="hero-main" data-reveal="hero">
            <div className="identity-line">
              <div className="portrait">
                <Image
                  src="/jonathan.webp"
                  alt={t('hero.portrait')}
                  width={140}
                  height={140}
                  priority
                />
              </div>
              <div>
                <p className="location">{t('hero.location')}</p>
                <p className="profile-company">{t('hero.company')}</p>
              </div>
            </div>
            <h1 id="hero-name" ref={nameRef}>
              <span className="name-line">
                <span>Jonathan</span>
              </span>{' '}
              <span className="name-line">
                <span>
                  Pauluze<span className="name-period">.</span>
                </span>
              </span>
            </h1>
            <p className="role">{t('hero.role')}</p>
            <p className="intro">{t('hero.intro')}</p>
            <div className="actions">
              <a className="action" href="#work">
                {t('hero.explore')} ↓
              </a>
              <a className="textlink mobile-experience" href="#experience">
                {t('nav.experience')}
              </a>
            </div>
            <div className="links">
              <a
                className="external"
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SocialIcon brand="github" /> GitHub
              </a>
              <a
                className="external"
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SocialIcon brand="linkedin" /> LinkedIn
              </a>
            </div>
          </div>
          <GenerativeArt
            pattern={pattern}
            seed={seed}
            motion={motion}
            theme={theme}
            toggleMotion={toggleMotion}
          />
        </section>
        {children}
      </main>
      <footer className="footer wrap">
        <span>Jonathan Pauluze · {t('contact.country')}</span>
        <div className="footer-links">
          <Credits />
          <a href="#home">{t('contact.top')} ↑</a>
        </div>
      </footer>
      <CommandPalette
        open={paletteOpen}
        onDismiss={() => setPaletteOpen(false)}
        onCommand={runCommand}
      />
    </div>
  )
}
