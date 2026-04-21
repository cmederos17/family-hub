import type {
  FamilyData,
  User,
  Child,
  FamilyEvent,
  BabysitterSession,
  AccessGrant,
} from '@/types'

// Today anchored so demo always looks current
const today = new Date()
const d = (offsetDays: number, h = 0, m = 0) => {
  const dt = new Date(today)
  dt.setDate(dt.getDate() + offsetDays)
  dt.setHours(h, m, 0, 0)
  return dt.toISOString()
}
const date = (offsetDays: number) => d(offsetDays).split('T')[0]

// ─── Users ───────────────────────────────────────────────────────────────────

export const USERS: User[] = [
  {
    id: 'sarah',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    email: 'sarah@example.com',
    phone: '555-0101',
    role: 'parent',
    color: '#e11d48', // rose-600
    venmoHandle: '@sarah-mitchell',
  },
  {
    id: 'james',
    firstName: 'James',
    lastName: 'Mitchell',
    email: 'james@example.com',
    phone: '555-0102',
    role: 'parent',
    color: '#0284c7', // sky-600
    venmoHandle: '@james-mitchell',
  },
  {
    id: 'linda',
    firstName: 'Linda',
    lastName: 'Chen',
    email: 'linda@example.com',
    phone: '555-0103',
    role: 'circle',
    color: '#7c3aed', // violet-600
    associatedParentId: 'sarah',
    accessibleChildIds: ['emma', 'oliver'],
  },
  {
    id: 'bob',
    firstName: 'Bob',
    lastName: 'Mitchell',
    email: 'bob@example.com',
    phone: '555-0104',
    role: 'circle',
    color: '#2563eb', // blue-600
    associatedParentId: 'james',
    accessibleChildIds: ['emma', 'oliver'],
  },
  {
    id: 'meg',
    firstName: 'Meg',
    lastName: 'Chen',
    email: 'meg@example.com',
    phone: '555-0105',
    role: 'circle',
    color: '#db2777', // pink-600
    associatedParentId: 'sarah',
    accessibleChildIds: ['emma', 'oliver'],
  },
  {
    id: 'rosa',
    firstName: 'Rosa',
    lastName: 'Garcia',
    email: 'rosa@example.com',
    phone: '555-0106',
    role: 'babysitter',
    color: '#0d9488', // teal-600
    accessibleChildIds: ['emma', 'oliver'],
    venmoHandle: '@rosa-garcia',
    zelleContact: '555-0106',
  },
]

// ─── Children ────────────────────────────────────────────────────────────────

export const CHILDREN: Child[] = [
  {
    id: 'emma',
    firstName: 'Emma',
    lastName: 'Mitchell',
    dateOfBirth: '2014-03-15',
    emoji: '⚾',
    favoriteColor: '#e11d48',
    likes: ['Softball', 'Drawing', 'Minecraft', 'Tacos', 'Swimming'],
    dislikes: ['Loud music', 'Spicy food', 'Early mornings'],
    bedtime: '8:30 PM',
    specialInstructions: [
      'Always wear sunscreen at outdoor activities',
      'Needs 10 minutes of quiet time after school before activities',
    ],
    specialNeeds: [],
    parentIds: ['sarah', 'james'],
    school: 'Lincoln Elementary',
    grade: '5th',
    allergies: ['Shellfish'],
    medications: [],
  },
  {
    id: 'oliver',
    firstName: 'Oliver',
    lastName: 'Mitchell',
    dateOfBirth: '2017-08-22',
    emoji: '🦕',
    favoriteColor: '#0284c7',
    likes: ['Dinosaurs', 'LEGOs', 'Goldfish crackers', 'Blue things', 'Trains'],
    dislikes: ['Scratchy tags in clothing', 'Loud unexpected noises', 'Crowds', 'Transitions without warning'],
    bedtime: '7:30 PM',
    specialInstructions: [
      'Give 10-minute warnings before any transitions (leaving a place, switching activities)',
      'Noise-canceling headphones in bag for loud environments',
      'Preferred calming items: dinosaur stuffie named "Rex", fidget spinner',
      'Do not rush during meltdowns — use calm voice, reduce stimuli first',
      'School uses a visual schedule — replicate at home when possible',
    ],
    specialNeeds: [
      {
        id: 'adhd',
        label: 'ADHD',
        type: 'adhd',
        description: 'Attention-Deficit/Hyperactivity Disorder — combined type. Managed with behavioral strategies and morning medication.',
        emergencyProtocol: 'If Oliver is in crisis/meltdown: stay calm, reduce noise, give space. Do not physically restrain unless safety risk. Call Sarah first, then James.',
        severity: 'moderate',
      },
      {
        id: 'spd',
        label: 'Sensory Processing',
        type: 'sensory',
        description: 'Sensory Processing Differences — hypersensitive to sound and touch. Certain textures and loud noises can trigger significant distress.',
        emergencyProtocol: 'Move to a quiet space. Offer headphones. Speak slowly and softly. Do not touch without asking.',
        severity: 'awareness',
      },
    ],
    parentIds: ['sarah', 'james'],
    school: 'Lincoln Elementary',
    grade: '2nd',
    allergies: ['Tree nuts', 'Peanuts'],
    medications: [
      {
        name: 'Methylphenidate (Ritalin)',
        dosage: '10mg',
        schedule: 'Once daily at 7:30 AM with breakfast',
        instructions: 'Do not give if meal is skipped. Contact parent if dose is missed before noon.',
      },
    ],
  },
]

