'use client'

import { type MouseEvent, useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Pattern, patterns, patternKeys } from '../../lib/artwork'
import { links } from '../../lib/profile'
import Otamatone from './Otamatone'

export type CommandAction =
  | 'work'
  | 'experience'
  | 'about'
  | 'contact'
  | 'art'
  | 'motion'
  | 'theme'
  | 'egg'
  | 'pattern'
  | 'external'
type Command = {
  name: string
  command: string
  action: CommandAction
  pattern?: Pattern
  url?: string
}
interface Props {
  open: boolean
  onDismiss: () => void
  onCommand: (command: Command) => void
}

export default function CommandPalette({ open, onDismiss, onCommand }: Props) {
  const t = useTranslations('commands')
  const eggCopy = useTranslations('egg')
  const commands: Command[] = [
    { name: t('names.projects'), command: '/projects', action: 'work' },
    {
      name: t('names.experience'),
      command: '/experience',
      action: 'experience',
    },
    { name: t('names.about'), command: '/about', action: 'about' },
    { name: t('names.contact'), command: '/contact', action: 'contact' },
    {
      name: t('names.github'),
      command: '/github',
      action: 'external',
      url: links.github,
    },
    {
      name: t('names.linkedin'),
      command: '/linkedin',
      action: 'external',
      url: links.linkedin,
    },
    { name: t('names.theme'), command: '/theme', action: 'theme' },
    { name: t('names.art'), command: '/art', action: 'art' },
    ...patternKeys.map(
      (pattern): Command => ({
        name: `${t('names.pattern')}: ${patterns[pattern].title}`,
        command: `/pattern ${pattern}`,
        action: 'pattern',
        pattern,
      }),
    ),
    { name: t('names.motion'), command: '/motion', action: 'motion' },
  ]
  const egg: Command = {
    name: t('names.egg'),
    command: '/otamatone',
    action: 'egg',
  }
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [instrument, setInstrument] = useState(false)
  const normalized = query.trim().toLowerCase()
  const choices =
    normalized === '/otamatone'
      ? [egg]
      : commands.filter((c) =>
          `${c.name} ${c.command}`.toLowerCase().includes(normalized),
        )
  useEffect(() => {
    const element = dialog.current
    if (open && element && !element.open) {
      returnFocus.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      setQuery('')
      setIndex(0)
      setInstrument(false)
      element.showModal()
      input.current?.focus()
    }
    if (!open && element?.open) element.close()
  }, [open])
  function close(restore = true) {
    dialog.current?.close()
    setInstrument(false)
    onDismiss()
    if (restore) returnFocus.current?.focus({ preventScroll: true })
  }
  function execute(command: Command) {
    if (command.action === 'egg') {
      setInstrument(true)
      return
    }
    const navigation = [
      'work',
      'experience',
      'about',
      'contact',
      'art',
      'pattern',
    ].includes(command.action)
    close(!navigation)
    onCommand(command)
  }
  function handleOptionClick(event: MouseEvent<HTMLDivElement>) {
    const choice = choices[Number(event.currentTarget.dataset.index)]
    if (choice) execute(choice)
  }
  useEffect(() => {
    document
      .getElementById(`command-${index}`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [index])
  return (
    <dialog
      ref={dialog}
      className={`overlay ${instrument ? 'egg-dialog' : 'command-dialog'}`}
      aria-label={instrument ? eggCopy('label') : t('title')}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      {instrument ? (
        <>
          <div className="egg-head">
            <div>
              <h2>Otamatone</h2>
              <p>{eggCopy('subtitle')}</p>
            </div>
            <button
              className="overlay-close"
              type="button"
              onClick={() => close()}
              autoFocus
            >
              {eggCopy('close')}
            </button>
          </div>
          <Otamatone />
          <p className="egg-footer">{eggCopy('footer')}</p>
        </>
      ) : (
        <>
          <div className="command-top">
            <span aria-hidden="true">⌕</span>
            <input
              ref={input}
              type="text"
              placeholder={t('placeholder')}
              aria-label={t('search')}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls="command-results"
              aria-activedescendant={
                choices.length ? `command-${index}` : undefined
              }
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setIndex(0)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  if (choices.length)
                    setIndex(
                      (index +
                        (event.key === 'ArrowDown' ? 1 : -1) +
                        choices.length) %
                        choices.length,
                    )
                } else if (event.key === 'Enter' && choices[index]) {
                  event.preventDefault()
                  execute(choices[index])
                }
              }}
            />
            <button
              className="overlay-close"
              type="button"
              onClick={() => close()}
            >
              Esc
            </button>
          </div>
          <div
            className="command-results"
            id="command-results"
            role="listbox"
            aria-label={t('available')}
          >
            {choices.length ? (
              choices.map((item, i) => (
                <div
                  key={item.command}
                  id={`command-${i}`}
                  role="option"
                  aria-selected={index === i}
                  className="command-option"
                  onMouseEnter={() => setIndex(i)}
                  onMouseDown={(event) => event.preventDefault()}
                  data-index={i}
                  onClick={handleOptionClick}
                >
                  <span>{item.name}</span>
                  <code>{item.command}</code>
                </div>
              ))
            ) : (
              <p className="command-empty">{t('empty')}</p>
            )}
          </div>
          <div className="command-footer">
            <span>{t('navigate')}</span>
            <span>{t('close')}</span>
          </div>
        </>
      )}
    </dialog>
  )
}
