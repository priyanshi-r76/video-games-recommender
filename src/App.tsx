import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import catalog from './games.json'

type Game = { name: string; genres?: string[]; platforms?: string[]; rating?: number; score?: number; playtime?: number }
type Preferences = { genre: string; platform: string; length: string }
type Filters = Preferences & { query: string }
type Order = 'best' | 'rating' | 'short' | 'long' | 'name'
type IconName = keyof typeof paths
const games: Game[] = catalog
const initial: Preferences = { genre: '', platform: '', length: '' }
const maxShort = 5
const storageKey = 'what-should-i-play:later'
const genreOptions = [...new Set(games.flatMap(game => game.genres ?? []))].sort()
const platformOptions = [...new Set(games.flatMap(game => game.platforms ?? []))].sort()
const lengths = [['', 'Any length'], ['short', 'Short · 5 hours or less'], ['long', 'Long · Over 5 hours']]
const orders: [Order, string][] = [['best', 'Best match'], ['rating', 'Highest player rating'], ['short', 'Shortest playtime'], ['long', 'Longest playtime'], ['name', 'Title A–Z']]
const names: Record<keyof Filters, string> = { genre: 'genre', platform: 'platform', length: 'playtime', query: 'search' }
const paths = {
  gamepad: <><path d="M6.2 6h11.6a4 4 0 0 1 3.9 3.2l1 5.2a3 3 0 0 1-4.9 2.9L15.1 15H8.9l-2.7 2.3a3 3 0 0 1-4.9-2.9l1-5.2A4 4 0 0 1 6.2 6Z"/><path d="M7.5 9v5M5 11.5h5m5.5 1.5h.01m3-3h.01"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2 5.6-5.6 2 2-5.6 5.6-2Z"/></>,
  bookmark: <path d="M6.5 5.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15l-5.5-3.7-5.5 3.7v-15Z"/>,
  spark: <><path d="M11 2.5c.9 5 3.5 7.6 8.5 8.5-5 .9-7.6 3.5-8.5 8.5-.9-5-3.5-7.6-8.5-8.5 5-.9 7.6-3.5 8.5-8.5Z"/><path d="M19 15.5V22m-3.25-3.25h6.5"/></>,
  genre: <><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.5"/></>,
  screen: <><rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M12 17v3m-4 0h8"/></>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 1.75"/></>,
  arrow: <path d="M4.5 12h14.75m-6-6 6 6-6 6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  search: <><circle cx="10.5" cy="10.5" r="5.75"/><path d="m15 15 4.5 4.5"/></>,
  sort: <><path d="M8 18V6m-3 3 3-3 3 3m5-3v12m-3-3 3 3 3-3"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>,
  chart: <><rect x="4" y="12" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="12" rx="1"/><rect x="16" y="4" width="4" height="16" rx="1"/></>,
}
function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{paths[name]}</svg>
}

function loadSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(value) ? [...new Set(value.filter((name): name is string => typeof name === 'string' && games.some(game => game.name === name)))] : []
  } catch { return [] }
}
function matches(game: Game, filters: Filters) {
  const text = [game.name, ...(game.genres ?? []), ...(game.platforms ?? [])].join(' ').toLowerCase()
  return (!filters.genre || !!game.genres?.includes(filters.genre))
    && (!filters.platform || !!game.platforms?.includes(filters.platform))
    && (!filters.length || (game.playtime !== undefined && (filters.length === 'short' ? game.playtime <= maxShort : game.playtime > maxShort)))
    && filters.query.toLowerCase().trim().split(/\s+/).every(word => text.includes(word))
}
function compare(order: Order, a: Game, b: Game) {
  const highest = (x?: number, y?: number) => (y ?? -Infinity) - (x ?? -Infinity)
  const best = () => highest(a.score, b.score) || highest(a.rating, b.rating) || a.name.localeCompare(b.name)
  if (order === 'rating') return highest(a.rating, b.rating) || best()
  if (order === 'short') return (a.playtime ?? Infinity) - (b.playtime ?? Infinity) || best()
  if (order === 'long') return highest(a.playtime, b.playtime) || best()
  return order === 'name' ? a.name.localeCompare(b.name) : best()
}
function relax(filters: Filters): (keyof Filters)[] {
  const keys = (Object.keys(names) as (keyof Filters)[]).filter(key => filters[key].trim())
  const options: (keyof Filters)[][] = [[]]
  keys.forEach(key => options.push(...options.map(option => [...option, key])))
  return options.slice(1).sort((a, b) => a.length - b.length).find(group => {
    const next = { ...filters }
    group.forEach(key => { next[key] = '' })
    return games.some(game => matches(game, next))
  }) ?? []
}
function reason(game: Game, filters: Preferences, query: string, order: Order) {
  const parts = [
    filters.genre,
    filters.platform && `on ${filters.platform}`,
    filters.length && game.playtime !== undefined ? `with ${game.playtime} h of reported playtime` : '',
  ].filter(Boolean)
  if (parts.length) {
    const phrase = parts.join(' ')
    return `${phrase[0].toUpperCase()}${phrase.slice(1)}${query.trim() ? ', and matches your search' : ''}.`
  }
  if (query.trim()) return 'Matches your search by title, genre, or platform.'
  if (order === 'rating' && game.rating !== undefined) return `Recommended for its ${game.rating}/5 player rating.`
  if ((order === 'short' || order === 'long') && game.playtime !== undefined) return `Sorted by its reported playtime of ${game.playtime} h.`
  if (order === 'name') return 'From the full catalog, sorted by title.'
  if (game.score !== undefined) return `Recommended for its ${game.score}/100 Metacritic score.`
  return game.rating !== undefined ? `Recommended for its ${game.rating}/5 player rating.` : 'From the full catalog; no preferences selected.'
}

