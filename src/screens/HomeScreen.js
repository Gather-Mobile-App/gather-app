import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    StatusBar,
    Alert,
    ActivityIndicator
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { getMyEvents } from '../services/eventService';
import { getJoinedEvents } from '../services/participantService';
import { logoutUser } from '../services/authService';

import EventCard from '../components/EventCard';
import BottomNav from '../components/BottomNav';

import colors from '../theme/colors';

export default function HomeScreen({ navigation }) {

    // here we keep events from database
    const [events, setEvents] = useState([]);

    // here we keep events user joined as participant
    const [joinedEvents, setJoinedEvents] = useState([]);

    // loading for getting events
    const [loading, setLoading] = useState(true);

    const [loggingOut, setLoggingOut] = useState(false);

    // get events again when user come back to home
    useFocusEffect(
        useCallback(() => {
            loadEvents();
        }, [])
    );

    // get all events for current user
    async function loadEvents() {

        setLoading(true);

        try {

            const [result, joinedResult] = await Promise.all([
                getMyEvents(),
                getJoinedEvents()
            ]);

            // if we have error from database
            if (result.error) {

                Alert.alert('Error', result.error.message);

                return;
            }

            if (joinedResult.error) {

                Alert.alert('Error', joinedResult.error.message);

                return;
            }

            const ownedList = result.data || [];
            const joinedList = joinedResult.data || [];

            // merge owned and joined events without duplicating ids
            const mergedById = new Map();
            for (const ev of ownedList) {
                mergedById.set(ev.id, ev);
            }
            for (const jev of joinedList) {
                mergedById.set(jev.id, {
                    ...(mergedById.get(jev.id) || {}),
                    ...jev
                });
            }

            // put data in our events state
            setEvents(Array.from(mergedById.values()));
            setJoinedEvents(joinedList);

            console.log('Events from database:', result.data);

        } catch (error) {

            Alert.alert('Error', 'Could not load events.');

        } finally {

            setLoading(false);
        }
    }

    // joined events waiting for participant reply
    const actionNeededEvents = joinedEvents.filter(
        event => event.needsReply
    );

    // events still waiting for answers
    const collectingEvents = events.filter(
        event => event.status === 'open'
    );

    // events already confirmed
    const upcomingEvents = events.filter(
        event => event.status === 'confirmed'
    );

    // get today date
    const today = new Date();

    // get first day of this week
    const firstDay = new Date(today);

    firstDay.setDate(
        today.getDate() - today.getDay()
    );

    // make array for 7 days of week
    const weekDays = [];

    for (let i = 0; i < 7; i++) {

        const day = new Date(firstDay);

        day.setDate(firstDay.getDate() + i);

        weekDays.push(day);
    }

    // get last day of week
    const lastDay = weekDays[6];

    // small function for showing date
    function formatDate(date) {

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    }

    // logout from current account
    async function handleLogout() {

        setLoggingOut(true);

        try {

            const result = await logoutUser();

            if (result.error) {

                Alert.alert('Error', result.error.message);

                return;
            }

            // go back to welcome and remove old pages
            navigation.reset({
                index: 0,
                routes: [{ name: 'Welcome' }]
            });

        } catch (error) {

            Alert.alert('Error', 'Something went wrong.');

        } finally {

            setLoggingOut(false);
        }
    }

    // open details for selected event
    function openEvent(event) {

        if (event.isJoinedEvent) {
            navigation.navigate('ParticipantEvent', {
                eventId: event.id
            });
            return;
        }

        navigation.navigate('EventDetails', {
            eventId: event.id
        });
    }

    return (
        <SafeAreaView style={styles.container}>

            <StatusBar barStyle="dark-content" />

            {/* top part with logo and logout */}
            <View style={styles.header}>

                <View style={styles.logoRow}>

                    <Image
                        source={require('../../assets/images/logo-purple.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />

                    <Text style={styles.appName}>
                        GATHER
                    </Text>

                </View>

                {/* logout for now until profile page ready */}
                <TouchableOpacity
                    onPress={handleLogout}
                    disabled={loggingOut}
                >

                    <Ionicons
                        name="log-out-outline"
                        size={24}
                        color={colors.primary}
                    />

                </TouchableOpacity>

            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* show current week */}
                <View style={styles.weekHeader}>

                    <Text style={styles.weekTitle}>
                        This week
                    </Text>

                    <Text style={styles.weekDate}>
                        {formatDate(firstDay)}
                        {' – '}
                        {formatDate(lastDay)}
                    </Text>

                </View>

                {/* show all days in this week */}
                <View style={styles.weekCard}>

                    {weekDays.map(day => {

                        // check if this day is today
                        const isToday =
                            day.toDateString() ===
                            today.toDateString();

                        return (
                            <View
                                key={day.toDateString()}
                                style={styles.dayItem}
                            >

                                <Text style={styles.dayName}>
                                    {day.toLocaleDateString(
                                        'en-US',
                                        { weekday: 'short' }
                                    )}
                                </Text>

                                <View style={[
                                    styles.dayNumberBox,
                                    isToday && styles.todayBox
                                ]}>

                                    <Text style={[
                                        styles.dayNumber,
                                        isToday && styles.todayText
                                    ]}>
                                        {day.getDate()}
                                    </Text>

                                </View>

                            </View>
                        );
                    })}

                </View>

                {/* buttons for create and join event */}
                <View style={styles.actionRow}>

                    <TouchableOpacity
                        style={styles.newButton}
                        onPress={() =>
                            navigation.navigate('CreateEvent')
                        }
                    >

                        <Ionicons
                            name="add"
                            size={20}
                            color="#FFFFFF"
                        />

                        <Text style={styles.newButtonText}>
                            New event
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.joinButton}
                        onPress={() =>
                            navigation.navigate('EventCode')
                        }
                    >

                        <Ionicons
                            name="key-outline"
                            size={18}
                            color={colors.primary}
                        />

                        <Text style={styles.joinButtonText}>
                            Join with code
                        </Text>

                    </TouchableOpacity>

                </View>

                {/* wait until database give us events */}
                {loading ? (

                    <ActivityIndicator
                        size="large"
                        color={colors.primary}
                        style={styles.loader}
                    />

                ) : (

                    <>

                        {/* joined events needing participant reply */}
                        <View style={styles.sectionHeader}>

                            <Text style={styles.sectionTitle}>
                                Action needed
                            </Text>

                            <Text style={styles.sectionCount}>
                                {actionNeededEvents.length}
                            </Text>

                        </View>

                        {actionNeededEvents.map(event => (

                            <EventCard
                                key={`action-${event.id}`}
                                event={event}
                                onPress={() => openEvent(event)}
                            />

                        ))}

                        {actionNeededEvents.length === 0 && (

                            <View style={styles.emptyBox}>

                                <Text style={styles.emptyText}>
                                    No actions needed
                                </Text>

                            </View>

                        )}

                        {/* events waiting for responses */}
                        <View style={styles.sectionHeader}>

                            <Text style={styles.sectionTitle}>
                                Collecting responses
                            </Text>

                            <Text style={styles.sectionCount}>
                                {collectingEvents.length}
                            </Text>

                        </View>

                        {/* show open events from database */}
                        {collectingEvents.map(event => (

                            <EventCard
                                key={event.id}
                                event={event}
                                onPress={() => openEvent(event)}
                            />

                        ))}

                        {/* if we dont have open event */}
                        {collectingEvents.length === 0 && (

                            <View style={styles.emptyBox}>

                                <Text style={styles.emptyText}>
                                    No events collecting responses
                                </Text>

                            </View>

                        )}

                        {/* events with confirmed time */}
                        <View style={styles.sectionHeader}>

                            <Text style={styles.sectionTitle}>
                                Upcoming
                            </Text>

                            <Text style={styles.sectionCount}>
                                {upcomingEvents.length}
                            </Text>

                        </View>

                        {/* show confirmed events */}
                        {upcomingEvents.map(event => (

                            <EventCard
                                key={event.id}
                                event={event}
                                onPress={() => openEvent(event)}
                            />

                        ))}

                        {/* if no confirmed event */}
                        {upcomingEvents.length === 0 && (

                            <View style={styles.emptyBox}>

                                <Text style={styles.emptyText}>
                                    No upcoming events
                                </Text>

                            </View>

                        )}

                    </>

                )}

            </ScrollView>

            {/* navigation at bottom */}
            <BottomNav
                navigation={navigation}
                active="Home"
            />

        </SafeAreaView>
    );
}

