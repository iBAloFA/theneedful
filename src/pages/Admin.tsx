import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import seed from '../data/defaultContent.json'
import type { SiteContent } from '../lib/types'
import { defaultRepoConfig, getFile, putFile, verifyAccess } from '../lib/github'
import type { AccessInfo, RepoConfig } from '../lib/github'
import { AdminCtx } from '../admin/AdminContext'
import type { AdminContextValue, AdminTab } from '../admin/AdminContext'
import AdvancedAdmin from '../admin/AdvancedAdmin'
import ColdAdmin from '../admin/ColdAdmin'
import LogisticsAdmin from '../admin/LogisticsAdmin'
import PantryAdmin from '../admin/PantryAdmin'
import RentalsAdmin from '../admin/RentalsAdmin'
import SiteAdmin from '../admin/SiteAdmin'
import { errorMessage } from '../admin/utils'
import {
  AlertTriangle,
  ArrowRight,
  Box,
  Check,
  ExternalLink,
  FileText,
  Globe,
  LayoutGrid,
  Lock,
  LogOut,
  Refresh,
  Settings,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Upload,
} from '../components/Icons'

const TOKEN_KEY = 'tn.admin.token'
const REPO_KEY = 'tn.admin.repo'
const CONTENT_PATH = 'public/data/content.json'

const clone = (value: SiteContent): SiteContent => JSON.parse(JSON.stringify(value)) as SiteContent

function loadRepo(): RepoConfig {
  try {
    const raw = localStorage.getItem(REPO_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RepoConfig>
      if (parsed.owner && parsed.repo) {
        return { owner: parsed.owner, repo: parsed.repo, branch: parsed.branch || 'main' }
      }
    }
  } catch {
    // fall through to defaults
  }
  return defaultRepoConfig()
}

function draftKey(repo: RepoConfig): string {
  return `tn.admin.draft:${repo.owner}/${repo.repo}`
}

const TABS: { id: AdminTab; label: string; short: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', short: 'Overview', icon: <LayoutGrid size={17} /> },
  { id: 'site', label: 'Site & contact', short: 'Site', icon: <Settings size={17} /> },
  { id: 'pantry', label: 'Pantry inventory', short: 'Pantry', icon: <Box size={17} /> },
  { id: 'cold', label: 'Cold room', short: 'Cold room', icon: <Snowflake size={17} /> },
  { id: 'rentals', label: 'Machine rentals', short: 'Rentals', icon: <Sparkles size={17} /> },
  { id: 'logistics', label: 'Logistics & FAQ', short: 'Logistics', icon: <FileText size={17} /> },
  { id: 'advanced', label: 'Advanced JSON', short: 'JSON', icon: <ShieldCheck size={17} /> },
]

