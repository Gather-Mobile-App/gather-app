import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';

export default function EventCard({ event, onPress }) {

    // check if event is confirmed
    const isConfirmed = event.status === 'confirmed';

    // subtitle role for joined vs organized events
    const roleText = event.isJoinedEvent
        ? `Joined as ${event.participantName || 'Participant'}`
        : 'You organize';

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.7}
        >

            {/* top part of card */}
            <View style={styles.topRow}>

                {/* show event name */}
                <Text style={styles.title}>
                    {event.title}
                </Text>

                {/* show reply badge when action needed, otherwise status */}
                {event.needsReply ? (
                    <View style={styles.replyBadge}>
                        <Text style={styles.replyBadgeText}>
                            Your reply needed
                        </Text>
                    </View>
                ) : (
                    <View style={styles.statusRow}>

                        <View style={[
                            styles.dot,
                            {
                                backgroundColor: isConfirmed
                                    ? colors.success
                                    : colors.primary
                            }
                        ]} />

                        <Text style={[
                            styles.status,
                            {
                                color: isConfirmed
                                    ? colors.success
                                    : colors.primary
                            }
                        ]}>
                            {isConfirmed ? 'Confirmed' : 'Collecting'}
                        </Text>

                    </View>
                )}

            </View>

            {/* show organizer and location */}
            <View style={styles.bottomRow}>

                <Text style={styles.subtitle}>
                    {roleText}
                    {event.location ? ` · ${event.location}` : ''}
                </Text>

                {/* arrow for open details */}
                <Ionicons
                    name="chevron-forward"
                    size={17}
                    color={colors.textSecondary}
                />

            </View>

        </TouchableOpacity>
    );
}

// styles for event card
const styles = StyleSheet.create({

    card: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: colors.divider,
        borderRadius: 10,
        padding: 15,
        marginBottom: 10
    },

    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8
    },

    title: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary
    },

    // badge when participant reply is needed
    replyBadge: {
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6
    },

    replyBadgeText: {
        color: '#B45309',
        fontSize: 11,
        fontWeight: '600'
    },

    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    // small circle beside status
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3
    },

    status: {
        fontSize: 11,
        fontWeight: '500'
    },

    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 10
    },

    subtitle: {
        flex: 1,
        fontSize: 12,
        color: colors.textSecondary
    }

});