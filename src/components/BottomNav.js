import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';

export default function BottomNav({ navigation, active }) {

    // all tabs we have at bottom
    const tabs = [
        {
            name: 'Home',
            icon: 'home-outline',
            activeIcon: 'home'
        },
        {
            name: 'Events',
            icon: 'list-outline',
            activeIcon: 'list'
        },
        {
            name: 'Calendar',
            icon: 'calendar-outline',
            activeIcon: 'calendar'
        },
        {
            name: 'Profile',
            icon: 'person-outline',
            activeIcon: 'person'
        }
    ];

    // when user click on tab
    function handlePress(name) {

        // dont open same page again
        if (name === active) {
            return;
        }

        // these two pages are ready for now
        if (name === 'Home' || name === 'Events') {

            navigation.replace(name);

        } else {

            // other pages will be added by team
            Alert.alert(
                'Coming soon',
                'This page will be added later.'
            );
        }
    }

    return (
        <View style={styles.container}>

            {/* loop on tabs and show each one */}
            {tabs.map(tab => {

                // check which tab is open now
                const isActive = active === tab.name;

                const tabColor = isActive
                    ? colors.primary
                    : colors.textSecondary;

                return (
                    <TouchableOpacity
                        key={tab.name}
                        style={styles.tab}
                        onPress={() => handlePress(tab.name)}
                    >

                        {/* change icon if tab is active */}
                        <Ionicons
                            name={
                                isActive
                                    ? tab.activeIcon
                                    : tab.icon
                            }
                            size={23}
                            color={tabColor}
                        />

                        {/* show tab name */}
                        <Text style={[
                            styles.label,
                            { color: tabColor }
                        ]}>
                            {tab.name}
                        </Text>

                    </TouchableOpacity>
                );
            })}

        </View>
    );
}

// styles for bottom navigation
const styles = StyleSheet.create({

    container: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: colors.divider,
        paddingTop: 12,
        paddingBottom: 8
    },

    // same space for each tab
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4
    },

    label: {
        fontSize: 11,
        fontWeight: '500'
    }

});