import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, Bell, CalendarDays, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, Clock3, Filter, LayoutDashboard, Menu, MessageCircle,
  MoreHorizontal, Phone, PhoneIncoming, Plus, Search, Send, Settings2, ShieldCheck, Sparkles, TrendingUp,
  UserRound, Wallet, X,
} from 'lucide-react'
import type { AppToast } from '../App'
import type { BookingSlot, BookingStatus, ChatMessage, ChatThread, ConversationFilter, ConversationFocus, MissedCallLead, PendingNewBookingAction, PendingRescheduleAction, ServiceItem } from '../types/agap'
import { BrandLogo } from './BrandLogo'
import { findOverlappingBookingIds, formatBookingTimeRange, formatDurationBadge, parseStartTimeMinutes } from '../lib/bookingTime'

type View = 'Overview' | 'Bookings' | 'Conversations' | 'Services' | 'Reports'
interface DashboardWorkspaceProps {
  bookings: BookingSlot[]
  threads: ChatThread[]
  leads: MissedCallLead[]
  services: ServiceItem[]
  autoAnswered: number
  missedCallsRecovered: number
  monthlyMissedCallsRecovered: number
  onServicesChange: (services: ServiceItem[]) => void
  onAddBooking: (booking: BookingSlot) => void
  onUpdateBooking: (id: string, updates: Partial<BookingSlot>) => void
  onUpdateBookingStatus: (id: string, status: BookingStatus) => void
  onToggleThreadBot: (threadId: string) => void
  onMessage: (threadId: string, message: ChatMessage) => void
  onUpdateThread: (threadId: string, updates: Partial<ChatThread>) => void
  onFocusConversation: (threadId: string, filter?: ConversationFilter) => void
  onNotify: AppToast
  onOpenWizard: () => void
  conversationFocus: ConversationFocus | null
}

const navigation: { name: View; icon: typeof LayoutDashboard }[] = [
  { name: 'Overview', icon: LayoutDashboard }, { name: 'Bookings', icon: CalendarDays },
  { name: 'Conversations', icon: MessageCircle }, { name: 'Services', icon: Settings2 }, { name: 'Reports', icon: TrendingUp },
]
const statusClass: Record<BookingStatus, string> = { Confirmed: 'status-confirmed', Pending: 'status-pending', Cancelled: 'status-cancelled' }
const dateToday = 'Mon, Nov 30'

function Avatar({ initials, className = '' }: { initials: string; className?: string }) {
  return <span className={`avatar ${className}`}>{initials}</span>
}

function StatusPill({ status }: { status: BookingStatus }) {
  return <span className={`status-pill ${statusClass[status]}`}><span />{status}</span>
}

function MissedCallBadge({ channel }: { channel: ChatThread['channel'] }) {
  const isMessenger = channel === 'messenger'
  return <span className="missed-call-badge">{isMessenger ? <MessageCircle size={12} /> : <Phone size={12} />}Missed Call · {isMessenger ? 'Messenger' : 'SMS'}</span>
}

function BookingSourceBadge({ booking }: { booking: BookingSlot }) {
  const source = booking.source ?? (booking.recoveredByAgap ? 'ai-messenger' : 'manual')
  const isMessenger = source === 'ai-messenger'
  const isCall = source === 'ai-call'
  const label = isMessenger ? 'AI · Messenger' : isCall ? 'AI · Missed Call' : 'Manual'
  return <span className={`booking-source${isMessenger ? ' ai-source' : ''}${isCall ? ' call-source' : ''}${source === 'manual' ? ' manual-source' : ''}`}>
    {isMessenger ? <Sparkles size={11} /> : isCall ? <PhoneIncoming size={11} /> : <CalendarDays size={11} />}{label}
  </span>
}

function formatWeekCardTime(booking: BookingSlot) {
  const [start = '', end = ''] = formatBookingTimeRange(booking.startTime, booking.durationMinutes).split(' – ')
  const startMatch = start.match(/^(.+)\s(AM|PM)$/)
  const endMatch = end.match(/^(.+)\s(AM|PM)$/)
  const timeRange = startMatch && endMatch && startMatch[2] === endMatch[2]
    ? `${startMatch[1]} – ${endMatch[1]} ${endMatch[2]}`
    : `${start} – ${end}`
  return `${timeRange} · ${formatDurationBadge(booking.durationMinutes)}`
}

function StaffMicroChip({ staff }: { staff: string }) {
  const initials = staff.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
  return <span className="staff-micro-chip"><span>{initials}</span>{staff}</span>
}

function Sidebar({ active, onChange, onNotify, onOpenWizard }: { active: View; onChange: (view: View) => void; onNotify: AppToast; onOpenWizard: () => void }) {
  return <aside className="sidebar">
    <div className="sidebar-brand"><BrandLogo compact /></div>
    <div className="business-switcher"><span className="business-avatar">G</span><span><strong>Glow Salon</strong><small>La Trinidad, Benguet</small></span><ChevronDown size={15} /></div>
    <p className="nav-label">WORKSPACE</p>
    <nav className="side-nav" aria-label="Main navigation">{navigation.map(({ name, icon: Icon }) => <button key={name} className={`nav-item${active === name ? ' active' : ''}`} onClick={() => onChange(name)}><Icon size={18} strokeWidth={1.8} /><span>{name}</span>{name === 'Conversations' && <i className="nav-count">2</i>}</button>)}</nav>
    <div className="sidebar-bottom">
      <div className="sidebar-tip"><span className="tip-icon"><Sparkles size={15} /></span><strong>Make every reply count</strong><p>Your AI answered 84% of inquiries this week.</p><button onClick={() => onChange('Reports')}>See your impact <ArrowRight size={13} /></button></div>
      <button className="nav-item" onClick={() => onNotify('Help center opened')}><CircleHelp size={18} /> Help center</button>
      <button className="nav-item wizard-switch" onClick={onOpenWizard}><Settings2 size={18} /> Wizard setup <ArrowRight size={14} /></button>
      <button className="profile-button" onClick={() => onNotify('Account settings opened')}><Avatar initials="GS" /><span><strong>Glow Salon</strong><small>Owner account</small></span><MoreHorizontal size={17} /></button>
    </div>
  </aside>
}

function Topbar({ onNotify }: { onNotify: AppToast }) {
  return <header className="topbar"><div className="topbar-branch"><span className="mobile-mark">G</span><span>Glow Salon <span className="crumb-dot">·</span> La Trinidad</span><ChevronDown size={14} /></div><div className="topbar-actions"><span className="bot-online"><span />Bot Online</span><button className="topbar-icon" onClick={() => onNotify('You’re all caught up')} aria-label="Notifications"><Bell size={17} /><i /></button><button className="help-button" onClick={() => onNotify('Help center opened')}><CircleHelp size={16} /> Help</button></div></header>
}

