export type BookingStatus = 'Confirmed' | 'Pending' | 'Cancelled'
export type MessageRole = 'customer' | 'bot' | 'owner'
export type Channel = 'messenger' | 'sms'
export type ConversationFilter = 'All' | 'Needs Reply' | 'Bot Handled' | 'Missed Calls'

export interface ConversationFocus {
  threadId: string
  requestId: number
  filter?: ConversationFilter
}

export interface BusinessProfile {
  name: string
  category: 'Salon' | 'Clinic' | 'Gym' | 'Other'
  address: string
  phone: string
}

export interface ServiceItem {
  id: string
  name: string
  duration?: number
  price: number
  active: boolean
}

export interface BookingSlot {
  id: string
  customer: string
  service: string
  date: string
  startTime: string
  endTime: string
  durationMinutes: number
  price: number
  staff?: string
  status: BookingStatus
  recoveredByAgap?: boolean
  source?: 'ai-messenger' | 'ai-call' | 'manual'
}

export interface PendingNewBookingAction {
  type: 'new_booking'
  targetDay: string
  service: string
  startTime: string
  endTime: string
  durationMinutes: number
  price: number
}

export interface PendingRescheduleAction {
  type: 'reschedule'
  bookingId: string
  targetDay: string
  service: string
  startTime: string
  endTime: string
  durationMinutes: number
}

export type PendingConversationAction = PendingNewBookingAction | PendingRescheduleAction

export interface ChatMessage {
  id: string
  role: MessageRole
  text: string
  time: string
}

export interface ChatThread {
  id: string
  customer: string
  channel: Channel
  avatar: string
  lastMessage: string
  updatedAt: string
  unread: number
  needsReply: boolean
  botActive: boolean
  isMissedCall?: boolean
  missedCallTimestamp?: string
  missedCallResponseSeconds?: number
  pendingAction?: PendingConversationAction | null
  autoReplyPending?: boolean
  messages: ChatMessage[]
}

export interface MissedCallLead {
  id: string
  caller: string
  channel: Channel
  contact: string
  isMissedCall: true
  missedCallTimestamp: string
  responseDelaySeconds: number
  status: 'Recovered (Booked)' | 'Recovered (Replied)' | 'Awaiting reply'
  responseMessage: string
}

export interface DaySchedule {
  day: string
  date: string
  bookings: BookingSlot[]
}