// all styles for home page
const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F5F6FA'
    },

    // top part of screen
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 20,
        paddingVertical: 15
    },

    logoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },

    logo: {
        width: 32,
        height: 32
    },

    appName: {
        fontSize: 19,
        fontWeight: '700',
        letterSpacing: 2,
        color: colors.primary
    },

    scroll: {
        flex: 1
    },

    content: {
        padding: 20,
        paddingBottom: 25
    },

    // title and date of week
    weekHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12
    },

    weekTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.textPrimary
    },

    weekDate: {
        fontSize: 12,
        color: colors.textSecondary
    },

    // white box for week days
    weekCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.divider,
        paddingVertical: 14,
        paddingHorizontal: 5,
        marginBottom: 18
    },

    dayItem: {
        flex: 1,
        alignItems: 'center',
        gap: 8
    },

    dayName: {
        fontSize: 11,
        color: colors.textSecondary
    },

    dayNumberBox: {
        width: 33,
        height: 33,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center'
    },

    dayNumber: {
        fontSize: 14,
        color: colors.textPrimary,
        fontWeight: '500'
    },

    // purple circle for today
    todayBox: {
        backgroundColor: colors.primary
    },

    todayText: {
        color: '#FFFFFF'
    },

    // two main buttons
    actionRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 12
    },

    newButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        borderRadius: 9,
        paddingVertical: 14,
        gap: 5
    },

    newButtonText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '600'
    },

    joinButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: 9,
        paddingVertical: 14,
        gap: 5
    },

    joinButtonText: {
        color: colors.primary,
        fontSize: 13,
        fontWeight: '600'
    },

    // title for each event section
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 10
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary
    },

    sectionCount: {
        fontSize: 13,
        color: colors.textSecondary
    },

    // box when section dont have event
    emptyBox: {
        backgroundColor: '#FFFFFF',
        borderRadius: 9,
        borderWidth: 1,
        borderColor: colors.divider,
        padding: 17,
        alignItems: 'center'
    },

    emptyText: {
        fontSize: 12,
        color: colors.textSecondary
    },

    loader: {
        marginTop: 30
    }

});