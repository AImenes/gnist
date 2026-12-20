import type { ReactNode } from 'react'
import { useMatch } from 'react-router-dom'
import { Link, NavLink } from './L'
import { useT } from '../i18n'

const repo = 'https://github.com/AImenes/gnist'

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('gnist.theme', next)
  } catch {
    /* The theme still works when storage is disabled. */
  }
}

export function Layout({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useT()
  const inTheory = useMatch('/:lang/circuits/:topic')

  return (
    <div className="site">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand" aria-label="Gnist">
            <img src="/spark.svg" alt="" width="42" height="42" />
            <span className="brand-name">{t('app.name')}</span>
          </Link>
          <nav className="nav" aria-label={t('nav.main')}>
            <NavLink to="/" end>{t('nav.home')}</NavLink>
            <NavLink to="/circuits" end>
              {t('nav.circuits')}
            </NavLink>
            <NavLink to="/signals">{t('nav.signals')}</NavLink>
            <NavLink to="/circuits/learn" className={inTheory ? 'active' : undefined}>{t('nav.learn')}</NavLink>
          </nav>
          <div className="header-right">
            <div className="seg lang-toggle" role="group" aria-label={t('nav.lang')}>
              <button className={lang === 'nb' ? 'active' : ''} onClick={() => setLang('nb')} aria-pressed={lang === 'nb'}>
                NO
              </button>
              <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>
                EN
              </button>
            </div>
            <button className="btn icon-btn theme-btn" aria-label={t('nav.theme')} title={t('nav.theme')} onClick={toggleTheme}>
              <svg className="ic-sun" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <circle cx="12" cy="12" r="4" fill="currentColor" />
                <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
                </g>
              </svg>
              <svg className="ic-moon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <main className="main">{children}</main>
      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-left">
            <img src="/spark.svg" alt="" width="22" height="22" /> gnist.tools
          </span>
          <span>{t('footer.note')}</span>
          <a href={repo}>GitHub ↗</a>
          <a href="https://www.youtube.com/@GnistTools">YouTube ↗</a>
          <span className="footer-right">
            <a href={`${repo}/tree/${encodeURIComponent(__GIT_TAG__)}`}>{__GIT_TAG__}</a>
            {__GIT_COMMIT__ && (
              <> · <a href={`${repo}/commit/${__GIT_COMMIT__}`} title={__GIT_COMMIT__}>{__GIT_COMMIT__.slice(0, 7)}</a></>
            )}
          </span>
        </div>
      </footer>
    </div>
  )
}