const BLURBS: Record<AdminTab, string> = {
  overview: 'Publish status, storefront health and repository details.',
  site: 'Brand, contact channels, currency rates and homepage copy.',
  pantry: 'Add, edit and retire export lines. Changes go live when you publish.',
  cold: 'Ice products, delivery zones and the cold room intro.',
  rentals: 'Machine specs, rates, deposits and what is included.',
  logistics: 'Shipping steps, markets, packing, restrictions and FAQs.',
  advanced: 'The full content model as JSON, for anything the forms do not cover.',
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [repo, setRepo] = useState<RepoConfig>(loadRepo)
  const [access, setAccess] = useState<AccessInfo | null>(null)
  const [draft, setDraftState] = useState<SiteContent>(seed as SiteContent)
  const [published, setPublished] = useState<SiteContent>(seed as SiteContent)
  const [sha, setSha] = useState<string | undefined>(undefined)
  const [phase, setPhase] = useState<'login' | 'auth' | 'loading' | 'ready'>(() =>
    sessionStorage.getItem(TOKEN_KEY) ? 'auth' : 'login',
  )
  const [error, setError] = useState('')
  const [tab, setTab] = useState<AdminTab>('overview')
  const [publishing, setPublishing] = useState(false)
  const [publishError, setPublishError] = useState('')
  const [lastCommit, setLastCommit] = useState('')
  const [restoredDraft, setRestoredDraft] = useState(false)
  const [toast, setToast] = useState<{ id: number; text: string; tone: 'ok' | 'error' } | null>(null)
  const toastTimer = useRef<number | null>(null)
  const booted = useRef(false)

  const notify = useCallback((text: string, tone: 'ok' | 'error' = 'ok') => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), text, tone })
    toastTimer.current = window.setTimeout(() => setToast(null), 3400)
  }, [])

  const setDraft = useCallback((updater: (current: SiteContent) => SiteContent) => {
    setDraftState((current) => updater(current))
  }, [])

  const patch = useCallback((partial: Partial<SiteContent>) => {
    setDraftState((current) => ({ ...current, ...partial }))
  }, [])

  const startSession = useCallback(
    async (nextToken: string, nextRepo: RepoConfig) => {
      setPhase('auth')
      setError('')
      setPublishError('')
      try {
        const info = await verifyAccess(nextToken, nextRepo)
        if (!info.canPush) {
          throw new Error('That token can read the repository but not write. Grant Contents: read and write.')
        }
        setPhase('loading')
        const remote = await getFile(nextToken, nextRepo, CONTENT_PATH)
        const remoteContent = remote ? (JSON.parse(remote.content) as SiteContent) : (seed as SiteContent)
        let content = remoteContent
        let restored = false
        const key = draftKey(nextRepo)
        const savedRaw = localStorage.getItem(key)
        if (savedRaw) {
          try {
            const saved = JSON.parse(savedRaw) as { baseSha?: string; content?: SiteContent }
            if (saved.content && saved.baseSha === remote?.sha) {
              content = saved.content
              restored = true
            } else {
              localStorage.removeItem(key)
            }
          } catch {
            localStorage.removeItem(key)
          }
        }
        setToken(nextToken)
        setRepo(nextRepo)
        setAccess(info)
        setDraftState(clone(content))
        setPublished(clone(remoteContent))
        setSha(remote?.sha)
        setLastCommit('')
        setRestoredDraft(restored)
        setPhase('ready')
        setTab('overview')
        sessionStorage.setItem(TOKEN_KEY, nextToken)
        localStorage.setItem(REPO_KEY, JSON.stringify(nextRepo))
        if (restored) notify('Restored an unpublished draft from this browser')
      } catch (cause) {
        sessionStorage.removeItem(TOKEN_KEY)
        setError(errorMessage(cause))
        setPhase('login')
      }
    },
    [notify],
  )

  useEffect(() => {
    if (booted.current) return
    booted.current = true
    const stored = sessionStorage.getItem(TOKEN_KEY)
    if (stored) void startSession(stored, loadRepo())
  }, [startSession])

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    document.title = 'Admin — The Needful'
    return () => meta.remove()
  }, [])

  useEffect(() => {
    if (phase !== 'ready') return
    try {
      localStorage.setItem(
        draftKey(repo),
        JSON.stringify({ baseSha: sha, content: draft, savedAt: Date.now() }),
      )
    } catch {
      // A full disk should never block editing.
    }
  }, [draft, sha, phase, repo])

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(published), [draft, published])

  async function publish() {
    if (!dirty || publishing) return
    setPublishing(true)
    setPublishError('')
    try {
      const body = `${JSON.stringify(draft, null, 2)}\n`
      const result = await putFile(
        token,
        repo,
        CONTENT_PATH,
        body,
        'content: publish from The Needful admin',
        sha,
      )
      setSha(result.sha)
      setPublished(clone(draft))
      setLastCommit(result.htmlUrl)
      setRestoredDraft(false)
      notify('Published. GitHub Pages rebuilds in about a minute.')
    } catch (cause) {
      const message = errorMessage(cause)
      setPublishError(message)
      notify(message, 'error')
    } finally {
      setPublishing(false)
    }
  }

  function revert() {
    if (!window.confirm('Discard every unpublished change and restore the published content?')) return
    setDraftState(clone(published))
    setRestoredDraft(false)
    notify('Draft reverted to the published content')
  }

  async function reloadPublished() {
    if (publishing) return
    setPublishing(true)
    try {
      const remote = await getFile(token, repo, CONTENT_PATH)
      if (!remote) throw new Error('There is no published content file yet.')
      const content = JSON.parse(remote.content) as SiteContent
      setPublished(clone(content))
      setDraftState(clone(content))
      setSha(remote.sha)
      setPublishError('')
      setRestoredDraft(false)
      notify('Loaded the latest published content')
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setPublishing(false)
    }
  }

  function signOut() {
    sessionStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setAccess(null)
    setPhase('login')
    setError('')
    setPublishError('')
    setDraftState(clone(seed as SiteContent))
    setPublished(clone(seed as SiteContent))
    setSha(undefined)
    setLastCommit('')
    setRestoredDraft(false)
    setTab('overview')
  }

  const ctx = useMemo<AdminContextValue>(
    () => ({ draft, setDraft, patch, token, repo, notify, goTab: setTab }),
    [draft, setDraft, patch, token, repo, notify],
  )

  if (phase !== 'ready') {
    return (
      <AdminLogin
        busy={phase === 'auth' || phase === 'loading'}
        error={error}
        initialRepo={repo}
        onSubmit={startSession}
      />
    )
  }

  return (
    <AdminCtx.Provider value={ctx}>
      <div className="admin">
        <aside className="admin-side">
          <Link to="/" className="admin-brand">
            <span className="brand__mark">
              N<i aria-hidden="true" />
            </span>
            <span>
              <strong>The Needful</strong>
              <small>Control room</small>
            </span>
          </Link>

          <nav className="admin-nav" aria-label="Admin sections">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-nav__item ${tab === item.id ? 'is-active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.id === 'overview' && dirty && <i className="admin-nav__dot" aria-label="Unpublished changes" />}
              </button>
            ))}
          </nav>

          <div className="admin-side__foot">
            {access && (
              <div className="admin-user">
                <img src={access.avatarUrl} alt="" referrerPolicy="no-referrer" />
                <div>
                  <strong>{access.login}</strong>
                  <span>
                    {repo.owner}/{repo.repo}
                  </span>
                </div>
              </div>
            )}
            <div className="admin-side__actions">
              <Link to="/" className="btn btn--sm btn--quiet">
                <ExternalLink size={14} /> View site
              </Link>
              <button type="button" className="btn btn--sm btn--quiet" onClick={signOut}>
                <LogOut size={14} /> Sign out
              </button>
            </div>
            <p className="admin-side__note">
              The token lives in this tab only. Publishing commits to GitHub and Pages redeploys automatically.
            </p>
          </div>
        </aside>

        <main className="admin-main">
          <header className="admin-topbar">
            <div className="admin-topbar__title">
              <p className="eyebrow">
                <span className="eyebrow__dot" aria-hidden="true" />
                Control room
              </p>
              <h1>{TABS.find((item) => item.id === tab)?.label}</h1>
              <p className="admin-topbar__blurb">{BLURBS[tab]}</p>
            </div>
            <div className="admin-topbar__actions">
              <span className={`publish-state ${dirty ? 'is-dirty' : ''}`}>
                {dirty ? 'Unpublished changes' : 'All changes published'}
              </span>
              {dirty && (
                <button type="button" className="btn btn--sm btn--quiet" onClick={revert} disabled={publishing}>
                  Discard
                </button>
              )}
              <button
                type="button"
                className="btn btn--primary"
                onClick={publish}
                disabled={!dirty || publishing}
              >
                <Upload size={15} /> {publishing ? 'Publishing…' : 'Publish'}
              </button>
            </div>
          </header>

          {restoredDraft && (
            <div className="admin-banner admin-banner--info">
              <Refresh size={16} />
              <span>An unpublished draft was restored from this browser.</span>
              <button type="button" onClick={revert}>
                Discard draft
              </button>
            </div>
          )}

          {publishError && (
            <div className="admin-banner admin-banner--error">
              <AlertTriangle size={16} />
              <span>{publishError}</span>
              {/contents/i.test(publishError) ? (
                <a
                  className="admin-banner__link"
                  href="https://github.com/settings/tokens?type=beta"
                  target="_blank"
                  rel="noreferrer"
                >
                  Fix token permissions
                </a>
              ) : (
                <button type="button" onClick={reloadPublished} disabled={publishing}>
                  Reload published
                </button>
              )}
            </div>
          )}

          <div className="admin-content">
            {tab === 'overview' && (
              <Overview
                draft={draft}
                published={published}
                access={access}
                repo={repo}
                lastCommit={lastCommit}
                dirty={dirty}
                publishing={publishing}
                onPublish={publish}
                onRevert={revert}
                onReload={reloadPublished}
                goTab={setTab}
              />
            )}
            {tab === 'site' && <SiteAdmin />}
            {tab === 'pantry' && <PantryAdmin />}
            {tab === 'cold' && <ColdAdmin />}
            {tab === 'rentals' && <RentalsAdmin />}
            {tab === 'logistics' && <LogisticsAdmin />}
            {tab === 'advanced' && <AdvancedAdmin />}
          </div>
        </main>

        {toast && (
          <div className={`admin-toast ${toast.tone === 'error' ? 'is-error' : ''}`} role="status" key={toast.id}>
            {toast.tone === 'error' ? <AlertTriangle size={16} /> : <Check size={16} />}
            {toast.text}
          </div>
        )}
      </div>
    </AdminCtx.Provider>
  )
}

