import Portfolio from './Portfolio'
import BeyondTheCode from './sections/BeyondTheCode'
import ProjectPreview from './sections/ProjectPreview'
import SocialIcon from './ui/SocialIcon'
import { education, experience, links } from '../lib/profile'

import { useFormatter, useTranslations } from 'next-intl'

export default function LocalizedPage() {
  const t = useTranslations()
  const format = useFormatter()
  const date = (value: string) =>
    value.length === 4
      ? value
      : format.dateTime(new Date(`${value}-01T00:00:00Z`), {
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        })
  const period = (start: string, end: string | null) =>
    `${date(start)} – ${end ? date(end) : t('profile.present')}`
  return (
    <Portfolio>
      <section
        id="work"
        className="section selected-work"
        tabIndex={-1}
        aria-labelledby="work-heading"
      >
        <div className="work-heading" data-reveal>
          <h2 id="work-heading">{t('work.heading')}</h2>
          <a
            className="textlink external"
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('work.more')}
          </a>
        </div>
        <article className="project-case" aria-labelledby="otamaroll-heading">
          <div className="project-heading" data-reveal>
            <div>
              <h3 id="otamaroll-heading">Otamaroll</h3>
              <p>{t('work.subtitle')}</p>
            </div>
            <div className="project-actions">
              <a
                className="action external"
                href={links.otamaroll}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('work.try')}
              </a>
              <a
                className="textlink external"
                href={links.otamarollSource}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('work.source')}
              </a>
            </div>
          </div>
          <div className="project-shell">
            <ProjectPreview />
            <div className="project-copy" data-reveal>
              <p className="project-lead">{t('work.lead')}</p>
              <p>{t('work.description')}</p>
              <div className="project-technical">
                <h4>{t('work.technical')}</h4>
                <ul>
                  {(['render', 'pitch', 'editing'] as const).map((feature) => (
                    <li key={feature}>
                      <strong>{t(`work.features.${feature}.title`)}</strong>
                      <span>{t(`work.features.${feature}.description`)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="project-stack" data-reveal>
            <span>{t('work.built')}</span>
            <ul aria-label={t('work.technologies')}>
              <li>React</li>
              <li>TypeScript</li>
              <li>PixiJS</li>
              <li>Tone.js</li>
              <li>Zustand</li>
            </ul>
          </div>
        </article>
      </section>
      <section id="experience" className="section career" tabIndex={-1}>
        <div className="section-head" data-reveal>
          <h2>{t('career.heading')}</h2>
          <p>{t('career.intro')}</p>
        </div>
        <div className="career-list">
          {experience.map((job) => (
            <article key={job.company} className="job" data-reveal>
              <div className="company">
                {job.company}
                <span>{period(job.start, job.end)}</span>
              </div>
              <div>
                {job.roles.map((role) => (
                  <div className="position" key={role.description}>
                    <h3>{t(`profile.roles.${role.title}`)}</h3>
                    <p className="date">{period(role.start, role.end)}</p>
                    <p>{t(`profile.jobs.${role.description}`)}</p>
                    <ul className="technologies">
                      {role.tech.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section
        className="section career education"
        aria-labelledby="education-heading"
      >
        <div className="section-head" data-reveal>
          <h2 id="education-heading">{t('career.education')}</h2>
        </div>
        <div className="career-list">
          {education.map((item) => (
            <article className="job" key={item.title} data-reveal>
              <div className="company">
                {item.school}
                <span>{item.period}</span>
              </div>
              <div className="position">
                <h3>
                  {item.title === 'CS50x'
                    ? item.title
                    : t(`profile.education.${item.title}`)}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </section>
      <BeyondTheCode />
      <section
        id="contact"
        className="contact"
        tabIndex={-1}
        aria-labelledby="contact-heading"
      >
        <div className="contact-copy" data-reveal>
          <h2 id="contact-heading">{t('contact.heading')}</h2>
        </div>
        <ul className="contact-channels" data-reveal>
          <li>
            <a href={links.github} target="_blank" rel="noopener noreferrer">
              <span className="contact-platform">
                <SocialIcon brand="github" />
                GitHub
              </span>
              <span className="contact-handle">@jonathanpauluze</span>
              <span className="contact-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
          <li>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
              <span className="contact-platform">
                <SocialIcon brand="linkedin" />
                LinkedIn
              </span>
              <span className="contact-handle">/in/jonathanpauluze</span>
              <span className="contact-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        </ul>
      </section>
    </Portfolio>
  )
}
