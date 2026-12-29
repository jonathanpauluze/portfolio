export const links = {
  github: 'https://github.com/jonathanpauluze',
  linkedin: 'https://www.linkedin.com/in/jonathanpauluze/',
  otamaroll: 'https://otamaroll.jonathanpauluze.dev/',
  otamarollSource: 'https://github.com/jonathanpauluze/otamaroll',
  resume: '/jonathanpauluze_resume.pdf',
}

export const experience = [
  {
    company: 'Planne',
    start: '2025-08',
    end: null,
    roles: [
      {
        title: 'developer',
        start: '2025-08',
        end: null,
        description: 'planne',
        tech: ['React', 'TypeScript', 'Vue.js', 'Laravel', 'Blade'],
      },
    ],
  },
  {
    company: 'Conexa Saúde',
    start: '2021-05',
    end: '2025-05',
    roles: [
      {
        title: 'developer',
        start: '2022-01',
        end: '2025-05',
        description: 'conexa',
        tech: ['React', 'TypeScript', 'Angular', 'Design systems'],
      },
      {
        title: 'junior',
        start: '2021-05',
        end: '2022-01',
        description: 'conexaJunior',
        tech: ['React', 'TypeScript', 'Vue 2', 'JSP'],
      },
    ],
  },
  {
    company: 'Agência N1',
    start: '2019',
    end: '2021',
    roles: [
      {
        title: 'junior',
        start: '2019',
        end: '2021',
        description: 'n1',
        tech: ['VTEX', 'VTEX IO'],
      },
    ],
  },
] as const

export const education = [
  { title: 'software', school: 'PUC Minas', period: '2025–2026' },
  { title: 'systems', school: 'Estácio de Sá', period: '2020–2022' },
  { title: 'CS50x', school: 'Harvard University', period: '2021' },
] as const

export const technology = [
  'TypeScript',
  'React',
  'Next.js',
  'Vue.js',
  'Angular',
  'Laravel',
]
