
import React from 'react';
import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs';

export default function TabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger key="patients" name="patients">
        <Icon sf="person.2.fill" />
        <Label>Patients</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="appointments" name="appointments">
        <Icon sf="calendar.badge.clock" />
        <Label>Appointments</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="visits" name="visits">
        <Icon sf="cross.case.fill" />
        <Label>Visits</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="profile" name="profile">
        <Icon sf="person.fill" />
        <Label>Profile</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
