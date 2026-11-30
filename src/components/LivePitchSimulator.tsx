import { useRef, useState } from 'react'
import { MessageCircle, Phone, Plus, Sparkles, X } from 'lucide-react'
import type { AppToast } from '../App'
import type { ChatThread, ConversationFilter, MissedCallLead } from '../types/agap'

interface LivePitchSimulatorProps {
  onAddThread: (thread: ChatThread) => void
  onFocusConversation: (threadId: string, filter?: ConversationFilter) => void
  onMissedCall: (thread: ChatThread, lead: MissedCallLead) => void
  onIncrementAnswered: () => void
  onNotify: AppToast
}

const dmScenarios = [
  { customer: 'Trisha Gomez', text: 'Hi po! Available pa ba Gel Manicure & Pedicure today at 3:00 PM?' },
  { customer: 'Marco Reyes', text: 'Magkano po Classic Haircut at may slot pa ba bukas ng 11:00 AM?' },
  { customer: 'Alyssa Cruz', text: 'Hello! Pwede pa-book ng Deep Cleansing Facial sa Wed ng 2:00 PM?' },
  { customer: 'Kevin Tan', text: 'Hi Glow Salon, open pa ba slot bukas ng 10:30 AM for Gel Manicure?' },
  { customer: 'Camille Dizon', text: 'Pwede po magpa-sched ng Brazilian Blowout sa Fri 1:00 PM?' },
  { customer: 'Jerome Villanueva', text: 'May available pa po bang haircut mamayang 4:00 PM?' },
  { customer: 'Bianca Morales', text: 'Hi po! How much Deep Cleansing Facial at may open ba sa Sat 2:30 PM?' },
  { customer: 'Rico Navarro', text: 'Good day! Pwede pa-book haircut sa Thu 10:00 AM?' },
] as const

