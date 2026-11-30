import { useRef, useState } from 'react'
import './App.css'
import { DashboardWorkspace } from './components/DashboardWorkspace'
import { LivePitchSimulator } from './components/LivePitchSimulator'
import { OnboardingWizard } from './components/OnboardingWizard'
import { bookings as initialBookings, missedLeads as initialLeads, services as initialServices, threads as initialThreads } from './data/mockData'
import { formatBookingTimeRange } from './lib/bookingTime'
import type { BookingSlot, ChatMessage, ChatThread, ConversationFocus, MissedCallLead, ServiceItem } from './types/agap'

export type AppToast = (message: string) => void

function App() {
  const [mode, setMode] = useState<'dashboard' | 'wizard'>('dashboard')
  const [toast, setToast] = useState('')
  const [bookings, setBookings] = useState(initialBookings)
  const [threads, setThreads] = useState(initialThreads)
  const [leads, setLeads] = useState(initialLeads)
  const [services, setServices] = useState(initialServices)
  const [autoAnswered, setAutoAnswered] = useState(38)
  const [missedCallsRecovered, setMissedCallsRecovered] = useState(7)
  const [monthlyMissedCallsRecovered, setMonthlyMissedCallsRecovered] = useState(23)
  const [conversationFocus, setConversationFocus] = useState<ConversationFocus | null>(null)
  const conversationRequestId = useRef(0)
  const notify: AppToast = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2800)
  }

  const addBooking = (booking: BookingSlot) => {
    setBookings((items) => [booking, ...items])
  }
  const updateServices = (nextServices: ServiceItem[]) => {
    setServices(nextServices)
    setBookings((items) => items.map((booking) => {
      const service = nextServices.find((item) => item.name === booking.service)
      if (!service) return booking
      const durationMinutes = service.duration ?? 60
      const [startTime, endTime] = formatBookingTimeRange(booking.startTime, durationMinutes).split(' – ')
      return { ...booking, startTime, endTime, durationMinutes }
    }))
  }
  const addThread = (thread: ChatThread) => setThreads((items) => [thread, ...items.filter((item) => item.id !== thread.id)])
  const focusConversation = (threadId: string, filter: ConversationFocus['filter'] = 'All') => {
    conversationRequestId.current += 1
    setConversationFocus({ threadId, requestId: conversationRequestId.current, filter })
  }
  const handleMissedCall = (thread: ChatThread, lead: MissedCallLead) => {
    setLeads((items) => [lead, ...items])
    addThread(thread)
    if (thread.channel === 'messenger') {
      setMissedCallsRecovered((count) => count + 1)
      setMonthlyMissedCallsRecovered((count) => count + 1)
    }
    focusConversation(thread.id, 'Missed Calls')
  }
  const updateBookingStatus = (id: string, status: BookingSlot['status']) => setBookings((items) => items.map((item) => item.id === id ? { ...item, status } : item))
  const updateBooking = (id: string, updates: Partial<BookingSlot>) => {
    setBookings((items) => items.map((item) => item.id === id ? { ...item, ...updates } : item))
  }
  const toggleThreadBot = (threadId: string) => setThreads((items) => items.map((thread) => thread.id === threadId
    ? { ...thread, botActive: !thread.botActive, needsReply: thread.botActive ? thread.needsReply : false, unread: 0 }
    : thread))
  const appendMessage = (threadId: string, message: ChatMessage) => {
    setThreads((items) => items.map((thread) => thread.id === threadId
      ? {
          ...thread,
          messages: [...thread.messages, message],
          lastMessage: message.text,
          updatedAt: 'Just now',
          ...(message.role === 'owner' ? { botActive: false, needsReply: false } : {}),
        }
      : thread))
  }
  const updateThread = (threadId: string, updates: Partial<ChatThread>) => {
    setThreads((items) => items.map((thread) => thread.id === threadId ? { ...thread, ...updates } : thread))
  }

  return (
    <>
      {mode === 'dashboard'
        ? <DashboardWorkspace bookings={bookings} threads={threads} leads={leads} services={services} autoAnswered={autoAnswered} missedCallsRecovered={missedCallsRecovered} monthlyMissedCallsRecovered={monthlyMissedCallsRecovered} conversationFocus={conversationFocus} onServicesChange={updateServices} onAddBooking={addBooking} onUpdateBooking={updateBooking} onUpdateBookingStatus={updateBookingStatus} onToggleThreadBot={toggleThreadBot} onMessage={appendMessage} onUpdateThread={updateThread} onFocusConversation={focusConversation} onNotify={notify} onOpenWizard={() => { setConversationFocus(null); setMode('wizard') }} />
        : <OnboardingWizard onFinish={(configuredServices) => { updateServices(configuredServices); setMode('dashboard'); notify('Your dashboard is ready to go') }} onSkip={() => { setMode('dashboard'); notify('Welcome to your live dashboard') }} onNotify={notify} />}
      {mode === 'dashboard' && <LivePitchSimulator onAddThread={addThread} onFocusConversation={focusConversation} onMissedCall={handleMissedCall} onIncrementAnswered={() => setAutoAnswered((count) => count + 1)} onNotify={notify} />}
      {toast && <div className="toast" role="status"><span className="toast-mark">✓</span>{toast}</div>}
    </>
  )
}

export default App