function MiniSparkline({ values, color = '#0b8d65' }: { values: number[]; color?: string }) {
  const max = Math.max(...values, 1)
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${27 - (value / max) * 22}`).join(' ')
  return <svg className="sparkline" viewBox="0 0 100 32" role="img" aria-label="Daily values, Monday through Sunday">
    <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    {values.map((value, index) => <circle key={index} cx={(index / (values.length - 1)) * 100} cy={27 - (value / max) * 22} r="2" fill={color}><title>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}: {value.toLocaleString()}</title></circle>)}
  </svg>
}

function KpiCard({ label, value, delta, icon: Icon, spark, tone = 'green', sub, onClick }: { label: string; value: string; delta: string; icon: typeof CalendarDays; spark: number[]; tone?: string; sub: string; onClick?: () => void }) {
  const target = Number(value.replace(/[^\d]/g, ''))
  const prefix = value.startsWith('₱') ? '₱' : ''
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [count, setCount] = useState(() => reduceMotion ? target : 0)
  const countRef = useRef(count)
  useEffect(() => {
    if (reduceMotion) {
      countRef.current = target
      const frame = requestAnimationFrame(() => setCount(target))
      return () => cancelAnimationFrame(frame)
    }
    const start = performance.now()
    const startCount = countRef.current
    let frame = 0
    const animate = (now: number) => {
      const progress = Math.min((now - start) / 850, 1)
      const eased = 1 - (1 - progress) ** 3
      const next = Math.round(startCount + (target - startCount) * eased)
      countRef.current = next
      setCount(next)
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [reduceMotion, target])
  return <article
    className={`kpi-card${onClick ? ' kpi-card-clickable' : ''}`}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    aria-label={onClick ? `${label}: ${value}. View log` : undefined}
    onClick={onClick}
    onKeyDown={onClick ? (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onClick()
      }
    } : undefined}
  >
    <div className={`kpi-icon ${tone}`}><Icon size={17} /></div>
    <span className="kpi-delta"><ArrowUpRight size={13} />{delta}</span>
    <p>{label}</p>
    <strong className="kpi-value">{prefix}{count.toLocaleString()}</strong>
    <div className="kpi-footer"><span>{sub}</span><MiniSparkline values={spark} color={tone === 'amber' ? '#d97706' : tone === 'blue' ? '#4c83c3' : '#0b8d65'} /></div>
    {onClick && <span className="kpi-card-hint">View log <ArrowRight size={12} /></span>}
  </article>
}

function SectionHeader({ title, link, onClick }: { title: string; link?: string; onClick?: () => void }) {
  return <div className="section-header"><h2>{title}</h2>{link && <button className="inline-link" onClick={onClick}>{link}<ArrowRight size={14} /></button>}</div>
}

function BookingRow({ booking, onCycle, compact = false, overlap = false, onOpen }: { booking: BookingSlot; onCycle: (booking: BookingSlot) => void; compact?: boolean; overlap?: boolean; onOpen?: (booking: BookingSlot) => void }) {
  const initials = booking.customer.split(' ').map((part) => part[0]).slice(0, 2).join('')
  return <div className={`booking-row${compact ? ' booking-row-compact' : ''}`} role={onOpen ? 'button' : undefined} tabIndex={onOpen ? 0 : undefined}
    onClick={onOpen ? () => onOpen(booking) : undefined}
    onKeyDown={onOpen ? (event) => {
      if (event.target !== event.currentTarget) return
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onOpen(booking)
      }
    } : undefined}>
    <div className="booking-time"><strong>{formatBookingTimeRange(booking.startTime, booking.durationMinutes)}</strong><span>{booking.durationMinutes} min</span></div><div className="booking-row-divider" />
    <Avatar initials={initials} /><div className="booking-person"><strong>{booking.customer}</strong><span>{booking.service}</span></div>
    {!compact && booking.staff && <span className="booking-staff"><UserRound size={13} />{booking.staff}</span>}
    {!compact && <BookingSourceBadge booking={booking} />}
    <span className="booking-price">₱{booking.price.toLocaleString()}</span>
    <span className="booking-row-actions">{overlap && <span className="overlap-badge">Overlap</span>}<button className="status-button" onClick={(event) => { event.stopPropagation(); onCycle(booking) }} aria-label={`Change ${booking.customer} status`}><StatusPill status={booking.status} /></button></span>
  </div>
}

function Overview({ bookings, threads, leads, autoAnswered, missedCallsRecovered, onChangeView, onOpenMissedCalls, onOpenBooking, onCycle, onNotify }: {
  bookings: BookingSlot[]; threads: ChatThread[]; leads: MissedCallLead[]; autoAnswered: number; missedCallsRecovered: number; onChangeView: (view: View) => void; onOpenMissedCalls: () => void; onOpenBooking: (booking: BookingSlot) => void; onCycle: (booking: BookingSlot) => void; onNotify: AppToast
}) {
  const [chartMode, setChartMode] = useState<'revenue' | 'bookings'>('revenue')
  const todayBookings = bookings.filter((booking) => booking.date === dateToday).sort((first, second) => parseStartTimeMinutes(first.startTime) - parseStartTimeMinutes(second.startTime))
  const overlapIds = findOverlappingBookingIds(bookings)
  const recoveredRevenue = bookings.filter((booking) => booking.recoveredByAgap && booking.status === 'Confirmed').reduce((total, booking) => total + booking.price, 0)
  const recent = threads.slice(0, 3)
  const chartDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const chartData = chartDays.map((day) => {
    const dayBookings = bookings.filter((booking) => booking.date.startsWith(day) && booking.status !== 'Cancelled')
    const servicesByCount = dayBookings.reduce<Record<string, number>>((counts, booking) => {
      counts[booking.service] = (counts[booking.service] ?? 0) + 1
      return counts
    }, {})
    const topService = Object.entries(servicesByCount).sort((first, second) => second[1] - first[1])[0]?.[0] ?? 'No bookings'
    return { day, count: dayBookings.length, revenue: dayBookings.reduce((total, booking) => total + booking.price, 0), topService }
  })
  const chartMaximum = Math.max(...chartData.map((item) => chartMode === 'revenue' ? item.revenue : item.count), 1)
  const weekRevenue = chartData.reduce((total, item) => total + item.revenue, 0)
  const weekBookings = chartData.reduce((total, item) => total + item.count, 0)
  return <div className="view-content overview-view">
    <div className="page-intro"><div><p className="eyebrow">MONDAY, NOVEMBER 30, 2026 <span>·</span> LA TRINIDAD</p><h1>Magandang araw, Glow Salon</h1><p className="intro-subtitle">Walang na-miss na customer today. Your business is in good hands.</p></div><button className="date-button"><CalendarDays size={15} /> Today <ChevronDown size={14} /></button></div>
    <div className="kpi-grid">
      <KpiCard label="Bookings Today" value={`${todayBookings.length}`} delta="+18.2%" icon={CalendarDays} spark={[3, 4, 2, 5, 6, 8, 4]} sub="vs. last Monday" />
      <KpiCard label="Inquiries Auto-Answered" value={`${autoAnswered}`} delta="+12.4%" icon={MessageCircle} spark={[18, 24, 21, 29, 32, 38, autoAnswered]} tone="blue" sub="this week" />
      <KpiCard label="Missed Calls Recovered" value={`${missedCallsRecovered}`} delta="+2 this week" icon={Phone} spark={[1, 1, 2, 2, 3, 4, missedCallsRecovered]} tone="amber" sub="appointments saved" onClick={onOpenMissedCalls} />
      <KpiCard label="Est. Weekly Revenue" value={`₱${(24850 + recoveredRevenue).toLocaleString()}`} delta="+8.6%" icon={Wallet} spark={[3200, 4100, 3500, 5200, 6000, 7400, 4850 + recoveredRevenue]} sub="from booked services" />
    </div>
    <div className="overview-primary-grid">
      <section className="panel schedule-panel"><SectionHeader title="Today's schedule" link="Full schedule" onClick={() => onChangeView('Bookings')} /><div className="schedule-summary"><span><span className="summary-dot" />{todayBookings.filter((booking) => booking.status !== 'Cancelled').length} appointments</span><span>Monday, Nov 30</span></div><div className="booking-list">{todayBookings.map((booking) => <BookingRow key={booking.id} booking={booking} onCycle={onCycle} onOpen={onOpenBooking} overlap={overlapIds.has(booking.id)} />)}</div><button className="add-appointment-link" onClick={() => onChangeView('Bookings')}><Plus size={15} /> Add appointment</button></section>
      <section className="panel chart-panel"><div className="chart-heading"><h2>Bookings & revenue</h2><button className="inline-link" onClick={() => onChangeView('Reports')}>View report <ArrowRight size={14} /></button></div><div className="chart-controls"><div className="chart-mode-toggle" role="group" aria-label="Chart metric"><button className={chartMode === 'revenue' ? 'selected' : ''} aria-pressed={chartMode === 'revenue'} onClick={() => setChartMode('revenue')}>Revenue (₱)</button><button className={chartMode === 'bookings' ? 'selected' : ''} aria-pressed={chartMode === 'bookings'} onClick={() => setChartMode('bookings')}>Bookings</button></div></div><p className="chart-description">A healthy week is taking shape.</p><div className="bar-chart"><div className="chart-y-labels">{[4, 3, 2, 1, 0].map((step) => <span key={step}>{chartMode === 'revenue' ? `₱${Math.round(chartMaximum * step / 4).toLocaleString()}` : Math.round(chartMaximum * step / 4)}</span>)}</div><div className="chart-plot"><div className="chart-gridlines"><i /><i /><i /><i /><i /></div><div className="chart-bars">{chartData.map((item) => {
        const amount = chartMode === 'revenue' ? item.revenue : item.count
        const barHeight = Math.max(amount ? 6 : 0, (amount / chartMaximum) * 90)
        return <div className="chart-bar-group" key={item.day} tabIndex={0} aria-label={`${item.day}: ₱${item.revenue.toLocaleString()}, ${item.count} bookings, top service ${item.topService}`}>
          <div className="chart-tooltip"><strong>{item.day}</strong><span>₱{item.revenue.toLocaleString()} · {item.count} slots</span><small>{item.topService}</small></div>
          <div className={`chart-bar ${chartMode}`} style={{ height: `${barHeight}%` }} />
          <small>{item.day}</small>
        </div>
      })}</div></div></div><div className="chart-total compact-chart-total"><span><small>BOOKED THIS WEEK</small><strong>{weekBookings} <i>slots</i></strong></span><span><small>EST. REVENUE</small><strong>₱{weekRevenue.toLocaleString()}</strong></span><span className="chart-trend"><ArrowUpRight size={14} /> 8.6%</span></div></section>
    </div>
    <div className="overview-secondary-grid">
      <section className="panel recent-panel"><SectionHeader title="Recent conversations" link="Open inbox" onClick={() => onChangeView('Conversations')} />{recent.map((thread) => <button className="recent-thread" key={thread.id} onClick={() => onChangeView('Conversations')}><Avatar initials={thread.avatar} /><span className="recent-thread-copy"><strong>{thread.customer}</strong><small>{thread.lastMessage}</small></span><span className={`channel-mini ${thread.channel === 'sms' ? 'sms' : ''}`}>{thread.channel === 'sms' ? 'SMS' : <MessageCircle size={12} />}</span>{thread.needsReply && <span className="needs-reply-badge">Needs reply</span>}<time>{thread.updatedAt}</time></button>)}</section>
      <section className="panel leads-panel"><SectionHeader title="Missed call leads" link="View all" onClick={onOpenMissedCalls} />{leads.slice(0, 2).map((lead) => <div className="lead-row" key={lead.id}><span className={`lead-phone-icon${lead.channel === 'messenger' ? ' messenger-lead-icon' : ''}`}>{lead.channel === 'messenger' ? <MessageCircle size={15} /> : <Phone size={15} />}</span><span className="lead-copy"><strong>{lead.caller}</strong><small>{lead.contact} <span>·</span> {lead.missedCallTimestamp}</small></span><span className={`lead-status${lead.status !== 'Awaiting reply' ? ' recovered' : ''}`}>{lead.status === 'Recovered (Booked)' ? 'Booked' : lead.status === 'Recovered (Replied)' ? 'Replied' : 'Awaiting'}</span><button className="reminder-button" onClick={() => lead.channel === 'messenger' ? onOpenMissedCalls() : onNotify(`Reminder SMS sent to ${lead.caller}`)}>{lead.channel === 'messenger' ? 'View reply' : 'Send reminder SMS'}</button></div>)}</section>
    </div>
  </div>
}

function Conversations({ threads, filter, activeId, services, bookings, onAddBooking, onUpdateBooking, onFilterChange, onSelectThread, onMessage, onUpdateThread, onToggleThreadBot, onNotify }: {
  threads: ChatThread[]
  filter: ConversationFilter
  activeId: string
  services: ServiceItem[]
  bookings: BookingSlot[]
  onAddBooking: (booking: BookingSlot) => void
  onUpdateBooking: (id: string, updates: Partial<BookingSlot>) => void
  onFilterChange: (filter: ConversationFilter) => void
  onSelectThread: (threadId: string) => void
  onMessage: (threadId: string, message: ChatMessage) => void
  onUpdateThread: (threadId: string, updates: Partial<ChatThread>) => void
  onToggleThreadBot: (threadId: string) => void
  onNotify: AppToast
}) {
  const [showList, setShowList] = useState(false)
  const [showInspector, setShowInspector] = useState(() => !window.matchMedia('(max-width: 820px)').matches)
  const [draft, setDraft] = useState('')
  const [composerSelection, setComposerSelection] = useState<{ threadId: string; mode: 'simulate-customer' | 'reply-as-salon' } | null>(null)
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null)
  const messageSequence = useRef(threads.reduce((count, thread) => count + thread.messages.length, 0))
  const autoReplyMessageId = useRef<string | null>(null)
  const visibleThreads = threads.filter((thread) => {
    if (filter === 'Missed Calls') return thread.isMissedCall
    if (filter === 'Needs Reply') return thread.needsReply
    if (thread.isMissedCall) return filter === 'All'
    if (filter === 'Bot Handled') return !thread.needsReply
    return true
  })
  const active = visibleThreads.find((thread) => thread.id === activeId) ?? visibleThreads[0]
  const missedCallCount = threads.filter((thread) => thread.isMissedCall).length
  const needsReplyCount = threads.filter((thread) => thread.needsReply).length
  const composerMode = composerSelection?.threadId === active?.id
    ? composerSelection.mode
    : active?.botActive ? 'simulate-customer' : 'reply-as-salon'
  const typing = typingThreadId === active?.id

  const setReplyMode = (mode: 'simulate-customer' | 'reply-as-salon') => {
    if (!active || mode === composerMode) return
    if (mode === 'simulate-customer' && !active.botActive) {
      onToggleThreadBot(active.id)
      onNotify('Agap AI auto-reply resumed')
    }
    if (mode === 'reply-as-salon' && active.botActive) {
      onToggleThreadBot(active.id)
      onNotify('You’re replying as Glow Salon')
    }
    setComposerSelection({ threadId: active.id, mode })
  }

  const serviceForMessage = (text: string) => {
    const lower = text.toLowerCase()
    const keyword = /\b(haircut|gupit)\b/.test(lower) ? /haircut/i
      : /\b(facial|cleanse|cleansing)\b/.test(lower) ? /facial/i
        : /\b(manicure|pedicure|mani[\s-]?pedi|nails?)\b/.test(lower) ? /manicure|pedicure/i
          : /\b(rebond|brazilian)\b/.test(lower) ? /rebond|brazilian/i
            : null
    const activeServices = services.filter((service) => service.active)
    return (keyword ? activeServices.find((service) => keyword.test(service.name)) : undefined) ?? activeServices[0]
  }

  const dayForMessage = (text: string) => {
    const lower = text.toLowerCase()
    if (/\b(today|mamaya)\b/.test(lower)) return dateToday
    if (/\b(tomorrow|bukas)\b/.test(lower)) return 'Tue, Dec 1'
    const weekdays: [RegExp, string][] = [
      [/\bmon(?:day)?\b/, 'Mon, Nov 30'],
      [/\btue(?:sday)?\b/, 'Tue, Dec 1'],
      [/\bwed(?:nesday)?\b/, 'Wed, Dec 2'],
      [/\bthu(?:rsday)?\b/, 'Thu, Dec 3'],
      [/\bfri(?:day)?\b/, 'Fri, Dec 4'],
      [/\bsat(?:urday)?\b/, 'Sat, Dec 5'],
      [/\bsun(?:day)?\b/, 'Sun, Dec 6'],
    ]
    return weekdays.find(([pattern]) => pattern.test(lower))?.[1] ?? dateToday
  }

  const requestedTimeFromMessage = (text: string) => {
    const twelveHour = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\b/i)
    if (twelveHour) {
      const hour = Number(twelveHour[1])
      const minute = Number(twelveHour[2] ?? '0')
      if (hour >= 1 && hour <= 12 && minute <= 59) {
        return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${twelveHour[3].toUpperCase()}`
      }
    }
    const twentyFourHour = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/)
    if (twentyFourHour) return `${String(Number(twentyFourHour[1])).padStart(2, '0')}:${twentyFourHour[2]}`
    return '02:00 PM'
  }

  const timeAtMinutes = (minutes: number) => formatBookingTimeRange(
    `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`,
    0,
  ).split(' – ')[0]

  const overlapsBooking = (date: string, startMinutes: number, durationMinutes: number, excludeId?: string) =>
    bookings.some((booking) => {
      if (booking.date !== date || booking.status === 'Cancelled' || booking.id === excludeId) return false
      const bookingStart = parseStartTimeMinutes(booking.startTime)
      const bookingEnd = bookingStart + (booking.durationMinutes ?? 60)
      return startMinutes < bookingEnd && bookingStart < startMinutes + durationMinutes
    })

  const findOpenSlot = (date: string, requestedTime: string, durationMinutes: number, excludeId?: string) => {
    const requestedMinutes = parseStartTimeMinutes(requestedTime)
    const closingMinutes = 18 * 60
    const requestedAvailable = requestedMinutes >= 9 * 60
      && requestedMinutes + durationMinutes <= closingMinutes
      && !overlapsBooking(date, requestedMinutes, durationMinutes, excludeId)
    if (requestedAvailable) return { startTime: timeAtMinutes(requestedMinutes), requestedAvailable: true }

    const availableStarts: number[] = []
    for (let candidate = 9 * 60; candidate + durationMinutes <= closingMinutes; candidate += 30) {
      if (!overlapsBooking(date, candidate, durationMinutes, excludeId)) availableStarts.push(candidate)
    }
    availableStarts.sort((first, second) => Math.abs(first - requestedMinutes) - Math.abs(second - requestedMinutes) || second - first)
    const nearest = availableStarts[0]
    return nearest === undefined ? null : { startTime: timeAtMinutes(nearest), requestedAvailable: false }
  }

  const bookingDateRank = (date: string) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(date.slice(0, 3))
  const findBookingForCustomer = (customer: string) => {
    const activeBookings = bookings.filter((booking) => booking.status !== 'Cancelled')
    const normalizedCustomer = customer.trim().toLowerCase()
    const matchingBooking = activeBookings.find((booking) => booking.customer.trim().toLowerCase() === normalizedCustomer)
    if (matchingBooking) return matchingBooking
    return [...activeBookings].sort((first, second) =>
      bookingDateRank(second.date) - bookingDateRank(first.date)
      || parseStartTimeMinutes(second.startTime) - parseStartTimeMinutes(first.startTime),
    )[0]
  }

  const respondToCustomer = (thread: ChatThread, text: string, requestId: number) => {
    const lower = text.toLowerCase()
    const handoff = /\b(bleach|damaged|damage|allergy|allergic|discount|refund|reklamo)\b|hindi\s+pantay/.test(lower)
    if (handoff) {
      onUpdateThread(thread.id, { botActive: false, needsReply: true, pendingAction: null })
      setComposerSelection({ threadId: thread.id, mode: 'reply-as-salon' })
      return 'Pasensya na po! Ipapasa ko ito sa team para ma-confirm nila agad. May staff po kaming sasagot sa inyo shortly.'
    }

    const confirmation = /\b(sige|confirm|oo|yes|ok|ge|book(?: na)?|doon na)\b/.test(lower)
    if (confirmation) {
      const pending = thread.pendingAction
      if (!pending) return 'Sure po! Anong service at preferred time ang gusto ninyong i-book?'
      if (pending.type === 'reschedule') {
        onUpdateBooking(pending.bookingId, {
          date: pending.targetDay,
          startTime: pending.startTime,
          endTime: pending.endTime,
          durationMinutes: pending.durationMinutes,
        })
        onUpdateThread(thread.id, { pendingAction: null, botActive: true, needsReply: false })
        onNotify(`${pending.service} rescheduled for ${pending.targetDay} at ${pending.startTime}`)
        return `Confirmed na po, ${thread.customer}! Na-move ko na ang ${pending.service} ninyo sa ${pending.targetDay}, ${pending.startTime} – ${pending.endTime}. See you po!`
      }
      onAddBooking({
        id: `${thread.id}-demo-booking-${requestId}`,
        customer: thread.customer,
        service: pending.service,
        date: pending.targetDay,
        startTime: pending.startTime,
        endTime: pending.endTime,
        durationMinutes: pending.durationMinutes,
        price: pending.price,
        status: 'Confirmed',
        recoveredByAgap: true,
        source: thread.isMissedCall ? 'ai-call' : 'ai-messenger',
      })
      onUpdateThread(thread.id, { pendingAction: null, botActive: true, needsReply: false })
      return `Booked na po, ${thread.customer}! Confirmed ang ${pending.service} sa ${pending.targetDay}, ${pending.startTime} – ${pending.endTime}. See you po!`
    }

    const isReschedule = /\b(resched(?:ule)?|move|pa[\s-]?move|ilipat)\b/.test(lower)
    if (isReschedule) {
      const booking = findBookingForCustomer(thread.customer)
      if (!booking) return 'Wala po akong mahanap na active booking. Anong appointment po ang gusto ninyong i-reschedule?'
      const targetDay = dayForMessage(text)
      const requestedTime = requestedTimeFromMessage(text)
      const slot = findOpenSlot(targetDay, requestedTime, booking.durationMinutes ?? 60, booking.id)
      if (!slot) return `Pasensya na po, wala nang open slot para sa ${booking.service} sa ${targetDay}. May iba pa po kayong preferred na araw?`
      const [startTime, endTime] = formatBookingTimeRange(slot.startTime, booking.durationMinutes ?? 60).split(' – ')
      const pendingAction: PendingRescheduleAction = {
        type: 'reschedule',
        bookingId: booking.id,
        targetDay,
        service: booking.service,
        startTime,
        endTime,
        durationMinutes: booking.durationMinutes ?? 60,
      }
      onUpdateThread(thread.id, { pendingAction, botActive: true, needsReply: false })
      if (slot.requestedAvailable) {
        return `Open pa po ang ${startTime} – ${endTime} sa ${targetDay} para sa ${booking.service} ninyo, ${thread.customer}! I-confirm ko na po ba ang resched?`
      }
      const requestedStart = timeAtMinutes(parseStartTimeMinutes(requestedTime))
      return `Pasensya na po, ${thread.customer}, may naka-book na sa ${requestedStart} sa ${targetDay}. Pero open pa po kami ng ${startTime} – ${endTime}! Gusto niyo po bang doon ko na lang i-confirm?`
    }

    const inquiry = /\b(pwede|available|availability|slot|magkano|price|hm|how much|haircut|gupit|facial|manicure|pedicure|rebond|brazilian|book|sched(?:ule)?)\b/.test(lower)
    if (!inquiry) return 'Hello po! Anong service po ang gusto ninyong i-book, at anong oras ang preferred ninyo?'

    const nameMatch = thread.customer === 'New caller' || thread.customer === 'Unknown caller'
      ? text.match(/\b(?:this is|i am|i'm|im|ako si|ako po si)\s+([A-Za-z]+)|\b([A-Za-z]+)\s+po\b/i)
      : null
    const firstName = nameMatch?.[1] ?? nameMatch?.[2]
    const customer = firstName ? `${firstName[0].toUpperCase()}${firstName.slice(1).toLowerCase()}` : thread.customer
    const service = serviceForMessage(text)
    if (!service) return 'Pasensya na po, wala pong active service sa catalog ngayon. Our team can help you with that.'

    const targetDay = dayForMessage(text)
    const requestedTime = requestedTimeFromMessage(text)
    const durationMinutes = service.duration ?? 60
    const slot = findOpenSlot(targetDay, requestedTime, durationMinutes)
    const avatar = customer.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    onUpdateThread(thread.id, { customer, avatar })
    if (!slot) return `Pasensya na po, wala nang open slot para sa ${service.name} sa ${targetDay}. May iba pa po kayong preferred na oras?`
    const [startTime, endTime] = formatBookingTimeRange(slot.startTime, durationMinutes).split(' – ')
    const pendingAction: PendingNewBookingAction = {
      type: 'new_booking',
      targetDay,
      service: service.name,
      startTime,
      endTime,
      durationMinutes,
      price: service.price,
    }
    onUpdateThread(thread.id, { pendingAction, botActive: true, needsReply: false })
    if (slot.requestedAvailable) {
      return `Hello po, ${customer}! Available ang ${service.name} (₱${service.price.toLocaleString()}, ${durationMinutes} mins) sa ${targetDay} at ${startTime} – ${endTime}. I-book ko na po ba?`
    }
    const requestedStart = timeAtMinutes(parseStartTimeMinutes(requestedTime))
    return `Pasensya na po, ${customer}, may naka-book na sa ${requestedStart} sa ${targetDay}. Pero open pa po ang ${service.name} (₱${service.price.toLocaleString()}, ${durationMinutes} mins) ng ${startTime} – ${endTime}. I-book ko na po ba?`
  }

  const send = (messageText = draft) => {
    const text = messageText.trim()
    if (!active || !text || typing) return
    messageSequence.current += 1
    const requestId = messageSequence.current
    if (composerMode === 'reply-as-salon') {
      onMessage(active.id, { id: `${active.id}-demo-owner-${requestId}`, role: 'owner', text, time: 'Just now' })
      setDraft('')
      onNotify('Reply sent to customer')
      return
    }
    const thread = active
    onMessage(thread.id, { id: `${thread.id}-demo-customer-${requestId}`, role: 'customer', text, time: 'Just now' })
    setDraft('')
    setTypingThreadId(thread.id)
    window.setTimeout(() => {
      const reply = respondToCustomer(thread, text, requestId)
      onMessage(thread.id, { id: `${thread.id}-demo-bot-${requestId}`, role: 'bot', text: reply, time: 'Just now' })
      setTypingThreadId((current) => current === thread.id ? null : current)
    }, 800)
  }
  const respondToCustomerEvent = useEffectEvent(respondToCustomer)
  useEffect(() => {
    if (!active?.autoReplyPending) return
    const incoming = active.messages[active.messages.length - 1]
    if (!incoming || incoming.role !== 'customer' || autoReplyMessageId.current === incoming.id) return
    autoReplyMessageId.current = incoming.id
    onUpdateThread(active.id, { autoReplyPending: false })
    messageSequence.current += 1
    const requestId = messageSequence.current
    setTypingThreadId(active.id)
    window.setTimeout(() => {
      const reply = respondToCustomerEvent(active, incoming.text, requestId)
      onMessage(active.id, { id: `${active.id}-demo-bot-${requestId}`, role: 'bot', text: reply, time: 'Just now' })
      setTypingThreadId((current) => current === active.id ? null : current)
    }, 800)
  }, [active, onMessage, onUpdateThread])
  const promptChips = [
    'Hi! Carlo po, pwede haircut today 3 PM?',
    'Pwede pa-resched bukas ng 2 PM?',
    'Pwede pa-resched bukas ng 10:30 AM?',
    'Sige po, confirm na please!',
  ]
  const missedTimestamp = active?.missedCallTimestamp ?? active?.updatedAt ?? ''
  const missedTimeIsClock = /^\d{1,2}:\d{2}\s?(AM|PM)$/i.test(missedTimestamp)
  const customerMessages = active?.messages.filter((message) => message.role === 'customer') ?? []
  const latestCustomerMessage = customerMessages.at(-1)?.text ?? ''
  const extractionMessage = [...customerMessages].reverse().find((message) => /\b(book|booking|reserve|resched|haircut|gupit|facial|rebond|mani|pedicure|slot|magkano|price)\b/i.test(message.text))?.text ?? latestCustomerMessage
  const pendingAction = active?.pendingAction
  const relatedBooking = pendingAction?.type === 'reschedule'
    ? bookings.find((booking) => booking.id === pendingAction.bookingId)
    : pendingAction ? undefined : bookings.find((booking) => booking.customer === active?.customer && booking.status !== 'Cancelled')
  const hasServiceMention = /\b(haircut|gupit|facial|cleanse|cleansing|manicure|pedicure|mani[\s-]?pedi|nails?|rebond|brazilian)\b/i.test(extractionMessage)
  const extractedService = active?.pendingAction?.service ?? relatedBooking?.service ?? (hasServiceMention ? serviceForMessage(extractionMessage)?.name : undefined) ?? 'Not detected'
  const extractedServiceItem = services.find((service) => service.name === extractedService)
  const detectedIntent = active?.pendingAction?.type === 'reschedule'
    ? 'Reschedule'
    : active?.pendingAction?.type === 'new_booking' || relatedBooking
      ? 'Book Appointment'
      : /\b(resched|move|pa[\s-]?move|ilipat)\b/i.test(extractionMessage)
        ? 'Reschedule'
        : /\b(book|booking|reserve|slot)\b/i.test(extractionMessage)
      ? 'Book Appointment'
      : /\b(price|how much|magkano|hm|service|available|open)\b/i.test(extractionMessage)
        ? 'Service Inquiry'
        : 'General Inquiry'
  const hasRequestedDateOrTime = /\b(today|mamaya|tomorrow|bukas|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?|\d{1,2}(?::\d{2})?\s*(?:am|pm))\b/i.test(extractionMessage)
  const requestedDate = active?.pendingAction?.targetDay ?? relatedBooking?.date ?? (hasRequestedDateOrTime ? dayForMessage(extractionMessage) : 'Not detected')
  const requestedTime = active?.pendingAction?.startTime ?? relatedBooking?.startTime ?? (/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/i.test(extractionMessage) ? requestedTimeFromMessage(extractionMessage) : 'Not detected')

  return <div className="view-content inbox-view">
    <div className="page-intro compact-intro"><div><p className="eyebrow">YOUR CUSTOMER MESSAGES</p><h1>Conversations</h1><p className="intro-subtitle">One inbox for every question, booking, and follow-up.</p></div><button className="small-outline" onClick={() => onNotify('Inbox is up to date')}><Check size={15} /> Mark all read</button></div>
    <section className={`inbox-panel${showList ? ' mobile-show-list' : ''}${showInspector ? '' : ' inspector-collapsed'}`}>
      <div className="thread-list-pane">
        <div className="inbox-search"><Search size={16} /><input placeholder="Search conversations" aria-label="Search conversations" /><button aria-label="Filter conversations" onClick={() => onNotify('Filters are up to date')}><Filter size={15} /></button></div>
        <div className="inbox-filters">{(['All', 'Needs Reply', 'Bot Handled', 'Missed Calls'] as const).map((item) => <button key={item} className={filter === item ? 'selected' : ''} aria-pressed={filter === item} onClick={() => onFilterChange(item)}>{item}{item === 'All' && <span className="filter-count">{threads.length}</span>}{item === 'Needs Reply' && <span className="filter-count">{needsReplyCount}</span>}{item === 'Missed Calls' && <span className="filter-count">{missedCallCount}</span>}</button>)}</div>
        <div className="thread-list">{visibleThreads.map((thread) => <button key={thread.id} className={`thread-item${active?.id === thread.id ? ' selected' : ''}`} onClick={() => { onSelectThread(thread.id); setShowList(false) }}><Avatar initials={thread.avatar} /><span className="thread-item-main"><strong>{thread.customer}</strong><small>{thread.lastMessage}</small><span className="thread-item-meta">{thread.isMissedCall ? <MissedCallBadge channel={thread.channel} /> : <span className={`channel-mini ${thread.channel === 'sms' ? 'sms' : ''}`}>{thread.channel === 'sms' ? 'SMS' : <MessageCircle size={11} />}</span>}{thread.needsReply && <i>Needs your reply</i>}</span></span><span className="thread-time">{thread.updatedAt}{thread.unread > 0 && <b>{thread.unread}</b>}</span></button>)}</div>
      </div>
      {active ? <div className="chat-pane">
        <div className="chat-header"><button className="chat-back" onClick={() => setShowList(true)} aria-label="Back to conversations"><ChevronLeft size={18} /></button><div className="chat-customer"><Avatar initials={active.avatar} /><span><strong>{active.customer}</strong><small><span className={`channel-mini ${active.channel === 'sms' ? 'sms' : ''}`}>{active.channel === 'sms' ? 'SMS' : <MessageCircle size={11} />}</span> {active.channel === 'sms' ? 'SMS' : 'Messenger'} · Active now</small></span>{active.isMissedCall && <MissedCallBadge channel={active.channel} />}</div><div className="chat-head-actions"><button className={`takeover-button${active.botActive ? '' : ' is-owner'}`} onClick={() => { onToggleThreadBot(active.id); onNotify(active.botActive ? 'You’re now replying to this customer' : 'Agap AI is back on auto-reply') }}>{active.botActive ? <><UserRound size={14} /> Take over from bot</> : <><Sparkles size={14} /> Resume AI Auto-Reply</>}</button><button className="chat-more" aria-label="More conversation options" onClick={() => onNotify('Conversation options opened')}><MoreHorizontal size={18} /></button></div></div>
        <div className={`chat-context${active.isMissedCall ? ' missed-call-context' : ''}`}>{active.isMissedCall ? active.channel === 'messenger' ? <><MessageCircle size={14} /><span className="missed-call-event-pill">Missed Messenger call · Auto-replied in {active.missedCallResponseSeconds ?? 5}s</span><time>{active.missedCallTimestamp ?? active.updatedAt}</time></> : <><Phone size={14} /><span>{missedTimeIsClock ? `Missed call at ${missedTimestamp}` : `Missed call · ${missedTimestamp}`} · Auto text-back sent in {active.missedCallResponseSeconds ?? 8}s</span></> : <><ShieldCheck size={14} /><span>{active.needsReply ? 'Agap flagged this conversation for your personal touch.' : 'Agap AI is handling replies for this conversation.'}</span></>}<button onClick={() => setShowInspector((shown) => !shown)}>{showInspector ? 'Hide summary' : 'View summary'}</button></div>
        <div className="chat-messages">{active.messages.map((message) => <div key={message.id} className={`message-row ${message.role}`}><div className="message-avatar">{message.role === 'bot' ? <span className="bot-avatar"><Sparkles size={13} /></span> : message.role === 'owner' ? <Avatar initials="GS" /> : <Avatar initials={active.avatar} />}</div><div className="message-stack"><span className="message-sender">{message.role === 'bot' ? 'Agap AI Bot' : message.role === 'owner' ? 'You · Glow Salon' : active.customer}<time>{message.time}</time></span><div className={`message-bubble ${message.role}`}>{message.text}</div></div></div>)}{typing && <div className="message-row bot typing-message"><div className="message-avatar"><span className="bot-avatar"><Sparkles size={13} /></span></div><div className="message-stack"><span className="message-sender">Agap AI Bot</span><div className="chat-typing"><span /><span /><span /> Agap AI is typing...</div></div></div>}</div>
        <div className="chat-composer">
          <div className="composer-tools"><span>{active.botActive ? <><Sparkles size={13} /> AI is ready to help</> : <><UserRound size={13} /> You’re replying as Glow Salon</>}</span><div className="composer-segment" role="group" aria-label="Reply mode"><button className={composerMode === 'simulate-customer' ? 'selected' : ''} aria-pressed={composerMode === 'simulate-customer'} onClick={() => setReplyMode('simulate-customer')}>Simulate Customer</button><button className={composerMode === 'reply-as-salon' ? 'selected' : ''} aria-pressed={composerMode === 'reply-as-salon'} onClick={() => setReplyMode('reply-as-salon')}>Reply as Salon</button></div><button onClick={() => onNotify('Quick replies opened')}>Quick reply <ChevronDown size={13} /></button></div>
          {composerMode === 'simulate-customer' && <div className="customer-prompt-chips">{promptChips.map((prompt) => <button key={prompt} onClick={() => send(prompt)} disabled={typing}>"{prompt}"</button>)}</div>}
          <div className="composer-row"><input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') send() }} placeholder={composerMode === 'simulate-customer' ? 'Type a customer reply to test Agap AI...' : 'Write a reply...'} aria-label={composerMode === 'simulate-customer' ? 'Type a customer reply to test Agap AI' : 'Write a reply'} /><button className={`send-button${composerMode === 'simulate-customer' ? ' simulate-send' : ''}`} onClick={() => send()} disabled={!draft.trim() || typing} aria-label={composerMode === 'simulate-customer' ? 'Send customer reply' : 'Send reply'}><Send size={16} /></button></div>
        </div>
      </div> : <div className="empty-chat">No conversations in this filter.</div>}
      {showInspector && active && <aside className="ai-inspector"><div className="inspector-heading"><span className="inspector-icon"><Sparkles size={15} /></span><div><h2>AI booking insight</h2><p>Live conversation extraction</p></div><span className="inspector-live"><i /> LIVE</span><button className="inspector-close" onClick={() => setShowInspector(false)} aria-label="Close AI summary"><X size={15} /></button></div><div className="inspector-intent"><span>DETECTED INTENT</span><strong>{detectedIntent}</strong><small>98% confidence</small></div><div className="inspector-section"><h3>Extracted entities</h3><dl><div><dt>Service</dt><dd>{extractedService}</dd></div><div><dt>Duration</dt><dd>{extractedServiceItem ? `${extractedServiceItem.duration ?? 60} min` : '—'}</dd></div><div><dt>Price</dt><dd>{extractedServiceItem ? `₱${extractedServiceItem.price.toLocaleString()}` : '—'}</dd></div><div><dt>Requested date & time</dt><dd>{requestedDate}{requestedTime !== 'Not detected' ? ` · ${requestedTime}` : ''}</dd></div><div><dt>Assigned staff</dt><dd>{relatedBooking?.staff ?? 'First available'}</dd></div></dl></div><div className={`slot-engine${typing ? ' checking' : ''}`}>{typing ? <><span className="slot-spinner" />Checking Calendar...</> : <><Check size={15} />{active.pendingAction || relatedBooking ? 'Slot Verified & Reserved' : 'Calendar ready to check'}</>}</div></aside>}
    </section>
  </div>
}

function Bookings({ bookings, services, onCycle, onAddBooking, onOpenBooking, onNotify }: { bookings: BookingSlot[]; services: ServiceItem[]; onCycle: (booking: BookingSlot) => void; onAddBooking: (booking: BookingSlot) => void; onOpenBooking: (booking: BookingSlot) => void; onNotify: AppToast }) {
  const manualBookingSequence = useRef(bookings.length)
  const [filter, setFilter] = useState<'All' | BookingStatus>('All')
  const [staffFilter, setStaffFilter] = useState('All Staff')
  const [modal, setModal] = useState(false)
  const [customer, setCustomer] = useState('')
  const [serviceId, setServiceId] = useState(services[0]?.id ?? '')
  const [startTime, setStartTime] = useState('16:30')
  const [staff, setStaff] = useState('Ate Liza')
  const [newBookingDate, setNewBookingDate] = useState(dateToday)
  const openNewBooking = (date = dateToday) => {
    setNewBookingDate(date)
    setModal(true)
  }
  const filtered = bookings.filter((booking) => (filter === 'All' || booking.status === filter) && (staffFilter === 'All Staff' || booking.staff === staffFilter))
  const selectedService = services.find((item) => item.id === serviceId)
  const durationMinutes = selectedService?.duration ?? 60
  const formattedRange = startTime ? formatBookingTimeRange(startTime, durationMinutes) : ''
  const [formattedStartTime = '', endTime = ''] = formattedRange ? formattedRange.split(' – ') : []
  const draftBooking: BookingSlot | undefined = selectedService && startTime ? {
    id: 'draft-manual-booking',
    customer: customer.trim() || 'New customer',
    service: selectedService.name,
    date: newBookingDate,
    startTime: formattedStartTime,
    endTime,
    durationMinutes,
    price: selectedService.price,
    staff: staff || undefined,
    status: 'Confirmed',
    source: 'manual',
  } : undefined
  const conflicts = draftBooking
    ? bookings.filter((booking) => findOverlappingBookingIds([draftBooking, booking]).has(draftBooking.id))
    : []
  const allOverlapIds = findOverlappingBookingIds(bookings)
  const create = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!customer.trim() || !selectedService || !draftBooking) return
    manualBookingSequence.current += 1
    onAddBooking({ ...draftBooking, id: `manual-${manualBookingSequence.current}`, customer: customer.trim() })
    setModal(false)
    setCustomer('')
    onNotify(conflicts.length ? 'Booking saved with an overlap warning' : 'New manual booking added')
  }
  return <div className="view-content bookings-view"><div className="page-intro compact-intro"><div><p className="eyebrow">YOUR WEEK AT A GLANCE</p><h1>Bookings</h1><p className="intro-subtitle">Manage appointments across the Glow Salon team.</p></div><button className="primary-button" onClick={() => openNewBooking()}><Plus size={16} /> New manual booking</button></div>
    <div className="booking-toolbar"><div className="booking-filter-groups"><div className="booking-filters" role="group" aria-label="Filter by status">{(['All', 'Confirmed', 'Pending', 'Cancelled'] as const).map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'selected' : ''} aria-pressed={filter === item}>{item}{item === 'All' && <span>{bookings.length}</span>}</button>)}</div><div className="booking-filters staff-filters" role="group" aria-label="Filter by staff">{['All Staff', 'Ate Liza', 'Mika', 'Kaye'].map((item) => <button key={item} onClick={() => setStaffFilter(item)} className={staffFilter === item ? 'selected' : ''} aria-pressed={staffFilter === item}>{item}</button>)}</div></div><div className="week-controls"><button aria-label="Previous week" onClick={() => onNotify('Showing current week')}><ChevronLeft size={17} /></button><strong>Nov 30 – Dec 6, 2026</strong><button aria-label="Next week" onClick={() => onNotify('Showing next week')}><ChevronRight size={17} /></button><button className="today-button" onClick={() => onNotify('Showing this week')}>Today</button></div></div>
    <section className="panel booking-week-panel"><div className="week-grid">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
      const date = ['Nov 30', 'Dec 1', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 5', 'Dec 6'][index]
      const dayBookings = filtered
        .filter((booking) => booking.date.startsWith(day))
        .sort((first, second) => parseStartTimeMinutes(first.startTime) - parseStartTimeMinutes(second.startTime) || first.id.localeCompare(second.id))
      return <div className={`week-day${index === 0 ? ' current-day' : ''}`} key={day}>
        <div className="week-day-title"><span>{day}</span><strong>{date.split(' ')[1]}</strong><small>{date.split(' ')[0]}</small></div>
        <div className="week-day-bookings">
          {dayBookings.length ? dayBookings.map((booking) => <button
            className={`week-booking ${statusClass[booking.status]}`}
            key={booking.id}
            onClick={() => onOpenBooking(booking)}
            aria-label={`${booking.customer}, ${booking.service}, ${booking.status}, ${booking.date} at ${booking.startTime}`}
          >
            <span className="week-booking-top"><span className="week-booking-time">{formatWeekCardTime(booking)}</span><strong>₱{booking.price.toLocaleString()}</strong></span>
            <span className="week-booking-body"><strong>{booking.customer}</strong><small>{booking.service}</small></span>
            <span className="week-booking-footer"><BookingSourceBadge booking={booking} />{allOverlapIds.has(booking.id) && <span className="booking-overlap-tag">Overlap</span>}{booking.staff && <StaffMicroChip staff={booking.staff} />}</span>
          </button>) : <div className="empty-day"><span>No appointments</span><button className="empty-day-add" onClick={() => openNewBooking(`${day}, ${date}`)}><Plus size={14} /> Add booking</button></div>}
        </div>
      </div>
    })}</div><div className="week-grid-footer"><span><i className="status-dot confirmed-dot" />Confirmed</span><span><i className="status-dot pending-dot" />Pending</span><span><i className="status-dot cancelled-dot" />Cancelled</span><span className="week-tip">Select an appointment to view details</span></div></section>
    <section className="panel all-bookings-panel"><SectionHeader title="All appointments" /><div className="booking-table-head"><span>TIME / DATE</span><span>CLIENT</span><span>SERVICE</span><span>STAFF</span><span>PRICE</span><span>STATUS</span></div>{filtered.map((booking) => <BookingRow key={booking.id} booking={booking} onCycle={onCycle} onOpen={onOpenBooking} compact />)}</section>
    {modal && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setModal(false) }}><form className="booking-modal" onSubmit={create}><div className="modal-title"><div><p className="eyebrow">ADD TO SCHEDULE</p><h2>New manual booking</h2></div><button type="button" className="icon-quiet" onClick={() => setModal(false)} aria-label="Close"><X size={18} /></button></div><label className="field-label">Customer name<input required value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="e.g. Ana Garcia" autoFocus /></label><label className="field-label">Service<select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>{services.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><div className="modal-form-row"><label className="field-label">Start time<input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} /></label><label className="field-label">Staff<select value={staff} onChange={(event) => setStaff(event.target.value)}><option>Ate Liza</option><option>Mika</option><option>Kaye</option><option value="">Unassigned</option></select></label></div><div className="modal-meta"><span><CalendarDays size={15} /> {newBookingDate}</span><span><Clock3 size={15} /> {formattedRange || 'Choose a start time'}</span><span>{formatDurationBadge(durationMinutes)}</span></div>{conflicts.length > 0 && <div className="overlap-warning" role="alert"><strong>Overlap warning</strong><span>This time conflicts with {conflicts.map((booking) => booking.customer).join(', ')}{staff ? ` on ${staff}` : ''}.</span></div>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" type="submit" disabled={!draftBooking || !customer.trim()}><Check size={15} /> Confirm booking</button></div></form></div>}
  </div>
}

