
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
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { useEMR } from '@/contexts/EMRContext';
import { Visit, DoctorNote, FileAttachment } from '@/types/emr';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

export default function VisitsScreen() {
  const {
    visits,
    patients,
    notes,
    currentUser,
    addVisit,
    updateVisit,
    deleteVisit,
    addNote,
    signNote,
    addAddendum,
    getNotesByVisitId,
    getPatientById,
  } = useEMR();

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showAddendumModal, setShowAddendumModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState<DoctorNote | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | Visit['status']>('all');

  // Form state
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [visitDate, setVisitDate] = useState(new Date());
  const [visitTime, setVisitTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [reason, setReason] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [status, setStatus] = useState<Visit['status']>('scheduled');
  const [visitType, setVisitType] = useState<Visit['visitType']>('in-person');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  
  // Vitals state
  const [bloodPressure, setBloodPressure] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [temperature, setTemperature] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [oxygenSaturation, setOxygenSaturation] = useState('');
  
  // Attachments
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);

  // Note form state
  const [hpi, setHpi] = useState('');
  const [assessment, setAssessment] = useState('');
  const [plan, setPlan] = useState('');
  const [noteText, setNoteText] = useState('');
  
  // Addendum state
  const [addendumReason, setAddendumReason] = useState('');
  const [addendumHpi, setAddendumHpi] = useState('');
  const [addendumAssessment, setAddendumAssessment] = useState('');
  const [addendumPlan, setAddendumPlan] = useState('');
  const [addendumNotes, setAddendumNotes] = useState('');

  const resetForm = () => {
    setSelectedPatientId('');
    setVisitDate(new Date());
    setVisitTime(new Date());
    setReason('');
    setDiagnosis('');
    setStatus('scheduled');
    setVisitType('in-person');
    setTreatmentPlan('');
    setBloodPressure('');
    setHeartRate('');
    setTemperature('');
    setWeight('');
    setHeight('');
    setOxygenSaturation('');
    setAttachments([]);
  };

  const resetNoteForm = () => {
    setHpi('');
    setAssessment('');
    setPlan('');
    setNoteText('');
  };

  const resetAddendumForm = () => {
    setAddendumReason('');
    setAddendumHpi('');
    setAddendumAssessment('');
    setAddendumPlan('');
    setAddendumNotes('');
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const newAttachment: FileAttachment = {
        id: Date.now().toString(),
        name: asset.fileName || `image_${Date.now()}.jpg`,
        uri: asset.uri,
        type: 'image',
        size: asset.fileSize || 0,
        mimeType: asset.mimeType,
      };
      setAttachments([...attachments, newAttachment]);
    }
  };

  const handlePickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const newAttachment: FileAttachment = {
        id: Date.now().toString(),
        name: asset.name,
        uri: asset.uri,
        type: 'document',
        size: asset.size || 0,
        mimeType: asset.mimeType,
      };
      setAttachments([...attachments, newAttachment]);
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };

  const handleAddVisit = async () => {
    if (!selectedPatientId || !reason) {
      Alert.alert('Error', 'Please select a patient and enter a reason for visit');
      return;
    }

    const vitals = {
      bloodPressure: bloodPressure || undefined,
      heartRate: heartRate || undefined,
      temperature: temperature || undefined,
      weight: weight || undefined,
      height: height || undefined,
      oxygenSaturation: oxygenSaturation || undefined,
    };

    await addVisit({
      patientId: selectedPatientId,
      date: visitDate.toISOString().split('T')[0],
      time: visitTime.toTimeString().split(' ')[0].substring(0, 5),
      reason,
      diagnosis,
      doctorName: currentUser.name,
      doctorId: currentUser.id,
      status,
      visitType,
      vitals: Object.values(vitals).some(v => v) ? vitals : undefined,
      treatmentPlan,
      attachments,
    });

    resetForm();
    setShowAddModal(false);
  };

  const handleUpdateVisitStatus = async (visitId: string, newStatus: Visit['status']) => {
    await updateVisit(visitId, { status: newStatus });
  };

  const handleDeleteVisit = (visit: Visit) => {
    const patient = getPatientById(visit.patientId);
    Alert.alert(
      'Delete Visit',
      `Are you sure you want to delete this visit for ${patient?.firstName} ${patient?.lastName}? This will also delete all associated notes.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteVisit(visit.id);
            setSelectedVisit(null);
          },
        },
      ]
    );
  };

  const handleAddNote = async () => {
    if (!selectedVisit) {
      Alert.alert('Error', 'No visit selected');
      return;
    }

    if (!hpi && !assessment && !plan && !noteText) {
      Alert.alert('Error', 'Please enter at least one field');
      return;
    }

    await addNote({
      visitId: selectedVisit.id,
      patientId: selectedVisit.patientId,
      doctorName: currentUser.name,
      doctorId: currentUser.id,
      hpi,
      assessment,
      plan,
      notes: noteText,
    });

    resetNoteForm();
    setShowNoteModal(false);
  };

  const handleSignNote = async (noteId: string) => {
    Alert.alert(
      'Sign Note',
      'Once signed, this note cannot be edited or deleted. You can only add addendums. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign',
          onPress: async () => {
            await signNote(noteId);
          },
        },
      ]
    );
  };

  const handleAddAddendum = async () => {
    if (!selectedNote || !addendumReason) {
      Alert.alert('Error', 'Please enter a reason for the addendum');
      return;
    }

    if (!addendumHpi && !addendumAssessment && !addendumPlan && !addendumNotes) {
      Alert.alert('Error', 'Please enter at least one field for the addendum');
      return;
    }

    await addAddendum(selectedNote.id, {
      visitId: selectedNote.visitId,
      patientId: selectedNote.patientId,
      doctorName: currentUser.name,
      doctorId: currentUser.id,
      hpi: addendumHpi,
      assessment: addendumAssessment,
      plan: addendumPlan,
      notes: addendumNotes,
      addendumReason,
    });

    resetAddendumForm();
    setShowAddendumModal(false);
    setSelectedNote(null);
  };

  const filteredVisits = visits.filter(v => {
    const patient = getPatientById(v.patientId);
    const matchesSearch =
      patient?.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient?.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.reason.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || v.status === filterStatus;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    const dateA = new Date(`${a.date} ${a.time}`);
    const dateB = new Date(`${b.date} ${b.time}`);
    return dateB.getTime() - dateA.getTime();
  });

  const getStatusColor = (status: Visit['status']) => {
    switch (status) {
      case 'scheduled':
        return colors.secondary;
      case 'in-progress':
        return colors.warning;
      case 'completed':
        return colors.success;
      case 'cancelled':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getVisitTypeIcon = (type: Visit['visitType']) => {
    switch (type) {
      case 'in-person':
        return { ios: 'person.fill', android: 'person' };
      case 'virtual':
        return { ios: 'video.fill', android: 'videocam' };
      case 'follow-up':
        return { ios: 'arrow.clockwise', android: 'refresh' };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Visits</Text>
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
            placeholder="Search visits..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContainer}
        >
          {(['all', 'scheduled', 'in-progress', 'completed', 'cancelled'] as const).map((s, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.filterButton,
                filterStatus === s && styles.filterButtonActive,
              ]}
              onPress={() => setFilterStatus(s)}
            >
              <Text
                style={[
                  styles.filterText,
                  filterStatus === s && styles.filterTextActive,
                ]}
              >
                {s === 'all' ? 'All' : s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        >
          {filteredVisits.map((visit, index) => {
            const patient = getPatientById(visit.patientId);
            const visitNotes = getNotesByVisitId(visit.id);
            const visitTypeIcon = getVisitTypeIcon(visit.visitType);
            return (
              <TouchableOpacity
                key={index}
                style={styles.visitCard}
                onPress={() => setSelectedVisit(visit)}
              >
                <View style={styles.visitHeader}>
                  <View style={styles.visitInfo}>
                    <View style={styles.visitTitleRow}>
                      <Text style={styles.patientName}>
                        {patient?.firstName} {patient?.lastName}
                      </Text>
                      <IconSymbol
                        ios_icon_name={visitTypeIcon.ios}
                        android_material_icon_name={visitTypeIcon.android}
                        size={16}
                        color={colors.textSecondary}
                      />
                    </View>
                    <Text style={styles.visitDate}>
                      {formatDate(visit.date)} at {visit.time}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(visit.status) }]}>
                    <Text style={styles.statusText}>
                      {visit.status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </Text>
                  </View>
                </View>
                <Text style={styles.visitReason}>{visit.reason}</Text>
                <View style={styles.visitFooter}>
                  <Text style={styles.doctorName}>Dr. {visit.doctorName}</Text>
                  <View style={styles.visitMetadata}>
                    {visit.attachments.length > 0 && (
                      <View style={styles.attachmentBadge}>
                        <IconSymbol
                          ios_icon_name="paperclip"
                          android_material_icon_name="attach-file"
                          size={12}
                          color={colors.textSecondary}
                        />
                        <Text style={styles.attachmentCount}>{visit.attachments.length}</Text>
                      </View>
                    )}
                    <Text style={styles.noteCount}>{visitNotes.length} notes</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
          {filteredVisits.length === 0 && (
            <View style={styles.emptyState}>
              <IconSymbol
                ios_icon_name="calendar.badge.exclamationmark"
                android_material_icon_name="event-busy"
                size={64}
                color={colors.textSecondary}
              />
              <Text style={styles.emptyText}>No visits found</Text>
            </View>
          )}
        </ScrollView>

        {/* Add Visit Modal - Part 1 */}
        <Modal
          visible={showAddModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Schedule Visit</Text>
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
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Patient *</Text>
                  <ScrollView style={styles.patientList} nestedScrollEnabled>
                    {patients.filter(p => !p.isArchived).map((patient, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.patientOption,
                          selectedPatientId === patient.id && styles.patientOptionActive,
                        ]}
                        onPress={() => setSelectedPatientId(patient.id)}
                      >
                        <Text
                          style={[
                            styles.patientOptionText,
                            selectedPatientId === patient.id && styles.patientOptionTextActive,
                          ]}
                        >
                          {patient.firstName} {patient.lastName}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Visit Type</Text>
                  <View style={styles.visitTypeContainer}>
                    {(['in-person', 'virtual', 'follow-up'] as const).map((type, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.visitTypeButton,
                          visitType === type && styles.visitTypeButtonActive,
                        ]}
                        onPress={() => setVisitType(type)}
                      >
                        <Text
                          style={[
                            styles.visitTypeText,
                            visitType === type && styles.visitTypeTextActive,
                          ]}
                        >
                          {type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Date</Text>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Text style={styles.dateText}>
                      {visitDate.toISOString().split('T')[0]}
                    </Text>
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={visitDate}
                      mode="date"
                      display="default"
                      onChange={(event, selectedDate) => {
                        setShowDatePicker(Platform.OS === 'ios');
                        if (selectedDate) setVisitDate(selectedDate);
                      }}
                    />
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Time</Text>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => setShowTimePicker(true)}
                  >
                    <Text style={styles.dateText}>
                      {visitTime.toTimeString().split(' ')[0].substring(0, 5)}
                    </Text>
                  </TouchableOpacity>
                  {showTimePicker && (
                    <DateTimePicker
                      value={visitTime}
                      mode="time"
                      display="default"
                      onChange={(event, selectedTime) => {
                        setShowTimePicker(Platform.OS === 'ios');
                        if (selectedTime) setVisitTime(selectedTime);
                      }}
                    />
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Reason for Visit *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={reason}
                    onChangeText={setReason}
                    placeholder="Enter reason for visit"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <Text style={styles.sectionTitle}>Vitals</Text>

                <View style={styles.vitalsGrid}>
                  <View style={styles.vitalItem}>
                    <Text style={styles.label}>Blood Pressure</Text>
                    <TextInput
                      style={styles.input}
                      value={bloodPressure}
                      onChangeText={setBloodPressure}
                      placeholder="120/80"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                  <View style={styles.vitalItem}>
                    <Text style={styles.label}>Heart Rate</Text>
                    <TextInput
                      style={styles.input}
                      value={heartRate}
                      onChangeText={setHeartRate}
                      placeholder="72 bpm"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                  <View style={styles.vitalItem}>
                    <Text style={styles.label}>Temperature</Text>
                    <TextInput
                      style={styles.input}
                      value={temperature}
                      onChangeText={setTemperature}
                      placeholder="98.6°F"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                  <View style={styles.vitalItem}>
                    <Text style={styles.label}>Weight</Text>
                    <TextInput
                      style={styles.input}
                      value={weight}
                      onChangeText={setWeight}
                      placeholder="150 lbs"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                  <View style={styles.vitalItem}>
                    <Text style={styles.label}>Height</Text>
                    <TextInput
                      style={styles.input}
                      value={height}
                      onChangeText={setHeight}
                      placeholder="5'8&quot;"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                  <View style={styles.vitalItem}>
                    <Text style={styles.label}>O2 Saturation</Text>
                    <TextInput
                      style={styles.input}
                      value={oxygenSaturation}
                      onChangeText={setOxygenSaturation}
                      placeholder="98%"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Diagnosis</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={diagnosis}
                    onChangeText={setDiagnosis}
                    placeholder="Enter diagnosis"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Treatment Plan</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={treatmentPlan}
                    onChangeText={setTreatmentPlan}
                    placeholder="Enter treatment plan"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Status</Text>
                  <View style={styles.statusContainer}>
                    {(['scheduled', 'in-progress', 'completed', 'cancelled'] as const).map((s, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.statusButton,
                          status === s && { backgroundColor: getStatusColor(s) },
                        ]}
                        onPress={() => setStatus(s)}
                      >
                        <Text
                          style={[
                            styles.statusButtonText,
                            status === s && styles.statusButtonTextActive,
                          ]}
                        >
                          {s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Attachments</Text>
                  <View style={styles.attachmentButtons}>
                    <TouchableOpacity style={styles.attachButton} onPress={handlePickImage}>
                      <IconSymbol
                        ios_icon_name="photo"
                        android_material_icon_name="image"
                        size={20}
                        color={colors.primary}
                      />
                      <Text style={styles.attachButtonText}>Add Photo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.attachButton} onPress={handlePickDocument}>
                      <IconSymbol
                        ios_icon_name="doc"
                        android_material_icon_name="description"
                        size={20}
                        color={colors.primary}
                      />
                      <Text style={styles.attachButtonText}>Add Document</Text>
                    </TouchableOpacity>
                  </View>
                  {attachments.map((attachment, index) => (
                    <View key={index} style={styles.attachmentItem}>
                      <IconSymbol
                        ios_icon_name={attachment.type === 'image' ? 'photo' : 'doc'}
                        android_material_icon_name={attachment.type === 'image' ? 'image' : 'description'}
                        size={20}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.attachmentName}>{attachment.name}</Text>
                      <TouchableOpacity onPress={() => removeAttachment(attachment.id)}>
                        <IconSymbol
                          ios_icon_name="xmark.circle.fill"
                          android_material_icon_name="cancel"
                          size={20}
                          color={colors.error}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={handleAddVisit}>
                  <Text style={styles.submitButtonText}>Schedule Visit</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Visit Detail Modal - Continued in next part due to size */}
        <Modal
          visible={selectedVisit !== null}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setSelectedVisit(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedVisit && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Visit Details</Text>
                    <TouchableOpacity onPress={() => setSelectedVisit(null)}>
                      <IconSymbol
                        ios_icon_name="xmark.circle.fill"
                        android_material_icon_name="cancel"
                        size={28}
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>

                  <ScrollView style={styles.detailScroll} showsVerticalScrollIndicator={false}>
                    {(() => {
                      const patient = getPatientById(selectedVisit.patientId);
                      const visitNotes = getNotesByVisitId(selectedVisit.id);
                      const visitTypeIcon = getVisitTypeIcon(selectedVisit.visitType);
                      return (
                        <>
                          <View style={styles.detailSection}>
                            <Text style={styles.detailName}>
                              {patient?.firstName} {patient?.lastName}
                            </Text>
                            <Text style={styles.detailSubtext}>
                              {formatDate(selectedVisit.date)} at {selectedVisit.time}
                            </Text>
                            <View style={styles.visitTypeBadge}>
                              <IconSymbol
                                ios_icon_name={visitTypeIcon.ios}
                                android_material_icon_name={visitTypeIcon.android}
                                size={16}
                                color={colors.card}
                              />
                              <Text style={styles.visitTypeBadgeText}>
                                {selectedVisit.visitType.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                              </Text>
                            </View>
                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedVisit.status), marginTop: 8 }]}>
                              <Text style={styles.statusText}>
                                {selectedVisit.status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                              </Text>
                            </View>
                          </View>

                          <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>Reason for Visit</Text>
                            <Text style={styles.detailValue}>{selectedVisit.reason}</Text>
                          </View>

                          {selectedVisit.vitals && Object.values(selectedVisit.vitals).some(v => v) && (
                            <View style={styles.detailCard}>
                              <Text style={styles.detailLabel}>Vitals</Text>
                              {selectedVisit.vitals.bloodPressure && (
                                <Text style={styles.vitalText}>BP: {selectedVisit.vitals.bloodPressure}</Text>
                              )}
                              {selectedVisit.vitals.heartRate && (
                                <Text style={styles.vitalText}>HR: {selectedVisit.vitals.heartRate}</Text>
                              )}
                              {selectedVisit.vitals.temperature && (
                                <Text style={styles.vitalText}>Temp: {selectedVisit.vitals.temperature}</Text>
                              )}
                              {selectedVisit.vitals.weight && (
                                <Text style={styles.vitalText}>Weight: {selectedVisit.vitals.weight}</Text>
                              )}
                              {selectedVisit.vitals.height && (
                                <Text style={styles.vitalText}>Height: {selectedVisit.vitals.height}</Text>
                              )}
                              {selectedVisit.vitals.oxygenSaturation && (
                                <Text style={styles.vitalText}>O2: {selectedVisit.vitals.oxygenSaturation}</Text>
                              )}
                            </View>
                          )}

                          {selectedVisit.diagnosis && (
                            <View style={styles.detailCard}>
                              <Text style={styles.detailLabel}>Diagnosis</Text>
                              <Text style={styles.detailValue}>{selectedVisit.diagnosis}</Text>
                            </View>
                          )}

                          {selectedVisit.treatmentPlan && (
                            <View style={styles.detailCard}>
                              <Text style={styles.detailLabel}>Treatment Plan</Text>
                              <Text style={styles.detailValue}>{selectedVisit.treatmentPlan}</Text>
                            </View>
                          )}

                          <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>Doctor</Text>
                            <Text style={styles.detailValue}>Dr. {selectedVisit.doctorName}</Text>
                          </View>

                          {selectedVisit.attachments.length > 0 && (
                            <View style={styles.detailCard}>
                              <Text style={styles.detailLabel}>Attachments ({selectedVisit.attachments.length})</Text>
                              {selectedVisit.attachments.map((attachment, index) => (
                                <View key={index} style={styles.attachmentDetailItem}>
                                  {attachment.type === 'image' ? (
                                    <Image source={{ uri: attachment.uri }} style={styles.attachmentImage} />
                                  ) : (
                                    <View style={styles.documentPreview}>
                                      <IconSymbol
                                        ios_icon_name="doc.fill"
                                        android_material_icon_name="description"
                                        size={32}
                                        color={colors.primary}
                                      />
                                    </View>
                                  )}
                                  <Text style={styles.attachmentDetailName}>{attachment.name}</Text>
                                  <Text style={styles.attachmentDetailSize}>
                                    {(attachment.size / 1024).toFixed(1)} KB
                                  </Text>
                                </View>
                              ))}
                            </View>
                          )}

                          <View style={styles.statusUpdateContainer}>
                            <Text style={styles.detailLabel}>Update Status</Text>
                            <View style={styles.statusUpdateButtons}>
                              {(['scheduled', 'in-progress', 'completed', 'cancelled'] as const).map((s, index) => (
                                <TouchableOpacity
                                  key={index}
                                  style={[
                                    styles.statusUpdateButton,
                                    selectedVisit.status === s && { backgroundColor: getStatusColor(s) },
                                  ]}
                                  onPress={() => handleUpdateVisitStatus(selectedVisit.id, s)}
                                >
                                  <Text
                                    style={[
                                      styles.statusUpdateText,
                                      selectedVisit.status === s && styles.statusUpdateTextActive,
                                    ]}
                                  >
                                    {s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          </View>

                          <View style={styles.notesSection}>
                            <View style={styles.notesSectionHeader}>
                              <Text style={styles.notesSectionTitle}>Doctor&apos;s Notes</Text>
                              <TouchableOpacity
                                style={styles.addNoteButton}
                                onPress={() => setShowNoteModal(true)}
                              >
                                <IconSymbol
                                  ios_icon_name="plus.circle.fill"
                                  android_material_icon_name="add-circle"
                                  size={24}
                                  color={colors.primary}
                                />
                              </TouchableOpacity>
                            </View>
                            {visitNotes.map((note, index) => (
                              <View key={index} style={[styles.noteCard, note.isAddendum && styles.addendumCard]}>
                                <View style={styles.noteHeader}>
                                  <View>
                                    <Text style={styles.noteDoctorName}>
                                      Dr. {note.doctorName}
                                      {note.isAddendum && <Text style={styles.addendumLabel}> (Addendum)</Text>}
                                    </Text>
                                    <Text style={styles.noteDate}>
                                      {new Date(note.createdAt).toLocaleString()}
                                    </Text>
                                  </View>
                                  {note.isSigned && (
                                    <View style={styles.signedBadge}>
                                      <IconSymbol
                                        ios_icon_name="checkmark.seal.fill"
                                        android_material_icon_name="verified"
                                        size={16}
                                        color={colors.success}
                                      />
                                      <Text style={styles.signedText}>Signed</Text>
                                    </View>
                                  )}
                                </View>

                                {note.isAddendum && note.addendumReason && (
                                  <View style={styles.addendumReasonContainer}>
                                    <Text style={styles.addendumReasonLabel}>Reason for Addendum:</Text>
                                    <Text style={styles.addendumReasonText}>{note.addendumReason}</Text>
                                  </View>
                                )}

                                {note.hpi && (
                                  <View style={styles.noteSection}>
                                    <Text style={styles.noteSectionLabel}>HPI (History of Present Illness)</Text>
                                    <Text style={styles.noteContent}>{note.hpi}</Text>
                                  </View>
                                )}

                                {note.assessment && (
                                  <View style={styles.noteSection}>
                                    <Text style={styles.noteSectionLabel}>Assessment</Text>
                                    <Text style={styles.noteContent}>{note.assessment}</Text>
                                  </View>
                                )}

                                {note.plan && (
                                  <View style={styles.noteSection}>
                                    <Text style={styles.noteSectionLabel}>Plan</Text>
                                    <Text style={styles.noteContent}>{note.plan}</Text>
                                  </View>
                                )}

                                {note.notes && (
                                  <View style={styles.noteSection}>
                                    <Text style={styles.noteSectionLabel}>Additional Notes</Text>
                                    <Text style={styles.noteContent}>{note.notes}</Text>
                                  </View>
                                )}

                                {!note.isSigned && (
                                  <TouchableOpacity
                                    style={styles.signButton}
                                    onPress={() => handleSignNote(note.id)}
                                  >
                                    <Text style={styles.signButtonText}>Sign Note</Text>
                                  </TouchableOpacity>
                                )}

                                {note.isSigned && !note.isAddendum && (
                                  <TouchableOpacity
                                    style={styles.addendumButton}
                                    onPress={() => {
                                      setSelectedNote(note);
                                      setShowAddendumModal(true);
                                    }}
                                  >
                                    <Text style={styles.addendumButtonText}>Add Addendum</Text>
                                  </TouchableOpacity>
                                )}
                              </View>
                            ))}
                            {visitNotes.length === 0 && (
                              <Text style={styles.noNotesText}>No notes yet</Text>
                            )}
                          </View>

                          {currentUser.role === 'admin' && (
                            <TouchableOpacity
                              style={styles.deleteButton}
                              onPress={() => handleDeleteVisit(selectedVisit)}
                            >
                              <Text style={styles.deleteButtonText}>Delete Visit</Text>
                            </TouchableOpacity>
                          )}
                        </>
                      );
                    })()}
                  </ScrollView>
                </>
              )}
            </View>
          </View>
        </Modal>

        {/* Add Note Modal */}
        <Modal
          visible={showNoteModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowNoteModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.noteModalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Doctor&apos;s Note</Text>
                <TouchableOpacity onPress={() => setShowNoteModal(false)}>
                  <IconSymbol
                    ios_icon_name="xmark.circle.fill"
                    android_material_icon_name="cancel"
                    size={28}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.noteFormContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>HPI (History of Present Illness)</Text>
                  <TextInput
                    style={[styles.input, styles.noteTextArea]}
                    value={hpi}
                    onChangeText={setHpi}
                    placeholder="Enter history of present illness..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Assessment</Text>
                  <TextInput
                    style={[styles.input, styles.noteTextArea]}
                    value={assessment}
                    onChangeText={setAssessment}
                    placeholder="Enter assessment..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Plan</Text>
                  <TextInput
                    style={[styles.input, styles.noteTextArea]}
                    value={plan}
                    onChangeText={setPlan}
                    placeholder="Enter plan..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Additional Notes</Text>
                  <TextInput
                    style={[styles.input, styles.noteTextArea]}
                    value={noteText}
                    onChangeText={setNoteText}
                    placeholder="Enter additional notes..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                  />
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={handleAddNote}>
                  <Text style={styles.submitButtonText}>Add Note</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Add Addendum Modal */}
        <Modal
          visible={showAddendumModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddendumModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.noteModalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Addendum</Text>
                <TouchableOpacity onPress={() => setShowAddendumModal(false)}>
                  <IconSymbol
                    ios_icon_name="xmark.circle.fill"
                    android_material_icon_name="cancel"
                    size={28}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.noteFormContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Reason for Addendum *</Text>
                  <TextInput
                    style={styles.input}
                    value={addendumReason}
                    onChangeText={setAddendumReason}
                    placeholder="Why are you adding this addendum?"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>HPI (History of Present Illness)</Text>
                  <TextInput
                    style={[styles.input, styles.noteTextArea]}
                    value={addendumHpi}
                    onChangeText={setAddendumHpi}
                    placeholder="Additional HPI information..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Assessment</Text>
                  <TextInput
                    style={[styles.input, styles.noteTextArea]}
                    value={addendumAssessment}
                    onChangeText={setAddendumAssessment}
                    placeholder="Additional assessment..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Plan</Text>
                  <TextInput
                    style={[styles.input, styles.noteTextArea]}
                    value={addendumPlan}
                    onChangeText={setAddendumPlan}
                    placeholder="Additional plan..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Additional Notes</Text>
                  <TextInput
                    style={[styles.input, styles.noteTextArea]}
                    value={addendumNotes}
                    onChangeText={setAddendumNotes}
                    placeholder="Additional notes..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                  />
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={handleAddAddendum}>
                  <Text style={styles.submitButtonText}>Add Addendum</Text>
                </TouchableOpacity>
              </ScrollView>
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
  filterScroll: {
    maxHeight: 50,
    marginBottom: 16,
  },
  filterContainer: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  filterTextActive: {
    color: colors.card,
  },
  scrollView: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  visitCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  visitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  visitInfo: {
    flex: 1,
  },
  visitTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  visitDate: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.card,
  },
  visitReason: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 12,
  },
  visitFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  doctorName: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  visitMetadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  attachmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  attachmentCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  noteCount: {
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
  noteModalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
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
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 8,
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
  noteTextArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  dateText: {
    fontSize: 16,
    color: colors.text,
  },
  patientList: {
    maxHeight: 150,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  patientOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  patientOptionActive: {
    backgroundColor: colors.primary,
  },
  patientOptionText: {
    fontSize: 16,
    color: colors.text,
  },
  patientOptionTextActive: {
    color: colors.card,
  },
  visitTypeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  visitTypeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  visitTypeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  visitTypeText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  visitTypeTextActive: {
    color: colors.card,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  vitalItem: {
    width: '48%',
  },
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  statusButtonTextActive: {
    color: colors.card,
  },
  attachmentButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  attachButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  attachButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  attachmentName: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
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
    marginBottom: 8,
  },
  visitTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 8,
  },
  visitTypeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.card,
  },
  detailCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
  vitalText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  attachmentDetailItem: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  attachmentImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
  },
  documentPreview: {
    width: '100%',
    height: 100,
    borderRadius: 8,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  attachmentDetailName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  attachmentDetailSize: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusUpdateContainer: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  statusUpdateButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusUpdateButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  statusUpdateText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  statusUpdateTextActive: {
    color: colors.card,
  },
  notesSection: {
    marginBottom: 16,
  },
  notesSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  notesSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  addNoteButton: {
    padding: 4,
  },
  noteCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.border,
  },
  addendumCard: {
    borderColor: colors.warning,
    backgroundColor: '#FFF9E6',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  noteDoctorName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  addendumLabel: {
    color: colors.warning,
    fontStyle: 'italic',
  },
  noteDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  signedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  signedText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.card,
  },
  addendumReasonContainer: {
    backgroundColor: colors.warning,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  addendumReasonLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.card,
    marginBottom: 4,
  },
  addendumReasonText: {
    fontSize: 14,
    color: colors.card,
  },
  noteSection: {
    marginBottom: 12,
  },
  noteSectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  noteContent: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  signButton: {
    backgroundColor: colors.success,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  signButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.card,
  },
  addendumButton: {
    backgroundColor: colors.warning,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  addendumButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.card,
  },
  noNotesText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  noteFormContainer: {
    padding: 20,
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
