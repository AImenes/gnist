import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from '../components/L'
import { WaveAudio } from '../components/WaveAudio'
import { usePageHead } from '../seo/usePageHead'
import { useT } from '../i18n'
import { Epicycles, usePlayback } from '../viz/Epicycles'
import { fourierTerms } from '../lib/fourier'

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={diagonal ? 'M5 19 19 5M6 5h13v13' : 'M3 12h17m-7-7 7 7-7 7'} />
    </svg>
  )
}

function FourierDemo() {
  const { t } = useT()
  const [count, setCount] = useState(5)
  const [running, toggle] = usePlayback()
  const terms = useMemo(() => fourierTerms('square', count), [count])
  const playLabel = t(running ? 'common.pause' : 'common.play')
  return (
    <section className="demo" aria-label={t('fourier.short')}>
      <div className="demo-top">
        <Link to="/signals/fourier" state={{ count }} className="demo-title">
          <svg width="25" height="22" viewBox="0 0 25 22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M1 11Q7 -6 12.5 11T24 11" />
          </svg>
          {t('fourier.short')} <Arrow diagonal />
        </Link>
        <WaveAudio terms={terms} />
        <button type="button" className="btn icon-btn" onClick={toggle} aria-label={playLabel} title={playLabel}>
          <svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={running ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M3 1v14l11-7z'} />
          </svg>
        </button>
      </div>
      <Epicycles terms={terms} kind="square" omega={2} running={running} />
      <label className="demo-slider">
        {t('fourier.harmonics')}
        <input type="range" min={1} max={15} value={count} style={{ '--fill': (count - 1) / 14 * 100 + '%' } as CSSProperties}
          onChange={(event) => setCount(event.target.valueAsNumber)} />
        <span aria-hidden="true">{count}</span>
      </label>
    </section>
  )
}

export function Home() {
  const { t } = useT()
  usePageHead('/', [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Gnist',
      url: 'https://gnist.tools',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' },
      inLanguage: ['nb', 'en'],
    },
  ])
  const tracks = [
    { path: '/circuits', id: 'circuits', title: t('nav.circuits'), sub: t('home.circuits.sub') },
    { path: '/signals', id: 'signals', title: t('nav.signals'), sub: t('home.signals.sub') },
    { path: '/circuits/learn', id: 'theory', title: t('circuits.title'), sub: t('home.theory.sub') },
  ]
  return (
    <>
      <section className="hero">
        <div className="intro">
          <h1>{t('home.hero.a')} <em>{t('home.hero.b')}</em></h1>
          <p>{t('home.hero.sub')}</p>
          <div className="hero-actions">
            <Link className="btn primary" to="/circuits">{t('home.start')} <Arrow /></Link>
            <a className="btn" href="https://www.youtube.com/@GnistTools" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 18" width="21" height="18" aria-hidden="true">
                <rect x="0" y="1" width="24" height="16" rx="5" fill="#ff4343" />
                <path d="M10 5.5v7l6-3.5z" fill="white" />
              </svg>
              {t('home.watch')}
            </a>
          </div>
        </div>
        <FourierDemo />
      </section>
      <section aria-labelledby="explore">
        <h2 id="explore">{t('home.pick')}</h2>
        <div className="tracks">
          {tracks.map(({ path, id, title, sub }) => (
            <Link key={id} to={path} className={'track ' + id}>
              <div className="track-art" aria-hidden="true" />
              <h3>{title} <Arrow /></h3>
              <p>{sub}</p>
            </Link>
          ))}
        </div>
      </section>
      <a className="sudokui" href="https://sudokui.app/" target="_blank" rel="noopener noreferrer">
        <img src="/sudokui.svg" width="139" height="34" alt="sudokUI" />
        <span>{t('home.sudokui')}</span>
        <strong>sudokui.app <Arrow diagonal /></strong>
      </a>
    </>
  )
}
