// ─── Roles & Relationships ───────────────────────────────────────────────────

export type UserRole = 'parent' | 'circle' | 'babysitter'

export type ParentalRelationshipStatus = 'together' | 'separated' | 'divorced'

export type PrivacyLevel = 'shared' | 'private' | 'circle-only' | 'unlocked'

export type CustodyPattern =
  | 'alternating-weekly'
  | 'alternating-biweekly'
  | '2-2-3'
  | 'custom'

// ─── Users ───────────────────────────────────────────────────────────────────

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  photo?: string
  role: UserRole
  color: string // used in calendar/schedule display
  // circle members are tied to one parent; babysitters tied to specific children
  associatedParentId?: string
  accessibleChildIds?: string[]
  venmoHandle?: string
  zelleContact?: string
}

// ─── Parental Relationship ───────────────────────────────────────────────────

export interface ParentRelationship {
  parent1Id: string
  parent2Id: string
  status: ParentalRelationshipStatus
  custodyScheduleId?: string
}

// ─── Custody Schedule ────────────────────────────────────────────────────────

export interface CustodySchedule {
  id: string
  childIds: string[]
  pattern: CustodyPattern
  periods: CustodyPeriod[]
}

export interface CustodyPeriod {
  id: string
  parentId: string
  label: string // "Mom's Week", "Dad's Week"
  startDate: string // ISO date YYYY-MM-DD
  endDate: string
  privacyDefault: 'private' | 'shared'
}

// ─── Children ────────────────────────────────────────────────────────────────

export type SpecialNeedSeverity = 'awareness' | 'moderate' | 'critical'

export interface SpecialNeed {
  id: string
  label: string
  type: string // 'adhd', 'autism', 'diabetes', 'allergy', etc.
  description: string
  emergencyProtocol?: string
  severity: SpecialNeedSeverity
}

export interface Medication {
  name: string
  dosage: string
  schedule: string
  instructions?: string
}

export interface Child {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string // ISO YYYY-MM-DD
  photo?: string
  emoji?: string // fallback avatar
  likes: string[]
  dislikes: string[]
  bedtime: string // "8:00 PM"
  specialInstructions: string[]
  specialNeeds: SpecialNeed[]
  parentIds: string[]
  school?: string
  grade?: string
  allergies: string[]
  medications: Medication[]
  favoriteColor?: string
}

// ─── Events ──────────────────────────────────────────────────────────────────

export type EventType =
  | 'activity'
  | 'appointment'
  | 'school'
  | 'pickup'
  | 'dropoff'
  | 'practice'
  | 'other'

export interface EventLocation {
  name: string
  address: string
  lat?: number
  lng?: number
}

export interface TransportAssignment {
  id: string
  type: 'pickup' | 'dropoff' | 'both'
  assignedToUserId?: string
  requestedFromUserIds: string[]
  status: 'unassigned' | 'pending' | 'accepted' | 'denied'
  denialMessage?: string
  gpsConfirmedArrival?: string
  gpsConfirmedDeparture?: string
}

export interface FamilyEvent {
  id: string
  title: string
  type: EventType
  childIds: string[]
  startTime: string // ISO datetime
  endTime: string
  location?: EventLocation
  createdByUserId: string
  privacy: PrivacyLevel
  unlockedForUserIds: string[]
  transport?: TransportAssignment
  notes?: string
  geofenceRadius: number // meters
  color?: string // override
}

// ─── Schedule Conflict ───────────────────────────────────────────────────────

export interface ScheduleConflict {
  eventIds: [string, string]
  childIds: string[]
  type: 'overlap' | 'transport-needed'
  message: string
}

// ─── Babysitter Sessions ─────────────────────────────────────────────────────

export type SessionMood = 'great' | 'good' | 'okay' | 'difficult'

export interface SessionNote {
  id: string
  timestamp: string
  content: string
  mood?: SessionMood
}

export interface BabysitterSession {
  id: string
  babysitterId: string
  childIds: string[]
  scheduledStart: string
  scheduledEnd?: string
  actualStart?: string
  actualEnd?: string
  status: 'scheduled' | 'active' | 'completed'
  notes: SessionNote[]
  hourlyRate?: number
  totalAmount?: number
  paid: boolean
  paymentMethod?: 'venmo' | 'zelle' | 'cash'
  oneTimeCode?: string
  codeStatus: 'active' | 'expired' | 'revoked' | 'none'
  geofenceLocation?: EventLocation
  geofenceRadius: number
}

// ─── Access Grant ────────────────────────────────────────────────────────────

export interface AccessGrant {
  id: string
  code: string
  label: string
  grantedToEmail?: string
  childIds: string[]
  grantedByUserId: string
  createdAt: string
  expiresAt?: string
  geofenceRequired: boolean
  geofenceLocation?: EventLocation
  geofenceRadius: number
  status: 'active' | 'expired' | 'revoked'
}

// ─── App State ───────────────────────────────────────────────────────────────

export interface FamilyData {
  children: Child[]
  users: User[]
  parentRelationship: ParentRelationship
  custodySchedule: CustodySchedule
  events: FamilyEvent[]
  sessions: BabysitterSession[]
  accessGrants: AccessGrant[]
}