// ─── Events ──────────────────────────────────────────────────────────────────

export const EVENTS: FamilyEvent[] = [
  // Recurring school pickups
  {
    id: 'ev-school-mon',
    title: 'School Pickup',
    type: 'pickup',
    childIds: ['emma', 'oliver'],
    startTime: d(0, 15, 15),
    endTime: d(0, 15, 45),
    location: { name: 'Lincoln Elementary', address: '100 School Ave, Springfield' },
    createdByUserId: 'sarah',
    privacy: 'shared',
    unlockedForUserIds: [],
    geofenceRadius: 150,
    transport: {
      id: 'tr-school-mon',
      type: 'pickup',
      assignedToUserId: 'sarah',
      requestedFromUserIds: [],
      status: 'accepted',
    },
  },
  {
    id: 'ev-speech',
    title: 'Oliver — Speech Therapy',
    type: 'appointment',
    childIds: ['oliver'],
    startTime: d(2, 16, 0),
    endTime: d(2, 17, 0),
    location: { name: 'Dr. Martinez Speech & Language', address: '220 Elm St, Suite 4' },
    createdByUserId: 'sarah',
    privacy: 'shared',
    unlockedForUserIds: [],
    geofenceRadius: 200,
    transport: {
      id: 'tr-speech',
      type: 'both',
      assignedToUserId: undefined,
      requestedFromUserIds: ['sarah', 'james', 'linda'],
      status: 'unassigned',
    },
    notes: 'Bring Oliver\'s communication notebook. Therapist is Dr. Sofia Martinez.',
  },
  {
    id: 'ev-softball',
    title: 'Emma — Softball Game',
    type: 'practice',
    childIds: ['emma'],
    startTime: d(3, 19, 0),
    endTime: d(3, 21, 0),
    location: { name: 'Riverside Park — Field 3', address: '450 River Rd, Springfield' },
    createdByUserId: 'sarah',
    privacy: 'shared',
    unlockedForUserIds: [],
    geofenceRadius: 300,
    transport: {
      id: 'tr-softball',
      type: 'both',
      assignedToUserId: 'james',
      requestedFromUserIds: ['james'],
      status: 'accepted',
    },
    notes: 'Uniform washed and in her bag. Bring sunscreen and her water bottle.',
  },
  {
    id: 'ev-school-thu',
    title: 'School Pickup',
    type: 'pickup',
    childIds: ['emma', 'oliver'],
    startTime: d(3, 15, 15),
    endTime: d(3, 15, 45),
    location: { name: 'Lincoln Elementary', address: '100 School Ave, Springfield' },
    createdByUserId: 'sarah',
    privacy: 'shared',
    unlockedForUserIds: [],
    geofenceRadius: 150,
    transport: {
      id: 'tr-school-thu',
      type: 'pickup',
      requestedFromUserIds: ['sarah', 'james', 'linda', 'bob'],
      status: 'unassigned',
    },
    notes: 'School pickup AND softball dropoff at 7pm — two cars needed or careful routing.',
  },
  {
    id: 'ev-doctor',
    title: "Emma — Annual Checkup",
    type: 'appointment',
    childIds: ['emma'],
    startTime: d(5, 10, 0),
    endTime: d(5, 11, 0),
    location: { name: 'Springfield Pediatrics', address: '88 Oak Blvd' },
    createdByUserId: 'james',
    privacy: 'private',
    unlockedForUserIds: ['sarah'],
    geofenceRadius: 200,
    transport: {
      id: 'tr-doctor',
      type: 'both',
      assignedToUserId: 'james',
      requestedFromUserIds: [],
      status: 'accepted',
    },
  },
  // A private event on Dad's side (only visible to James + his circle)
  {
    id: 'ev-dads-private',
    title: "James — Family Dinner (Mitchells)",
    type: 'other',
    childIds: ['emma', 'oliver'],
    startTime: d(6, 18, 0),
    endTime: d(6, 20, 30),
    location: { name: 'Grandpa Bob\'s house', address: '12 Maple Lane' },
    createdByUserId: 'james',
    privacy: 'private',
    unlockedForUserIds: [],
    geofenceRadius: 100,
  },
]

