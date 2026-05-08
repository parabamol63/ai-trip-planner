import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  Globe,
  LayoutPanelTop,
  Mic,
  MonitorSmartphone,
  MoonStar,
  PanelLeft,
  Plus,
  Search,
  Shield,
  Sparkles,
  Star,
  Video,
  Volume2,
  WandSparkles,
  X,
  Zap,
} from 'lucide-react'

const quickLinks = [
  { label: 'YouTube', url: 'https://www.youtube.com', tone: 'sun' },
  { label: 'GitHub', url: 'https://github.com', tone: 'night' },
  { label: 'Docs', url: 'https://developer.mozilla.org', tone: 'sky' },
  { label: 'News', url: 'https://news.ycombinator.com', tone: 'forest' },
]

const featureCards = [
  {
    icon: Shield,
    title: 'Smart Shield',
    description: 'Blocks noisy trackers, popup traps, and heavy ad bundles before they slow the page.',
  },
  {
    icon: Video,
    title: 'Video Hub',
    description: 'Collects playable media sources, picture-in-picture tools, and quick-capture actions.',
  },
  {
    icon: BookOpen,
    title: 'Reader Mode',
    description: 'Turns busy pages into calm reading layouts with typography and focus controls.',
  },
  {
    icon: WandSparkles,
    title: 'AI Actions',
    description: 'Summarize, translate, extract steps, and save notes from the page into one sidebar.',
  },
]

const initialTabs = [
  { id: 1, title: 'Start', url: '', status: 'Ready', accent: 'aurora' },
  { id: 2, title: 'Design', url: 'https://dribbble.com', status: 'Pinned', accent: 'sunset' },
]

