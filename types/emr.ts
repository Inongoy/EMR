
export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  phone: string;
  email: string;
  address: string;
  bloodType?: string;
  
  // Medical fields
  allergies?: string;
  chronicConditions?: string;
  currentMedications?: string;
  familyHistory?: string;
  
  // Emergency contact
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  
  // Search fields
  patientId?: string;
  healthCardNumber?: string;
  
  // Archive status
  isArchived: boolean;
  
  createdAt: string;
  updatedAt: string;
}

export interface FileAttachment {
  id: string;
  name: string;
  uri: string;
  type: string;
  size: number;
  mimeType?: string;
}

export interface Visit {
  id: string;
  patientId: string;
  date: string;
  time: string;
  reason: string;
  diagnosis?: string;
  doctorName: string;
  doctorId: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  
  // Visit type
  visitType: 'in-person' | 'virtual' | 'follow-up';
  
  // Vitals
  vitals?: {
    bloodPressure?: string;
    heartRate?: string;
    temperature?: string;
    weight?: string;
    height?: string;
    oxygenSaturation?: string;
  };
  
  // Treatment plan
  treatmentPlan?: string;
  
  // File attachments
  attachments: FileAttachment[];
  
  createdAt: string;
  updatedAt: string;
}

export interface DoctorNote {
  id: string;
  visitId: string;
  patientId: string;
  doctorName: string;
  doctorId: string;
  
  // Structured fields
  hpi?: string; // History of Present Illness
  assessment?: string;
  plan?: string;
  
  // Free-text notes
  notes?: string;
  
  // Signing and locking
  isSigned: boolean;
  signedAt?: string;
  
  // Addendum support
  isAddendum: boolean;
  originalNoteId?: string;
  addendumReason?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number; // in minutes
  reason: string;
  status: 'scheduled' | 'checked-in' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Allergy {
  id: string;
  patientId: string;
  allergen: string;
  type: 'medication' | 'food' | 'environmental' | 'other';
  severity: 'mild' | 'moderate' | 'severe';
  reaction: string;
  dateRecorded: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProblemListItem {
  id: string;
  patientId: string;
  diagnosis: string;
  icdCode?: string;
  status: 'active' | 'resolved' | 'chronic';
  dateOnset: string;
  dateResolved?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Medication {
  id: string;
  patientId: string;
  visitId?: string;
  drugName: string;
  dosage: string;
  frequency: string;
  duration?: string;
  route?: string; // oral, IV, topical, etc.
  status: 'active' | 'discontinued' | 'completed';
  prescribedBy: string;
  prescribedDate: string;
  discontinuedDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LabOrder {
  id: string;
  patientId: string;
  visitId: string;
  orderedBy: string;
  orderType: string; // CBC, X-ray, MRI, etc.
  dateOrdered: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  priority: 'routine' | 'urgent' | 'stat';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LabResult {
  id: string;
  labOrderId: string;
  patientId: string;
  visitId: string;
  resultType: string;
  value: string;
  unit?: string;
  normalRange?: string;
  flag: 'normal' | 'abnormal-high' | 'abnormal-low' | 'critical';
  dateResulted: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'admin' | 'doctor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
