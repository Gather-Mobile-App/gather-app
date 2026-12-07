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

import { getEvent } from '../services/eventService';
import {
    getParticipants,
    answerFor,
    formatDay,
    formatTime,
    formatOption
} from '../services/resultsService';
import colors from '../theme/colors';

export default function ConfirmedScreen({ navigation, route }) {

    const { eventId } = route.params;

    const [event, setEvent] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEvent();
    }, [eventId]);

    async function loadEvent() {

        setLoading(true);

        try {

            const result = await getEvent(eventId);

            if (result.error) {
                Alert.alert('Error', result.error.message);
                return;
            }

            const people = await getParticipants(eventId);

            setEvent(result.data);
            setParticipants(people.data);

        } catch (error) {

            Alert.alert('Error', 'Could not load event.');

        } finally {

            setLoading(false);
        }
    }

    // find time option that matches confirmed time
    const finalOption = event
        ? (event.time_options || []).find(
            option =>
                new Date(option.start_time).getTime() ===
                new Date(event.confirmed_time).getTime()
        )
        : null;

    // people who said yes to final time
    const attending = finalOption
        ? participants.filter(
            person => answerFor(person, finalOption.id) === true
        )
        : [];

    // send final time to group
    async function shareFinal() {

        try {

            const when = finalOption
                ? formatOption(finalOption)
                : formatDay(event.confirmed_time);

            await Share.share({
                message:
                    `${event.title} is confirmed!\n` +
                    `When: ${when}\n` +
                    (event.location ? `Where: ${event.location}` : '')
            });

        } catch (error) {

            Alert.alert('Error', 'Could not share.');
        }
    }

    // small row with icon, label and value
    function infoRow(icon, label, value) {

        return (
            <View style={styles.infoRow}>

                <Ionicons
                    name={icon}
                    size={17}
                    color={colors.textSecondary}
                />

                <Text style={styles.infoLabel}>{label}</Text>

                <Text style={styles.infoValue}>{value}</Text>

            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>

            <View style={styles.header}>

                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Confirmed
                </Text>

            </View>

            {loading ? (

                <ActivityIndicator
                    style={styles.loader}
                    color={colors.primary}
                    size="large"
                />

            ) : event && event.confirmed_time ? (

                <>

                    <ScrollView contentContainerStyle={styles.content}>

                        <View style={styles.card}>

                            <Text style={styles.status}>
                                ● Confirmed
                            </Text>

                            {/* final date and time big */}
                            <Text style={styles.when}>
                                {formatDay(event.confirmed_time)}
                            </Text>

                            <Text style={styles.time}>
                                {finalOption
                                    ? `${formatTime(finalOption.start_time)} – ${formatTime(finalOption.end_time)}`
                                    : formatTime(event.confirmed_time)}
                            </Text>

                            <Text style={styles.title}>
                                {event.title}
                            </Text>

                        </View>

                        <View style={styles.card}>

                            {infoRow(
                                'location-outline',
                                'Location',
                                event.location || 'Not set'
                            )}

                            {infoRow(
                                'people-outline',
                                'Participants',
                                `${attending.length} attending`
                            )}

                            {infoRow(
                                'person-outline',
                                'Organizer',
                                'You'
                            )}

                        </View>

                        {/* names of people coming */}
                        {attending.length > 0 && (
                            <>
                                <Text style={styles.sectionTitle}>
                                    Who's coming
                                </Text>

                                <View style={styles.card}>
                                    {attending.map(person => (
                                        <Text
                                            key={person.id}
                                            style={styles.person}
                                        >
                                            {person.name}
                                        </Text>
                                    ))}
                                </View>
                            </>
                        )}

                    </ScrollView>

                    <View style={styles.actions}>

                        <TouchableOpacity
                            style={styles.outlineButton}
                            onPress={() => navigation.navigate('Home')}
                        >
                            <Text style={styles.outlineText}>
                                Back to Home
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.button}
                            onPress={shareFinal}
                        >
                            <Text style={styles.buttonText}>
                                Share time
                            </Text>
                        </TouchableOpacity>

                    </View>

                </>

            ) : (

                <Text style={styles.empty}>
                    This event has no final time yet.
                </Text>

            )}

        </SafeAreaView>
    );
}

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
        backgroundColor: colors.white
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

    card: {
        backgroundColor: colors.white,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.divider,
        padding: 16,
        marginBottom: 16
    },

    status: {
        color: colors.success,
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8
    },

    when: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.textPrimary
    },

    time: {
        fontSize: 16,
        color: colors.textPrimary,
        marginBottom: 10
    },

    title: {
        fontSize: 14,
        color: colors.textSecondary
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 8
    },

    infoLabel: {
        flex: 1,
        fontSize: 13,
        color: colors.textSecondary
    },

    infoValue: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.textPrimary
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 12
    },

    person: {
        fontSize: 14,
        color: colors.textPrimary,
        paddingVertical: 6
    },

    actions: {
        flexDirection: 'row',
        padding: 20,
        gap: 12
    },

    outlineButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: colors.primary,
        backgroundColor: colors.white,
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
        color: colors.white,
        fontWeight: '600'
    },

    empty: {
        textAlign: 'center',
        marginTop: 40,
        color: colors.textSecondary
    }

});
