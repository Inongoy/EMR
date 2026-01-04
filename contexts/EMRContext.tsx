
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Patient, 
  Visit, 
  DoctorNote, 
  User, 
  UserRole, 
  FileAttachment,
  Appointment,
  Allergy,
  ProblemListItem,
  Medication,
  LabOrder,
  LabResult
} from '@/types/emr';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface EMRContextType {
  patients: Patient[];
  visits: Visit[];
  notes: DoctorNote[];
  appointments: Appointment[];
  allergies: Allergy[];
  problemList: ProblemListItem[];
  medications: Medication[];
  labOrders: LabOrder[];
  labResults: LabResult[];
  currentUser: User;
  
  // Patient methods
  addPatient: (patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt' | 'isArchived'>) => Promise<void>;
  updatePatient: (id: string, patient: Partial<Patient>) => Promise<void>;
  deletePatient: (id: string) => Promise<void>;
  archivePatient: (id: string) => Promise<void>;
  unarchivePatient: (id: string) => Promise<void>;
  searchPatients: (query: string) => Patient[];
  getPatientById: (id: string) => Patient | undefined;
  
  // Visit methods
  addVisit: (visit: Omit<Visit, 'id' | 'createdAt' | 'updatedAt' | 'attachments'> & { attachments?: FileAttachment[] }) => Promise<void>;
  updateVisit: (id: string, visit: Partial<Visit>) => Promise<void>;
  deleteVisit: (id: string) => Promise<void>;
  getVisitsByPatientId: (patientId: string) => Visit[];
  
  // Note methods
  addNote: (note: Omit<DoctorNote, 'id' | 'createdAt' | 'updatedAt' | 'isSigned' | 'isAddendum'>) => Promise<void>;
  updateNote: (id: string, note: Partial<DoctorNote>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  signNote: (id: string) => Promise<void>;
  addAddendum: (originalNoteId: string, addendum: Omit<DoctorNote, 'id' | 'createdAt' | 'updatedAt' | 'isSigned' | 'isAddendum' | 'originalNoteId'> & { addendumReason: string }) => Promise<void>;
  getNotesByVisitId: (visitId: string) => DoctorNote[];
  
  // Appointment methods
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateAppointment: (id: string, appointment: Partial<Appointment>) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  getAppointmentsByDate: (date: string) => Appointment[];
  checkAppointmentConflict: (doctorId: string, date: string, time: string, duration: number, excludeId?: string) => boolean;
  
  // Allergy methods
  addAllergy: (allergy: Omit<Allergy, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateAllergy: (id: string, allergy: Partial<Allergy>) => Promise<void>;
  deleteAllergy: (id: string) => Promise<void>;
  getAllergiesByPatientId: (patientId: string) => Allergy[];
  
  // Problem List methods
  addProblemListItem: (item: Omit<ProblemListItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProblemListItem: (id: string, item: Partial<ProblemListItem>) => Promise<void>;
  deleteProblemListItem: (id: string) => Promise<void>;
  getProblemListByPatientId: (patientId: string) => ProblemListItem[];
  
  // Medication methods
  addMedication: (medication: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateMedication: (id: string, medication: Partial<Medication>) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;
  getMedicationsByPatientId: (patientId: string) => Medication[];
  checkMedicationAllergyInteraction: (patientId: string, medicationName: string) => string | null;
  
  // Lab Order methods
  addLabOrder: (order: Omit<LabOrder, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateLabOrder: (id: string, order: Partial<LabOrder>) => Promise<void>;
  deleteLabOrder: (id: string) => Promise<void>;
  getLabOrdersByPatientId: (patientId: string) => LabOrder[];
  getLabOrdersByVisitId: (visitId: string) => LabOrder[];
  
  // Lab Result methods
  addLabResult: (result: Omit<LabResult, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateLabResult: (id: string, result: Partial<LabResult>) => Promise<void>;
  deleteLabResult: (id: string) => Promise<void>;
  getLabResultsByOrderId: (orderId: string) => LabResult[];
  getLabResultsByPatientId: (patientId: string) => LabResult[];
  
  // User methods
  setUserRole: (role: UserRole) => Promise<void>;
}

const EMRContext = createContext<EMRContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PATIENTS: '@emr_patients',
  VISITS: '@emr_visits',
  NOTES: '@emr_notes',
  APPOINTMENTS: '@emr_appointments',
  ALLERGIES: '@emr_allergies',
  PROBLEM_LIST: '@emr_problem_list',
  MEDICATIONS: '@emr_medications',
  LAB_ORDERS: '@emr_lab_orders',
  LAB_RESULTS: '@emr_lab_results',
  USER: '@emr_user',
};

export function EMRProvider({ children }: { children: React.ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [notes, setNotes] = useState<DoctorNote[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [problemList, setProblemList] = useState<ProblemListItem[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [currentUser, setCurrentUser] = useState<User>({
    id: '1',
    name: 'Dr. Sarah Johnson',
    email: 'sarah.johnson@hospital.com',
    role: 'doctor',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [
        patientsData,
        visitsData,
        notesData,
        appointmentsData,
        allergiesData,
        problemListData,
        medicationsData,
        labOrdersData,
        labResultsData,
        userData
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.PATIENTS),
        AsyncStorage.getItem(STORAGE_KEYS.VISITS),
        AsyncStorage.getItem(STORAGE_KEYS.NOTES),
        AsyncStorage.getItem(STORAGE_KEYS.APPOINTMENTS),
        AsyncStorage.getItem(STORAGE_KEYS.ALLERGIES),
        AsyncStorage.getItem(STORAGE_KEYS.PROBLEM_LIST),
        AsyncStorage.getItem(STORAGE_KEYS.MEDICATIONS),
        AsyncStorage.getItem(STORAGE_KEYS.LAB_ORDERS),
        AsyncStorage.getItem(STORAGE_KEYS.LAB_RESULTS),
        AsyncStorage.getItem(STORAGE_KEYS.USER),
      ]);

      if (patientsData) setPatients(JSON.parse(patientsData));
      if (visitsData) setVisits(JSON.parse(visitsData));
      if (notesData) setNotes(JSON.parse(notesData));
      if (appointmentsData) setAppointments(JSON.parse(appointmentsData));
      if (allergiesData) setAllergies(JSON.parse(allergiesData));
      if (problemListData) setProblemList(JSON.parse(problemListData));
      if (medicationsData) setMedications(JSON.parse(medicationsData));
      if (labOrdersData) setLabOrders(JSON.parse(labOrdersData));
      if (labResultsData) setLabResults(JSON.parse(labResultsData));
      if (userData) setCurrentUser(JSON.parse(userData));
    } catch (error) {
      console.error('Error loading EMR data:', error);
    }
  };

  const savePatients = async (newPatients: Patient[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(newPatients));
      setPatients(newPatients);
    } catch (error) {
      console.error('Error saving patients:', error);
    }
  };

  const saveVisits = async (newVisits: Visit[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(newVisits));
      setVisits(newVisits);
    } catch (error) {
      console.error('Error saving visits:', error);
    }
  };

  const saveNotes = async (newNotes: DoctorNote[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(newNotes));
      setNotes(newNotes);
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const saveAppointments = async (newAppointments: Appointment[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(newAppointments));
      setAppointments(newAppointments);
    } catch (error) {
      console.error('Error saving appointments:', error);
    }
  };

  const saveAllergies = async (newAllergies: Allergy[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ALLERGIES, JSON.stringify(newAllergies));
      setAllergies(newAllergies);
    } catch (error) {
      console.error('Error saving allergies:', error);
    }
  };

  const saveProblemList = async (newProblemList: ProblemListItem[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PROBLEM_LIST, JSON.stringify(newProblemList));
      setProblemList(newProblemList);
    } catch (error) {
      console.error('Error saving problem list:', error);
    }
  };

  const saveMedications = async (newMedications: Medication[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(newMedications));
      setMedications(newMedications);
    } catch (error) {
      console.error('Error saving medications:', error);
    }
  };

  const saveLabOrders = async (newLabOrders: LabOrder[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAB_ORDERS, JSON.stringify(newLabOrders));
      setLabOrders(newLabOrders);
    } catch (error) {
      console.error('Error saving lab orders:', error);
    }
  };

  const saveLabResults = async (newLabResults: LabResult[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAB_RESULTS, JSON.stringify(newLabResults));
      setLabResults(newLabResults);
    } catch (error) {
      console.error('Error saving lab results:', error);
    }
  };

  // Patient methods
  const addPatient = async (patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt' | 'isArchived'>) => {
    const newPatient: Patient = {
      ...patient,
      id: Date.now().toString(),
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await savePatients([...patients, newPatient]);
  };

  const updatePatient = async (id: string, patientUpdate: Partial<Patient>) => {
    const updatedPatients = patients.map(p =>
      p.id === id ? { ...p, ...patientUpdate, updatedAt: new Date().toISOString() } : p
    );
    await savePatients(updatedPatients);
  };

  const deletePatient = async (id: string) => {
    const updatedPatients = patients.filter(p => p.id !== id);
    await savePatients(updatedPatients);
    
    const updatedVisits = visits.filter(v => v.patientId !== id);
    await saveVisits(updatedVisits);
    
    const visitIds = visits.filter(v => v.patientId === id).map(v => v.id);
    const updatedNotes = notes.filter(n => !visitIds.includes(n.visitId));
    await saveNotes(updatedNotes);
    
    const updatedAppointments = appointments.filter(a => a.patientId !== id);
    await saveAppointments(updatedAppointments);
    
    const updatedAllergies = allergies.filter(a => a.patientId !== id);
    await saveAllergies(updatedAllergies);
    
    const updatedProblemList = problemList.filter(p => p.patientId !== id);
    await saveProblemList(updatedProblemList);
    
    const updatedMedications = medications.filter(m => m.patientId !== id);
    await saveMedications(updatedMedications);
    
    const updatedLabOrders = labOrders.filter(l => l.patientId !== id);
    await saveLabOrders(updatedLabOrders);
    
    const updatedLabResults = labResults.filter(l => l.patientId !== id);
    await saveLabResults(updatedLabResults);
  };

  const archivePatient = async (id: string) => {
    await updatePatient(id, { isArchived: true });
  };

  const unarchivePatient = async (id: string) => {
    await updatePatient(id, { isArchived: false });
  };

  const searchPatients = (query: string): Patient[] => {
    const lowerQuery = query.toLowerCase().trim();
    if (!lowerQuery) return patients.filter(p => !p.isArchived);
    
    return patients.filter(p => {
      if (p.isArchived) return false;
      
      const patientMedications = medications.filter(m => m.patientId === p.id);
      const patientProblems = problemList.filter(pr => pr.patientId === p.id);
      
      return (
        p.firstName.toLowerCase().includes(lowerQuery) ||
        p.lastName.toLowerCase().includes(lowerQuery) ||
        p.phone.includes(lowerQuery) ||
        (p.patientId && p.patientId.toLowerCase().includes(lowerQuery)) ||
        (p.healthCardNumber && p.healthCardNumber.toLowerCase().includes(lowerQuery)) ||
        p.email.toLowerCase().includes(lowerQuery) ||
        patientMedications.some(m => m.drugName.toLowerCase().includes(lowerQuery)) ||
        patientProblems.some(pr => pr.diagnosis.toLowerCase().includes(lowerQuery))
      );
    });
  };

  const getPatientById = (id: string) => patients.find(p => p.id === id);

  // Visit methods
  const addVisit = async (visit: Omit<Visit, 'id' | 'createdAt' | 'updatedAt' | 'attachments'> & { attachments?: FileAttachment[] }) => {
    const newVisit: Visit = {
      ...visit,
      id: Date.now().toString(),
      attachments: visit.attachments || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveVisits([...visits, newVisit]);
  };

  const updateVisit = async (id: string, visitUpdate: Partial<Visit>) => {
    const updatedVisits = visits.map(v =>
      v.id === id ? { ...v, ...visitUpdate, updatedAt: new Date().toISOString() } : v
    );
    await saveVisits(updatedVisits);
  };

  const deleteVisit = async (id: string) => {
    const updatedVisits = visits.filter(v => v.id !== id);
    await saveVisits(updatedVisits);
    
    const updatedNotes = notes.filter(n => n.visitId !== id);
    await saveNotes(updatedNotes);
    
    const updatedLabOrders = labOrders.filter(l => l.visitId !== id);
    await saveLabOrders(updatedLabOrders);
    
    const updatedLabResults = labResults.filter(l => l.visitId !== id);
    await saveLabResults(updatedLabResults);
  };

  const getVisitsByPatientId = (patientId: string) =>
    visits.filter(v => v.patientId === patientId).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

  // Note methods
  const addNote = async (note: Omit<DoctorNote, 'id' | 'createdAt' | 'updatedAt' | 'isSigned' | 'isAddendum'>) => {
    const newNote: DoctorNote = {
      ...note,
      id: Date.now().toString(),
      isSigned: false,
      isAddendum: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveNotes([...notes, newNote]);
  };

  const updateNote = async (id: string, noteUpdate: Partial<DoctorNote>) => {
    const note = notes.find(n => n.id === id);
    if (note && note.isSigned) {
      console.warn('Cannot update signed note');
      return;
    }
    
    const updatedNotes = notes.map(n =>
      n.id === id ? { ...n, ...noteUpdate, updatedAt: new Date().toISOString() } : n
    );
    await saveNotes(updatedNotes);
  };

  const deleteNote = async (id: string) => {
    const note = notes.find(n => n.id === id);
    if (note && note.isSigned) {
      console.warn('Cannot delete signed note');
      return;
    }
    
    const updatedNotes = notes.filter(n => n.id !== id);
    await saveNotes(updatedNotes);
  };

  const signNote = async (id: string) => {
    const updatedNotes = notes.map(n =>
      n.id === id ? { 
        ...n, 
        isSigned: true, 
        signedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString() 
      } : n
    );
    await saveNotes(updatedNotes);
  };

  const addAddendum = async (
    originalNoteId: string, 
    addendum: Omit<DoctorNote, 'id' | 'createdAt' | 'updatedAt' | 'isSigned' | 'isAddendum' | 'originalNoteId'> & { addendumReason: string }
  ) => {
    const newAddendum: DoctorNote = {
      ...addendum,
      id: Date.now().toString(),
      isSigned: false,
      isAddendum: true,
      originalNoteId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveNotes([...notes, newAddendum]);
  };

  const getNotesByVisitId = (visitId: string) =>
    notes.filter(n => n.visitId === visitId).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  // Appointment methods
  const addAppointment = async (appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAppointment: Appointment = {
      ...appointment,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveAppointments([...appointments, newAppointment]);
  };

  const updateAppointment = async (id: string, appointmentUpdate: Partial<Appointment>) => {
    const updatedAppointments = appointments.map(a =>
      a.id === id ? { ...a, ...appointmentUpdate, updatedAt: new Date().toISOString() } : a
    );
    await saveAppointments(updatedAppointments);
  };

  const deleteAppointment = async (id: string) => {
    const updatedAppointments = appointments.filter(a => a.id !== id);
    await saveAppointments(updatedAppointments);
  };

  const getAppointmentsByDate = (date: string) =>
    appointments.filter(a => a.date === date).sort((a, b) => a.time.localeCompare(b.time));

  const checkAppointmentConflict = (
    doctorId: string, 
    date: string, 
    time: string, 
    duration: number,
    excludeId?: string
  ): boolean => {
    const [hours, minutes] = time.split(':').map(Number);
    const startTime = hours * 60 + minutes;
    const endTime = startTime + duration;

    const doctorAppointments = appointments.filter(
      a => a.doctorId === doctorId && 
           a.date === date && 
           a.status !== 'cancelled' &&
           (!excludeId || a.id !== excludeId)
    );

    return doctorAppointments.some(a => {
      const [aHours, aMinutes] = a.time.split(':').map(Number);
      const aStartTime = aHours * 60 + aMinutes;
      const aEndTime = aStartTime + a.duration;

      return (startTime < aEndTime && endTime > aStartTime);
    });
  };

  // Allergy methods
  const addAllergy = async (allergy: Omit<Allergy, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAllergy: Allergy = {
      ...allergy,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveAllergies([...allergies, newAllergy]);
  };

  const updateAllergy = async (id: string, allergyUpdate: Partial<Allergy>) => {
    const updatedAllergies = allergies.map(a =>
      a.id === id ? { ...a, ...allergyUpdate, updatedAt: new Date().toISOString() } : a
    );
    await saveAllergies(updatedAllergies);
  };

  const deleteAllergy = async (id: string) => {
    const updatedAllergies = allergies.filter(a => a.id !== id);
    await saveAllergies(updatedAllergies);
  };

  const getAllergiesByPatientId = (patientId: string) =>
    allergies.filter(a => a.patientId === patientId).sort((a, b) =>
      new Date(b.dateRecorded).getTime() - new Date(a.dateRecorded).getTime()
    );

  // Problem List methods
  const addProblemListItem = async (item: Omit<ProblemListItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newItem: ProblemListItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveProblemList([...problemList, newItem]);
  };

  const updateProblemListItem = async (id: string, itemUpdate: Partial<ProblemListItem>) => {
    const updatedProblemList = problemList.map(p =>
      p.id === id ? { ...p, ...itemUpdate, updatedAt: new Date().toISOString() } : p
    );
    await saveProblemList(updatedProblemList);
  };

  const deleteProblemListItem = async (id: string) => {
    const updatedProblemList = problemList.filter(p => p.id !== id);
    await saveProblemList(updatedProblemList);
  };

  const getProblemListByPatientId = (patientId: string) =>
    problemList.filter(p => p.patientId === patientId).sort((a, b) =>
      new Date(b.dateOnset).getTime() - new Date(a.dateOnset).getTime()
    );

  // Medication methods
  const addMedication = async (medication: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMedication: Medication = {
      ...medication,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveMedications([...medications, newMedication]);
  };

  const updateMedication = async (id: string, medicationUpdate: Partial<Medication>) => {
    const updatedMedications = medications.map(m =>
      m.id === id ? { ...m, ...medicationUpdate, updatedAt: new Date().toISOString() } : m
    );
    await saveMedications(updatedMedications);
  };

  const deleteMedication = async (id: string) => {
    const updatedMedications = medications.filter(m => m.id !== id);
    await saveMedications(updatedMedications);
  };

  const getMedicationsByPatientId = (patientId: string) =>
    medications.filter(m => m.patientId === patientId).sort((a, b) =>
      new Date(b.prescribedDate).getTime() - new Date(a.prescribedDate).getTime()
    );

  const checkMedicationAllergyInteraction = (patientId: string, medicationName: string): string | null => {
    const patientAllergies = allergies.filter(a => a.patientId === patientId && a.type === 'medication');
    const lowerMedName = medicationName.toLowerCase();
    
    for (const allergy of patientAllergies) {
      if (lowerMedName.includes(allergy.allergen.toLowerCase()) || 
          allergy.allergen.toLowerCase().includes(lowerMedName)) {
        return `WARNING: Patient has ${allergy.severity} allergy to ${allergy.allergen}. Reaction: ${allergy.reaction}`;
      }
    }
    
    return null;
  };

  // Lab Order methods
  const addLabOrder = async (order: Omit<LabOrder, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newOrder: LabOrder = {
      ...order,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveLabOrders([...labOrders, newOrder]);
  };

  const updateLabOrder = async (id: string, orderUpdate: Partial<LabOrder>) => {
    const updatedLabOrders = labOrders.map(l =>
      l.id === id ? { ...l, ...orderUpdate, updatedAt: new Date().toISOString() } : l
    );
    await saveLabOrders(updatedLabOrders);
  };

  const deleteLabOrder = async (id: string) => {
    const updatedLabOrders = labOrders.filter(l => l.id !== id);
    await saveLabOrders(updatedLabOrders);
    
    const updatedLabResults = labResults.filter(r => r.labOrderId !== id);
    await saveLabResults(updatedLabResults);
  };

  const getLabOrdersByPatientId = (patientId: string) =>
    labOrders.filter(l => l.patientId === patientId).sort((a, b) =>
      new Date(b.dateOrdered).getTime() - new Date(a.dateOrdered).getTime()
    );

  const getLabOrdersByVisitId = (visitId: string) =>
    labOrders.filter(l => l.visitId === visitId).sort((a, b) =>
      new Date(b.dateOrdered).getTime() - new Date(a.dateOrdered).getTime()
    );

  // Lab Result methods
  const addLabResult = async (result: Omit<LabResult, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newResult: LabResult = {
      ...result,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveLabResults([...labResults, newResult]);
    
    const order = labOrders.find(o => o.id === result.labOrderId);
    if (order && order.status !== 'completed') {
      await updateLabOrder(order.id, { status: 'completed' });
    }
  };

  const updateLabResult = async (id: string, resultUpdate: Partial<LabResult>) => {
    const updatedLabResults = labResults.map(r =>
      r.id === id ? { ...r, ...resultUpdate, updatedAt: new Date().toISOString() } : r
    );
    await saveLabResults(updatedLabResults);
  };

  const deleteLabResult = async (id: string) => {
    const updatedLabResults = labResults.filter(r => r.id !== id);
    await saveLabResults(updatedLabResults);
  };

  const getLabResultsByOrderId = (orderId: string) =>
    labResults.filter(r => r.labOrderId === orderId).sort((a, b) =>
      new Date(b.dateResulted).getTime() - new Date(a.dateResulted).getTime()
    );

  const getLabResultsByPatientId = (patientId: string) =>
    labResults.filter(r => r.patientId === patientId).sort((a, b) =>
      new Date(b.dateResulted).getTime() - new Date(a.dateResulted).getTime()
    );

  // User methods
  const setUserRole = async (role: UserRole) => {
    const updatedUser = { ...currentUser, role };
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
    } catch (error) {
      console.error('Error saving user role:', error);
    }
  };

  return (
    <EMRContext.Provider
      value={{
        patients,
        visits,
        notes,
        appointments,
        allergies,
        problemList,
        medications,
        labOrders,
        labResults,
        currentUser,
        addPatient,
        updatePatient,
        deletePatient,
        archivePatient,
        unarchivePatient,
        searchPatients,
        getPatientById,
        addVisit,
        updateVisit,
        deleteVisit,
        getVisitsByPatientId,
        addNote,
        updateNote,
        deleteNote,
        signNote,
        addAddendum,
        getNotesByVisitId,
        addAppointment,
        updateAppointment,
        deleteAppointment,
        getAppointmentsByDate,
        checkAppointmentConflict,
        addAllergy,
        updateAllergy,
        deleteAllergy,
        getAllergiesByPatientId,
        addProblemListItem,
        updateProblemListItem,
        deleteProblemListItem,
        getProblemListByPatientId,
        addMedication,
        updateMedication,
        deleteMedication,
        getMedicationsByPatientId,
        checkMedicationAllergyInteraction,
        addLabOrder,
        updateLabOrder,
        deleteLabOrder,
        getLabOrdersByPatientId,
        getLabOrdersByVisitId,
        addLabResult,
        updateLabResult,
        deleteLabResult,
        getLabResultsByOrderId,
        getLabResultsByPatientId,
        setUserRole,
      }}
    >
      {children}
    </EMRContext.Provider>
  );
}

export function useEMR() {
  const context = useContext(EMRContext);
  if (context === undefined) {
    throw new Error('useEMR must be used within an EMRProvider');
  }
  return context;
}
