import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Switch,
    Alert,
    Share,
    ActivityIndicator
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { getMyProfile, initials } from '../services/resultsService';
import { getMyEvents } from '../services/eventService';
import { logoutUser } from '../services/authService';
import BottomNav from '../components/BottomNav';
import colors from '../theme/colors';

export default function ProfileScreen({ navigation }) {

    const [profile, setProfile] = useState(null);

    // only saved on phone for now
    const [notifications, setNotifications] = useState(true);

    const [loggingOut, setLoggingOut] = useState(false);

    // load profile every time page opens
    useFocusEffect(
        useCallback(() => {
            loadProfile();
        }, [])
    );

    async function loadProfile() {

        const result = await getMyProfile();

        if (result.error) {
            Alert.alert('Error', result.error.message);
            return;
        }

        setProfile(result.data);
    }

    // send list of my events as text
    async function exportData() {

        const result = await getMyEvents();

        if (result.error) {
            Alert.alert('Error', result.error.message);
            return;
        }

        const lines = (result.data || []).map(event =>
            `- ${event.title} (${event.status}, code ${event.event_code})`
        );

        try {

            await Share.share({
                message:
                    `My GATHER data\n` +
                    `Name: ${profile?.fullName}\n` +
                    `Email: ${profile?.email}\n\n` +
                    `Events I organize:\n` +
                    (lines.length ? lines.join('\n') : 'None')
            });

        } catch (error) {

            Alert.alert('Error', 'Could not export data.');
        }
    }

    // short privacy note
    function showPrivacy() {

        Alert.alert(
            'Privacy',
            'Only people with your event code can see your event. ' +
            'Imported calendars only use busy or free times. ' +
            'Event titles from your calendar stay on your phone.'
        );
    }

    // ask before signing out
    function askSignOut() {

        Alert.alert(
            'Sign out?',
            'You can sign back in any time with your email and password.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign out', style: 'destructive', onPress: signOut }
            ]
        );
    }

    async function signOut() {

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

    // one row in settings list
    function settingRow(icon, label, right, onPress) {

        return (
            <TouchableOpacity
                style={styles.settingRow}
                onPress={onPress}
                disabled={!onPress}
            >

                <Ionicons
                    name={icon}
                    size={19}
                    color={colors.textSecondary}
                />

                <Text style={styles.settingLabel}>{label}</Text>

                {right}

            </TouchableOpacity>
        );
    }

    const chevron = (
        <Ionicons
            name="chevron-forward"
            size={17}
            color={colors.textSecondary}
        />
    );

    return (
        <SafeAreaView style={styles.container}>

            <ScrollView contentContainerStyle={styles.content}>

                <Text style={styles.pageTitle}>
                    Profile
                </Text>

                {/* name and email */}
                <View style={styles.card}>

                    {profile ? (

                        <View style={styles.userRow}>

                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {initials(profile.fullName)}
                                </Text>
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.name}>
                                    {profile.fullName}
                                </Text>
                                <Text style={styles.email}>
                                    {profile.email}
                                </Text>
                            </View>

                        </View>

                    ) : (

                        <ActivityIndicator color={colors.primary} />

                    )}

                </View>

                {/* settings */}
                <View style={styles.card}>

                    {settingRow(
                        'notifications-outline',
                        'Notifications',
                        <Switch
                            value={notifications}
                            onValueChange={setNotifications}
                            trackColor={{ true: colors.primary }}
                        />
                    )}

                    {settingRow(
                        'calendar-outline',
                        'Calendar sync',
                        <Text style={styles.rightText}>Import .ics</Text>,
                        () => navigation.replace('Calendar')
                    )}

                    {settingRow(
                        'download-outline',
                        'Export my data',
                        chevron,
                        exportData
                    )}

                    {settingRow(
                        'lock-closed-outline',
                        'Privacy',
                        chevron,
                        showPrivacy
                    )}

                </View>

                {/* sign out button */}
                <TouchableOpacity
                    style={styles.signOut}
                    onPress={askSignOut}
                    disabled={loggingOut}
                >

                    {loggingOut ? (
                        <ActivityIndicator color={colors.error} />
                    ) : (
                        <Text style={styles.signOutText}>
                            Sign out
                        </Text>
                    )}

                </TouchableOpacity>

            </ScrollView>

            <BottomNav
                navigation={navigation}
                active="Profile"
            />

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F5F6FA'
    },

    content: {
        padding: 20
    },

    pageTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 16
    },

    card: {
        backgroundColor: colors.white,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.divider,
        padding: 16,
        marginBottom: 16
    },

    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14
    },

    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center'
    },

    avatarText: {
        color: colors.primary,
        fontWeight: '700',
        fontSize: 16
    },

    name: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary
    },

    email: {
        fontSize: 13,
        color: colors.textSecondary
    },

    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12
    },

    settingLabel: {
        flex: 1,
        fontSize: 14,
        color: colors.textPrimary
    },

    rightText: {
        fontSize: 12,
        color: colors.textSecondary
    },

    signOut: {
        borderWidth: 1,
        borderColor: colors.error,
        backgroundColor: colors.white,
        borderRadius: 10,
        padding: 14,
        alignItems: 'center'
    },

    signOutText: {
        color: colors.error,
        fontWeight: '600'
    }

});
