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

                {/* change status color based on event */}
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

            </View>

            {/* show organizer and location */}
            <View style={styles.bottomRow}>

                <Text style={styles.subtitle}>
                    You organize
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