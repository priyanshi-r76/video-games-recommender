import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import source from './games.json'

type Game = (typeof source)[number]
type Pair = [Game, Game]
type Side = 0 | 1
type Mode = 'Easy' | 'Medium' | 'Hard'
type Result = { picked: Side; correct: boolean }
const modes: Record<Mode, [number, number]> = { Easy: [13, 100], Medium: [4, 12], Hard: [0, 3] }
const genres = ['All Genres', ...Array.from(new Set(source.flatMap(game => game.genres))).sort()]
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const date = (game: Game) => dateFormat.format(new Date(game.released))
function scoreRange(game: Game) {
  const low = Math.min(90, Math.floor(game.score / 10) * 10)
  return `${low}–${low === 90 ? 100 : low + 9}`
}
const eligible = (a: Game, b: Game, mode: Mode) => {
  const gap = Math.abs(a.score - b.score)
  return a !== b && gap >= modes[mode][0] && gap <= modes[mode][1]
}
function opening(genre: string, mode: Mode, avoid?: Pair | null): Pair | null {
  const pool = source.filter(game => genre === genres[0] || game.genres.includes(genre))
  const pairs: Pair[] = []
  pool.forEach((a, index) => {
    for (let i = index + 1; i < pool.length; i++) if (eligible(a, pool[i], mode)) pairs.push([a, pool[i]])
  })
  const fresh = avoid ? pairs.filter(pair => !(pair.includes(avoid[0]) && pair.includes(avoid[1]))) : pairs
  const match = pick(fresh.length ? fresh : pairs)
  return match ? (Math.random() < .5 ? [match[1], match[0]] : match) : null
}
function firstPair(): Pair | null {
  const a = source.find(game => game.name === 'Hades')
  const b = source.find(game => game.name === 'BioShock 2')
  return a && b && eligible(a, b, 'Medium') ? [a, b] : opening(genres[0], 'Medium')
}
function load(key: string) {
  try { return localStorage.getItem(`score-showdown:${key}`) } catch { return null }
}
function save(key: string, value: string) {
  try { localStorage.setItem(`score-showdown:${key}`, value) } catch { /* Storage is optional. */ }
}