function Overview({
  draft,
  published,
  access,
  repo,
  lastCommit,
  dirty,
  publishing,
  onPublish,
  onRevert,
  onReload,
  goTab,
}: {
  draft: SiteContent
  published: SiteContent
  access: AccessInfo | null
  repo: RepoConfig
  lastCommit: string
  dirty: boolean
  publishing: boolean
  onPublish: () => void
  onRevert: () => void
  onReload: () => void
  goTab: (tab: AdminTab) => void
}) {
  const liveLines = draft.products.filter((product) => product.available).length
  const featured = draft.products.filter((product) => product.featured).length
  const iceLive = draft.coldRoom.products.filter((product) => product.available).length
  const machines = draft.rentals.filter((rental) => rental.available).length

  const warnings: { text: string; tab: AdminTab }[] = []
  if (!draft.contact.whatsapp) {
    warnings.push({
      text: 'No WhatsApp number is set. Order buttons fall back to the WhatsApp share picker instead of your desk.',
      tab: 'site',
    })
  }
  if (!draft.contact.email) {
    warnings.push({ text: 'No email is set, so email quote buttons are hidden.', tab: 'site' })
  }
  if (featured === 0) {
    warnings.push({
      text: 'No featured lines. The homepage falls back to the first four available products.',
      tab: 'pantry',
    })
  }
  if (featured > 4) {
    warnings.push({ text: 'More than four lines are featured; the homepage shows the first four.', tab: 'pantry' })
  }
  if (liveLines === 0) {
    warnings.push({ text: 'Every pantry line is sold out. The shop has nothing to quote.', tab: 'pantry' })
  }
  if (!draft.contact.address) {
    warnings.push({ text: 'No hub address is shown on the contact page.', tab: 'site' })
  }

  const stats = [
    { label: 'Pantry lines', value: `${liveLines} / ${draft.products.length}`, note: 'live / total', tab: 'pantry' as AdminTab, icon: <Box size={18} /> },
    { label: 'Featured', value: String(featured), note: 'on homepage', tab: 'pantry' as AdminTab, icon: <Sparkles size={18} /> },
    { label: 'Ice lines', value: String(iceLive), note: 'available now', tab: 'cold' as AdminTab, icon: <Snowflake size={18} /> },
    { label: 'Rentals', value: String(machines), note: 'machines ready', tab: 'rentals' as AdminTab, icon: <Globe size={18} /> },
  ]

  return (
    <div className="admin-stack">
      <div className="overview-stats">
        {stats.map((stat) => (
          <button key={stat.label} type="button" className="ov-stat" onClick={() => goTab(stat.tab)}>
            <span className="ov-stat__icon">{stat.icon}</span>
            <span className="ov-stat__value">{stat.value}</span>
            <span className="ov-stat__label">{stat.label}</span>
            <span className="ov-stat__note">{stat.note}</span>
          </button>
        ))}
      </div>

      <div className="overview-grid">
        <section className="panel">
          <header className="panel__head">
            <div>
              <h3>Publish</h3>
              <p>
                Publishing commits <code>public/data/content.json</code> to GitHub. Pages rebuilds in about a minute.
                Uploaded images commit immediately.
              </p>
            </div>
          </header>
          <div className="panel__body">
            <div className={`publish-box ${dirty ? 'is-dirty' : ''}`}>
              <div>
                <strong>{dirty ? 'You have unpublished changes' : 'Everything is published'}</strong>
                <span>
                  {dirty
                    ? 'Review the draft, then publish to push it live.'
                    : 'Edits will show as a draft until you publish.'}
                </span>
              </div>
              <div className="publish-box__actions">
                <button type="button" className="btn btn--primary" onClick={onPublish} disabled={!dirty || publishing}>
                  <Upload size={15} /> {publishing ? 'Publishing…' : 'Publish now'}
                </button>
                {dirty && (
                  <button type="button" className="btn btn--quiet" onClick={onRevert} disabled={publishing}>
                    Discard changes
                  </button>
                )}
              </div>
            </div>
            <dl className="meta-list">
              <div>
                <dt>Repository</dt>
                <dd>
                  <a href={`https://github.com/${repo.owner}/${repo.repo}`} target="_blank" rel="noreferrer">
                    {repo.owner}/{repo.repo} <ExternalLink size={12} />
                  </a>
                </dd>
              </div>
              <div>
                <dt>Branch</dt>
                <dd className="is-mono">{repo.branch}</dd>
              </div>
              <div>
                <dt>Signed in as</dt>
                <dd>{access?.login || '—'}</dd>
              </div>
              <div>
                <dt>Last publish</dt>
                <dd>
                  {lastCommit ? (
                    <a href={lastCommit} target="_blank" rel="noreferrer">
                      View commit <ExternalLink size={12} />
                    </a>
                  ) : (
                    'No publish from this session'
                  )}
                </dd>
              </div>
            </dl>
            <div className="panel__actions panel__actions--left">
              <button type="button" className="btn btn--sm btn--quiet" onClick={onReload} disabled={publishing}>
                <Refresh size={14} /> Reload published content
              </button>
              {draft.contact.whatsapp !== published.contact.whatsapp && (
                <span className="admin-hint">WhatsApp number changed — publish to activate it.</span>
              )}
            </div>
          </div>
        </section>

        <section className="panel">
          <header className="panel__head">
            <div>
              <h3>Storefront health</h3>
              <p>Quick checks before you publish.</p>
            </div>
          </header>
          <div className="panel__body">
            {warnings.length === 0 ? (
              <div className="health-ok">
                <Check size={18} />
                <span>The storefront has the essentials: contact channel, featured lines and live stock.</span>
              </div>
            ) : (
              <ul className="health-list">
                {warnings.map((warning) => (
                  <li key={warning.text}>
                    <AlertTriangle size={16} />
                    <span>{warning.text}</span>
                    <button type="button" onClick={() => goTab(warning.tab)}>
                      Fix
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="quick-links">
              <button type="button" onClick={() => goTab('pantry')}>
                Pantry <ArrowRight size={13} />
              </button>
              <button type="button" onClick={() => goTab('cold')}>
                Cold room <ArrowRight size={13} />
              </button>
              <button type="button" onClick={() => goTab('rentals')}>
                Rentals <ArrowRight size={13} />
              </button>
              <button type="button" onClick={() => goTab('logistics')}>
                FAQ <ArrowRight size={13} />
              </button>
              <button type="button" onClick={() => goTab('advanced')}>
                JSON <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </section>
      </div>

      <section className="panel">
        <header className="panel__head">
          <div>
            <h3>How publishing works</h3>
            <p>Three steps, no server to maintain.</p>
          </div>
        </header>
        <div className="panel__body">
          <ol className="admin-steps">
            <li>
              <span>01</span>
              <div>
                <strong>Edit the draft</strong>
                <p>Forms update a local draft and save it in this browser as you work. Nothing is public yet.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>Publish</strong>
                <p>Publish commits the content file to GitHub with your token. Image uploads commit on their own.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>Pages redeploys</strong>
                <p>The deploy workflow rebuilds the site automatically. The storefront reads the new content at load.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>
    </div>
  )
}

function AdminLogin({
  busy,
  error,
  initialRepo,
  onSubmit,
}: {
  busy: boolean
  error: string
  initialRepo: RepoConfig
  onSubmit: (token: string, repo: RepoConfig) => void
}) {
  const [value, setValue] = useState('')
  const [repo, setRepo] = useState<RepoConfig>(initialRepo)

  return (
    <div className="admin-login">
      <div className="admin-login__panel">
        <Link to="/" className="admin-brand admin-brand--login">
          <span className="brand__mark">
            N<i aria-hidden="true" />
          </span>
          <span>
            <strong>The Needful</strong>
            <small>Control room</small>
          </span>
        </Link>

        <div className="admin-login__intro">
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Admin access
          </p>
          <h1>Publish the shop, from the shop.</h1>
          <p>
            Sign in with a GitHub token from your own account. The token stays in this browser tab and is sent only to
            api.github.com. Publishing writes the content file to the repo; Pages redeploys automatically.
          </p>
        </div>

        <form
          className="admin-login__form"
          onSubmit={(event) => {
            event.preventDefault()
            if (value.trim().length < 10 || busy) return
            onSubmit(value.trim(), repo)
          }}
        >
          <label className="afield">
            <span className="afield__label">GitHub token</span>
            <div className="token-input">
              <Lock size={16} />
              <input
                type="password"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="github_pat_… or ghp_…"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
          </label>

          <details className="admin-login__advanced">
            <summary>Repository settings</summary>
            <div className="grid-3">
              <label className="afield">
                <span className="afield__label">Owner</span>
                <input
                  value={repo.owner}
                  onChange={(event) => setRepo({ ...repo, owner: event.target.value.trim() })}
                />
              </label>
              <label className="afield">
                <span className="afield__label">Repository</span>
                <input
                  value={repo.repo}
                  onChange={(event) => setRepo({ ...repo, repo: event.target.value.trim() })}
                />
              </label>
              <label className="afield">
                <span className="afield__label">Branch</span>
                <input
                  value={repo.branch}
                  onChange={(event) => setRepo({ ...repo, branch: event.target.value.trim() })}
                />
              </label>
            </div>
          </details>

          {error && <p className="admin-error">{error}</p>}

          <button type="submit" className="btn btn--primary btn--wide" disabled={busy || value.trim().length < 10}>
            {busy ? 'Checking token…' : 'Unlock the control room'}
            {!busy && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="admin-login__help">
          <h3>Creating a token</h3>
          <ol>
            <li>
              Open{' '}
              <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">
                GitHub → fine-grained tokens <ExternalLink size={12} />
              </a>
              .
            </li>
            <li>Repository access: only select <strong>{repo.owner}/{repo.repo}</strong>.</li>
            <li>Permissions: <strong>Contents — Read and write</strong>. Metadata is added automatically.</li>
            <li>Set a short expiry, generate, and paste it above.</li>
          </ol>
        </div>

        <div className="admin-login__foot">
          <Link to="/">← Back to the storefront</Link>
          <span>Token handling: session storage only · no analytics</span>
        </div>
      </div>
      <div className="admin-login__media">
        <div className="admin-login__media-inner">
          <Snowflake size={30} />
          <p>“Do the needful. We will handle the rest.”</p>
          <span>Pantry export · Lagos cold room</span>
        </div>
      </div>
    </div>
  )
}
