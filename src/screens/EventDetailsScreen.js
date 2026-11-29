import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Share
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

import { getEvent } from '../services/eventService';
import colors from '../theme/colors';

export default function EventDetailsScreen({ navigation, route }) {

    // get id from last screen
    const { eventId } = route.params;

    // keep event info here
    const [event, setEvent] = useState(null);

    const [loading, setLoading] = useState(true);

    // load data when page open
    useEffect(() => {

        loadEvent();

    }, [eventId]);

    // get event from database
    async function loadEvent() {

        setLoading(true);
        setEvent(null);

        try {

            const result = await getEvent(eventId);

            // if we have error from supabase
            if (result.error) {

                Alert.alert('Error', result.error.message);

                return;
            }

            // put event data in state
            setEvent(result.data);

        } catch (error) {

            Alert.alert('Error', 'Could not load event.');

        } finally {

            // stop loading
            setLoading(false);
        }
    }

    // copy code when user click
    async function copyCode() {

        try {

            await Clipboard.setStringAsync(event.event_code);

            Alert.alert('Copied', 'Event code copied.');

        } catch (error) {

            Alert.alert('Error', 'Could not copy code.');
        }
    }

    // share event name and code
    async function shareInvite() {

        try {

            await Share.share({
                message:
                    `Join ${event.title} on GATHER.\n` +
                    `Event code: ${event.event_code}`
            });

        } catch (error) {

            Alert.alert('Error', 'Could not share invite.');
        }
    }

    // small function for info with icon
    // so we dont write same view many times
    function infoRow(icon, value) {

        return (
            <View style={styles.infoRow}>

                <Ionicons
                    name={icon}
                    size={17}
                    color={colors.textSecondary}
                />

                <Text style={styles.infoText}>
                    {value}
                </Text>

            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>

            {/* back button and page name */}
            <View style={styles.header}>

                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Event details
                </Text>

            </View>

            {/* show loading until we get data */}
            {loading ? (

                <ActivityIndicator
                    style={styles.loader}
                    color={colors.primary}
                    size="large"
                />

            ) : event ? (

                <>

                    <ScrollView
                        contentContainerStyle={styles.content}
                    >

                        {/* card for main event info */}
                        <View style={styles.card}>

                            {/* check event status */}
                            <Text style={styles.status}>
                                ● {event.status === 'confirmed'
                                ? 'Confirmed'
                                : 'Collecting responses'}
                            </Text>

                            <Text style={styles.title}>
                                {event.title}
                            </Text>

                            {/* show location if we have it */}
                            {infoRow(
                                'location-outline',
                                event.location || 'No location'
                            )}

                            {/* for now we only show own events */}
                            {infoRow(
                                'person-outline',
                                'Organizer: You'
                            )}

                            {infoRow(
                                'time-outline',
                                `${event.duration_minutes || 60} minutes`
                            )}

                            {/* show deadline if not empty */}
                            {event.respond_by && infoRow(
                                'calendar-outline',
                                'Respond by ' +
                                new Date(
                                    event.respond_by
                                ).toLocaleString()
                            )}

                            {/* description is optional */}
                            {event.description ? (

                                <Text style={styles.description}>
                                    {event.description}
                                </Text>

                            ) : null}

                            {/* click on code to copy */}
                            <TouchableOpacity
                                style={styles.codeBox}
                                onPress={copyCode}
                            >

                                <Text style={styles.codeLabel}>
                                    Event code
                                </Text>

                                <Text style={styles.code}>
                                    {event.event_code}
                                </Text>

                                <Ionicons
                                    name="copy-outline"
                                    size={18}
                                    color={colors.primary}
                                />

                            </TouchableOpacity>

                        </View>

                        <Text style={styles.sectionTitle}>
                            Time options
                        </Text>

                        {/* all times for this event */}
                        <View style={styles.card}>

                            {(event.time_options || []).map(option => (

                                <View
                                    key={option.id}
                                    style={styles.optionRow}
                                >

                                    <Ionicons
                                        name="calendar-outline"
                                        size={20}
                                        color={colors.primary}
                                    />

                                    <View style={{ flex: 1 }}>

                                        {/* show date */}
                                        <Text style={styles.optionDate}>
                                            {new Date(
                                                option.start_time
                                            ).toLocaleDateString()}
                                        </Text>

                                        {/* show start and end */}
                                        <Text style={styles.infoText}>
                                            {new Date(
                                                option.start_time
                                            ).toLocaleTimeString(
                                                'en-US',
                                                {
                                                    hour: 'numeric',
                                                    minute: '2-digit'
                                                }
                                            )}
                                            {' – '}
                                            {new Date(
                                                option.end_time
                                            ).toLocaleTimeString(
                                                'en-US',
                                                {
                                                    hour: 'numeric',
                                                    minute: '2-digit'
                                                }
                                            )}
                                        </Text>

                                    </View>

                                </View>

                            ))}

                            {/* if event dont have times */}
                            {!event.time_options?.length && (
                                <Text style={styles.infoText}>
                                    No time options
                                </Text>
                            )}

                        </View>

                        {/* team will finish participant part later */}
                        <Text style={styles.sectionTitle}>
                            Participants
                        </Text>

                        <View style={styles.card}>

                            <Text style={styles.infoText}>
                                Participant list not available yet.
                            </Text>

                        </View>

                    </ScrollView>

                    {/* two buttons at bottom */}
                    <View style={styles.actions}>

                        <TouchableOpacity
                            style={styles.outlineButton}
                            onPress={shareInvite}
                        >
                            <Text style={styles.outlineText}>
                                Share invite
                            </Text>
                        </TouchableOpacity>

                        {/* results page is for next part */}
                        <TouchableOpacity
                            style={styles.button}
                            onPress={() =>
                                Alert.alert(
                                    'Coming soon',
                                    'Results will be added in next part.'
                                )
                            }
                        >
                            <Text style={styles.buttonText}>
                                See results
                            </Text>
                        </TouchableOpacity>

                    </View>

                </>

            ) : (

                /* if event not found */
                <Text style={styles.empty}>
                    Event not found
                </Text>

            )}

        </SafeAreaView>
    );
}

// all styles for event details
const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F5F6FA'
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        gap: 15,
        backgroundColor: '#FFFFFF'
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textPrimary
    },

    loader: {
        marginTop: 40
    },

    content: {
        padding: 20
    },

    // same card style for different sections
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.divider,
        padding: 16,
        marginBottom: 20
    },

    status: {
        color: colors.textSecondary,
        fontSize: 12,
        marginBottom: 8
    },

    title: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 14
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10
    },

    infoText: {
        flexShrink: 1,
        fontSize: 13,
        color: colors.textSecondary
    },

    description: {
        fontSize: 14,
        color: colors.textPrimary,
        marginVertical: 10
    },

    // purple box for event code
    codeBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EEEDFC',
        borderRadius: 8,
        padding: 12,
        marginTop: 10,
        gap: 10
    },

    codeLabel: {
        flex: 1,
        color: colors.primary,
        fontSize: 12
    },

    code: {
        color: colors.primary,
        fontWeight: '700',
        letterSpacing: 1
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 12
    },

    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10
    },

    optionDate: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4
    },

    // keep buttons next to each other
    actions: {
        flexDirection: 'row',
        padding: 20,
        gap: 12
    },

    outlineButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: colors.primary,
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        padding: 14,
        alignItems: 'center'
    },

    outlineText: {
        color: colors.primary,
        fontWeight: '600'
    },

    button: {
        flex: 1,
        backgroundColor: colors.primary,
        borderRadius: 10,
        padding: 14,
        alignItems: 'center'
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: '600'
    },

    empty: {
        textAlign: 'center',
        marginTop: 40,
        color: colors.textSecondary
    }

});