const normalizeInput = (value) => {
  const trimmed = value.trim()

  if (!trimmed) {
    return ''
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }

  if (/^[\w-]+\.[\w.-]{2,}/i.test(trimmed) && !trimmed.includes(' ')) {
    return `https://${trimmed}`
  }

  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`
}

const getHostLabel = (value) => {
  try {
    const parsed = new URL(value)
    return parsed.hostname.replace(/^www\./, '')
  } catch {
    return 'Start'
  }
}

function BrowserApp() {
  const [tabs, setTabs] = useState(initialTabs)
  const [activeTabId, setActiveTabId] = useState(initialTabs[0].id)
  const [addressValue, setAddressValue] = useState('')
  const [isSplitView, setIsSplitView] = useState(true)
  const [isReaderMode, setIsReaderMode] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true)
  const [favorites, setFavorites] = useState(['github.com', 'developer.mozilla.org', 'youtube.com'])
  const [downloads] = useState([
    { name: 'Summer playlist.mp4', progress: '92%' },
    { name: 'UX inspiration board.zip', progress: 'Syncing' },
  ])
  const webviewRef = useRef(null)

  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    [activeTabId, tabs],
  )

  useEffect(() => {
    setAddressValue(activeTab?.url ?? '')
  }, [activeTab])

  const isDesktopRuntime = typeof window !== 'undefined' && window.electronDesktop?.isDesktop

  const visitAddress = (value) => {
    const nextUrl = normalizeInput(value)
    const nextTitle = nextUrl ? getHostLabel(nextUrl) : 'Start'

    setTabs((currentTabs) =>
      currentTabs.map((tab) =>
        tab.id === activeTabId
          ? {
              ...tab,
              url: nextUrl,
              title: nextTitle,
              status: nextUrl ? 'Live' : 'Ready',
            }
          : tab,
      ),
    )
  }

  const createTab = (seedUrl = '') => {
    const nextId = Date.now()
    const nextUrl = normalizeInput(seedUrl)

    setTabs((currentTabs) => [
      ...currentTabs,
      {
        id: nextId,
        title: nextUrl ? getHostLabel(nextUrl) : 'New tab',
        url: nextUrl,
        status: nextUrl ? 'Live' : 'Ready',
        accent: currentTabs.length % 2 === 0 ? 'aurora' : 'sunset',
      },
    ])
    setActiveTabId(nextId)
  }

  const closeTab = (tabId) => {
    if (tabs.length === 1) {
      setTabs([{ id: Date.now(), title: 'Start', url: '', status: 'Ready', accent: 'aurora' }])
      return
    }

    const remainingTabs = tabs.filter((tab) => tab.id !== tabId)
    setTabs(remainingTabs)

    if (tabId === activeTabId) {
      setActiveTabId(remainingTabs[0].id)
    }
  }

  const saveFavorite = () => {
    const host = activeTab?.url ? getHostLabel(activeTab.url) : null

    if (!host || favorites.includes(host)) {
      return
    }

    setFavorites((current) => [host, ...current].slice(0, 6))
  }

  const handleInlineSubmit = (event) => {
    event.preventDefault()
    visitAddress(addressValue)
  }

  return (
    <div className="browser-shell">
      <aside className={`browser-sidebar ${showSidebar ? 'is-open' : 'is-collapsed'}`}>
        <div className="brand-lockup">
          <div className="brand-mark">S</div>
          {showSidebar ? (
            <div>
              <p className="brand-kicker">Desktop browser</p>
              <h1>Soul PC</h1>
            </div>
          ) : null}
        </div>

        <button className="sidebar-toggle" onClick={() => setShowSidebar((current) => !current)} type="button">
          <PanelLeft size={18} />
          {showSidebar ? <span>Collapse</span> : null}
        </button>

        <nav className="sidebar-nav">
          <button className="nav-chip is-active" type="button">
            <Globe size={18} />
            {showSidebar ? <span>Browse</span> : null}
          </button>
          <button className="nav-chip" type="button">
            <Shield size={18} />
            {showSidebar ? <span>Guard</span> : null}
          </button>
          <button className="nav-chip" type="button">
            <Download size={18} />
            {showSidebar ? <span>Downloads</span> : null}
          </button>
          <button className="nav-chip" type="button">
            <Sparkles size={18} />
            {showSidebar ? <span>AI</span> : null}
          </button>
        </nav>

        {showSidebar ? (
          <>
            <section className="sidebar-panel">
              <div className="section-heading">
                <span>Favorites</span>
                <button onClick={saveFavorite} type="button">
                  <Star size={16} />
                </button>
              </div>
              <div className="pill-stack">
                {favorites.map((favorite) => (
                  <button key={favorite} className="pill" onClick={() => createTab(favorite)} type="button">
                    {favorite}
                  </button>
                ))}
              </div>
            </section>

            <section className="sidebar-panel">
              <div className="section-heading">
                <span>Modes</span>
              </div>
              <div className="toggle-list">
                <button
                  className={`feature-toggle ${isSplitView ? 'is-enabled' : ''}`}
                  onClick={() => setIsSplitView((current) => !current)}
                  type="button"
                >
                  <LayoutPanelTop size={16} />
                  <span>Split view</span>
                </button>
                <button
                  className={`feature-toggle ${isReaderMode ? 'is-enabled' : ''}`}
                  onClick={() => setIsReaderMode((current) => !current)}
                  type="button"
                >
                  <BookOpen size={16} />
                  <span>Reader mode</span>
                </button>
              </div>
            </section>

            <section className="sidebar-panel">
              <div className="section-heading">
                <span>Downloads</span>
              </div>
              <div className="download-list">
                {downloads.map((download) => (
                  <div key={download.name} className="download-card">
                    <strong>{download.name}</strong>
                    <span>{download.progress}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : null}
      </aside>

      <main className="browser-main">
        <section className="top-frame">
          <div className="top-strip">
            <div className="tab-row">
              {tabs.map((tab) => (
                <div key={tab.id} className={`tab-pill ${tab.id === activeTabId ? 'is-active' : ''}`}>
                  <button
                    className="tab-title-button"
                    onClick={() => setActiveTabId(tab.id)}
                    type="button"
                  >
                    {tab.title}
                  </button>
                  <button
                    aria-label={`Close ${tab.title}`}
                    className="tab-close"
                    onClick={(event) => {
                      event.stopPropagation()
                      closeTab(tab.id)
                    }}
                    type="button"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              <button className="new-tab-button" onClick={() => createTab()} type="button">
                <Plus size={16} />
              </button>
            </div>

            <div className="window-actions">
              <button type="button">
                <Mic size={16} />
              </button>
              <button type="button">
                <MoonStar size={16} />
              </button>
              <button type="button">
                <MonitorSmartphone size={16} />
              </button>
            </div>
          </div>

          <form className="address-bar" onSubmit={handleInlineSubmit}>
            <div className="nav-actions">
              <button type="button">
                <ArrowLeft size={16} />
              </button>
              <button type="button">
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="address-input-wrap">
              <Search className="address-icon" size={16} />
              <input
                onChange={(event) => setAddressValue(event.target.value)}
                placeholder="Search or enter address"
                value={addressValue}
              />
            </div>

            <div className="nav-actions">
              <button onClick={saveFavorite} type="button">
                <Star size={16} />
              </button>
              <button type="submit">
                <Zap size={16} />
              </button>
            </div>
          </form>
        </section>

        <section className="hero-grid">
          <article className="hero-card">
            <p className="eyebrow">Soul Browser, reimagined for desktop</p>
            <h2>Fast tabs, one-hand style controls, and power tools built into one bold workspace.</h2>
            <p className="hero-copy">
              This first build gives you a desktop shell, customizable browser chrome, favorites, downloads,
              reader mode, video tools, and a live browsing surface in Electron.
            </p>

            <div className="quick-links">
              {quickLinks.map((link) => (
                <button key={link.label} className={`quick-link quick-link--${link.tone}`} onClick={() => createTab(link.url)} type="button">
                  {link.label}
                </button>
              ))}
            </div>
          </article>

          <article className="status-card">
            <div className="status-badge">Build status</div>
            <h3>Desktop-ready prototype</h3>
            <ul>
              <li>Tabbed browser workspace</li>
              <li>Electron shell for PC packaging</li>
              <li>Reader, split, AI, and media-ready controls</li>
            </ul>
          </article>
        </section>

        <section className="workspace-grid">
          <div className={`preview-stage ${isReaderMode ? 'is-reader' : ''}`}>
            {activeTab?.url ? (
              isDesktopRuntime ? (
                <webview
                  className="browser-webview"
                  ref={webviewRef}
                  src={activeTab.url}
                />
              ) : (
                <iframe className="browser-iframe" src={activeTab.url} title={activeTab.title} />
              )
            ) : (
              <div className="start-surface">
                <div className="start-copy">
                  <span className="surface-badge">Smart start page</span>
                  <h3>Jump back in fast</h3>
                  <p>Open a site, search anything, or use one of the desktop feature zones on the right.</p>
                </div>
                <div className="start-actions">
                  {quickLinks.map((link) => (
                    <button key={link.url} className="start-action" onClick={() => visitAddress(link.url)} type="button">
                      {link.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="inspector-panel">
            <div className="panel-head">
              <span>Power features</span>
              <strong>{isSplitView ? 'Multi-view on' : 'Focused view'}</strong>
            </div>

            <div className="feature-card-grid">
              {featureCards.map((feature) => (
                <article key={feature.title} className="feature-card">
                  <feature.icon size={18} />
                  <h4>{feature.title}</h4>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>

            <div className="assistant-dock">
              <div>
                <span className="dock-kicker">AI panel</span>
                <h4>Summarize this page</h4>
              </div>
              <button type="button">Run</button>
            </div>

            {isSplitView ? (
              <div className="mini-stage">
                <div className="mini-stage-header">
                  <Volume2 size={16} />
                  <span>Floating media controller</span>
                </div>
                <div className="mini-stage-body">
                  <div className="mini-wave" />
                  <div className="mini-wave" />
                  <div className="mini-wave" />
                </div>
              </div>
            ) : null}
          </aside>
        </section>
      </main>
    </div>
  )
}

export default BrowserApp