const iconPaths = {
  bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z" />,
  sound: <><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></>,
  mute: <><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 6 6m0-6-6 6"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.3 9.4a2.7 2.7 0 1 1 4.3 2.2c-1.1.7-1.6 1.1-1.6 2.4m0 3h.01"/></>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  flame: <path d="M12 22a7 7 0 0 0 7-7c0-3-1.7-5.6-4-7-.1 1.8-.9 2.7-2 3 0-4-2-6.5-4-8-1 4-4 6.4-4 12a7 7 0 0 0 7 7Z"/>,
  trophy: <><path d="M8 4h8v6a4 4 0 0 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 1h8"/></>,
  calendar: <><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v4m8-4v4M4 10h16"/></>,
  device: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v3m-4 0h8"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  bulb: <><path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-.8.7-1 1.1-1 2H9c0-.9-.2-1.3-1-2Z"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  replay: <><path d="M4 11a8 8 0 1 1 2 6m-2-6V5m0 6h6"/></>,
}
function Icon({ name, className = 'size-5' }: { name: keyof typeof iconPaths; className?: string }) {
  return <svg className={`shrink-0 ${className}`} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>
}
const spark = 'M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z'
function ArcadeArt({ side }: { side: Side }) {
  const purple = side === 0
  return <div aria-hidden="true" className={`relative flex h-[clamp(76px,13dvh,132px)] shrink-0 items-center justify-center overflow-hidden [@media(max-height:790px)]:h-[clamp(66px,11dvh,90px)] [@media(max-height:670px)_and_(orientation:portrait)]:h-[55px] [@media(max-height:520px)_and_(orientation:landscape)]:hidden ${purple ? 'bg-[#dfd2ff]' : 'bg-[#ffe393]'}`}>
    <div className="absolute inset-0 bg-[radial-gradient(circle,#27194a26_1px,transparent_1.4px)] bg-[size:13px_13px]" />
    <svg className="relative h-full w-full max-w-[360px] overflow-visible" viewBox="0 0 340 130">
      <ellipse cx="170" cy="76" rx="90" ry="43" fill={purple ? '#d1bbfa' : '#ffda71'} />
      <g fill={purple ? '#7246d8' : '#a45c10'}>
        <path d={spark} transform="translate(76 42) scale(.9)"/><path d={spark} transform="translate(263 42) scale(1.15)"/>
        <path d={spark} transform="translate(94 90) scale(.55)"/><path d={spark} transform="translate(240 101) scale(.65)"/>
        <circle cx="59" cy="72" r="2.5"/><circle cx="285" cy="77" r="2.5"/>
      </g>
      {purple ? <g transform="translate(170 65) rotate(-12) translate(-170 -65)" stroke="#301c65" strokeWidth="3.5" strokeLinejoin="round">
        <path d="M132 38h76q23 0 29 27l5 20q3 17-9 19-8 2-17-7l-17-16h-59l-17 16q-9 9-17 7-12-2-9-19l5-20q6-27 30-27Z" fill="#6037c6" transform="translate(0 5)"/>
        <path d="M132 38h76q23 0 29 27l5 20q3 17-9 19-8 2-17-7l-17-16h-59l-17 16q-9 9-17 7-12-2-9-19l5-20q6-27 30-27Z" fill="#a582f4"/>
        <path d="M117 49q6-5 16-5h73q10 0 16 5" fill="none" stroke="#e7d8ff" strokeLinecap="round"/>
        <path d="M128 53h9v9h9v9h-9v9h-9v-9h-9v-9h9Z" fill="#301c65" strokeWidth="2"/>
        <path d="M158 70h7m10 0h7" strokeLinecap="round"/>
        <circle cx="207" cy="55" r="4.5" fill="#ffe385" strokeWidth="2"/><circle cx="217" cy="65" r="4.5" fill="#ff94be" strokeWidth="2"/>
        <circle cx="197" cy="65" r="4.5" fill="#d5f78a" strokeWidth="2"/><circle cx="207" cy="75" r="4.5" fill="#faf4ff" strokeWidth="2"/>
      </g> : <g transform="translate(170 65) rotate(13) translate(-170 -65)" stroke="#543316" strokeWidth="3.5" strokeLinejoin="round">
        <rect x="130" y="16" width="82" height="106" rx="15" fill="#e89424"/><rect x="125" y="12" width="82" height="106" rx="15" fill="#ffbf46"/>
        <rect x="135" y="23" width="62" height="49" rx="7" fill="#6b461b"/><rect x="141" y="28" width="50" height="38" rx="3" fill="#fff2af" strokeWidth="2"/>
        <path d="M157 38h4v4h10v-4h4v4h4v4h4v12h-5v-5h-4v5h-5v-5h-6v5h-5v-5h-4v5h-5V46h4v-4h4Zm2 9v3h4v-3Zm10 0v3h4v-3Z" fill="#98601f" fillRule="evenodd" stroke="none"/>
        <path d="M143 81h7v6h6v7h-6v6h-7v-6h-6v-7h6Z" fill="#543316" strokeWidth="1"/>
        <circle cx="186" cy="87" r="5" fill="#fff2af" strokeWidth="2"/><circle cx="175" cy="95" r="5" fill="#fff2af" strokeWidth="2"/>
        <path d="M164 106h5m8 0h5" strokeWidth="2" strokeLinecap="round"/>
      </g>}
    </svg>
  </div>
}

const softButton = 'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#e4dbf7] bg-white px-3 text-sm font-bold shadow-[0_2px_0_#e5dbf5] transition-colors hover:bg-[#f5efff] disabled:cursor-default'
const cta = 'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition-colors'
const primaryColors = 'bg-violet text-white shadow-[0_3px_0_#3e228f] hover:bg-[#4925b0]'
const primary = `${cta} ${primaryColors}`

