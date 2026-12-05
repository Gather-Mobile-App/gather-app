import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import CustomButton from '../components/CustomButton';
import { saveParticipantAvailability } from '../services/participantService';
import colors from '../theme/colors';

function rangesOverlap(startA, endA, startB, endB) {
    return startA < endB && startB < endA;
}

export default function AvailabilityScreen({ navigation, route }) {
    const { event, participant, existingAvailability = [] } = route.params;
    const options = event?.time_options || [];

    const [selections, setSelections] = useState(() => {
        const initial = {};
        for (const row of existingAvailability) {
            initial[row.time_option_id] = row.status;
        }
        return initial;
    });

    const [conflictingIds, setConflictingIds] = useState([]);
    const [importedFileName, setImportedFileName] = useState('');
    const [saving, setSaving] = useState(false);

    function setOptionChoice(optionId, status) {
        setSelections(prev => ({
            ...prev,
            [optionId]: status
        }));
    }

    async function handleImportIcs() {
        try {
            const DocumentPicker = require('expo-document-picker');
            const ICAL = require('ical.js');

            const picked = await DocumentPicker.getDocumentAsync({
                type: ['text/calendar', '.ics', '*/*'],
                copyToCacheDirectory: true
            });

            if (picked.canceled || !picked.assets?.length) {
                return;
            }

            const asset = picked.assets[0];
            const response = await fetch(asset.uri);
            const icsText = await response.text();

            const jcalData = ICAL.parse(icsText);
            const comp = new ICAL.Component(jcalData);
            const vevents = comp.getAllSubcomponents('vevent');

            const busyIntervals = [];
            for (const vevent of vevents) {
                const ev = new ICAL.Event(vevent);
                if (ev.startDate && ev.endDate) {
                    busyIntervals.push({
                        start: ev.startDate.toJSDate(),
                        end: ev.endDate.toJSDate()
                    });
                }
            }

            const matchedOptionIds = [];
            for (const option of options) {
                const optStart = new Date(option.start_time);
                const optEnd = new Date(option.end_time);

                const hasConflict = busyIntervals.some(busy =>
                    rangesOverlap(optStart, optEnd, busy.start, busy.end)
                );

                if (hasConflict) {
                    matchedOptionIds.push(option.id);
                }
            }

            setImportedFileName(asset.name || 'calendar.ics');
            setConflictingIds(matchedOptionIds);

            Alert.alert(
                'Calendar checked',
                matchedOptionIds.length > 0
                    ? `Found conflicts on ${matchedOptionIds.length} proposed time option(s).`
                    : 'No conflicts found with the proposed time options.'
            );
        } catch (err) {
            Alert.alert(
                'Import .ics',
                'Install expo-document-picker and ical.js to import .ics calendar files.'
            );
        }
    }

    async function handleSubmit() {
        if (!participant?.id) {
            Alert.alert('Error', 'Participant record missing.');
            return;
        }

        const unanswered = options.filter(opt => !selections[opt.id]);
        if (unanswered.length > 0) {
            Alert.alert(
                'Incomplete',
                'Please choose Available or Unavailable for each time option.'
            );
            return;
        }

        setSaving(true);
        try {
            const result = await saveParticipantAvailability(
                participant.id,
                selections
            );

            if (result.error) {
                Alert.alert('Error', result.error.message);
                return;
            }

            Alert.alert(
                'Saved',
                existingAvailability.length > 0
                    ? 'Your availability has been updated.'
                    : 'Your availability has been submitted.',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.goBack()
                    }
                ]
            );
        } catch (err) {
            Alert.alert('Error', 'Could not save availability.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Your availability</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.eventTitle}>{event?.title}</Text>
                <Text style={styles.subtitle}>
                    Select Available or Unavailable for each time option. You can edit your response anytime.
                </Text>

                <TouchableOpacity
                    style={styles.importButton}
                    onPress={handleImportIcs}
                >
                    <Ionicons
                        name="calendar-outline"
                        size={18}
                        color={colors.primary}
                    />
                    <Text style={styles.importButtonText}>
                        {importedFileName
                            ? `Imported: ${importedFileName}`
                            : 'Import .ics'}
                    </Text>
                </TouchableOpacity>

                {options.map(option => {
                    const start = new Date(option.start_time);
                    const end = new Date(option.end_time);
                    const currentChoice = selections[option.id];
                    const hasConflict = conflictingIds.includes(option.id);

                    const isAvailable = currentChoice === 'available';
                    const isUnavailable = currentChoice === 'unavailable';

                    return (
                        <View
                            key={option.id}
                            style={[
                                styles.optionCard,
                                hasConflict && styles.conflictCard
                            ]}
                        >
                            <View style={styles.optionTopRow}>
                                <Text style={styles.dateLabel}>
                                    {start.toLocaleDateString('en-US', {
                                        weekday: 'short',
                                        month: 'short',
                                        day: 'numeric'
                                    })}
                                </Text>
                                {hasConflict && (
                                    <Text style={styles.conflictBadge}>
                                        Conflict
                                    </Text>
                                )}
                            </View>

                            <Text style={styles.timeLabel}>
                                {start.toLocaleTimeString('en-US', {
                                    hour: 'numeric',
                                    minute: '2-digit'
                                })}
                                {' – '}
                                {end.toLocaleTimeString('en-US', {
                                    hour: 'numeric',
                                    minute: '2-digit'
                                })}
                            </Text>

                            <View style={styles.toggleRow}>
                                <TouchableOpacity
                                    style={[
                                        styles.choiceButton,
                                        isAvailable && styles.availableActive
                                    ]}
                                    onPress={() => setOptionChoice(option.id, 'available')}
                                >
                                    <Ionicons
                                        name="checkmark"
                                        size={18}
                                        color={isAvailable ? colors.white : colors.success}
                                    />
                                    <Text
                                        style={[
                                            styles.choiceText,
                                            isAvailable
                                                ? styles.activeText
                                                : { color: colors.success }
                                        ]}
                                    >
                                        Available
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.choiceButton,
                                        isUnavailable && styles.unavailableActive
                                    ]}
                                    onPress={() => setOptionChoice(option.id, 'unavailable')}
                                >
                                    <Ionicons
                                        name="close"
                                        size={18}
                                        color={isUnavailable ? colors.white : colors.error}
                                    />
                                    <Text
                                        style={[
                                            styles.choiceText,
                                            isUnavailable
                                                ? styles.activeText
                                                : { color: colors.error }
                                        ]}
                                    >
                                        Unavailable
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    );
                })}
            </ScrollView>

            <View style={styles.footer}>
                <CustomButton
                    title={
                        existingAvailability.length > 0
                            ? 'Update response'
                            : 'Submit response'
                    }
                    onPress={handleSubmit}
                    loading={saving}
                />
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
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textPrimary
    },
    content: {
        padding: 20
    },
    eventTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 6
    },
    subtitle: {
        fontSize: 13,
        color: colors.textSecondary,
        marginBottom: 14,
        lineHeight: 19
    },
    importButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: 10,
        paddingVertical: 12,
        marginBottom: 18
    },
    importButtonText: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '600'
    },
    optionCard: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.divider,
        borderRadius: 10,
        padding: 16,
        marginBottom: 12
    },
    conflictCard: {
        borderColor: colors.warning,
        backgroundColor: '#FFFBEB'
    },
    optionTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    dateLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.textPrimary
    },
    conflictBadge: {
        backgroundColor: '#FEF3C7',
        color: '#B45309',
        fontSize: 11,
        fontWeight: '700',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6
    },
    timeLabel: {
        fontSize: 13,
        color: colors.textSecondary,
        marginTop: 4,
        marginBottom: 14
    },
    toggleRow: {
        flexDirection: 'row',
        gap: 10
    },
    choiceButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 11,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface
    },
    availableActive: {
        backgroundColor: colors.success,
        borderColor: colors.success
    },
    unavailableActive: {
        backgroundColor: colors.error,
        borderColor: colors.error
    },
    choiceText: {
        fontSize: 14,
        fontWeight: '600'
    },
    activeText: {
        color: colors.white
    },
    footer: {
        padding: 20,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.divider
    }
});