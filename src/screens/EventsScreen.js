import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { getMyEvents } from '../services/eventService';
import {
    getResponseCounts,
    isReady
} from '../services/resultsService';
import EventCard from '../components/EventCard';
import BottomNav from '../components/BottomNav';
import colors from '../theme/colors';

export default function EventsScreen({ navigation }) {

    // here we keep all events
    const [events, setEvents] = useState([]);

    // how many answered for each event
    const [counts, setCounts] = useState({});

    // default filter is all
    const [filter, setFilter] = useState('All');

    // filters for top of page
    const filters = [
        'All',
        'Collecting',
        'Ready',
        'Confirmed'
    ];

    // get events every time page open
    useFocusEffect(
        useCallback(() => {
            loadEvents();
        }, [])
    );

    // get data from supabase
    async function loadEvents() {

        const result = await getMyEvents();

        // if database have error
        if (result.error) {
            Alert.alert('Error', result.error.message);
            return;
        }

        // put events in our state
        const list = result.data || [];

        setEvents(list);

        // get answer counts for ready filter and bars
        const newCounts = await getResponseCounts(
            list.map(event => event.id)
        );

        setCounts(newCounts);
    }

    // here we filter events
    const filteredEvents = events.filter(event => {

        // show everything
        if (filter === 'All') {
            return true;
        }

        // show events still open and not ready
        if (filter === 'Collecting') {
            return event.status === 'open' &&
                !isReady(event, counts[event.id]);
        }

        // show events organizer can confirm now
        if (filter === 'Ready') {
            return isReady(event, counts[event.id]);
        }

        // show confirmed events
        if (filter === 'Confirmed') {
            return event.status === 'confirmed';
        }

        return false;
    });

    return (
        <SafeAreaView style={styles.container}>

            <View style={styles.content}>

                {/* name of page */}
                <Text style={styles.title}>
                    Events
                </Text>

                {/* buttons for changing filter */}
                <View style={styles.filters}>

                    {filters.map(item => (

                        <TouchableOpacity
                            key={item}
                            onPress={() => setFilter(item)}
                            style={[
                                styles.filterButton,
                                filter === item &&
                                styles.selectedFilter
                            ]}
                        >

                            {/* change color if filter selected */}
                            <Text style={[
                                styles.filterText,
                                filter === item && {
                                    color: colors.primary
                                }
                            ]}>
                                {item}
                            </Text>

                        </TouchableOpacity>

                    ))}

                </View>

                <Text style={styles.sectionTitle}>
                    Active
                </Text>

                {/* show all events with flatlist */}
                <FlatList
                    data={filteredEvents}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={false}

                    renderItem={({ item }) => (

                        <EventCard
                            event={item}
                            count={counts[item.id]}
                            ready={isReady(item, counts[item.id])}
                            onPress={() =>

                                // send event id to details page
                                navigation.navigate(
                                    'EventDetails',
                                    { eventId: item.id }
                                )
                            }
                        />

                    )}

                    ListEmptyComponent={

                        // show this if we dont have event
                        <View style={styles.emptyBox}>

                            <Text style={styles.emptyText}>
                                No events found
                            </Text>

                        </View>

                    }
                />

            </View>

            {/* navigation at bottom of page */}
            <BottomNav
                navigation={navigation}
                active="Events"
            />

        </SafeAreaView>
    );
}

// styles for events page
const styles = StyleSheet.create({

    // main background
    container: {
        flex: 1,
        backgroundColor: '#F5F6FA'
    },

    content: {
        flex: 1,
        padding: 20
    },

    // big title at top
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 16
    },

    // keep filters next to each other
    filters: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 20
    },

    // normal filter button
    filterButton: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        paddingVertical: 9,
        borderRadius: 6,
        alignItems: 'center'
    },

    // purple color for selected filter
    selectedFilter: {
        backgroundColor: '#EEEDFC',
        borderColor: '#C9C7FA'
    },

    filterText: {
        fontSize: 11,
        fontWeight: '500',
        color: colors.textPrimary
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
        color: colors.textPrimary
    },

    // box when list is empty
    emptyBox: {
        padding: 30,
        alignItems: 'center'
    },

    emptyText: {
        color: colors.textSecondary,
        fontSize: 14
    }

});