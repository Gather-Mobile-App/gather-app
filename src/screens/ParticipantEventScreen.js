import React, { useState, useCallback } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import CustomButton from '../components/CustomButton';
import { getParticipantEventView } from '../services/participantService';
import colors from '../theme/colors';

export default function ParticipantEventScreen({ navigation, route }) {
    const { eventId } = route.params;

    const [eventData, setEventData] = useState(null);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            loadDetails();
        }, [eventId])
    );

    async function loadDetails() {
        setLoading(true);
        try {
            const result = await getParticipantEventView(eventId);
            if (result.error) {
                Alert.alert('Error', result.error.message);
                return;
            }
            setEventData(result.data);
        } catch (err) {
            Alert.alert('Error', 'Could not load event details.');
        } finally {
            setLoading(false);
        }
    }

    function infoRow(icon, value) {
        return (
            <View style={styles.infoRow}>
                <Ionicons name={icon} size={17} color={colors.textSecondary} />
                <Text style={styles.infoText}>{value}</Text>
            </View>
        );
    }

    const event = eventData?.event;
    const participant = eventData?.participant;
    const availabilityRows = eventData?.availabilityRows || [];
    const hasSubmitted = eventData?.hasSubmittedAvailability;

    const statusByOptionId = {};
    for (const row of availabilityRows) {
        statusByOptionId[row.time_option_id] = row.status;
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Event details</Text>
            </View>

            {loading ? (
                <ActivityIndicator
                    style={styles.loader}
                    size="large"
                    color={colors.primary}
                />
            ) : event ? (
                <>
                    <ScrollView contentContainerStyle={styles.content}>
                        <View style={styles.card}>
                            <Text style={styles.status}>
                                ● {event.status === 'confirmed'
                                ? 'Confirmed'
                                : 'Collecting responses'}
                            </Text>

                            <Text style={styles.title}>{event.title}</Text>

                            {infoRow(
                                'location-outline',
                                event.location || 'No location'
                            )}

                            {infoRow(
                                'time-outline',
                                `${event.duration_minutes || 60} minutes`
                            )}

                            {event.respond_by &&
                                infoRow(
                                    'calendar-outline',
                                    'Respond by ' +
                                    new Date(event.respond_by).toLocaleString()
                                )}

                            {participant?.display_name &&
                                infoRow(
                                    'person-outline',
                                    `Participant: ${participant.display_name}`
                                )}

                            {event.description ? (
                                <Text style={styles.description}>
                                    {event.description}
                                </Text>
                            ) : null}
                        </View>

                        <Text style={styles.sectionTitle}>Proposed times</Text>

                        <View style={styles.card}>
                            {(event.time_options || []).map(option => {
                                const start = new Date(option.start_time);
                                const end = new Date(option.end_time);
                                const choice = statusByOptionId[option.id];

                                return (
                                    <View key={option.id} style={styles.optionRow}>
                                        <Ionicons
                                            name="calendar-outline"
                                            size={20}
                                            color={colors.primary}
                                        />
                                        <View style={styles.optionBody}>
                                            <Text style={styles.optionDate}>
                                                {start.toLocaleDateString('en-US', {
                                                    weekday: 'short',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </Text>
                                            <Text style={styles.infoText}>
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
                                        </View>
                                        {choice && (
                                            <Text
                                                style={[
                                                    styles.choiceBadge,
                                                    choice === 'available'
                                                        ? styles.availableBadge
                                                        : styles.unavailableBadge
                                                ]}
                                            >
                                                {choice === 'available'
                                                    ? 'Available'
                                                    : 'Unavailable'}
                                            </Text>
                                        )}
                                    </View>
                                );
                            })}

                            {!event.time_options?.length && (
                                <Text style={styles.infoText}>No proposed times</Text>
                            )}
                        </View>
                    </ScrollView>

                    <View style={styles.footer}>
                        <CustomButton
                            title={
                                hasSubmitted
                                    ? 'Edit availability'
                                    : 'Select availability'
                            }
                            onPress={() =>
                                navigation.navigate('Availability', {
                                    event,
                                    participant,
                                    existingAvailability: availabilityRows
                                })
                            }
                        />
                    </View>
                </>
            ) : (
                <Text style={styles.empty}>Event not found</Text>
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
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider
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
        marginTop: 8,
        lineHeight: 20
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
    optionBody: {
        flex: 1
    },
    optionDate: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 2
    },
    choiceBadge: {
        fontSize: 12,
        fontWeight: '600',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6
    },
    availableBadge: {
        backgroundColor: '#DCFCE7',
        color: '#15803D'
    },
    unavailableBadge: {
        backgroundColor: '#FEE2E2',
        color: '#B91C1C'
    },
    footer: {
        padding: 20,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.divider
    },
    empty: {
        textAlign: 'center',
        marginTop: 40,
        color: colors.textSecondary
    }
});