function Card({ game, side, result, count, hint, choose, details }: {
  game: Game; side: Side; result: Result | null; count: number; hint: boolean; choose: () => void; details: () => void
}) {
  const purple = side === 0
  const label = `Pick Game ${purple ? 'A' : 'B'}`
  return <article aria-label={game.name} className={`flex min-w-0 animate-arrive flex-col overflow-hidden rounded-[20px] border-2 bg-white shadow-[0_5px_0_#ddd0f4] sm:rounded-[26px] ${purple ? 'border-[#d5c3f6]' : 'border-[#f0d28b]'}`}>
    <div className="relative">
      <ArcadeArt side={side} />
      <span className={`absolute top-2 left-2 rounded-full px-2.5 py-1 text-xs font-extrabold tracking-[.09em] sm:top-3 sm:left-4 [@media(max-height:520px)_and_(orientation:landscape)]:static [@media(max-height:520px)_and_(orientation:landscape)]:inline-block ${purple ? 'bg-[#f3eaff] text-[#5634a2]' : 'bg-[#fff4cc] text-[#78440d]'}`}>GAME {purple ? 'A' : 'B'}</span>
    </div>
    <div className="flex flex-1 flex-col px-2.5 pt-2 pb-3 sm:px-5 sm:pt-3 sm:pb-4 [@media(max-height:520px)_and_(orientation:landscape)]:py-1">
      <h2 title={game.name} className="line-clamp-2 min-h-[2lh] break-words text-lg leading-[1.06] font-extrabold tracking-[-.025em] sm:min-h-0 sm:text-[clamp(21px,2.8vw,30px)] [@media(max-height:520px)_and_(orientation:landscape)]:line-clamp-1 [@media(max-height:520px)_and_(orientation:landscape)]:min-h-0">{game.name}</h2>
      <div className="mt-1 [@media(max-height:520px)_and_(orientation:landscape)]:grid [@media(max-height:520px)_and_(orientation:landscape)]:grid-cols-2 [@media(max-height:520px)_and_(orientation:landscape)]:gap-x-2">
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted"><Icon name="calendar" className="size-4"/><time dateTime={game.released}>{date(game)}</time></div>
        <div className="mt-2 flex min-w-0 items-center gap-1 overflow-hidden sm:gap-1.5 [@media(max-height:520px)_and_(orientation:landscape)]:order-3 [@media(max-height:520px)_and_(orientation:landscape)]:col-span-2 [@media(max-height:520px)_and_(orientation:landscape)]:mt-0" title={game.genres.join(', ')}>
          {game.genres.slice(0, 2).map((genre, index) => <span key={genre} className={`truncate rounded-md px-1.5 py-0.5 text-sm font-semibold sm:overflow-visible sm:whitespace-nowrap ${index === 1 ? 'max-[420px]:hidden' : ''} ${purple ? 'bg-[#efe6ff] text-[#503398]' : 'bg-[#fff1c6] text-[#744612]'}`}>{genre}</span>)}
        </div>
        <button onClick={details} aria-label={`Details for ${game.name}`} title={game.platforms.join(', ')} className="flex min-h-11 w-full min-w-0 items-center gap-1.5 rounded-lg text-left text-sm font-medium text-muted hover:text-ink">
          <Icon name="device" className="size-4"/><span className="truncate">{game.platforms[0]}</span>{game.platforms.length > 1 && <span className="shrink-0 font-bold">+{game.platforms.length - 1}</span>}
          <Icon name="chevron" className="size-3.5 -rotate-90"/>
        </button>
      </div>
      <div className="mt-auto grid gap-2 [@media(max-height:520px)_and_(orientation:landscape)]:mt-1 [@media(max-height:520px)_and_(orientation:landscape)]:grid-cols-2">
        <div className={`flex min-h-11 items-center justify-between gap-1 rounded-xl px-2.5 sm:min-h-[50px] sm:px-3 [@media(max-height:520px)_and_(orientation:landscape)]:min-h-11 ${purple ? 'bg-[#f5effe]' : 'bg-[#fff7e0]'}`}>
          <span className="text-xs font-extrabold tracking-[.075em] text-muted uppercase sm:text-sm sm:tracking-[.06em]">Metacritic</span>
          <span aria-hidden={!!result} className={`font-display text-xl leading-none font-bold tabular-nums sm:text-2xl ${purple ? 'text-[#5830b6]' : 'text-[#834409]'}`}>{result ? (count === 1 ? game.score : Math.round(game.score * count)) : hint ? scoreRange(game) : '?'}</span>
        </div>
        <button disabled={!!result} onClick={choose} aria-label={result ? undefined : `${label}: ${game.name}`} className={`${cta} ${purple ? primaryColors : 'bg-[#ffcd5c] text-[#422813] shadow-[0_3px_0_#d9992b] hover:bg-[#ffd777]'} disabled:opacity-100`}>
          {result ? (result.picked === side ? 'Your pick' : 'Not picked') : label}
          {!result && <Icon name="arrow" className="size-4"/>}
        </button>
      </div>
    </div>
  </article>
}

