import type { BookingSlot, BusinessProfile, ChatThread, MissedCallLead, ServiceItem } from '../types/agap'
import { formatBookingTimeRange } from '../lib/bookingTime'

export const business: BusinessProfile = {
  name: 'Glow Salon',
  category: 'Salon',
  address: 'Km. 5, La Trinidad, Benguet',
  phone: '+63 917 842 1904',
}

export const services: ServiceItem[] = [
  { id: 'haircut', name: 'Classic Haircut', duration: 45, price: 250, active: true },
  { id: 'rebond', name: 'Brazilian Blowout / Rebond', duration: 180, price: 1500, active: true },
  { id: 'mani-pedi', name: 'Gel Manicure & Pedicure', duration: 60, price: 550, active: true },
  { id: 'facial', name: 'Deep Cleansing Facial', duration: 50, price: 750, active: true },
]

const bookingEntries: Omit<BookingSlot, 'endTime' | 'durationMinutes'>[] = [
  { id: 'b-1', customer: 'Maria Santos', service: 'Classic Haircut', date: 'Mon, Nov 30', startTime: '09:00 AM', price: 250, staff: 'Ate Liza', status: 'Confirmed', recoveredByAgap: true, source: 'ai-messenger' },
  { id: 'b-2', customer: 'Jun dela Cruz', service: 'Brazilian Blowout / Rebond', date: 'Mon, Nov 30', startTime: '10:00 AM', price: 1500, staff: 'Mika', status: 'Confirmed', recoveredByAgap: true, source: 'ai-call' },
  { id: 'b-3', customer: 'Angel Ramos', service: 'Gel Manicure & Pedicure', date: 'Mon, Nov 30', startTime: '11:00 AM', price: 550, staff: 'Ate Liza', status: 'Pending', source: 'manual' },
  { id: 'b-4', customer: 'Clarissa Mendoza', service: 'Deep Cleansing Facial', date: 'Mon, Nov 30', startTime: '01:00 PM', price: 750, staff: 'Kaye', status: 'Confirmed', recoveredByAgap: true, source: 'ai-messenger' },
  { id: 'b-5', customer: 'Paolo Bautista', service: 'Classic Haircut', date: 'Mon, Nov 30', startTime: '02:00 PM', price: 250, staff: 'Mika', status: 'Cancelled', source: 'manual' },
  { id: 'b-6', customer: 'Bea Fernandez', service: 'Gel Manicure & Pedicure', date: 'Tue, Dec 1', startTime: '10:30 AM', price: 550, staff: 'Ate Liza', status: 'Confirmed', recoveredByAgap: true, source: 'ai-messenger' },
  { id: 'b-7', customer: 'Katrina Dizon', service: 'Brazilian Blowout / Rebond', date: 'Wed, Dec 2', startTime: '01:00 PM', price: 1500, staff: 'Mika', status: 'Pending', recoveredByAgap: true, source: 'ai-call' },
  { id: 'b-8', customer: 'Mark Villanueva', service: 'Classic Haircut', date: 'Fri, Dec 4', startTime: '03:30 PM', price: 250, staff: 'Kaye', status: 'Confirmed', source: 'manual' },
  { id: 'b-9', customer: 'Trisha Ocampo', service: 'Deep Cleansing Facial', date: 'Sat, Dec 5', startTime: '11:00 AM', price: 750, staff: 'Ate Liza', status: 'Confirmed', recoveredByAgap: true, source: 'ai-messenger' },
]

export const bookings: BookingSlot[] = bookingEntries.map((booking) => {
  const durationMinutes = services.find((service) => service.name === booking.service)?.duration ?? 60
  const [startTime, endTime] = formatBookingTimeRange(booking.startTime, durationMinutes).split(' – ')
  return { ...booking, startTime, endTime, durationMinutes }
})

