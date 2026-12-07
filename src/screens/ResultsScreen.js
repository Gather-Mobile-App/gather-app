import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { getEvent } from '../services/eventService';
import {
    getParticipants,
    buildResults,
    answerFor,
    confirmEvent,
    formatDay,
    formatTime,
    formatOption
} from '../services/resultsService';
import colors from '../theme/colors';

// width of one time option column in table
const COLUMN_WIDTH = 82;

export default function ResultsScreen({ navigation, route }) {

    // get id from event details
    const { eventId } = route.params;

    const [event, setEvent] = useState(null);
    const [participants, setParticipants] = useState([]);

    // which time option organizer picked
    const [selectedIndex, setSelectedIndex] = useState(-1);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadResults();
    }, [eventId]);

    // get event and answers from database
    async function loadResults() {

        setLoading(true);

        try {

            const eventResult = await getEvent(eventId);

            if (eventResult.error) {
                Alert.alert('Error', eventResult.error.message);
                return;
            }

            const people = await getParticipants(eventId);

            if (people.error) {
                Alert.alert('Error', people.error.message);
            }

            setEvent(eventResult.data);
            setParticipants(people.data);

            // select best option first
            const { bestIndex } = buildResults(
                eventResult.data.time_options,
                people.data
            );

            setSelectedIndex(bestIndex);

        } catch (error) {

            Alert.alert('Error', 'Could not load results.');

        } finally {

            setLoading(false);
        }
    }

    // ask before saving final time
    function askConfirm(option) {

        Alert.alert(
            'Confirm time?',
            `${formatOption(option)}\n\nEveryone will see this as the final time.`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Confirm', onPress: () => saveConfirm(option) }
            ]
        );
    }

    // save final time in database
    async function saveConfirm(option) {

        setSaving(true);

        try {

            const result = await confirmEvent(eventId, option);

            if (result.error) {
                Alert.alert('Error', result.error.message);
                return;
            }

            // go to confirmed page instead of results
            navigation.replace('Confirmed', { eventId });

        } catch (error) {

            Alert.alert('Error', 'Could not confirm time.');

        } finally {

            setSaving(false);
        }
    }

    // icon for each answer in table
    function answerIcon(value) {

        if (value === true) {
            return (
                <Ionicons
                    name="checkmark"
                    size={18}
                    color={colors.success}
                />
            );
        }

        if (value === false) {
            return (
                <Ionicons
                    name="close"
                    size={18}
                    color={colors.error}
                />
            );
        }

        // no answer yet
        return <Text style={styles.noAnswer}>–</Text>;
    }

    // page header
    const header = (
        <View style={styles.header}>

            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>
                Results
            </Text>

        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                {header}
                <ActivityIndicator
                    style={styles.loader}
                    color={colors.primary}
                    size="large"
                />
            </SafeAreaView>
        );
    }

    if (!event) {
        return (
            <SafeAreaView style={styles.container}>
                {header}
                <Text style={styles.empty}>Event not found</Text>
            </SafeAreaView>
        );
    }

    const { results, bestIndex } = buildResults(
        event.time_options,
        participants
    );

    const respondedCount = participants.filter(
        person => person.hasResponded
    ).length;

    const selected = results[selectedIndex];

    return (
        <SafeAreaView style={styles.container}>

            {header}

            <ScrollView contentContainerStyle={styles.content}>

                <Text style={styles.title}>
                    {event.title}
                </Text>

                <Text style={styles.subtitle}>
                    {respondedCount} of {participants.length} responded · tap a time to select it
                </Text>

                {participants.length === 0 ? (

                    <View style={styles.card}>
                        <Text style={styles.subtitle}>
                            No one has joined yet, so there are no results.
                            Share the event code first.
                        </Text>
                    </View>

                ) : (

                    <View style={styles.card}>

                        {/* table can scroll left and right if many times */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>

                            <View>

                                {/* first row: time options */}
                                <View style={styles.row}>

                                    <Text style={[styles.nameCell, styles.headText]}>
                                        Participant
                                    </Text>

                                    {results.map((result, index) => (

                                        <TouchableOpacity
                                            key={result.option.id}
                                            onPress={() => setSelectedIndex(index)}
                                            style={[
                                                styles.cell,
                                                index === selectedIndex && styles.selectedCell
                                            ]}
                                        >

                                            <Text style={styles.headText}>
                                                {formatDay(result.option.start_time)}
                                            </Text>

                                            <Text style={styles.smallText}>
                                                {formatTime(result.option.start_time)}
                                            </Text>

                                            {index === bestIndex && (
                                                <Text style={styles.bestTag}>
                                                    Best
                                                </Text>
                                            )}

                                        </TouchableOpacity>

                                    ))}

                                </View>

                                {/* one row for each person */}
                                {participants.map(person => (

                                    <View key={person.id} style={styles.row}>

                                        <Text
                                            style={styles.nameCell}
                                            numberOfLines={1}
                                        >
                                            {person.name}
                                            {person.isGuest ? ' (guest)' : ''}
                                        </Text>

                                        {results.map((result, index) => (

                                            <View
                                                key={result.option.id}
                                                style={[
                                                    styles.cell,
                                                    index === selectedIndex && styles.selectedCell
                                                ]}
                                            >
                                                {answerIcon(
                                                    answerFor(person, result.option.id)
                                                )}
                                            </View>

                                        ))}

                                    </View>

                                ))}

                                {/* last row: how many can come */}
                                <View style={[styles.row, styles.totalRow]}>

                                    <Text style={[styles.nameCell, styles.headText]}>
                                        Available
                                    </Text>

                                    {results.map((result, index) => (

                                        <View
                                            key={result.option.id}
                                            style={[
                                                styles.cell,
                                                index === selectedIndex && styles.selectedCell
                                            ]}
                                        >
                                            <Text style={styles.totalText}>
                                                {result.available}/{participants.length}
                                            </Text>
                                        </View>

                                    ))}

                                </View>

                            </View>

                        </ScrollView>

                    </View>

                )}

                {/* short summary of selected time */}
                {selected && (
                    <View style={styles.summary}>

                        <Ionicons
                            name="information-circle-outline"
                            size={18}
                            color={colors.primary}
                        />

                        <Text style={styles.summaryText}>
                            {formatOption(selected.option)}
                            {selected.available === participants.length
                                ? ' works for everyone.'
                                : ` works for ${selected.available} of ${participants.length}.`}
                            {selected.noAnswer > 0
                                ? ` ${selected.noAnswer} still haven't answered.`
                                : ''}
                        </Text>

                    </View>
                )}

            </ScrollView>

            {/* confirm button at bottom */}
            <View style={styles.actions}>

                <TouchableOpacity
                    style={[
                        styles.button,
                        (!selected || saving) && styles.disabled
                    ]}
                    disabled={!selected || saving}
                    onPress={() => askConfirm(selected.option)}
                >

                    {saving ? (
                        <ActivityIndicator color={colors.white} />
                    ) : (
                        <Text style={styles.buttonText}>
                            {selected
                                ? `Confirm ${formatDay(selected.option.start_time)}`
                                : 'Select a time to confirm'}
                        </Text>
                    )}

                </TouchableOpacity>

            </View>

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

    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 4
    },

    subtitle: {
        fontSize: 13,
        color: colors.textSecondary,
        marginBottom: 16
    },

    card: {
        backgroundColor: colors.white,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.divider,
        padding: 8,
        marginBottom: 16
    },

    row: {
        flexDirection: 'row',
        alignItems: 'stretch',
        borderBottomWidth: 1,
        borderBottomColor: colors.divider
    },

    totalRow: {
        borderBottomWidth: 0
    },

    nameCell: {
        width: 110,
        paddingVertical: 12,
        paddingHorizontal: 6,
        fontSize: 13,
        color: colors.textPrimary
    },

    cell: {
        width: COLUMN_WIDTH,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center'
    },

    // purple background for picked column
    selectedCell: {
        backgroundColor: colors.primaryLight
    },

    headText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textPrimary
    },

    smallText: {
        fontSize: 11,
        color: colors.textSecondary
    },

    bestTag: {
        marginTop: 4,
        fontSize: 10,
        fontWeight: '700',
        color: colors.primary
    },

    noAnswer: {
        color: colors.textSecondary
    },

    totalText: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.primary
    },

    summary: {
        flexDirection: 'row',
        gap: 8,
        backgroundColor: colors.primaryLight,
        borderRadius: 8,
        padding: 12
    },

    summaryText: {
        flex: 1,
        fontSize: 13,
        color: colors.textPrimary
    },

    actions: {
        padding: 20
    },

    button: {
        backgroundColor: colors.primary,
        borderRadius: 10,
        padding: 14,
        alignItems: 'center'
    },

    disabled: {
        opacity: 0.5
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
