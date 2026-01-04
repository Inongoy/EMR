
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
import { Appointment } from '@/types/emr';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AppointmentsScreen() {
  const {
    appointments,
    patients,
    currentUser,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    getAppointmentsByDate,
    checkAppointmentConflict,
    getPatientById,
  } = useEMR();

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  const [filterStatus, setFilterStatus] = useState<'all' | Appointment['status']>('all');

  // Form state
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(new Date());
  const [appointmentTime, setAppointmentTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [duration, setDuration] = useState('30');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<Appointment['status']>('scheduled');

  const resetForm = () => {
    setSelectedPatientId('');
    setAppointmentDate(new Date());
    setAppointmentTime(new Date());
    setDuration('30');
    setReason('');
    setNotes('');
    setStatus('scheduled');
  };

  const handleAddAppointment = async () => {
    if (!selectedPatientId || !reason) {
      Alert.alert('Error', 'Please select a patient and enter a reason');
      return;
    }

    const durationNum = parseInt(duration);
    if (isNaN(durationNum) || durationNum <= 0) {
      Alert.alert('Error', 'Please enter a valid duration');
      return;
    }

    const dateStr = appointmentDate.toISOString().split('T')[0];
    const timeStr = appointmentTime.toTimeString().split(' ')[0].substring(0, 5);

    const hasConflict = checkAppointmentConflict(currentUser.id, dateStr, timeStr, durationNum);
    if (hasConflict) {
      Alert.alert(
        'Scheduling Conflict',
        'You already have an appointment at this time. Do you want to schedule anyway?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Schedule Anyway',
            onPress: async () => {
              await addAppointment({
                patientId: selectedPatientId,
                doctorId: currentUser.id,
                doctorName: currentUser.name,
                date: dateStr,
                time: timeStr,
                duration: durationNum,
                reason,
                status,
                notes,
              });
              resetForm();
              setShowAddModal(false);
            },
          },
        ]
      );
      return;
    }

    await addAppointment({
      patientId: selectedPatientId,
      doctorId: currentUser.id,
      doctorName: currentUser.name,
      date: dateStr,
      time: timeStr,
      duration: durationNum,
      reason,
      status,
      notes,
    });

    resetForm();
    setShowAddModal(false);
  };

  const handleUpdateStatus = async (appointmentId: string, newStatus: Appointment['status']) => {
    await updateAppointment(appointmentId, { status: newStatus });
  };

  const handleDeleteAppointment = (appointment: Appointment) => {
    const patient = getPatientById(appointment.patientId);
    Alert.alert(
      'Delete Appointment',
      `Are you sure you want to delete this appointment with ${patient?.firstName} ${patient?.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteAppointment(appointment.id);
            setSelectedAppointment(null);
          },
        },
      ]
    );
  };

  const getWeekDates = (date: Date) => {
    const week = [];
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      week.push(day);
    }
    return week;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const getStatusColor = (status: Appointment['status']) => {
    switch (status) {
      case 'scheduled':
        return colors.secondary;
      case 'checked-in':
        return colors.warning;
      case 'completed':
        return colors.success;
      case 'cancelled':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getDayAppointments = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return getAppointmentsByDate(dateStr).filter(a => 
      filterStatus === 'all' || a.status === filterStatus
    );
  };

  const weekDates = viewMode === 'week' ? getWeekDates(selectedDate) : [];
  const dayAppointments = viewMode === 'day' ? getDayAppointments(selectedDate) : [];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Appointments</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.viewModeButton}
              onPress={() => setViewMode(viewMode === 'day' ? 'week' : 'day')}
            >
              <IconSymbol
                ios_icon_name={viewMode === 'day' ? 'calendar' : 'calendar.day.timeline.left'}
                android_material_icon_name={viewMode === 'day' ? 'view-week' : 'today'}
                size={24}
                color={colors.primary}
              />
            </TouchableOpacity>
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
        </View>

        <View style={styles.dateNavigator}>
          <TouchableOpacity
            onPress={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(selectedDate.getDate() - (viewMode === 'day' ? 1 : 7));
              setSelectedDate(newDate);
            }}
          >
            <IconSymbol
              ios_icon_name="chevron.left"
              android_material_icon_name="chevron-left"
              size={24}
              color={colors.primary}
            />
          </TouchableOpacity>
          <Text style={styles.dateText}>
            {viewMode === 'day' 
              ? formatDate(selectedDate)
              : `${formatDate(weekDates[0])} - ${formatDate(weekDates[6])}`
            }
          </Text>
          <TouchableOpacity
            onPress={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(selectedDate.getDate() + (viewMode === 'day' ? 1 : 7));
              setSelectedDate(newDate);
            }}
          >
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron-right"
              size={24}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContainer}
        >
          {(['all', 'scheduled', 'checked-in', 'completed', 'cancelled'] as const).map((s, index) => (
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

        {viewMode === 'day' ? (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {dayAppointments.map((appointment, index) => {
              const patient = getPatientById(appointment.patientId);
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.appointmentCard}
                  onPress={() => setSelectedAppointment(appointment)}
                >
                  <View style={styles.appointmentHeader}>
                    <View style={styles.timeContainer}>
                      <IconSymbol
                        ios_icon_name="clock.fill"
                        android_material_icon_name="schedule"
                        size={20}
                        color={colors.primary}
                      />
                      <Text style={styles.appointmentTime}>
                        {formatTime(appointment.time)}
                      </Text>
                      <Text style={styles.appointmentDuration}>
                        ({appointment.duration} min)
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
                      <Text style={styles.statusText}>
                        {appointment.status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.patientName}>
                    {patient?.firstName} {patient?.lastName}
                  </Text>
                  <Text style={styles.appointmentReason}>{appointment.reason}</Text>
                </TouchableOpacity>
              );
            })}
            {dayAppointments.length === 0 && (
              <View style={styles.emptyState}>
                <IconSymbol
                  ios_icon_name="calendar.badge.exclamationmark"
                  android_material_icon_name="event-busy"
                  size={64}
                  color={colors.textSecondary}
                />
                <Text style={styles.emptyText}>No appointments for this day</Text>
              </View>
            )}
          </ScrollView>
        ) : (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.weekContainer}
            showsVerticalScrollIndicator={false}
          >
            {weekDates.map((date, index) => {
              const dateAppointments = getDayAppointments(date);
              const isToday = date.toDateString() === new Date().toDateString();
              return (
                <View key={index} style={styles.weekDayCard}>
                  <View style={[styles.weekDayHeader, isToday && styles.todayHeader]}>
                    <Text style={[styles.weekDayName, isToday && styles.todayText]}>
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </Text>
                    <Text style={[styles.weekDayDate, isToday && styles.todayText]}>
                      {date.getDate()}
                    </Text>
                  </View>
                  <View style={styles.weekDayAppointments}>
                    {dateAppointments.length > 0 ? (
                      dateAppointments.map((appointment, idx) => {
                        const patient = getPatientById(appointment.patientId);
                        return (
                          <TouchableOpacity
                            key={idx}
                            style={styles.weekAppointmentItem}
                            onPress={() => setSelectedAppointment(appointment)}
                          >
                            <View style={[styles.weekAppointmentDot, { backgroundColor: getStatusColor(appointment.status) }]} />
                            <View style={styles.weekAppointmentInfo}>
                              <Text style={styles.weekAppointmentTime}>
                                {formatTime(appointment.time)}
                              </Text>
                              <Text style={styles.weekAppointmentPatient} numberOfLines={1}>
                                {patient?.firstName} {patient?.lastName}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })
                    ) : (
                      <Text style={styles.noAppointmentsText}>No appointments</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}

        {/* Add Appointment Modal */}
        <Modal
          visible={showAddModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Schedule Appointment</Text>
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
                  <Text style={styles.label}>Date</Text>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Text style={styles.dateText}>
                      {appointmentDate.toISOString().split('T')[0]}
                    </Text>
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={appointmentDate}
                      mode="date"
                      display="default"
                      onChange={(event, selectedDate) => {
                        setShowDatePicker(Platform.OS === 'ios');
                        if (selectedDate) setAppointmentDate(selectedDate);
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
                      {appointmentTime.toTimeString().split(' ')[0].substring(0, 5)}
                    </Text>
                  </TouchableOpacity>
                  {showTimePicker && (
                    <DateTimePicker
                      value={appointmentTime}
                      mode="time"
                      display="default"
                      onChange={(event, selectedTime) => {
                        setShowTimePicker(Platform.OS === 'ios');
                        if (selectedTime) setAppointmentTime(selectedTime);
                      }}
                    />
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Duration (minutes)</Text>
                  <TextInput
                    style={styles.input}
                    value={duration}
                    onChangeText={setDuration}
                    placeholder="30"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="number-pad"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Reason *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={reason}
                    onChangeText={setReason}
                    placeholder="Enter reason for appointment"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Notes</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Additional notes"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Status</Text>
                  <View style={styles.statusContainer}>
                    {(['scheduled', 'checked-in', 'completed', 'cancelled'] as const).map((s, index) => (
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

                <TouchableOpacity style={styles.submitButton} onPress={handleAddAppointment}>
                  <Text style={styles.submitButtonText}>Schedule Appointment</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Appointment Detail Modal */}
        <Modal
          visible={selectedAppointment !== null}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setSelectedAppointment(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedAppointment && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Appointment Details</Text>
                    <TouchableOpacity onPress={() => setSelectedAppointment(null)}>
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
                      const patient = getPatientById(selectedAppointment.patientId);
                      return (
                        <>
                          <View style={styles.detailSection}>
                            <Text style={styles.detailName}>
                              {patient?.firstName} {patient?.lastName}
                            </Text>
                            <Text style={styles.detailSubtext}>
                              {formatDate(new Date(selectedAppointment.date))} at {formatTime(selectedAppointment.time)}
                            </Text>
                            <Text style={styles.detailSubtext}>
                              Duration: {selectedAppointment.duration} minutes
                            </Text>
                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedAppointment.status), marginTop: 8 }]}>
                              <Text style={styles.statusText}>
                                {selectedAppointment.status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                              </Text>
                            </View>
                          </View>

                          <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>Reason</Text>
                            <Text style={styles.detailValue}>{selectedAppointment.reason}</Text>
                          </View>

                          {selectedAppointment.notes && (
                            <View style={styles.detailCard}>
                              <Text style={styles.detailLabel}>Notes</Text>
                              <Text style={styles.detailValue}>{selectedAppointment.notes}</Text>
                            </View>
                          )}

                          <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>Doctor</Text>
                            <Text style={styles.detailValue}>Dr. {selectedAppointment.doctorName}</Text>
                          </View>

                          <View style={styles.statusUpdateContainer}>
                            <Text style={styles.detailLabel}>Update Status</Text>
                            <View style={styles.statusUpdateButtons}>
                              {(['scheduled', 'checked-in', 'completed', 'cancelled'] as const).map((s, index) => (
                                <TouchableOpacity
                                  key={index}
                                  style={[
                                    styles.statusUpdateButton,
                                    selectedAppointment.status === s && { backgroundColor: getStatusColor(s) },
                                  ]}
                                  onPress={() => handleUpdateStatus(selectedAppointment.id, s)}
                                >
                                  <Text
                                    style={[
                                      styles.statusUpdateText,
                                      selectedAppointment.status === s && styles.statusUpdateTextActive,
                                    ]}
                                  >
                                    {s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          </View>

                          {currentUser.role === 'admin' && (
                            <TouchableOpacity
                              style={styles.deleteButton}
                              onPress={() => handleDeleteAppointment(selectedAppointment)}
                            >
                              <Text style={styles.deleteButtonText}>Delete Appointment</Text>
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
  viewModeButton: {
    padding: 4,
  },
  addButton: {
    padding: 4,
  },
  dateNavigator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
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
  appointmentCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appointmentTime: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  appointmentDuration: {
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
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  appointmentReason: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  weekContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  weekDayCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  weekDayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.background,
  },
  todayHeader: {
    backgroundColor: colors.primary,
  },
  weekDayName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  weekDayDate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  todayText: {
    color: colors.card,
  },
  weekDayAppointments: {
    padding: 12,
  },
  weekAppointmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  weekAppointmentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  weekAppointmentInfo: {
    flex: 1,
  },
  weekAppointmentTime: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  weekAppointmentPatient: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  noAppointmentsText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 8,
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
    marginBottom: 4,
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