const colors = [
  { light: 'bg-[#eee9ff] text-[#5231ac]', line: 'bg-[#af98f3]' },
  { light: 'bg-[#ffecd9] text-[#984016]', line: 'bg-[#ffc089]' },
  { light: 'bg-[#e5f5e7] text-[#235c46]', line: 'bg-[#9ad4ad]' },
  { light: 'bg-[#fce8f0] text-[#8e3059]', line: 'bg-[#eca5c1]' },
  { light: 'bg-[#e9efff] text-[#2e4c91]', line: 'bg-[#a7bdf7]' },
]
const shell = 'mx-auto w-full max-w-[1200px] px-4 sm:px-7 lg:px-9'
const panel = 'rounded-[24px] border border-[#eae2da] bg-white shadow-[0_3px_14px_#38203b08]'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors'
const solid = `${button} bg-violet text-white hover:bg-[#4723ab]`
const subtle = `${button} border border-[#e6ddd7] bg-white text-ink hover:bg-[#f5efff]`
const field = 'h-11 min-w-0 rounded-xl border border-[#e8e0da] bg-[#fcfaf8] text-sm font-semibold text-ink'
const marker = 'M0-14Q2-2 14 0Q2 2 0 14Q-2 2-14 0Q-2-2 0-14Z'

function HeroIcon() {
  return <svg aria-hidden="true" viewBox="0 0 440 260" className="h-auto w-[min(100%,440px)]">
    <defs><pattern id="hero-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#e8a275" strokeWidth="1" fill="none" opacity=".45"/></pattern></defs>
    <rect x="52" y="15" width="331" height="230" rx="34" fill="url(#hero-grid)"/>
    <path d="M104 168c-22-66 27-131 103-145 82-16 154 16 167 76 13 64-46 115-119 132-77 18-133-6-151-63Z" fill="#ffbd87" opacity=".62"/>
    <ellipse cx="235" cy="201" rx="111" ry="19" fill="#e99064" opacity=".43"/>
    <path d={marker} transform="translate(93 57) scale(1.48)" fill="#6439cb"/>
    <path d={marker} transform="translate(360 54)" fill="#fff9df"/>
    <path d={marker} transform="translate(352 203) scale(1.45)" fill="#673bc8"/>
    <path d={marker} transform="translate(74 189) scale(.72)" fill="#bc502b"/>
    <path d={marker} transform="translate(301 28) scale(.42)" fill="#a65234"/>
    <circle cx="130" cy="43" r="4" fill="#af623e"/><circle cx="386" cy="158" r="4.5" fill="#b85c37"/><circle cx="105" cy="211" r="3.5" fill="#8453db"/>
    <g transform="rotate(-11 225 130)" stroke="#2c1959" strokeWidth="3.5" strokeLinejoin="round">
      <path d="M156 75h132c23 0 37 12 44 37l9 29c6 21-2 36-17 39-10 2-20-3-29-11l-22-20h-98l-23 20c-9 8-19 13-29 11-15-3-23-18-17-39l9-29c7-25 20-37 41-37Z" transform="translate(0 9)" fill="#5e37bf"/>
      <path d="M156 75h132c23 0 37 12 44 37l9 29c6 21-2 36-17 39-10 2-20-3-29-11l-22-20h-98l-23 20c-9 8-19 13-29 11-15-3-23-18-17-39l9-29c7-25 20-37 41-37Z" fill="#a586f7"/>
      <path d="M133 96c7-9 16-12 30-12h118c16 0 25 3 33 12" stroke="#d9c8ff" fill="none" strokeLinecap="round"/>
      <path d="M155 101h13v13h13v13h-13v13h-13v-13h-13v-13h13Z" fill="#3b257a"/>
      <path d="M205 132h10m18 0h10" strokeLinecap="round"/>
      <circle cx="287" cy="102" r="7" fill="#fff2a5" strokeWidth="2.4"/><circle cx="303" cy="118" r="7" fill="#ffb3cd" strokeWidth="2.4"/>
      <circle cx="271" cy="118" r="7" fill="#cdf3ad" strokeWidth="2.4"/><circle cx="287" cy="134" r="7" fill="#f8ebff" strokeWidth="2.4"/>
      <path d="M216 94h18" stroke="#f0e4ff" strokeLinecap="round"/>
    </g>
  </svg>
}

