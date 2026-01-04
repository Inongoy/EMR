
import React from 'react';
import { Stack } from 'expo-router';
import FloatingTabBar, { TabBarItem } from '@/components/FloatingTabBar';

export default function TabLayout() {
  // Define the tabs configuration
  const tabs: TabBarItem[] = [
    {
      name: 'patients',
      route: '/(tabs)/patients',
      icon: 'people',
      iosIcon: 'person.2.fill',
      label: 'Patients',
    },
    {
      name: 'appointments',
      route: '/(tabs)/appointments',
      icon: 'event',
      iosIcon: 'calendar.badge.clock',
      label: 'Appointments',
    },
    {
      name: 'visits',
      route: '/(tabs)/visits',
      icon: 'local-hospital',
      iosIcon: 'cross.case.fill',
      label: 'Visits',
    },
    {
      name: 'profile',
      route: '/(tabs)/profile',
      icon: 'person',
      iosIcon: 'person.fill',
      label: 'Profile',
    },
  ];

  // For Android and Web, use Stack navigation with custom floating tab bar
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'none', // Remove fade animation to prevent black screen flash
        }}
      >
        <Stack.Screen key="patients" name="patients" />
        <Stack.Screen key="appointments" name="appointments" />
        <Stack.Screen key="visits" name="visits" />
        <Stack.Screen key="profile" name="profile" />
      </Stack>
      <FloatingTabBar tabs={tabs} />
    </>
  );
}
