import React from 'react';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// import first pages for login and signup
import SplashScreen from '../screens/SplashScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import EventCodeScreen from '../screens/EventCodeScreen';

// import main pages
import HomeScreen from '../screens/HomeScreen';
import EventsScreen from '../screens/EventsScreen';
import EventDetailsScreen from '../screens/EventDetailsScreen';
import ParticipantEventScreen from '../screens/ParticipantEventScreen';
import AvailabilityScreen from '../screens/AvailabilityScreen';

// import pages for creating event
import CreateEventScreen from '../screens/CreateEventScreen';
import TimeOptionsScreen from '../screens/TimeOptionsScreen';
import ShareEventCodeScreen from '../screens/ShareEventCodeScreen';

// import organizer pages for results and confirmed time
import ResultsScreen from '../screens/ResultsScreen';
import ConfirmedScreen from '../screens/ConfirmedScreen';
import CalendarScreen from '../screens/CalendarScreen';
import ProfileScreen from '../screens/ProfileScreen';

// make stack for navigation
const Stack = createNativeStackNavigator();

export default function AppNavigator() {

    return (
        <NavigationContainer>

            {/* app start from splash page */}
            <Stack.Navigator
                initialRouteName="Splash"
                screenOptions={{ headerShown: false }}
            >

                {/* first page with logo */}
                <Stack.Screen
                    name="Splash"
                    component={SplashScreen}
                />

                {/* page before login */}
                <Stack.Screen
                    name="Welcome"
                    component={WelcomeScreen}
                    options={{ animation: 'fade' }}
                />

                {/* login for old users */}
                <Stack.Screen
                    name="Login"
                    component={LoginScreen}
                    options={{ animation: 'none' }}
                />

                {/* register new user */}
                <Stack.Screen
                    name="SignUp"
                    component={SignUpScreen}
                    options={{ animation: 'none' }}
                />

                {/* join event with code */}
                <Stack.Screen
                    name="EventCode"
                    component={EventCodeScreen}
                />

                {/* main page after login */}
                <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                />

                {/* page for all events */}
                <Stack.Screen
                    name="Events"
                    component={EventsScreen}
                />

                {/* show info for one event */}
                <Stack.Screen
                    name="EventDetails"
                    component={EventDetailsScreen}
                />

                {/* show participant view for joined event */}
                <Stack.Screen
                    name="ParticipantEvent"
                    component={ParticipantEventScreen}
                />

                {/* select or edit participant availability */}
                <Stack.Screen
                    name="Availability"
                    component={AvailabilityScreen}
                />

                {/* first step for new event */}
                <Stack.Screen
                    name="CreateEvent"
                    component={CreateEventScreen}
                />

                {/* second step for adding times */}
                <Stack.Screen
                    name="TimeOptions"
                    component={TimeOptionsScreen}
                />

                {/* show code after event created */}
                <Stack.Screen
                    name="ShareEventCode"
                    component={ShareEventCodeScreen}
                />

                {/* organizer sees answers and picks time */}
                <Stack.Screen
                    name="Results"
                    component={ResultsScreen}
                />

                {/* final time after organizer confirms */}
                <Stack.Screen
                    name="Confirmed"
                    component={ConfirmedScreen}
                />

                {/* month view with events */}
                <Stack.Screen
                    name="Calendar"
                    component={CalendarScreen}
                />

                {/* user info and sign out */}
                <Stack.Screen
                    name="Profile"
                    component={ProfileScreen}
                />

                {/* other pages will be added by team */}

            </Stack.Navigator>

        </NavigationContainer>
    );
}