function Picker({ number, label, color, icon, value, onChange, options }: {
  number: number; label: string; color: string; icon: IconName; value: string; onChange: (value: string) => void; options: string[][]
}) {
  return <label className="min-w-0">
    <span className="mb-2 flex items-center gap-2 text-sm font-bold"><span aria-hidden="true" className={`grid size-6 place-items-center rounded-lg text-xs font-extrabold ${color}`}>{number}</span>{label}</span>
    <span className="relative block">
      <Icon name={icon} className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted"/>
      <select value={value} onChange={event => onChange(event.target.value)} aria-label={label} className={`${field} w-full appearance-none truncate pr-8 pl-9`}>
        {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <Icon name="down" className="pointer-events-none absolute top-3.5 right-3 size-4 text-muted"/>
    </span>
  </label>
}

function GameCard({ game, index, saved, onSave, explanation }: {
  game: Game; index: number; saved: boolean; onSave: () => void; explanation?: string
}) {
  const color = colors[index % colors.length]
  const metrics: { icon: IconName; label: string; value: ReactNode }[] = []
  if (game.rating !== undefined) metrics.push({ icon: 'star', label: 'Rating', value: <>{game.rating}<span className="text-sm font-medium text-muted"> / 5</span></> })
  if (game.score !== undefined) metrics.push({ icon: 'chart', label: 'Metacritic', value: game.score })
  if (game.playtime !== undefined) metrics.push({ icon: 'clock', label: 'Playtime', value: <>{game.playtime} <span className="text-sm font-medium text-muted">h</span></> })
  return <article className={`${panel} flex min-w-0 animate-arrive flex-col overflow-hidden`}>
    <div className={`h-1.5 ${color.line}`} />
    <div className="flex flex-1 flex-col p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        {!explanation ? <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold tracking-[.08em] uppercase ${color.light}`}><Icon name="bookmark" className="size-3.5"/> Saved</span> : <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold tracking-[.08em] uppercase ${color.light}`}><Icon name="spark" className="size-3.5"/> Pick {String(index + 1).padStart(2, '0')}</span>}
        <button type="button" aria-label={`${saved ? 'Remove from Play later' : 'Save to Play later'}: ${game.name}`} title={saved ? 'Remove from Play later' : 'Save to Play later'} onClick={onSave} className={`grid size-11 shrink-0 place-items-center rounded-xl border transition-colors ${saved ? 'border-[#dcd0ff] bg-[#ece4ff] text-violet hover:bg-[#dfd1ff]' : 'border-[#ebe3dc] bg-white text-muted hover:bg-[#f4eeff] hover:text-violet'}`}>
          <Icon name="bookmark" className={saved ? 'size-5 fill-current' : 'size-5'}/>
        </button>
      </div>
      <h3 className="text-[22px] leading-[1.1] font-extrabold tracking-[-.025em] [overflow-wrap:anywhere]">{game.name}</h3>
      {!!game.genres?.length && <ul aria-label="Genres" className="mt-3 flex flex-wrap gap-1.5">{game.genres.map(genre => <li key={genre} className={`rounded-lg px-2 py-0.5 text-sm font-semibold ${color.light}`}>{genre}</li>)}</ul>}
      {!!game.platforms?.length && <p className="mt-3 flex items-start gap-1.5 text-sm leading-snug text-muted"><Icon name="screen" className="mt-0.5 size-4"/><span><span className="sr-only">Platforms: </span>{game.platforms.join(' · ')}</span></p>}
      <div className="mt-auto">
        {!!metrics.length && <dl className="mt-4 flex flex-wrap items-start gap-x-4 gap-y-2 border-t border-[#eee7e1] pt-3.5 sm:gap-x-5">
          {metrics.map(({ icon, label, value }) => <div className="grow" key={label}><dt className="flex items-center gap-1 text-sm font-medium text-muted"><Icon name={icon} className="size-3.5"/>{label}</dt><dd className="mt-0.5 font-display text-lg leading-tight font-bold tabular-nums">{value}</dd></div>)}
        </dl>}
        {explanation && <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#f5f1ff] px-3 py-2.5 text-sm leading-snug font-medium text-[#503490]"><Icon name="spark" className="mt-0.5 size-4"/>{explanation}</p>}
      </div>
    </div>
  </article>
}

export default function App() {
  const [view, setView] = useState<'discover' | 'later'>('discover')
  const [filters, setFilters] = useState<Preferences>(initial)
  const [query, setQuery] = useState('')
  const [savedQuery, setSavedQuery] = useState('')
  const [order, setOrder] = useState<Order>('best')
  const [saved, setSaved] = useState(loadSaved)
  const [notice, setNotice] = useState('')
  const area = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const discover = view === 'discover'
  const activeQuery = discover ? query : savedQuery
  const criteria = { ...(discover ? filters : initial), query: activeQuery }
  const matching = games.filter(game => (discover || saved.includes(game.name)) && matches(game, criteria)).sort((a, b) => compare(order, a, b))
  const visible = discover ? matching.slice(0, 5) : matching
  const relaxKeys = discover && matching.length === 0 ? relax(criteria) : []
  const filterCount = Object.values(filters).filter(Boolean).length
  const update = (key: keyof Preferences, value: string) => setFilters(previous => ({ ...previous, [key]: value }))
  const setSearch = discover ? setQuery : setSavedQuery

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)) } catch { /* Saving still works for the current session. */ }
  }, [saved])
  function toggleSave(name: string) {
    const removing = saved.includes(name)
    setSaved(previous => removing ? previous.filter(item => item !== name) : [...previous, name])
    setNotice(removing ? `${name} removed from Play later.` : `${name} saved to Play later.`)
  }
  function go(next: 'discover' | 'later') {
    setView(next)
    window.scrollTo({ top: 0 })
  }
  function showMatches() {
    heading.current?.focus({ preventScroll: true })
    area.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  function applyRelaxation() {
    const next = { ...filters }
    relaxKeys.forEach(key => { if (key === 'query') setQuery(''); else next[key] = '' })
    setFilters(next)
    heading.current?.focus()
  }

  return <div className="flex min-h-dvh flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
    <header className="border-b border-[#eae2da] bg-[#fffdfa] pt-[env(safe-area-inset-top)] max-[500px]:pt-[max(56px,env(safe-area-inset-top))]">
      <div className={`${shell} flex min-h-[70px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5 max-[500px]:flex-col max-[500px]:items-stretch max-[500px]:gap-y-1 max-[500px]:py-1.5`}>
        <a href="#discover" onClick={event => { event.preventDefault(); go('discover') }} className="inline-flex min-h-11 items-center gap-2.5 rounded-xl text-base leading-tight font-extrabold tracking-[-.025em] sm:text-xl">
          <span className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-violet text-white shadow-[0_3px_0_#40238b] max-[500px]:size-8 max-[500px]:rounded-[10px]"><Icon name="gamepad" className="size-[23px] max-[500px]:size-5"/></span><span>What Should I Play?</span>
        </a>
        <nav aria-label="Main navigation" className="flex items-center gap-1 max-[500px]:grid max-[500px]:grid-cols-2 max-[500px]:gap-2">
          <button aria-current={discover ? 'page' : undefined} onClick={() => go('discover')} className={`${button} ${discover ? 'bg-[#eee8ff] text-[#502eaa]' : 'text-muted hover:bg-[#f6f0ff] max-[500px]:bg-[#f6f1ec]'} px-3 max-[500px]:px-1.5`}><Icon name="compass" className="size-4"/>Discover</button>
          <button aria-current={!discover ? 'page' : undefined} onClick={() => go('later')} className={`${button} ${!discover ? 'bg-[#eee8ff] text-[#502eaa]' : 'text-muted hover:bg-[#f6f0ff] max-[500px]:bg-[#f6f1ec]'} px-3 max-[500px]:px-1.5`}><Icon name="bookmark" className="size-4"/>Play later <span className="rounded-full bg-[#e9dffc] px-1.5 text-xs leading-5 text-[#53319c] tabular-nums">{saved.length}</span></button>
        </nav>
      </div>
    </header>

    <main id="discover" className={`${shell} flex-1 pt-5 pb-12 max-[500px]:pt-3 sm:pt-7`}>
      {discover ? <>
        <section aria-labelledby="title" className="relative isolate grid items-center overflow-hidden rounded-[28px] border border-[#f4c7aa] bg-[linear-gradient(110deg,#fff1df_0%,#ffe4cb_63%,#ffd3b0_100%)] max-[500px]:hidden sm:grid-cols-[1.18fr_1fr] sm:rounded-[32px]">
          <div className="relative z-10 px-5 pt-6 pb-3 sm:p-8 lg:py-9 lg:pl-10">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#f1c6a9] bg-[#fff7ec] px-2.5 py-1.5 text-xs font-extrabold tracking-[.12em] text-[#873c24] uppercase"><Icon name="spark" className="size-3.5"/> Your next game awaits</p>
            <h1 id="title" className="mt-3 text-[clamp(2.5rem,6.25vw,5.25rem)] leading-[.98] font-black tracking-[-.066em]">What should <br className="hidden sm:block"/><span className="text-violet">I play?</span></h1>
            <p className="mt-3 max-w-[390px] text-base leading-snug font-medium text-[#58435d] sm:mt-4 sm:text-lg">Pick your genre, platform, and playtime. We’ll find five games that fit.</p>
          </div>
          <div className="flex max-h-[150px] items-center justify-center overflow-hidden sm:max-h-none sm:pr-4"><div className="flex w-[245px] justify-center sm:w-full"><HeroIcon/></div></div>
        </section>

        <section aria-labelledby="preferences" className={`${panel} mt-5 p-4 max-[500px]:mt-0 sm:mt-6 sm:p-6`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-0 max-[500px]:mb-3">
            <div><div id="preferences" className="text-[23px] leading-tight font-extrabold tracking-tight"><h1 className="min-[500px]:hidden">Find your next game</h1><h2 className="max-[500px]:hidden">Find your next game</h2></div><p className="mt-1 text-sm text-muted max-[500px]:hidden">Answer three quick questions or leave any of them open.</p></div>
            {filterCount > 0 && <button onClick={() => setFilters(initial)} className={`${button} px-2 text-violet hover:bg-[#f3edff] max-[500px]:hidden`}>Reset filters</button>}
          </div>
          <div className="grid items-end gap-3 min-[550px]:grid-cols-3 lg:grid-cols-[1fr_1fr_1.13fr_auto]">
            <Picker number={1} label="What genre?" value={filters.genre} onChange={value => update('genre', value)} options={[['', 'Any genre'], ...genreOptions.map(value => [value, value])]} icon="genre" color={colors[0].light}/>
            <Picker number={2} label="Which platform?" value={filters.platform} onChange={value => update('platform', value)} options={[['', 'Any platform'], ...platformOptions.map(value => [value, value])]} icon="screen" color={colors[1].light}/>
            <Picker number={3} label="Short or long?" value={filters.length} onChange={value => update('length', value)} options={lengths} icon="clock" color={colors[2].light}/>
            <div className="contents max-[500px]:flex max-[500px]:flex-wrap max-[500px]:items-center max-[500px]:justify-between max-[500px]:gap-x-2">
              <button onClick={showMatches} className={`${solid} whitespace-nowrap max-[500px]:grow min-[550px]:col-span-3 lg:col-span-1`}>See my matches <Icon name="arrow" className="size-4"/></button>
              {filterCount > 0 && <button onClick={() => setFilters(initial)} className={`${button} ml-auto px-2 text-violet hover:bg-[#f3edff] min-[500px]:hidden`}>Reset filters</button>}
            </div>
          </div>
        </section>
      </> : <section className="rounded-[28px] border border-[#dfd4fa] bg-[#eee5ff] p-6 sm:p-9">
        <span className="grid size-11 place-items-center rounded-xl bg-violet text-white"><Icon name="bookmark"/></span>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Play later</h1>
        <p className="mt-2 max-w-md text-base text-muted">Keep games you want to try. This list is saved in this browser.</p>
      </section>}

      <section ref={area} aria-labelledby="results-title" className="mt-7 scroll-mt-4 sm:mt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
          <div>
            <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.12em] text-violet uppercase"><Icon name={discover ? 'spark' : 'bookmark'} className="size-4"/>{discover ? 'Recommendations' : 'Your collection'}</p>
            <h2 ref={heading} tabIndex={-1} id="results-title" className="rounded-md text-[29px] leading-tight font-extrabold tracking-[-.035em] sm:text-[34px]">{discover ? 'Your top matches' : 'Saved games'}</h2>
            <p role="status" className="mt-1 text-sm font-medium text-muted">{discover ? `Showing ${visible.length} of ${matching.length} matching ${matching.length === 1 ? 'game' : 'games'}` : `${matching.length} of ${saved.length} saved ${saved.length === 1 ? 'game' : 'games'}`}</p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="relative min-w-[145px] flex-1 sm:min-w-[205px]">
              <Icon name="search" className="pointer-events-none absolute top-3 left-3 size-[18px] text-muted"/>
              <input type="search" aria-label={discover ? 'Search games' : 'Search saved games'} placeholder={discover ? 'Search games…' : 'Search saved games…'} value={activeQuery} onChange={event => setSearch(event.target.value)} className={`${field} w-full bg-white pr-2 pl-9 placeholder:text-muted`}/>
            </div>
            <div className="relative min-w-0 max-w-full">
              <Icon name="sort" className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted"/>
              <select aria-label="Sort games" value={order} onChange={event => setOrder(event.target.value as Order)} className={`${field} w-[142px] appearance-none truncate bg-white pr-7 pl-9 sm:w-[172px]`}>
                {orders.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <Icon name="down" className="pointer-events-none absolute top-3.5 right-2.5 size-4 text-muted"/>
            </div>
          </div>
        </div>
        <span role="status" className="sr-only">{notice}</span>
        {visible.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((game, index) => <GameCard key={game.name} game={game} index={index} saved={saved.includes(game.name)} onSave={() => toggleSave(game.name)} explanation={discover ? reason(game, filters, query, order) : undefined}/>)}
        </div> : <div className={`${panel} px-4 py-9 text-center sm:px-8 sm:py-12`}>
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#eee8ff] text-violet"><Icon name={discover || saved.length ? 'search' : 'bookmark'}/></div>
          <h3 className="mt-3 text-xl font-extrabold">{!discover && !saved.length ? 'Nothing saved yet' : 'No games match'}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{discover
            ? relaxKeys.length ? `Try relaxing ${new Intl.ListFormat('en', { type: 'conjunction' }).format(relaxKeys.map(key => `the ${names[key]}`))} to see more games.` : 'There are no games available in this catalog.'
            : saved.length ? 'Clear your search to see the rest of your list.' : 'Use the bookmark on any game to add it to your Play later list.'}</p>
          {discover ? !!relaxKeys.length && <button onClick={applyRelaxation} className={`${subtle} mt-4`}>{relaxKeys.length > 1 ? 'Relax these filters' : relaxKeys[0] === 'query' ? 'Clear search' : `Use any ${names[relaxKeys[0]]}`}</button>
            : <button onClick={saved.length ? () => { setSavedQuery(''); heading.current?.focus() } : () => go('discover')} className={`${subtle} mt-4`}>{saved.length ? 'Clear search' : 'Discover games'}<Icon name="arrow" className="size-4"/></button>}
        </div>}
      </section>
    </main>
    <footer className="border-t border-[#eae2da] bg-[#fffdfa] pb-[env(safe-area-inset-bottom)]"><div className={`${shell} flex flex-wrap justify-between gap-x-4 gap-y-1 py-5 text-sm font-medium text-muted`}><span>Data: RAWG via Hugging Face</span><span>Playtime is as reported in the dataset.</span></div></footer>
  </div>
}
