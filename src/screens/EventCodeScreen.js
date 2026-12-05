import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import {
    findEventByCode,
    getCurrentUser,
    joinEventAsParticipant
} from '../services/participantService';
import colors from '../theme/colors';

export default function EventCodeScreen({ navigation }) {
    const [code, setCode] = useState('');
    const [foundEvent, setFoundEvent] = useState(null);
    const [participantName, setParticipantName] = useState('');
    const [loggedInUser, setLoggedInUser] = useState(null);

    const [searching, setSearching] = useState(false);
    const [joiningMode, setJoiningMode] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        loadUser();
    }, []);

    async function loadUser() {
        const user = await getCurrentUser();
        setLoggedInUser(user);
        if (user) {
            const defaultName =
                user.user_metadata?.full_name ||
                user.email?.split('@')[0] ||
                '';
            setParticipantName(defaultName);
        }
    }

    function handleCodeChange(text) {
        const cleaned = text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        setCode(cleaned);
        setError('');
        if (foundEvent && cleaned !== foundEvent.event_code) {
            setFoundEvent(null);
        }
    }

    async function handleFindEvent() {
        setError('');
        setSearching(true);
        setFoundEvent(null);

        try {
            const result = await findEventByCode(code);
            if (result.error) {
                setError(result.error.message);
                return;
            }
            setFoundEvent(result.data);
        } catch (err) {
            setError('Could not look up event code.');
        } finally {
            setSearching(false);
        }
    }

    async function handleJoin(asGuest) {
        if (!foundEvent) return;

        setError('');
        if (!participantName.trim()) {
            setError('Please enter your name.');
            return;
        }

        if (!asGuest && !loggedInUser) {
            Alert.alert(
                'Not signed in',
                'Continue as a guest or log in to join with your account.',
                [
                    { text: 'Continue as guest', onPress: () => handleJoin(true) },
                    { text: 'Log in', onPress: () => navigation.navigate('Login') }
                ]
            );
            return;
        }

        setJoiningMode(asGuest ? 'guest' : 'user');

        try {
            const result = await joinEventAsParticipant({
                eventId: foundEvent.id,
                displayName: participantName,
                asGuest
            });

            if (result.error) {
                setError(result.error.message);
                return;
            }

            navigation.replace('ParticipantEvent', {
                eventId: foundEvent.id,
                participantId: result.data.id
            });
        } catch (err) {
            setError('Could not join event.');
        } finally {
            setJoiningMode(null);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Join with code</Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.title}>Enter your event code</Text>
                <Text style={styles.subtitle}>
                    Enter the 6-character code to look up an event.
                </Text>

                <View style={styles.codeRow}>
                    <TextInput
                        style={styles.codeInput}
                        value={code}
                        onChangeText={handleCodeChange}
                        placeholder="A1A1A1"
                        placeholderTextColor={colors.textSecondary}
                        autoCapitalize="characters"
                        autoCorrect={false}
                        maxLength={6}
                    />
                    <TouchableOpacity
                        style={styles.goButton}
                        onPress={handleFindEvent}
                        disabled={searching}
                    >
                        {searching ? (
                            <ActivityIndicator color={colors.white} />
                        ) : (
                            <Text style={styles.goButtonText}>GO</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {error !== '' && (
                    <Text style={styles.error}>{error}</Text>
                )}

                {foundEvent && (
                    <View style={styles.foundCard}>
                        <View style={styles.foundBadge}>
                            <Ionicons
                                name="checkmark-circle"
                                size={18}
                                color={colors.success}
                            />
                            <Text style={styles.foundBadgeText}>Event found</Text>
                        </View>

                        <Text style={styles.eventTitle}>{foundEvent.title}</Text>

                        {foundEvent.location ? (
                            <Text style={styles.eventDetail}>{foundEvent.location}</Text>
                        ) : null}

                        <CustomInput
                            label="Your name"
                            placeholder="Enter your name"
                            value={participantName}
                            onChangeText={setParticipantName}
                        />

                        <CustomButton
                            title="Continue as guest"
                            onPress={() => handleJoin(true)}
                            loading={joiningMode === 'guest'}
                        />

                        {loggedInUser && (
                            <TouchableOpacity
                                style={styles.accountButton}
                                onPress={() => handleJoin(false)}
                                disabled={joiningMode !== null}
                            >
                                {joiningMode === 'user' ? (
                                    <ActivityIndicator color={colors.primary} />
                                ) : (
                                    <Text style={styles.accountButtonText}>
                                        Join as logged-in user
                                    </Text>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background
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
        padding: 24
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 8
    },
    subtitle: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: 20
    },
    codeRow: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center'
    },
    codeInput: {
        flex: 1,
        height: 56,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        backgroundColor: colors.white,
        fontSize: 20,
        fontWeight: '700',
        letterSpacing: 6,
        textAlign: 'center',
        color: colors.textPrimary
    },
    goButton: {
        height: 56,
        paddingHorizontal: 22,
        borderRadius: 10,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center'
    },
    goButtonText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: 1
    },
    error: {
        color: colors.error,
        fontSize: 13,
        marginTop: 12
    },
    foundCard: {
        marginTop: 24,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.divider,
        borderRadius: 12,
        padding: 18
    },
    foundBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8
    },
    foundBadgeText: {
        color: colors.success,
        fontSize: 13,
        fontWeight: '600'
    },
    eventTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 4
    },
    eventDetail: {
        fontSize: 13,
        color: colors.textSecondary,
        marginBottom: 16
    },
    accountButton: {
        marginTop: 12,
        height: 52,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.primary,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center'
    },
    accountButtonText: {
        color: colors.primary,
        fontSize: 15,
        fontWeight: '600'
    }
});