const msg = (id: string, role: ChatThread['messages'][number]['role'], text: string, time: string) => ({ id, role, text, time })
const regularThreads: ChatThread[] = [
  {
    id: 't-1', customer: 'Clarissa Mendoza', channel: 'messenger', avatar: 'CM', lastMessage: 'Sige po, see you later!', updatedAt: '2m ago', unread: 0, needsReply: false, botActive: true,
    messages: [
      msg('m-1', 'customer', 'Hi po! May slot po ba for facial today?', '10:14 AM'),
      msg('m-2', 'bot', 'Hello po, Clarissa! We have a 1:00 PM slot for our Deep Cleansing Facial (₱750). Would you like me to reserve it?', '10:14 AM'),
      msg('m-3', 'customer', 'Yes po, book me please 😊', '10:15 AM'),
      msg('m-4', 'bot', 'Booked na po! See you today at 1:00 PM. We’ll send you a reminder before your appointment.', '10:15 AM'),
      msg('m-5', 'customer', 'Sige po, see you later!', '10:16 AM'),
    ],
  },
  {
    id: 't-2', customer: 'Jun dela Cruz', channel: 'messenger', avatar: 'JD', lastMessage: 'Nag-bleach ako last week, pwede pa ba magpa-rebond?', updatedAt: '18m ago', unread: 1, needsReply: true, botActive: false,
    messages: [
      msg('m-6', 'customer', 'Nag-bleach ako last week, pwede pa ba magpa-rebond?', '9:48 AM'),
      msg('m-7', 'bot', 'Pasensya na po! I’ll ask our stylist to check your hair condition before recommending a service.', '9:48 AM'),
      msg('m-8', 'customer', 'Medyo dry pa po buhok ko, baka pwede pa rin?', '9:51 AM'),
    ],
  },
  {
    id: 't-3', customer: 'Maria Santos', channel: 'sms', avatar: 'MS', lastMessage: 'Thank you po!', updatedAt: '42m ago', unread: 0, needsReply: false, botActive: true,
    messages: [
      msg('m-9', 'customer', 'Open po ba kayo ngayong Sunday?', '9:21 AM'),
      msg('m-10', 'bot', 'Yes po, open kami this Sunday from 9 AM to 5 PM. Would you like to book a slot?', '9:21 AM'),
      msg('m-11', 'customer', 'Thank you po!', '9:22 AM'),
    ],
  },
  {
    id: 't-4', customer: 'Paolo Bautista', channel: 'messenger', avatar: 'PB', lastMessage: 'Magkano po ang rebond at may slot pa ba bukas ng 2 PM?', updatedAt: '1h ago', unread: 1, needsReply: true, botActive: false,
    messages: [
      msg('m-12', 'customer', 'Magkano po ang rebond at may slot pa ba bukas ng 2 PM?', '8:56 AM'),
      msg('m-13', 'bot', 'Our Brazilian Blowout / Rebond starts at ₱1,500 po. I’m checking the exact hair length and timing with our stylist so we can give you the right quote.', '8:56 AM'),
      msg('m-14', 'customer', 'Mahaba po buhok ko, hanggang waist. May extra charge ba?', '8:58 AM'),
    ],
  },
  {
    id: 't-5', customer: 'Angel Ramos', channel: 'sms', avatar: 'AR', lastMessage: 'Noted po, salamat!', updatedAt: '2h ago', unread: 0, needsReply: false, botActive: true,
    messages: [
      msg('m-15', 'customer', 'Hi! May available po for mani-pedi this afternoon?', '8:12 AM'),
      msg('m-16', 'bot', 'Meron po! We have a 3:00 PM slot for Gel Manicure & Pedicure (₱550). Shall I reserve this for you?', '8:12 AM'),
      msg('m-17', 'customer', 'Noted po, salamat!', '8:16 AM'),
    ],
  },
  {
    id: 't-6', customer: 'Bea Fernandez', channel: 'messenger', avatar: 'BF', lastMessage: 'See you Tuesday po 💚', updatedAt: 'Yesterday', unread: 0, needsReply: false, botActive: true,
    messages: [
      msg('m-18', 'customer', 'Hi po, can I book gel nails next week?', 'Yesterday'),
      msg('m-19', 'bot', 'Of course po! We have openings on Tuesday at 10:30 AM. Gel Manicure & Pedicure is ₱550 and takes about an hour.', 'Yesterday'),
      msg('m-20', 'customer', 'See you Tuesday po 💚', 'Yesterday'),
    ],
  },
]

export const missedLeads: MissedCallLead[] = [
  { id: 'l-1', caller: 'Rina Lopez', channel: 'sms', contact: '+63 917 661 2408', isMissedCall: true, missedCallTimestamp: '9:42 AM', responseDelaySeconds: 8, status: 'Recovered (Booked)', responseMessage: 'Hi po! Sorry we missed your call. This is Glow Salon. How can we help you today?' },
  { id: 'l-2', caller: 'Unknown caller', channel: 'sms', contact: '+63 928 300 7184', isMissedCall: true, missedCallTimestamp: '9:18 AM', responseDelaySeconds: 8, status: 'Awaiting reply', responseMessage: 'Hello po! We couldn’t answer just now. Reply here and we’ll help you book a slot.' },
  { id: 'l-3', caller: 'Sofia Reyes', channel: 'sms', contact: '+63 905 842 1773', isMissedCall: true, missedCallTimestamp: 'Yesterday', responseDelaySeconds: 8, status: 'Recovered (Booked)', responseMessage: 'Hi po! Sorry we missed your call. We have openings this week—would you like to book?' },
  { id: 'l-4', caller: 'Mae Castillo', channel: 'sms', contact: '+63 917 080 3521', isMissedCall: true, missedCallTimestamp: 'Yesterday', responseDelaySeconds: 8, status: 'Awaiting reply', responseMessage: 'Hello po from Glow Salon! Sorry we missed you. Text us what service you’re interested in.' },
  { id: 'l-5', caller: 'Katrina Reyes', channel: 'messenger', contact: 'Facebook Messenger', isMissedCall: true, missedCallTimestamp: '12m ago', responseDelaySeconds: 5, status: 'Recovered (Replied)', responseMessage: 'Pasensya na po, Katrina! Hindi namin nasagot ang Messenger call ninyo. Gusto niyo po bang magpa-book o mag-inquire ng service?' },
]

const missedCallThreads: ChatThread[] = missedLeads.map((lead) => ({
  id: `missed-${lead.id}`,
  customer: lead.caller,
  channel: lead.channel,
  avatar: lead.caller.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase(),
  lastMessage: lead.responseMessage,
  updatedAt: lead.missedCallTimestamp,
  unread: 0,
  needsReply: false,
  botActive: true,
  isMissedCall: true,
  missedCallTimestamp: lead.missedCallTimestamp,
  missedCallResponseSeconds: lead.responseDelaySeconds,
  messages: [
    msg(`missed-call-${lead.id}`, 'customer', lead.channel === 'messenger' ? 'Missed Messenger call' : `Missed call from ${lead.contact}`, lead.missedCallTimestamp),
    msg(`missed-response-${lead.id}`, 'bot', lead.responseMessage, lead.missedCallTimestamp),
  ],
}))

export const threads: ChatThread[] = [...regularThreads, ...missedCallThreads]