function Services({ items, onServicesChange, onNotify }: { items: ServiceItem[]; onServicesChange: (items: ServiceItem[]) => void; onNotify: AppToast }) {
  const [reminders, setReminders] = useState(true)
  const [missedTextback, setMissedTextback] = useState(true)
  const [replyTone, setReplyTone] = useState<'Warm Taglish' | 'Polite English' | 'Short & Direct'>('Warm Taglish')
  const sampleByTone = {
    'Warm Taglish': '“Hello po! We have an opening at 2:00 PM for our Deep Cleansing Facial (₱750). Would you like me to book it for you?”',
    'Polite English': '“Hello! We have an opening at 2:00 PM for our Deep Cleansing Facial (₱750). Would you like me to book that for you?”',
    'Short & Direct': '“Deep Cleansing Facial is ₱750. We have a 2:00 PM opening. Shall I book it?”',
  }
  const toggle = (id: string) => { onServicesChange(items.map((item) => item.id === id ? { ...item, active: !item.active } : item)); onNotify('Service availability updated') }
  const add = () => { onServicesChange([...items, { id: `new-${Date.now()}`, name: 'New service', duration: 60, price: 500, active: true }]); onNotify('New service added') }
  const updateService = (id: string, key: 'name' | 'duration' | 'price', value: string | number) => onServicesChange(items.map((item) => item.id === id ? { ...item, [key]: value } : item))
  return <div className="view-content services-view"><div className="page-intro compact-intro"><div><p className="eyebrow">WHAT AGAP CAN BOOK</p><h1>Services & AI Rules</h1><p className="intro-subtitle">Keep your catalog accurate and your automation working the way you want.</p></div><button className="primary-button" onClick={add}><Plus size={16} /> Add a service</button></div>
    <div className="services-layout"><section className="panel catalog-panel"><SectionHeader title="Service catalog" /><p className="panel-description">Agap shares these prices and durations with customers automatically. Edit a field to update your catalog.</p><div className="service-catalog">{items.map((item: ServiceItem) => <div className="catalog-row" key={item.id}><span className="service-color-mark" /><span className="catalog-name"><input className="catalog-name-input" aria-label={`${item.name} service name`} value={item.name} onChange={(event) => updateService(item.id, 'name', event.target.value)} onBlur={() => onNotify('Service details saved')} /><small><span className="catalog-duration-field"><input className="catalog-duration-input" aria-label={`${item.name} duration in minutes`} type="number" min="5" value={item.duration ?? 60} onChange={(event) => updateService(item.id, 'duration', Number(event.target.value))} onBlur={() => onNotify('Service duration saved')} /></span> minutes</small></span><label className="catalog-price-field" aria-label={`${item.name} price`}><span>₱</span><input type="number" min="0" value={item.price} onChange={(event) => updateService(item.id, 'price', Number(event.target.value))} onBlur={() => onNotify('Service price saved')} /></label><button className={`switch${item.active ? ' on' : ''}`} role="switch" aria-checked={item.active} aria-label={`Toggle ${item.name}`} onClick={() => toggle(item.id)}><span /></button></div>)}</div></section>
      <div className="services-side-column">
        <section className="panel automation-panel"><SectionHeader title="Automation rules" /><p className="panel-description">Simple ways Agap keeps your clients in the loop.</p><div className="automation-option"><div className="automation-option-icon"><Bell size={17} /></div><div><strong>24-hour appointment reminder</strong><p>Send an SMS reminder the day before each booking.</p><span className="rule-tag">SMS · 24 hours before</span></div><button className={`switch${reminders ? ' on' : ''}`} role="switch" aria-checked={reminders} onClick={() => { setReminders((value) => !value); onNotify(`Appointment reminders ${reminders ? 'paused' : 'turned on'}`) }} aria-label="Toggle appointment reminders"><span /></button></div><div className="automation-option"><div className="automation-option-icon amber"><Phone size={17} /></div><div><strong>Missed-call text-back</strong><p>Auto-replies within 10 seconds via SMS for missed phone calls and in-thread for missed Messenger calls.</p><span className="rule-tag">SMS &amp; Messenger · within 10 seconds</span></div><button className={`switch${missedTextback ? ' on' : ''}`} role="switch" aria-checked={missedTextback} onClick={() => { setMissedTextback((value) => !value); onNotify(`Missed-call text-back ${missedTextback ? 'paused' : 'turned on'}`) }} aria-label="Toggle missed-call text-back"><span /></button></div></section>
        <section className="panel taglish-panel"><div className="taglish-title"><Sparkles size={15} /><h2>Your AI reply style</h2><button onClick={() => onNotify('Reply style settings opened')}>Edit</button></div><div className="tone-selector" role="group" aria-label="AI reply tone">{(Object.keys(sampleByTone) as Array<keyof typeof sampleByTone>).map((tone) => <button key={tone} className={replyTone === tone ? 'selected' : ''} aria-pressed={replyTone === tone} onClick={() => setReplyTone(tone)}>{tone}</button>)}</div><div className="taglish-preview"><p>{sampleByTone[replyTone]}</p></div><span className="taglish-metadata">{replyTone === 'Warm Taglish' ? 'WARM TAGLISH · POLITE & PERSONAL' : replyTone === 'Polite English' ? 'POLITE ENGLISH · CLEAR & HELPFUL' : 'SHORT & DIRECT · QUICK & CLEAR'}</span></section>
      </div>
    </div>
  </div>
}

