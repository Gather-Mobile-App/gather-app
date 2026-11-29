# GATHER

GATHER is a mobile event scheduling app for our COMP3074 group project. It helps people create events, suggest meeting times, share event codes, and find a time that works for everyone.

## 1. Technologies

- React Native with Expo (JavaScript)
- React Navigation
- Supabase (Authentication and PostgreSQL database)
- AsyncStorage
- Expo Vector Icons
- React Native DateTimePicker
- Expo Clipboard

## 2. How to run the project

Install Node.js (Node 22 was used during development), npm, Git, and Expo Go on your phone or use an Android emulator.

Clone the repository using its GitHub URL, open the GATHER folder in your IDE, and run:

```bash
npm install
```

The dependencies should already be listed in `package.json`. If any are missing, install them with:

```bash
npm install @react-navigation/native @react-navigation/native-stack @supabase/supabase-js react-native-url-polyfill
npx expo install react-native-screens react-native-safe-area-context @react-native-async-storage/async-storage @expo/vector-icons @react-native-community/datetimepicker expo-clipboard
```

Create a `.env` file in the root folder:

```env
EXPO_PUBLIC_SUPABASE_URL=your_project_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Ask the team for the shared GATHER Supabase project URL and publishable key. Use the same database as the rest of the team. Do not use a service role key or secret key in the mobile app. Do not commit `.env` to GitHub.

Start the app:

```bash
npx expo start --clear
```

Scan the QR code with Expo Go or press `a` to open Android. If your Expo Go version is incompatible, use a compatible Expo client or development build.

## 3. Project structure

```text
GATHER/
├── assets/images/
├── src/
│   ├── components/
│   │   ├── CustomButton.js
│   │   ├── CustomInput.js
│   │   ├── EventCard.js
│   │   └── BottomNav.js
│   ├── config/supabase.js
│   ├── navigation/AppNavigator.js
│   ├── screens/
│   │   ├── SplashScreen.js
│   │   ├── WelcomeScreen.js
│   │   ├── LoginScreen.js
│   │   ├── SignUpScreen.js
│   │   ├── EventCodeScreen.js
│   │   ├── HomeScreen.js
│   │   ├── EventsScreen.js
│   │   ├── EventDetailsScreen.js
│   │   ├── CreateEventScreen.js
│   │   ├── TimeOptionsScreen.js
│   │   └── ShareEventCodeScreen.js
│   ├── services/
│   │   ├── authService.js
│   │   └── eventService.js
│   └── theme/colors.js
├── App.js
├── package.json
└── .env (local only)
```

## 4. Current progress — Part 1

| Feature | Status |
| --- | --- |
| Splash and Welcome screens | Implemented |
| Sign up, login, session and logout | Implemented; login and signup tested |
| User profile creation in database | Configured; existing profile verified |
| Home screen with current week and event cards | Implemented; updated Home confirmed working |
| Events screen and basic filters | Implemented; Ready filter pending |
| Event details and time options display | Implemented; full testing pending |
| Create event and select proposed times | Implemented; full testing pending |
| Generate, copy and share event code | Implemented; full testing pending |
| Join with code screen | UI only; actual join flow pending |
| Bottom navigation | Home and Events connected; Calendar and Profile pending |

The current work covers the initial screens through screen 11 of the Figma design. Some buttons and sections are placeholders for the next part.

## 5. Database

The shared Supabase project already has these tables:

| Table | Purpose |
| --- | --- |
| `profiles` | User ID, full name, email and avatar URL |
| `events` | Event details, organizer, code, duration, response deadline and status |
| `time_options` | Proposed start and end times for each event |
| `participants` | Registered users or guests who join an event |
| `availability` | Available or unavailable response for each participant and time option |

Relationships:

- `events.organizer_id` → `profiles.id`
- `time_options.event_id` → `events.id`
- `participants.event_id` → `events.id`
- `participants.user_id` → `auth.users.id` (nullable for guests)
- `availability.participant_id` → `participants.id`
- `availability.time_option_id` → `time_options.id`

Event status is currently `open` or `confirmed`. Availability uses a boolean `is_available`. Each participant can have one response per time option.

Row Level Security (RLS) is enabled. Current event and time option access is designed for the organizer. Participant and availability access still needs to be implemented. Do not disable RLS to make the join flow work. Coordinate any database changes with the team.

Some sample events were added for testing. They belong to the selected test organizer, so other accounts may see an empty list. Create your own event when testing with another account.

## 6. What still needs to be done — Part 2

- **Join event:** validate the event code, load the correct event safely, support registered users and guests, and create a participant record. Avoid duplicate participants.
- **Availability:** show proposed times and let participants select Available or Unavailable. Save responses in the `availability` table. Guests should not need calendar import.
- **Participants:** load real participant names and response progress in Event Details. New events must start with zero responses.
- **Results:** calculate availability for each time option, show results, and let the organizer confirm a final time. Update `events.status` and `confirmed_time`.
- **Ready and Action needed:** replace placeholders with real response-based logic. Connect the Ready filter and See results button.
- **Calendar:** build the calendar screen and show confirmed events.
- **Profile:** build the profile screen using the existing `profiles` table and connect the logout action.
- **Database access:** add safe policies or backend functions for joining, participant responses and results. Make sure guests cannot access unrelated events or modify other participants' responses.
- **Integration and testing:** connect all new screens in `AppNavigator.js`, update `BottomNav.js`, and test the complete organizer and guest flows.

## 7. Existing event service

Use the functions in `src/services/eventService.js` instead of repeating the same database queries in different screens.

- `getMyEvents()` — gets events owned by the logged-in user.
- `getEvent(eventId)` — gets event details and proposed time options.
- `createEvent(details, options)` — creates an event and saves its time options.

`createEvent` expects `details` with `title`, `location`, `description`, `duration` (minutes), and `respondBy` (ISO date string). Each option has `start` and `end` ISO date strings.

Add new service functions for joining, saving availability, getting participants, and confirming events as needed. The current event creation uses separate database requests with cleanup on failure, not a single transaction.

## 8. Figma design

Use the existing design as the reference for new screens:

https://www.figma.com/design/J9fHH0RoJlMsb8q0R327B7

Reuse `colors.js`, existing components, and the same styling. Keep the code simple and add short English comments where needed.

## 9. Testing checklist

- [x] Sign up and login
- [x] Open updated Home screen
- [ ] Verify session restore and logout after latest changes
- [ ] Load sample events with the correct account
- [ ] Open Events and Event Details
- [ ] Create an event with at least two time options
- [ ] Verify event and time options in Supabase
- [ ] Copy and share event code
- [ ] Join from another account or as a guest (after implementation)
- [ ] Submit availability and verify results (after implementation)
- [ ] Confirm a final time and show it in Calendar (after implementation)

## 10. Git workflow

Before starting your part, pull the latest changes. Work on a separate branch to avoid overwriting other team members' work.

```bash
git pull
git switch -c feature/your-feature-name
```

After testing your changes:

```bash
git add .
git commit -m "Add your feature"
git push -u origin feature/your-feature-name
```

Open a pull request for the team to review. Do not commit `.env`, `node_modules`, or local IDE files. Coordinate changes to shared navigation, services, and database tables before merging.