// ─── Babysitter Session ───────────────────────────────────────────────────────

export const SESSIONS: BabysitterSession[] = [
  {
    id: 'session-1',
    babysitterId: 'rosa',
    childIds: ['emma', 'oliver'],
    scheduledStart: d(0, 18, 0),
    scheduledEnd: d(0, 22, 0),
    actualStart: d(0, 18, 5),
    status: 'active',
    notes: [
      {
        id: 'note-1',
        timestamp: d(0, 18, 30),
        content: 'Kids settled in quickly. Oliver wanted to show me his dinosaur collection for 20 min 🦕',
        mood: 'great',
      },
      {
        id: 'note-2',
        timestamp: d(0, 19, 15),
        content: 'Emma finished homework. Oliver had a small moment with the TV volume — turned it down and he was fine in 5 min.',
        mood: 'good',
      },
    ],
    hourlyRate: 18,
    paid: false,
    paymentMethod: 'venmo',
    oneTimeCode: '7842',
    codeStatus: 'active',
    geofenceLocation: { name: 'Mitchell Home', address: '55 Birchwood Dr, Springfield' },
    geofenceRadius: 100,
  },
]

// ─── Access Grants ────────────────────────────────────────────────────────────

export const ACCESS_GRANTS: AccessGrant[] = [
  {
    id: 'grant-1',
    code: '7842',
    label: 'Rosa — Tonight',
    grantedToEmail: 'rosa@example.com',
    childIds: ['emma', 'oliver'],
    grantedByUserId: 'sarah',
    createdAt: d(-1),
    expiresAt: d(0, 23, 0),
    geofenceRequired: true,
    geofenceLocation: { name: 'Mitchell Home', address: '55 Birchwood Dr, Springfield' },
    geofenceRadius: 100,
    status: 'active',
  },
]

// ─── Full Family Data ─────────────────────────────────────────────────────────

export const FAMILY_DATA: FamilyData = {
  children: CHILDREN,
  users: USERS,
  parentRelationship: {
    parent1Id: 'sarah',
    parent2Id: 'james',
    status: 'divorced',
    custodyScheduleId: 'custody-1',
  },
  custodySchedule: {
    id: 'custody-1',
    childIds: ['emma', 'oliver'],
    pattern: 'alternating-weekly',
    periods: [
      {
        id: 'period-1',
        parentId: 'sarah',
        label: "Mom's Week",
        startDate: date(-3),
        endDate: date(3),
        privacyDefault: 'shared',
      },
      {
        id: 'period-2',
        parentId: 'james',
        label: "Dad's Week",
        startDate: date(4),
        endDate: date(10),
        privacyDefault: 'private',
      },
    ],
  },
  events: EVENTS,
  sessions: SESSIONS,
  accessGrants: ACCESS_GRANTS,
}