function Reports({ bookings, missedCallsRecovered, onNotify }: { bookings: BookingSlot[]; missedCallsRecovered: number; onNotify: AppToast }) {
  const [callsPerDay, setCallsPerDay] = useState(6)
  const [averagePrice, setAveragePrice] = useState(750)
  const revenue = useMemo(() => bookings.filter((item) => item.status === 'Confirmed').reduce((total, item) => total + item.price, 0), [bookings])
  const recoveredRevenue = 18450 + useMemo(() => bookings.filter((item) => item.recoveredByAgap && item.status === 'Confirmed').reduce((total, item) => total + item.price, 0), [bookings])
  const netGain = recoveredRevenue - 1499
  const monthlyRecoveredBookings = Math.round(callsPerDay * 30 * .2)
  const estimatedGross = monthlyRecoveredBookings * averagePrice
  return <div className="view-content"><div className="page-intro compact-intro"><div><p className="eyebrow">THE VALUE AGAP BRINGS</p><h1>Reports</h1><p className="intro-subtitle">A clearer picture of the time and revenue you’re getting back.</p></div><button className="date-button" onClick={() => onNotify('Report period: This month')}><CalendarDays size={15} /> This month <ChevronDown size={14} /></button></div>
    <section className="roi-card"><div className="roi-copy"><span className="roi-label"><TrendingUp size={15} /> YOUR AGAP ROI</span><h2>Great service pays<br />for itself.</h2><p>Agap has helped Glow Salon recover missed opportunities and keep your chairs full.</p><button className="roi-report-link" onClick={() => onNotify('Monthly report downloaded')}>Download monthly report <ArrowRight size={15} /></button></div><div className="roi-breakdown"><div className="roi-metric"><span>Agap Pro Plan</span><small>Monthly subscription</small><strong className="roi-cost">−₱1,499<small>/mo</small></strong></div><div className="roi-divider"><span>VS</span></div><div className="roi-metric"><span>Recovered revenue this month</span><small>From bookings saved by Agap</small><strong className="roi-revenue">₱{recoveredRevenue.toLocaleString()}</strong></div><div className="roi-net"><span>Your estimated net gain</span><strong>₱{netGain.toLocaleString()}</strong><small>{(recoveredRevenue / 1499).toFixed(1)}× return on your plan</small></div></div></section>
    <section className="panel recovery-calculator"><div className="calculator-heading"><span className="calculator-icon"><Phone size={17} /></span><div><h2>What-If Missed-Call Recovery Calculator</h2><p>See how many bookings Agap could bring back each month.</p></div></div><div className="calculator-controls"><label><span>Missed calls per day <strong>{callsPerDay}</strong></span><input type="range" min="1" max="30" value={callsPerDay} onChange={(event) => setCallsPerDay(Number(event.target.value))} /><small>Estimated missed calls on a typical day</small></label><label><span>Average service price <strong>₱{averagePrice.toLocaleString()}</strong></span><input type="range" min="250" max="5000" step="50" value={averagePrice} onChange={(event) => setAveragePrice(Number(event.target.value))} /><small>Average value of a recovered appointment</small></label></div><div className="calculator-results"><div><small>MONTHLY BOOKINGS</small><strong>{monthlyRecoveredBookings}</strong></div><div><small>GROSS RECOVERED</small><strong>₱{estimatedGross.toLocaleString()}</strong></div><div><small>PLAN ROI</small><strong>{(estimatedGross / 1499).toFixed(1)}× <span>return</span></strong></div><p>Estimate assumes 20% of missed calls become booked appointments.</p></div></section>
    <div className="report-stat-grid"><article className="panel report-stat"><span className="report-stat-icon"><MessageCircle size={17} /></span><small>INQUIRIES ANSWERED</small><strong>246</strong><span className="report-up"><ArrowUpRight size={14} /> 18% vs last month</span></article><article className="panel report-stat"><span className="report-stat-icon amber"><Phone size={17} /></span><small>MISSED CALLS RECOVERED</small><strong>{missedCallsRecovered}</strong><span className="report-up"><ArrowUpRight size={14} /> 5 more than last month</span></article><article className="panel report-stat"><span className="report-stat-icon blue"><CalendarDays size={17} /></span><small>BOOKINGS MANAGED</small><strong>{Math.max(32, bookings.length)}</strong><span className="report-up"><Wallet size={13} /> ₱{revenue.toLocaleString()} confirmed value</span></article></div>
  </div>
}