export function LivePitchSimulator({ onAddThread, onFocusConversation, onMissedCall, onIncrementAnswered, onNotify }: LivePitchSimulatorProps) {
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  const [lastAction, setLastAction] = useState('')
  const scenarioQueue = useRef<number[]>([])
  const lastScenarioIndex = useRef(-1)

  const simulateMessage = () => {
    if (typing) return
    if (scenarioQueue.current.length === 0) {
      const shuffled = dmScenarios.map((_, index) => index)
      for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1))
        ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
      }
      if (shuffled[0] === lastScenarioIndex.current) [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]]
      scenarioQueue.current = shuffled
    }
    const scenarioIndex = scenarioQueue.current.shift()
    if (scenarioIndex === undefined) return
    lastScenarioIndex.current = scenarioIndex
    const scenario = dmScenarios[scenarioIndex]
    const now = Date.now()
    const thread: ChatThread = {
      id: `sim-dm-${now}-${scenarioIndex}`, customer: scenario.customer, channel: 'messenger',
      avatar: scenario.customer.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase(),
      lastMessage: scenario.text, updatedAt: 'Just now', unread: 0, needsReply: false, botActive: true,
      autoReplyPending: true,
      messages: [{ id: `sim-m-${now}`, role: 'customer', text: scenario.text, time: 'Just now' }],
    }
    setTyping(true)
    setLastAction(`Opening ${scenario.customer}’s inquiry...`)
    onAddThread(thread)
    onFocusConversation(thread.id, 'All')
    window.setTimeout(() => {
      onIncrementAnswered()
      setTyping(false)
      setLastAction(`Agap replied to ${scenario.customer} · awaiting confirmation`)
      onNotify(`Agap replied to ${scenario.customer} with live availability`)
    }, 600)
  }

  const simulateCellularCall = () => {
    const now = Date.now()
    const lead: MissedCallLead = {
      id: `sim-lead-${now}`, caller: 'New caller', channel: 'sms', contact: '+63 928 551 0932',
      isMissedCall: true, missedCallTimestamp: 'Just now', responseDelaySeconds: 8, status: 'Awaiting reply',
      responseMessage: 'Hi po! Sorry we missed your call. This is Glow Salon. We have openings today—what service can we help you book?',
    }
    const thread: ChatThread = {
      id: `sim-missed-call-${now}`, customer: lead.caller, channel: lead.channel, avatar: 'NC',
      lastMessage: lead.responseMessage, updatedAt: 'Just now', unread: 0, needsReply: false, botActive: true,
      isMissedCall: true, missedCallTimestamp: lead.missedCallTimestamp, missedCallResponseSeconds: lead.responseDelaySeconds,
      messages: [
        { id: `sim-call-${now}`, role: 'customer', text: `Missed call from ${lead.contact}`, time: lead.missedCallTimestamp },
        { id: `sim-textback-${now}`, role: 'bot', text: lead.responseMessage, time: lead.missedCallTimestamp },
      ],
    }
    onMissedCall(thread, lead)
    setLastAction('Text-back sent to +63 928 551 0932')
    onNotify('Automated SMS sent within 10 seconds')
  }

  const simulateMessengerCall = () => {
    const now = Date.now()
    const lead: MissedCallLead = {
      id: `sim-messenger-lead-${now}`, caller: 'Camille Dizon', channel: 'messenger', contact: 'Facebook Messenger',
      isMissedCall: true, missedCallTimestamp: 'Just now', responseDelaySeconds: 5, status: 'Recovered (Replied)',
      responseMessage: 'Pasensya na po, Camille! Hindi namin nasagot ang Messenger call ninyo. Gusto niyo po bang magpa-book o mag-inquire ng service?',
    }
    const thread: ChatThread = {
      id: `sim-messenger-call-${now}`, customer: lead.caller, channel: lead.channel, avatar: 'CD',
      lastMessage: lead.responseMessage, updatedAt: lead.missedCallTimestamp, unread: 0, needsReply: false, botActive: true,
      isMissedCall: true, missedCallTimestamp: lead.missedCallTimestamp, missedCallResponseSeconds: lead.responseDelaySeconds,
      messages: [
        { id: `sim-messenger-event-${now}`, role: 'customer', text: 'Missed Messenger call', time: lead.missedCallTimestamp },
        { id: `sim-messenger-reply-${now}`, role: 'bot', text: lead.responseMessage, time: lead.missedCallTimestamp },
      ],
    }
    onMissedCall(thread, lead)
    setLastAction('Messenger auto-reply sent to Camille Dizon')
    onNotify('Messenger auto-reply sent to Camille Dizon')
  }

  return <div className={`pitch-simulator${open ? ' open' : ''}`}>
    {open && <div className="simulator-popover"><div className="simulator-head"><span className="simulator-spark"><Sparkles size={16} /></span><span><strong>Live Demo Simulator</strong><small>Show Agap in action · no real messages sent</small></span><button aria-label="Close simulator" onClick={() => setOpen(false)}><X size={16} /></button></div><button className="simulator-action" onClick={simulateMessage} disabled={typing}><span className="sim-action-icon messenger"><MessageCircle size={16} /></span><span><strong>Simulate Taglish DM</strong><small>New inquiry → availability → confirm booking</small></span><Plus size={16} /></button><button className="simulator-action" onClick={simulateCellularCall}><span className="sim-action-icon missed"><Phone size={16} /></span><span><strong>Simulate Cellular Missed Call</strong><small>Instant SMS text-back → lead card</small></span><Plus size={16} /></button><button className="simulator-action" onClick={simulateMessengerCall}><span className="sim-action-icon messenger-call"><MessageCircle size={16} /></span><span><strong>Simulate Messenger Call</strong><small>In-thread Taglish reply → lead card</small></span><Plus size={16} /></button>{typing && <div className="typing-indicator"><span className="typing-dots"><i /><i /><i /></span> Agap AI is typing... <span>600ms</span></div>}{lastAction && !typing && <div className="sim-last-action"><span>✓</span>{lastAction}</div>}</div>}
    <button className="simulator-pill" onClick={() => setOpen((value) => !value)} aria-expanded={open}><span className="simulator-live-dot" /><Sparkles size={15} /><strong>Live Demo Simulator</strong><span className="sim-pill-plus">{open ? <X size={15} /> : <Plus size={15} />}</span></button>
  </div>
}
