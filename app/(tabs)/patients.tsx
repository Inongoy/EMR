
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { useEMR } from '@/contexts/EMRContext';
import { Patient } from '@/types/emr';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function PatientsScreen() {
  const { 
    patients, 
    addPatient, 
    deletePatient, 
    archivePatient,
    unarchivePatient,
    currentUser, 
    getVisitsByPatientId,
    searchPatients 
  } = useEMR();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  
  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [patientId, setPatientId] = useState('');
  const [healthCardNumber, setHealthCardNumber] = useState('');
  
  // Medical fields
  const [allergies, setAllergies] = useState('');
  const [chronicConditions, setChronicConditions] = useState('');
  const [currentMedications, setCurrentMedications] = useState('');
  const [familyHistory, setFamilyHistory] = useState('');
  
  // Emergency contact
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setDateOfBirth(new Date());
    setGender('male');
    setPhone('');
    setEmail('');
    setAddress('');
    setBloodType('');
    setPatientId('');
    setHealthCardNumber('');
    setAllergies('');
    setChronicConditions('');
    setCurrentMedications('');
    setFamilyHistory('');
    setEmergencyContactName('');
    setEmergencyContactPhone('');
  };

  const handleAddPatient = async () => {
    if (!firstName || !lastName || !phone) {
      Alert.alert('Error', 'Please fill in all required fields (First Name, Last Name, Phone)');
      return;
    }

    await addPatient({
      firstName,
      lastName,
      dateOfBirth: dateOfBirth.toISOString().split('T')[0],
      gender,
      phone,
      email,
      address,
      bloodType,
      patientId,
      healthCardNumber,
      allergies,
      chronicConditions,
      currentMedications,
      familyHistory,
      emergencyContactName,
      emergencyContactPhone,
    });

    resetForm();
    setShowAddModal(false);
  };

  const handleDeletePatient = (patient: Patient) => {
    Alert.alert(
      'Delete Patient',
      `Are you sure you want to delete ${patient.firstName} ${patient.lastName}? This will also delete all associated visits and notes.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deletePatient(patient.id);
            setSelectedPatient(null);
          },
        },
      ]
    );
  };

  const handleArchivePatient = (patient: Patient) => {
    Alert.alert(
      'Archive Patient',
      `Are you sure you want to archive ${patient.firstName} ${patient.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          onPress: () => {
            archivePatient(patient.id);
            setSelectedPatient(null);
          },
        },
      ]
    );
  };

  const handleUnarchivePatient = (patient: Patient) => {
    unarchivePatient(patient.id);
    setSelectedPatient(null);
  };

  const filteredPatients = searchQuery 
    ? searchPatients(searchQuery)
    : patients.filter(p => showArchived ? p.isArchived : !p.isArchived);

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Patients</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setShowArchived(!showArchived)}
            >
              <IconSymbol
                ios_icon_name={showArchived ? "archivebox.fill" : "archivebox"}
                android_material_icon_name="archive"
                size={24}
                color={showArchived ? colors.primary : colors.textSecondary}
              />
            </TouchableOpacity>
            {currentUser.role === 'admin' && (
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowAddModal(true)}
              >
                <IconSymbol
                  ios_icon_name="plus.circle.fill"
                  android_material_icon_name="add-circle"
                  size={32}
                  color={colors.primary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.searchContainer}>
          <IconSymbol
            ios_icon_name="magnifyingglass"
            android_material_icon_name="search"
            size={20}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, phone, ID, health card..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        >
          {filteredPatients.map((patient, index) => {
            const visits = getVisitsByPatientId(patient.id);
            return (
              <TouchableOpacity
                key={index}
                style={[styles.patientCard, patient.isArchived && styles.archivedCard]}
                onPress={() => setSelectedPatient(patient)}
              >
                <View style={styles.patientHeader}>
                  <View style={styles.avatarContainer}>
                    <IconSymbol
                      ios_icon_name="person.fill"
                      android_material_icon_name="person"
                      size={24}
                      color={colors.card}
                    />
                  </View>
                  <View style={styles.patientInfo}>
                    <Text style={styles.patientName}>
                      {patient.firstName} {patient.lastName}
                      {patient.isArchived && <Text style={styles.archivedBadge}> (Archived)</Text>}
                    </Text>
                    <Text style={styles.patientDetail}>
                      Age: {calculateAge(patient.dateOfBirth)} • {patient.gender}
                    </Text>
                    {patient.patientId && (
                      <Text style={styles.patientDetail}>ID: {patient.patientId}</Text>
                    )}
                  </View>
                  <IconSymbol
                    ios_icon_name="chevron.right"
                    android_material_icon_name="chevron-right"
                    size={20}
                    color={colors.textSecondary}
                  />
                </View>
                <View style={styles.patientFooter}>
                  <Text style={styles.patientContact}>{patient.phone}</Text>
                  <Text style={styles.visitCount}>{visits.length} visits</Text>
                </View>
              </TouchableOpacity>
            );
          })}
          {filteredPatients.length === 0 && (
            <View style={styles.emptyState}>
              <IconSymbol
                ios_icon_name="person.2.slash"
                android_material_icon_name="person-off"
                size={64}
                color={colors.textSecondary}
              />
              <Text style={styles.emptyText}>
                {showArchived ? 'No archived patients' : 'No patients found'}
              </Text>
            </View>
          )}
        </ScrollView>

        <Modal
          visible={showAddModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add New Patient</Text>
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <IconSymbol
                    ios_icon_name="xmark.circle.fill"
                    android_material_icon_name="cancel"
                    size={28}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
                <Text style={styles.sectionTitle}>Basic Information</Text>
                
                <View style={styles.formGroup}>
                  <Text style={styles.label}>First Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="Enter first name"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Last Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Enter last name"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Date of Birth</Text>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Text style={styles.dateText}>
                      {dateOfBirth.toISOString().split('T')[0]}
                    </Text>
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={dateOfBirth}
                      mode="date"
                      display="default"
                      onChange={(event, selectedDate) => {
                        setShowDatePicker(Platform.OS === 'ios');
                        if (selectedDate) setDateOfBirth(selectedDate);
                      }}
                      maximumDate={new Date()}
                    />
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Gender</Text>
                  <View style={styles.genderContainer}>
                    {(['male', 'female', 'other'] as const).map((g, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.genderButton,
                          gender === g && styles.genderButtonActive,
                        ]}
                        onPress={() => setGender(g)}
                      >
                        <Text
                          style={[
                            styles.genderText,
                            gender === g && styles.genderTextActive,
                          ]}
                        >
                          {g.charAt(0).toUpperCase() + g.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Phone *</Text>
                  <TextInput
                    style={styles.input}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="Enter phone number"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter email"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Address</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={address}
                    onChangeText={setAddress}
                    placeholder="Enter address"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Patient ID</Text>
                  <TextInput
                    style={styles.input}
                    value={patientId}
                    onChangeText={setPatientId}
                    placeholder="Enter patient ID"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Health Card Number</Text>
                  <TextInput
                    style={styles.input}
                    value={healthCardNumber}
                    onChangeText={setHealthCardNumber}
                    placeholder="Enter health card number"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Blood Type</Text>
                  <TextInput
                    style={styles.input}
                    value={bloodType}
                    onChangeText={setBloodType}
                    placeholder="e.g., A+, O-, AB+"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>

                <Text style={styles.sectionTitle}>Medical Information</Text>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Allergies</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={allergies}
                    onChangeText={setAllergies}
                    placeholder="List any allergies"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Chronic Conditions</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={chronicConditions}
                    onChangeText={setChronicConditions}
                    placeholder="List chronic conditions"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Current Medications</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={currentMedications}
                    onChangeText={setCurrentMedications}
                    placeholder="List current medications"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Family History</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={familyHistory}
                    onChangeText={setFamilyHistory}
                    placeholder="Enter family medical history"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <Text style={styles.sectionTitle}>Emergency Contact</Text>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Contact Name</Text>
                  <TextInput
                    style={styles.input}
                    value={emergencyContactName}
                    onChangeText={setEmergencyContactName}
                    placeholder="Emergency contact name"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Contact Phone</Text>
                  <TextInput
                    style={styles.input}
                    value={emergencyContactPhone}
                    onChangeText={setEmergencyContactPhone}
                    placeholder="Emergency contact phone"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="phone-pad"
                  />
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={handleAddPatient}>
                  <Text style={styles.submitButtonText}>Add Patient</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        <Modal
          visible={selectedPatient !== null}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setSelectedPatient(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedPatient && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Patient Details</Text>
                    <TouchableOpacity onPress={() => setSelectedPatient(null)}>
                      <IconSymbol
                        ios_icon_name="xmark.circle.fill"
                        android_material_icon_name="cancel"
                        size={28}
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>

                  <ScrollView style={styles.detailScroll} showsVerticalScrollIndicator={false}>
                    <View style={styles.detailSection}>
                      <Text style={styles.detailName}>
                        {selectedPatient.firstName} {selectedPatient.lastName}
                      </Text>
                      <Text style={styles.detailSubtext}>
                        Age: {calculateAge(selectedPatient.dateOfBirth)} • {selectedPatient.gender}
                      </Text>
                      {selectedPatient.isArchived && (
                        <View style={styles.archivedBadgeContainer}>
                          <Text style={styles.archivedBadgeText}>Archived</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.detailCard}>
                      <View style={styles.detailRow}>
                        <IconSymbol
                          ios_icon_name="phone.fill"
                          android_material_icon_name="phone"
                          size={20}
                          color={colors.primary}
                        />
                        <Text style={styles.detailText}>{selectedPatient.phone}</Text>
                      </View>
                      {selectedPatient.email && (
                        <View style={styles.detailRow}>
                          <IconSymbol
                            ios_icon_name="envelope.fill"
                            android_material_icon_name="email"
                            size={20}
                            color={colors.primary}
                          />
                          <Text style={styles.detailText}>{selectedPatient.email}</Text>
                        </View>
                      )}
                      {selectedPatient.address && (
                        <View style={styles.detailRow}>
                          <IconSymbol
                            ios_icon_name="location.fill"
                            android_material_icon_name="location-on"
                            size={20}
                            color={colors.primary}
                          />
                          <Text style={styles.detailText}>{selectedPatient.address}</Text>
                        </View>
                      )}
                    </View>

                    {(selectedPatient.patientId || selectedPatient.healthCardNumber) && (
                      <View style={styles.detailCard}>
                        {selectedPatient.patientId && (
                          <>
                            <Text style={styles.detailLabel}>Patient ID</Text>
                            <Text style={styles.detailValue}>{selectedPatient.patientId}</Text>
                          </>
                        )}
                        {selectedPatient.healthCardNumber && (
                          <>
                            <Text style={[styles.detailLabel, selectedPatient.patientId && { marginTop: 12 }]}>
                              Health Card Number
                            </Text>
                            <Text style={styles.detailValue}>{selectedPatient.healthCardNumber}</Text>
                          </>
                        )}
                      </View>
                    )}

                    {selectedPatient.bloodType && (
                      <View style={styles.detailCard}>
                        <Text style={styles.detailLabel}>Blood Type</Text>
                        <Text style={styles.detailValue}>{selectedPatient.bloodType}</Text>
                      </View>
                    )}

                    {selectedPatient.allergies && (
                      <View style={styles.detailCard}>
                        <Text style={styles.detailLabel}>Allergies</Text>
                        <Text style={styles.detailValue}>{selectedPatient.allergies}</Text>
                      </View>
                    )}

                    {selectedPatient.chronicConditions && (
                      <View style={styles.detailCard}>
                        <Text style={styles.detailLabel}>Chronic Conditions</Text>
                        <Text style={styles.detailValue}>{selectedPatient.chronicConditions}</Text>
                      </View>
                    )}

                    {selectedPatient.currentMedications && (
                      <View style={styles.detailCard}>
                        <Text style={styles.detailLabel}>Current Medications</Text>
                        <Text style={styles.detailValue}>{selectedPatient.currentMedications}</Text>
                      </View>
                    )}

                    {selectedPatient.familyHistory && (
                      <View style={styles.detailCard}>
                        <Text style={styles.detailLabel}>Family History</Text>
                        <Text style={styles.detailValue}>{selectedPatient.familyHistory}</Text>
                      </View>
                    )}

                    {selectedPatient.emergencyContactName && (
                      <View style={styles.detailCard}>
                        <Text style={styles.detailLabel}>Emergency Contact</Text>
                        <Text style={styles.detailValue}>{selectedPatient.emergencyContactName}</Text>
                        {selectedPatient.emergencyContactPhone && (
                          <Text style={styles.detailSubvalue}>{selectedPatient.emergencyContactPhone}</Text>
                        )}
                      </View>
                    )}

                    {!selectedPatient.isArchived && (
                      <TouchableOpacity
                        style={styles.archiveButton}
                        onPress={() => handleArchivePatient(selectedPatient)}
                      >
                        <Text style={styles.archiveButtonText}>Archive Patient</Text>
                      </TouchableOpacity>
                    )}

                    {selectedPatient.isArchived && (
                      <TouchableOpacity
                        style={styles.unarchiveButton}
                        onPress={() => handleUnarchivePatient(selectedPatient)}
                      >
                        <Text style={styles.unarchiveButtonText}>Unarchive Patient</Text>
                      </TouchableOpacity>
                    )}

                    {currentUser.role === 'admin' && (
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeletePatient(selectedPatient)}
                      >
                        <Text style={styles.deleteButtonText}>Delete Patient</Text>
                      </TouchableOpacity>
                    )}
                  </ScrollView>
                </>
              )}
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 48 : 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filterButton: {
    padding: 4,
  },
  addButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
  scrollView: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  patientCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  archivedCard: {
    opacity: 0.7,
    borderWidth: 1,
    borderColor: colors.textSecondary,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  archivedBadge: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  patientDetail: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  patientFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  patientContact: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  visitCount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  formScroll: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 16,
    marginBottom: 12,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dateText: {
    fontSize: 16,
    color: colors.text,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  genderTextActive: {
    color: colors.card,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.card,
  },
  detailScroll: {
    padding: 20,
  },
  detailSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  detailName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  detailSubtext: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  archivedBadgeContainer: {
    backgroundColor: colors.textSecondary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  archivedBadgeText: {
    color: colors.card,
    fontSize: 12,
    fontWeight: '600',
  },
  detailCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  detailText: {
    fontSize: 16,
    color: colors.text,
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  detailValue: {
    fontSize: 16,
    color: colors.text,
  },
  detailSubvalue: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  archiveButton: {
    backgroundColor: colors.warning,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  archiveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.card,
  },
  unarchiveButton: {
    backgroundColor: colors.success,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  unarchiveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.card,
  },
  deleteButton: {
    backgroundColor: colors.error,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.card,
  },
});