function BookingDrawer({ booking, onClose, onSetStatus }: { booking: BookingSlot; onClose: () => void; onSetStatus: (status: BookingStatus) => void }) {
  const firstName = booking.customer.split(' ')[0]
  return <div className="drawer-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <aside className="booking-drawer" role="dialog" aria-modal="true" aria-labelledby="booking-drawer-title">
      <div className="drawer-topline"><span className="eyebrow">APPOINTMENT DETAILS</span><button className="icon-quiet" onClick={onClose} aria-label="Close booking details"><X size={18} /></button></div>
      <div className="drawer-customer"><Avatar initials={booking.customer.split(' ').map((part) => part[0]).slice(0, 2).join('')} /><div><h2 id="booking-drawer-title">{booking.customer}</h2><span>{booking.service}</span></div></div>
      <div className="booking-taglish-summary"><Sparkles size={16} /><p>“Confirmed na po, {firstName}! {booking.service} on {booking.date} at {booking.startTime}. ₱{booking.price.toLocaleString()} po ang total. See you!”</p></div>
      <div className="drawer-status"><span>Booking status</span><StatusPill status={booking.status} /></div>
      <div className="drawer-details"><div><CalendarDays size={16} /><span><small>Date</small><strong>{booking.date}</strong></span></div><div><Clock3 size={16} /><span><small>Time & duration</small><strong>{formatBookingTimeRange(booking.startTime, booking.durationMinutes)} · {booking.durationMinutes} min</strong></span></div><div><UserRound size={16} /><span><small>Assigned staff</small><strong>{booking.staff ?? 'Unassigned'}</strong></span></div><div><Wallet size={16} /><span><small>Service price</small><strong>₱{booking.price.toLocaleString()}</strong></span></div><div><Sparkles size={16} /><span><small>Booking source</small><strong><BookingSourceBadge booking={booking} /></strong></span></div></div>
      <div className="drawer-status-actions"><span>Update status</span><div>{([{ status: 'Confirmed', label: 'Confirm' }, { status: 'Pending', label: 'Pending' }, { status: 'Cancelled', label: 'Cancel' }] as const).map(({ status, label }) => <button key={status} className={booking.status === status ? 'selected' : ''} onClick={() => onSetStatus(status)}>{label}</button>)}</div></div>
    </aside>
  </div>
}

