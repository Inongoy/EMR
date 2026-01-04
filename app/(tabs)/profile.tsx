
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { useEMR } from '@/contexts/EMRContext';
import { UserRole } from '@/types/emr';

export default function ProfileScreen() {
  const { currentUser, setUserRole, patients, visits, notes } = useEMR();
  const [showRoleModal, setShowRoleModal] = useState(false);

  const handleRoleChange = (role: UserRole) => {
    Alert.alert(
      'Change Role',
      `Switch to ${role === 'admin' ? 'Admin' : 'Doctor'} role?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            await setUserRole(role);
            setShowRoleModal(false);
          },
        },
      ]
    );
  };

  const stats = [
    {
      label: 'Total Patients',
      value: patients.length,
      icon: 'person.2.fill' as const,
      androidIcon: 'people' as const,
      color: colors.primary,
    },
    {
      label: 'Total Visits',
      value: visits.length,
      icon: 'calendar' as const,
      androidIcon: 'calendar-today' as const,
      color: colors.secondary,
    },
    {
      label: 'Doctor Notes',
      value: notes.length,
      icon: 'doc.text.fill' as const,
      androidIcon: 'description' as const,
      color: colors.accent,
    },
    {
      label: 'Scheduled',
      value: visits.filter(v => v.status === 'scheduled').length,
      icon: 'clock.fill' as const,
      androidIcon: 'schedule' as const,
      color: colors.warning,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          Platform.OS !== 'ios' && styles.contentContainerWithTabBar,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <IconSymbol
              ios_icon_name="person.circle.fill"
              android_material_icon_name="account-circle"
              size={80}
              color={colors.primary}
            />
          </View>
          <Text style={styles.name}>{currentUser.name}</Text>
          <Text style={styles.email}>{currentUser.email}</Text>
          <View style={[styles.roleBadge, { backgroundColor: currentUser.role === 'admin' ? colors.accent : colors.primary }]}>
            <Text style={styles.roleText}>
              {currentUser.role === 'admin' ? 'Administrator' : 'Doctor'}
            </Text>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Statistics</Text>
          <View style={styles.statsGrid}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: stat.color }]}>
                  <IconSymbol
                    ios_icon_name={stat.icon}
                    android_material_icon_name={stat.androidIcon}
                    size={24}
                    color={colors.card}
                  />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Role Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Role Management</Text>
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>Current Role</Text>
                <Text style={styles.cardSubtitle}>
                  {currentUser.role === 'admin' ? 'Administrator' : 'Doctor'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.changeButton}
                onPress={() => setShowRoleModal(!showRoleModal)}
              >
                <Text style={styles.changeButtonText}>Change</Text>
              </TouchableOpacity>
            </View>
            {showRoleModal && (
              <View style={styles.roleOptions}>
                <TouchableOpacity
                  style={[
                    styles.roleOption,
                    currentUser.role === 'admin' && styles.roleOptionActive,
                  ]}
                  onPress={() => handleRoleChange('admin')}
                >
                  <IconSymbol
                    ios_icon_name="person.badge.key.fill"
                    android_material_icon_name="admin-panel-settings"
                    size={24}
                    color={currentUser.role === 'admin' ? colors.card : colors.text}
                  />
                  <View style={styles.roleOptionInfo}>
                    <Text
                      style={[
                        styles.roleOptionTitle,
                        currentUser.role === 'admin' && styles.roleOptionTitleActive,
                      ]}
                    >
                      Administrator
                    </Text>
                    <Text
                      style={[
                        styles.roleOptionSubtitle,
                        currentUser.role === 'admin' && styles.roleOptionSubtitleActive,
                      ]}
                    >
                      Full access to all features
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.roleOption,
                    currentUser.role === 'doctor' && styles.roleOptionActive,
                  ]}
                  onPress={() => handleRoleChange('doctor')}
                >
                  <IconSymbol
                    ios_icon_name="stethoscope"
                    android_material_icon_name="medical-services"
                    size={24}
                    color={currentUser.role === 'doctor' ? colors.card : colors.text}
                  />
                  <View style={styles.roleOptionInfo}>
                    <Text
                      style={[
                        styles.roleOptionTitle,
                        currentUser.role === 'doctor' && styles.roleOptionTitleActive,
                      ]}
                    >
                      Doctor
                    </Text>
                    <Text
                      style={[
                        styles.roleOptionSubtitle,
                        currentUser.role === 'doctor' && styles.roleOptionSubtitleActive,
                      ]}
                    >
                      View and manage patient care
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Permissions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Permissions</Text>
          <View style={styles.card}>
            <View style={styles.permissionRow}>
              <IconSymbol
                ios_icon_name={currentUser.role === 'admin' ? 'checkmark.circle.fill' : 'xmark.circle.fill'}
                android_material_icon_name={currentUser.role === 'admin' ? 'check-circle' : 'cancel'}
                size={24}
                color={currentUser.role === 'admin' ? colors.success : colors.error}
              />
              <Text style={styles.permissionText}>Add/Delete Patients</Text>
            </View>
            <View style={styles.permissionRow}>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check-circle"
                size={24}
                color={colors.success}
              />
              <Text style={styles.permissionText}>Schedule Visits</Text>
            </View>
            <View style={styles.permissionRow}>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check-circle"
                size={24}
                color={colors.success}
              />
              <Text style={styles.permissionText}>Add Doctor Notes</Text>
            </View>
            <View style={styles.permissionRow}>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check-circle"
                size={24}
                color={colors.success}
              />
              <Text style={styles.permissionText}>View Patient Records</Text>
            </View>
            <View style={styles.permissionRow}>
              <IconSymbol
                ios_icon_name={currentUser.role === 'admin' ? 'checkmark.circle.fill' : 'xmark.circle.fill'}
                android_material_icon_name={currentUser.role === 'admin' ? 'check-circle' : 'cancel'}
                size={24}
                color={currentUser.role === 'admin' ? colors.success : colors.error}
              />
              <Text style={styles.permissionText}>Delete Visits & Notes</Text>
            </View>
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.card}>
            <Text style={styles.aboutText}>
              Mini EMR System v1.0
            </Text>
            <Text style={styles.aboutSubtext}>
              A demonstration Electronic Medical Record system showcasing healthcare workflow management.
            </Text>
          </View>
        </View>
      </ScrollView>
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
  },
  contentContainer: {
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 68 : 20,
  },
  contentContainerWithTabBar: {
    paddingBottom: 100,
  },
  profileHeader: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 32,
    marginBottom: 24,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  roleBadge: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  roleText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.card,
  },
  statsContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  changeButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  changeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.card,
  },
  roleOptions: {
    marginTop: 16,
    gap: 12,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    gap: 16,
  },
  roleOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roleOptionInfo: {
    flex: 1,
  },
  roleOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  roleOptionTitleActive: {
    color: colors.card,
  },
  roleOptionSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  roleOptionSubtitleActive: {
    color: colors.card,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  permissionText: {
    fontSize: 16,
    color: colors.text,
  },
  aboutText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  aboutSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
