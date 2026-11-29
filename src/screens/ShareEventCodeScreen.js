import React, { useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Share,
    Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

import colors from '../theme/colors';

export default function ShareEventCodeScreen({ navigation, route }) {

    // get event from last page
    const { event } = route.params;

    // for changing copy button text
    const [copied, setCopied] = useState(false);

    // copy code to phone clipboard
    async function copyCode() {

        try {

            await Clipboard.setStringAsync(event.event_code);

            setCopied(true);

        } catch (error) {

            Alert.alert('Error', 'Could not copy code.');
        }
    }

    // open share menu from phone
    async function shareInvite() {

        try {

            // message with event name and code
            await Share.share({
                message:
                    `Join my event on GATHER!\n\n` +
                    `${event.title}\n` +
                    `Event code: ${event.event_code}`
            });

        } catch (error) {

            Alert.alert('Error', 'Could not share invite.');
        }
    }

    return (
        <SafeAreaView style={styles.container}>

            {/* header of page */}
            <View style={styles.header}>

                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Share event code
                </Text>

            </View>

            <View style={styles.content}>

                <Text style={styles.title}>
                    Event created
                </Text>

                <Text style={styles.subtitle}>
                    Share this code with everyone you want to invite.
                </Text>

                {/* card for showing event code */}
                <View style={styles.codeCard}>

                    {/* name comes from database */}
                    <Text style={styles.eventTitle}>
                        {event.title}
                    </Text>

                    <Text style={styles.label}>
                        Event code
                    </Text>

                    {/* random code we made before */}
                    <Text style={styles.code}>
                        {event.event_code}
                    </Text>

                    {/* change text after user copy */}
                    <TouchableOpacity
                        style={styles.copyButton}
                        onPress={copyCode}
                    >
                        <Text style={styles.copyText}>
                            {copied ? 'Copied!' : 'Copy code'}
                        </Text>
                    </TouchableOpacity>

                </View>

                {/* share code with friends */}
                <TouchableOpacity
                    style={styles.shareButton}
                    onPress={shareInvite}
                >
                    <Text style={styles.shareText}>
                        Share invite
                    </Text>
                </TouchableOpacity>

            </View>

            {/* links at bottom of page */}
            <View style={styles.bottom}>

                {/* open event we just created */}
                <TouchableOpacity
                    style={styles.link}
                    onPress={() =>
                        navigation.replace('EventDetails', {
                            eventId: event.id
                        })
                    }
                >
                    <Text style={styles.linkText}>
                        View event
                    </Text>
                </TouchableOpacity>

                {/* go back to home and clear old pages */}
                <TouchableOpacity
                    style={styles.link}
                    onPress={() =>
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Home' }]
                        })
                    }
                >
                    <Text style={styles.linkText}>
                        Back to Home
                    </Text>
                </TouchableOpacity>

            </View>

        </SafeAreaView>
    );
}

// styles for share code page
const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        gap: 15
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textPrimary
    },

    content: {
        flex: 1,
        padding: 24
    },

    title: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.textPrimary
    },

    subtitle: {
        color: colors.textSecondary,
        fontSize: 14,
        marginTop: 8,
        marginBottom: 24
    },

    // box around event code
    codeCard: {
        borderWidth: 1,
        borderColor: colors.divider,
        borderRadius: 12,
        padding: 20,
        alignItems: 'center'
    },

    eventTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 18
    },

    label: {
        color: colors.textSecondary,
        fontSize: 12
    },

    // make event code big
    code: {
        fontSize: 38,
        fontWeight: '700',
        color: colors.primary,
        letterSpacing: 6,
        marginVertical: 14
    },

    copyButton: {
        width: '100%',
        backgroundColor: '#EEEDFC',
        borderRadius: 8,
        padding: 14,
        alignItems: 'center'
    },

    copyText: {
        color: colors.primary,
        fontWeight: '600'
    },

    shareButton: {
        backgroundColor: colors.primary,
        borderRadius: 10,
        padding: 16,
        alignItems: 'center',
        marginTop: 20
    },

    shareText: {
        color: '#FFFFFF',
        fontWeight: '600'
    },

    bottom: {
        padding: 24
    },

    link: {
        padding: 15,
        alignItems: 'center'
    },

    linkText: {
        color: colors.primary,
        fontWeight: '500'
    }

});