export function DashboardWorkspace(props: DashboardWorkspaceProps) {
  const [activeView, setActiveView] = useState<View>('Overview')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [conversationFilter, setConversationFilter] = useState<ConversationFilter>('All')
  const [activeThreadId, setActiveThreadId] = useState(props.threads[0]?.id ?? '')
  const [conversationFocusToken, setConversationFocusToken] = useState('initial')
  const [handledFocusRequestId, setHandledFocusRequestId] = useState(0)
  const overviewFocusSequence = useRef(0)
  const focus = props.conversationFocus
  if (focus && focus.requestId !== handledFocusRequestId) {
    setHandledFocusRequestId(focus.requestId)
    setActiveView('Conversations')
    setConversationFilter(focus.filter ?? 'Missed Calls')
    setActiveThreadId(focus.threadId)
    setConversationFocusToken(`simulated-${focus.requestId}`)
  }
  const changeView = (view: View) => { setActiveView(view); setMobileMenu(false) }
  const openMissedCalls = () => {
    const firstMissedCall = props.threads.find((thread) => thread.isMissedCall)
    setActiveView('Conversations')
    setMobileMenu(false)
    setConversationFilter('Missed Calls')
    setActiveThreadId(firstMissedCall?.id ?? '')
    overviewFocusSequence.current += 1
    setConversationFocusToken(`overview-${overviewFocusSequence.current}`)
  }
  const cycleStatus = (booking: BookingSlot) => {
    const order: BookingStatus[] = ['Confirmed', 'Pending', 'Cancelled']
    const next = order[(order.indexOf(booking.status) + 1) % order.length]
    props.onNotify(`${booking.customer} marked ${next.toLowerCase()}`)
    props.onUpdateBookingStatus(booking.id, next)
  }
  const selectedBooking = props.bookings.find((booking) => booking.id === selectedBookingId)
  return <div className="workspace">
    <Sidebar active={activeView} onChange={changeView} onNotify={props.onNotify} onOpenWizard={props.onOpenWizard} />
    {mobileMenu && <div className="mobile-menu-overlay" onClick={() => setMobileMenu(false)}><div className="mobile-menu" onClick={(event) => event.stopPropagation()}><div className="mobile-menu-head"><BrandLogo compact /><button onClick={() => setMobileMenu(false)} aria-label="Close navigation"><X size={19} /></button></div>{navigation.map(({ name, icon: Icon }) => <button key={name} className={`nav-item${activeView === name ? ' active' : ''}`} onClick={() => changeView(name)}><Icon size={18} />{name}</button>)}<button className="nav-item mobile-wizard-switch" onClick={() => { setMobileMenu(false); props.onOpenWizard() }}><Settings2 size={18} />Wizard setup<ArrowRight size={14} /></button></div></div>}
    <div className="workspace-main"><Topbar onNotify={props.onNotify} /><button className="mobile-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open navigation"><Menu size={20} /></button>
      {activeView === 'Overview' && <Overview bookings={props.bookings} threads={props.threads} leads={props.leads} autoAnswered={props.autoAnswered} missedCallsRecovered={props.missedCallsRecovered} onChangeView={changeView} onOpenMissedCalls={openMissedCalls} onOpenBooking={(booking) => setSelectedBookingId(booking.id)} onCycle={cycleStatus} onNotify={props.onNotify} />}
      {activeView === 'Conversations' && <Conversations key={conversationFocusToken} threads={props.threads} filter={conversationFilter} activeId={activeThreadId} services={props.services} bookings={props.bookings} onAddBooking={props.onAddBooking} onUpdateBooking={props.onUpdateBooking} onFilterChange={setConversationFilter} onSelectThread={setActiveThreadId} onMessage={props.onMessage} onUpdateThread={props.onUpdateThread} onToggleThreadBot={props.onToggleThreadBot} onNotify={props.onNotify} />}
      {activeView === 'Bookings' && <Bookings bookings={props.bookings} services={props.services} onCycle={cycleStatus} onAddBooking={props.onAddBooking} onOpenBooking={(booking) => setSelectedBookingId(booking.id)} onNotify={props.onNotify} />}
      {activeView === 'Services' && <Services items={props.services} onServicesChange={props.onServicesChange} onNotify={props.onNotify} />}
      {activeView === 'Reports' && <Reports bookings={props.bookings} missedCallsRecovered={props.monthlyMissedCallsRecovered} onNotify={props.onNotify} />}
      {selectedBooking && <BookingDrawer booking={selectedBooking} onClose={() => setSelectedBookingId(null)} onSetStatus={(status) => { props.onUpdateBookingStatus(selectedBooking.id, status); props.onNotify(`${selectedBooking.customer} marked ${status.toLowerCase()}`) }} />}
      <footer className="workspace-footer"><span>© 2026 Agap Technologies</span><span>Made for local businesses <span className="footer-heart">♥</span> in the Philippines</span></footer>
    </div>
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{navigation.map(({ name, icon: Icon }) => <button key={name} className={activeView === name ? 'active' : ''} onClick={() => changeView(name)}><Icon size={19} /><span>{name === 'Conversations' ? 'Inbox' : name}</span></button>)}</nav>
  </div>
}
