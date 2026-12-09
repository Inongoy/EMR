# EMR

A small electronic medical record app built with React Native and Expo. It lets one clinic user manage patients, appointments, visits and doctor notes. It runs on iOS, Android and the web from one codebase.

It is a demo. The About screen in the app calls it "a demonstration Electronic Medical Record system". It is not meant for real patient data.

## Why I built it

I wanted to try a bigger app than my early bootcamp projects, and healthcare workflows interested me. An EMR has a lot of connected data (patients, visits, notes), so it was a good way to practise modelling that in TypeScript and moving between screens.

## Features

- Patients tab: add a patient (name, phone, email, address, patient ID, health card number, blood type, allergies, chronic conditions, medications, family history, emergency contact), search by name, phone, ID or health card, view details, archive and unarchive.
- Appointments tab: day and week views, schedule an appointment with a duration, and a warning if the time overlaps another appointment (you can still schedule anyway). Status can be updated.
- Visits tab: schedule a visit (in-person, virtual or follow-up), record vitals (blood pressure, heart rate, temperature, weight, height), diagnosis and treatment plan, and attach photos or documents.
- Doctor notes: add notes with Assessment, Plan and extra notes, sign a note, and add an addendum with a reason after signing.
- Profile tab: switch between Admin and Doctor roles and see simple statistics. Only the Admin role sees the add and delete patient buttons.
- Data is saved on the device with AsyncStorage, so it stays after you close the app.

## Built with

TypeScript, React 19, React Native 0.81, Expo SDK 54, Expo Router, AsyncStorage, ESLint.

## Getting started

### Requirements

- Node.js and npm
- The Expo Go app on a phone, or an iOS/Android emulator, or just a browser for the web version

I did not pin a Node version. There is no lockfile in the repo.

### Install and run

```bash
git clone https://github.com/Inongoy/EMR.git
cd EMR
npm install
npm run dev
```

`npm run dev` starts Expo with a tunnel. Scan the QR code with Expo Go, or press the key shown in the terminal to open a platform.

Other scripts from `package.json`:

```bash
npm run android      # start Expo for Android
npm run ios          # start Expo for iOS
npm run web          # start Expo for web
npm run build:web    # export the web build and generate a service worker
npm run lint         # run ESLint
```

The `dev`, `android`, `ios` and `web` scripts set `EXPO_NO_TELEMETRY=1` in front of the command. That syntax works in bash. On Windows PowerShell or cmd it will fail, so run `npx expo start` (add `--web`, `--android` or `--ios`) instead.

No environment variables or API keys are needed.

## Usage

1. Open the Patients tab and add a patient. You need to be in the Admin role to see the add button.
2. Schedule an appointment for that patient in the Appointments tab.
3. In the Visits tab, schedule a visit, fill in vitals, then open it to add a doctor note.
4. Sign the note. If something needs changing later, add an addendum.

You start as "Dr. Sarah Johnson" in the Doctor role. Use the Profile tab to change roles.

## Project structure

```
app/          screens and routing (Expo Router), tabs are in app/(tabs)
components/   shared UI such as the floating tab bar
contexts/     EMRContext, which holds all the data and saves it
types/        TypeScript types for patients, visits, notes and so on
styles/       shared colours and styles
```

## Known issues and next steps

- There is no real login or backend. Roles are just a switch in the Profile tab, and all data lives on one device.
- The data layer already has types and functions for allergies, a problem list, medications (with an allergy interaction check) and lab orders and results. I have not built screens for them yet.
- There are no tests.
- `app.json` still has the template values `com.anonymous.Natively` for the bundle identifier and package, and the icon and splash image paths are empty.
- Appointment conflict checks use the current user's id, so they only compare against that doctor's appointments.