function Modal({ title, children, close }: { title: string; children: ReactNode; close?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => { node?.close() }
  }, [])
  return <dialog ref={dialog} aria-labelledby="modal-title" onCancel={event => { event.preventDefault(); close?.() }} onClick={event => { if (event.target === event.currentTarget) close?.() }} className="m-auto max-h-[calc(100dvh-32px)] w-[min(440px,calc(100%-32px))] animate-arrive overflow-y-auto rounded-[26px] border-2 border-[#e2d3fa] bg-white p-5 text-ink shadow-[0_10px_0_#30155c28] backdrop:bg-[#29164b85] sm:p-7">
    <div className="flex items-center justify-between gap-2"><h2 id="modal-title" className="text-2xl font-extrabold sm:text-3xl">{title}</h2>{close && <button className={`${softButton} size-11 px-0`} aria-label="Close" onClick={close} autoFocus><Icon name="close"/></button>}</div>
    {children}
  </dialog>
}

export default function App() {
  const [genre, setGenre] = useState(genres[0])
  const [mode, setMode] = useState<Mode>('Medium')
  const [pair, setPair] = useState(firstPair)
  const [seen, setSeen] = useState(() => new Set(pair))
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(() => Math.max(0, Number(load('best')) || 0))
  const [muted, setMuted] = useState(() => load('muted') === 'true')
  const [hint, setHint] = useState<Side | null>(null)
  const [hintUsed, setHintUsed] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [count, setCount] = useState(0)
  const [end, setEnd] = useState<'lost' | 'complete' | null>(null)
  const [overlay, setOverlay] = useState<'help' | Game | null>(null)
  const audio = useRef<AudioContext | null>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const firstCard = useRef<HTMLDivElement>(null)
  const restorePlayFocus = useRef(false)

  function sound(notes: number[]) {
    if (muted || !window.AudioContext) return
    try {
      const ctx = audio.current ??= new AudioContext()
      void ctx.resume().catch(() => {})
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        const start = ctx.currentTime + i * .10
        osc.type = 'triangle'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(.001, start)
        gain.gain.exponentialRampToValueAtTime(.13, start + .023)
        gain.gain.exponentialRampToValueAtTime(.001, start + .16)
        osc.connect(gain).connect(ctx.destination)
        osc.start(start)
        osc.stop(start + .17)
      })
    } catch { /* The game still works without sound. */ }
  }
  function start(nextGenre = genre, nextMode = mode) {
    if (end) restorePlayFocus.current = true
    const match = opening(nextGenre, nextMode, pair)
    setPair(match); setSeen(new Set(match)); setStreak(0); setHint(null); setHintUsed(false)
    setResult(null); setCount(0); setEnd(null)
  }
  function guess(side: Side) {
    if (!pair || result || end) return
    const correct = pair[side].score >= pair[side === 0 ? 1 : 0].score
    setCount(0); setResult({ picked: side, correct })
    sound(correct ? [523, 659, 784] : [392, 294, 196])
    if (correct) {
      const next = streak + 1
      setStreak(next)
      if (next > best) { setBest(next); save('best', String(next)) }
    }
  }
  function nextRound() {
    if (!pair || !result?.correct) return
    const side = result.picked
    const challenger = pick(source.filter(game => (
      !seen.has(game) && (genre === genres[0] || game.genres.includes(genre)) && eligible(pair[side], game, mode)
    )))
    if (!challenger) { setEnd('complete'); return }
    const winner = pair[side]
    restorePlayFocus.current = true
    setSeen(new Set([...seen, challenger]))
    setPair(side === 0 ? [winner, challenger] : [challenger, winner])
    setResult(null); setCount(0); setHint(null)
  }
  useEffect(() => {
    if (!result) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCount(1); return }
    let frame = 0
    let start: number | undefined
    function animate(now: number) {
      start ??= now
      const progress = Math.min((now - start) / 730, 1)
      setCount(1 - (1 - progress) ** 2)
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [result])
  useEffect(() => {
    if (count !== 1 || !result || overlay) return
    if (result.correct) { nextButton.current?.focus(); return }
    const timer = setTimeout(() => setEnd('lost'), 620)
    return () => clearTimeout(timer)
  }, [count, result, overlay])
  useEffect(() => {
    if (!result && pair && restorePlayFocus.current) {
      restorePlayFocus.current = false
      firstCard.current?.querySelector<HTMLButtonElement>('[aria-label^="Pick "]')?.focus()
    }
  }, [pair, result])

  return <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#f3efff] bg-[radial-gradient(circle,#a892d94a_1px,transparent_1.3px),linear-gradient(145deg,#f2eaff,#f5f1ff_54%,#eee7fc)] bg-[size:19px_19px,100%_100%] pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
    <header className="shrink-0 border-b border-[#e5dcf5] bg-[#fbf9ff]">
      <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-2 px-3 sm:h-[62px] sm:px-6 [@media(max-height:520px)_and_(orientation:landscape)]:h-12">
        <div className="flex items-center gap-2 text-base leading-none font-extrabold tracking-tight sm:text-xl"><span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-violet text-[#ffe27e] shadow-[0_2px_0_#3e228f] sm:size-9"><Icon name="bolt" className="size-5 fill-current"/></span>Score Showdown</div>
        <div className="flex items-center gap-2">
          <button onClick={() => setOverlay('help')} className={softButton} aria-label="How to play"><Icon name="help" className="size-4"/><span className="max-[380px]:hidden">How to play</span></button>
          <button aria-label="Mute sound" aria-pressed={muted} title={muted ? 'Unmute sound' : 'Mute sound'} onClick={() => { setMuted(!muted); save('muted', String(!muted)) }} className={`${softButton} size-11 px-0`}><Icon name={muted ? 'mute' : 'sound'}/></button>
        </div>
      </div>
    </header>

    <main className="relative mx-auto flex w-full max-w-[936px] flex-1 flex-col items-center px-3 pb-2 sm:px-6">
      <section className="relative w-full pt-[clamp(10px,3.5dvh,38px)] pb-[clamp(9px,2.6dvh,25px)] text-center [@media(max-height:520px)_and_(orientation:landscape)]:hidden">
        <svg aria-hidden="true" className="pointer-events-none absolute top-[24%] left-[4%] hidden h-24 w-20 text-[#a47be7] sm:block" viewBox="0 0 80 96"><path d={spark} fill="currentColor" transform="translate(37 25) scale(1.6)"/><path d={spark} fill="#f2ba46" transform="translate(15 59) scale(.85)"/><circle cx="62" cy="72" r="3" fill="#b997f0"/></svg>
        <svg aria-hidden="true" className="pointer-events-none absolute top-[25%] right-[4%] hidden h-24 w-20 text-[#eca939] sm:block" viewBox="0 0 80 96"><path d={spark} fill="currentColor" transform="translate(46 35) scale(1.75)"/><path d={spark} fill="#a47be7" transform="translate(66 69) scale(.85)"/><circle cx="19" cy="68" r="3" fill="#b997f0"/></svg>
        <div className="inline-flex items-center gap-1 rounded-full border border-[#dfd1f7] bg-[#faf6ff] px-3 py-1 text-xs font-extrabold tracking-[.13em] text-[#5835ac] uppercase [@media(max-height:650px)_and_(orientation:portrait)]:hidden"><Icon name="bolt" className="size-3.5 fill-current"/> The Metacritic Guessing Game</div>
        <h1 className="mt-1 text-[clamp(30px,7.7vw,74px)] leading-[1.05] font-black tracking-[-.065em] sm:mt-2">Score <span className="ml-[.065em] text-violet">Showdown</span></h1>
        <p className="mt-1 text-sm font-medium text-muted sm:mt-2 sm:text-lg">Two games enter. Which one scored higher?</p>
      </section>

      <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:gap-3 [@media(max-height:520px)_and_(orientation:landscape)]:mt-1">
        <label className="relative flex min-w-0 items-center rounded-xl border border-[#e5d9f7] bg-white shadow-[0_2px_0_#e4d9f4]">
          <Icon name="grid" className="pointer-events-none absolute left-2 size-4 text-violet sm:left-3"/>
          <select aria-label="Genre" value={genre} disabled={!!result} onChange={event => { const value = event.target.value; setGenre(value); start(value, mode) }} className="h-11 w-[112px] appearance-none truncate rounded-xl pr-6 pl-7 text-sm font-bold sm:w-[172px] sm:pl-9">
            {genres.map(item => <option key={item}>{item}</option>)}
          </select>
          <Icon name="chevron" className="pointer-events-none absolute right-1.5 size-4 text-muted sm:right-3"/>
        </label>
        <div role="group" aria-label="Difficulty" className="flex rounded-[13px] border border-[#e5d9f7] bg-white p-0.5 shadow-[0_2px_0_#e4d9f4]">
          {(Object.keys(modes) as Mode[]).map(item => <button key={item} title={`${modes[item][0]}–${modes[item][1]} points apart`} aria-label={item} aria-pressed={mode === item} disabled={!!result} onClick={() => { if (mode !== item) { setMode(item); start(genre, item) } }} className={`min-h-11 rounded-[10px] px-2.5 text-sm font-bold transition-colors sm:px-4 ${mode === item ? 'bg-violet text-white' : 'text-muted hover:bg-[#f3ebff]'}`}>{item}</button>)}
        </div>
      </div>

      <div className="my-[clamp(6px,1.7dvh,16px)] flex w-full items-center justify-between gap-2 [@media(max-height:520px)_and_(orientation:landscape)]:my-1">
        <p className="rounded-full bg-[#e8ddfc] px-2.5 py-1 text-xs font-extrabold tracking-[.09em] text-[#523597] uppercase sm:px-3">Round {streak + (result?.correct ? 0 : 1)}</p>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#eddef5] bg-white px-2 py-1 text-sm font-semibold sm:px-3"><Icon name="flame" className="size-4 fill-[#ffe0c3] text-[#b44a21]"/>Streak <strong className="ml-0.5 tabular-nums">{streak}</strong></span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#eddef5] bg-white px-2 py-1 text-sm font-semibold sm:px-3"><Icon name="trophy" className="size-4 text-[#95620e]"/>Best <strong className="ml-0.5 tabular-nums">{best}</strong></span>
        </div>
      </div>

      {pair ? <div className="relative grid w-full grid-cols-2 gap-3 sm:gap-8" ref={firstCard}>
        {pair.map((game, position) => <Card key={game.name} game={game} side={position as Side} result={result} count={count} hint={hint === position} choose={() => guess(position as Side)} details={() => setOverlay(game)}/>)}
        <span aria-hidden="true" className="pointer-events-none absolute top-[clamp(24px,6dvh,65px)] left-1/2 grid size-8 -translate-x-1/2 -rotate-8 place-items-center rounded-full border-2 border-white bg-ink font-display text-xs font-bold text-white shadow-[0_2px_0_#8c70be] sm:size-12 sm:text-base [@media(max-height:520px)_and_(orientation:landscape)]:hidden">VS</span>
      </div> : <div className="w-full rounded-[24px] border-2 border-[#dfd0f7] bg-white p-6 text-center sm:p-12"><Icon name="help" className="mx-auto mb-3 size-8 text-violet"/><h2 className="text-xl font-extrabold">No matchups here</h2><p className="mt-1 text-sm text-muted">Try a different genre or difficulty for this run.</p><button className={`${softButton} mt-4`} onClick={() => { setGenre(genres[0]); setMode('Medium'); start(genres[0], 'Medium') }}>Reset filters</button></div>}

      {pair && <div className="mt-[clamp(7px,1.8dvh,17px)] flex min-h-11 flex-wrap items-center justify-center gap-x-3 gap-y-0 [@media(max-height:520px)_and_(orientation:landscape)]:mt-1">
        {!result && <><button disabled={hintUsed} className={`${softButton} disabled:bg-[#e9ddf7] disabled:text-muted`} onClick={() => { setHint(Math.random() < .5 ? 0 : 1); setHintUsed(true); sound([660, 880]) }}><Icon name="bulb" className="size-4 text-[#79479d]"/>{hintUsed ? 'Hint used' : 'Use 50:50 Hint'}</button><span className="text-sm font-medium text-muted max-[345px]:hidden">{hintUsed ? (hint !== null ? `Range shown on Game ${hint === 0 ? 'A' : 'B'}` : 'No hints left') : '1 per run'}</span><span className="sr-only" role="status">{hint !== null ? `Estimated score range for ${pair[hint].name}: ${scoreRange(pair[hint])}.` : ''}</span></>}
        {result && <><span role="status" className="text-sm font-bold text-ink">{count < 1 ? 'Revealing scores…' : `${result.correct ? (pair[0].score === pair[1].score ? 'Tie! That counts.' : 'Nice pick!') : 'Not quite!'} ${pair[0].score} to ${pair[1].score}`}</span>{result.correct && count === 1 && <button ref={nextButton} onClick={nextRound} className={softButton}>Next round <Icon name="arrow" className="size-4"/></button>}</>}
      </div>}
    </main>
    <footer className="shrink-0 px-3 pt-1 pb-[clamp(4px,1.4dvh,14px)] text-center text-sm font-medium text-muted">Data: RAWG via Hugging Face</footer>

    {overlay === 'help' && <Modal title="How to play" close={() => setOverlay(null)}>
      <ol className="mt-4 grid gap-3">
        {[
          ['bolt', 'Pick the higher score', 'Compare the release dates, genres, and platforms. Then pick the game you think has the higher Metacritic score. Ties count as correct.'],
          ['flame', 'Keep the streak going', 'A correct pick stays and faces a new challenger. One miss ends the run.'],
          ['bulb', 'Use a clue', 'Your one hint per run reveals the score range for one game.'],
        ].map(([icon, title, copy]) => <li key={title} className="flex gap-3 rounded-xl bg-[#f6f0ff] p-3"><Icon name={icon as keyof typeof iconPaths} className="mt-0.5 size-5 text-violet"/><div><strong>{title}</strong><p className="text-sm text-muted">{copy}</p></div></li>)}
      </ol>
      <p className="mt-3 text-sm text-muted">Score gaps: Easy 13+ · Medium 4–12 · Hard 0–3. Changing genre or difficulty starts a new run.</p>
      <button className={`${primary} mt-4`} onClick={() => setOverlay(null)}>Got it <Icon name="check" className="size-4"/></button>
    </Modal>}
    {overlay && overlay !== 'help' && <Modal title={overlay.name} close={() => setOverlay(null)}>
      <dl className="mt-4 grid gap-3 text-sm">
        {[['Release date', date(overlay)], ['Genres', overlay.genres.join(', ')], ['Platforms', overlay.platforms.join(', ')]].map(([label, value]) => <div key={label} className="rounded-xl bg-[#f6f0ff] p-3"><dt className="font-bold">{label}</dt><dd className="mt-0.5 text-muted">{value}</dd></div>)}
      </dl>
    </Modal>}
    {end && !overlay && <Modal title={end === 'lost' ? 'Game over!' : 'Run complete!'}>
      <p className="mt-2 text-sm text-muted">{end === 'lost' && pair ? `${pair[0].name}: ${pair[0].score} · ${pair[1].name}: ${pair[1].score}` : 'No unseen challengers fit this winner’s difficulty and genre.'}</p>
      <div className="my-5 grid grid-cols-2 gap-3">{[['Your streak', streak], ['Best streak', best]].map(([label, value]) => <div key={label} className="rounded-xl bg-[#f4ecff] p-3 text-center"><p className="text-sm font-bold text-muted">{label}</p><p className="font-display text-3xl font-bold text-violet">{value}</p></div>)}</div>
      <button autoFocus className={primary} onClick={() => start()}><Icon name="replay" className="size-4"/> Play again</button>
    </Modal>}
  </div>
}
