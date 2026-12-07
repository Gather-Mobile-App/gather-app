import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import {
    getMyEventsWithTimes,
    formatDay,
    formatTime
} from '../services/resultsService';
import BottomNav from '../components/BottomNav';
import colors from '../theme/colors';

const WEEK_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// "2026-11-5" from a date, used to group items by day
function dayKey(date) {

    const d = new Date(date);

    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export default function CalendarScreen({ navigation }) {

    const today = new Date();

    // month we are looking at
    const [month, setMonth] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );

    // day user tapped
    const [selectedDay, setSelectedDay] = useState(today);

    // all items to show { key, eventId, title, start, end, confirmed }
    const [items, setItems] = useState([]);

    useFocusEffect(
        useCallback(() => {
            loadItems();
        }, [])
    );

    // make list of things to put on calendar
    async function loadItems() {

        const result = await getMyEventsWithTimes();

        if (result.error) {
            Alert.alert('Error', result.error.message);
            return;
        }

        const list = [];

        (result.data || []).forEach(event => {

            const options = event.time_options || [];

            if (event.status === 'confirmed' && event.confirmed_time) {

                // confirmed event shows only final time
                const final = options.find(
                    option =>
                        new Date(option.start_time).getTime() ===
                        new Date(event.confirmed_time).getTime()
                );

                list.push({
                    key: event.id,
                    eventId: event.id,
                    title: event.title,
                    start: event.confirmed_time,
                    end: final?.end_time,
                    confirmed: true
                });

            } else {

                // open event shows every proposed time
                options.forEach(option => {
                    list.push({
                        key: option.id,
                        eventId: event.id,
                        title: event.title,
                        start: option.start_time,
                        end: option.end_time,
                        confirmed: false
                    });
                });
            }
        });

        list.sort((a, b) => new Date(a.start) - new Date(b.start));

        setItems(list);
    }

    // move month back or forward
    function changeMonth(amount) {

        setMonth(new Date(
            month.getFullYear(),
            month.getMonth() + amount,
            1
        ));
    }

    // build cells for month grid
    // empty cells first so day 1 is under right weekday
    const firstWeekday = month.getDay();

    const daysInMonth = new Date(
        month.getFullYear(),
        month.getMonth() + 1,
        0
    ).getDate();

    const cells = [];

    for (let i = 0; i < firstWeekday; i++) {
        cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        cells.push(new Date(month.getFullYear(), month.getMonth(), day));
    }

    // group items by day for dots
    const itemsByDay = {};

    items.forEach(item => {

        const key = dayKey(item.start);

        if (!itemsByDay[key]) {
            itemsByDay[key] = [];
        }

        itemsByDay[key].push(item);
    });

    const selectedItems = itemsByDay[dayKey(selectedDay)] || [];

    const monthTitle = month.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    return (
        <SafeAreaView style={styles.container}>

            <ScrollView contentContainerStyle={styles.content}>

                {/* title and import button */}
                <View style={styles.titleRow}>

                    <Text style={styles.pageTitle}>
                        Calendar
                    </Text>

                    {/* import is done by participant side */}
                    <TouchableOpacity
                        style={styles.importButton}
                        onPress={() =>
                            Alert.alert(
                                'Coming soon',
                                'Calendar import will be added by the participant side.'
                            )
                        }
                    >
                        <Text style={styles.importText}>Import</Text>
                    </TouchableOpacity>

                </View>

                <View style={styles.card}>

                    {/* month name and arrows */}
                    <View style={styles.monthRow}>

                        <Text style={styles.monthTitle}>
                            {monthTitle}
                        </Text>

                        <TouchableOpacity onPress={() => changeMonth(-1)}>
                            <Ionicons name="chevron-back" size={20} />
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => changeMonth(1)}>
                            <Ionicons name="chevron-forward" size={20} />
                        </TouchableOpacity>

                    </View>

                    {/* S M T W T F S */}
                    <View style={styles.grid}>
                        {WEEK_DAYS.map((day, index) => (
                            <Text key={index} style={styles.weekDay}>
                                {day}
                            </Text>
                        ))}
                    </View>

                    {/* days */}
                    <View style={styles.grid}>

                        {cells.map((date, index) => {

                            if (!date) {
                                return <View key={index} style={styles.dayCell} />;
                            }

                            const key = dayKey(date);
                            const dayItems = itemsByDay[key] || [];
                            const isSelected = key === dayKey(selectedDay);
                            const isToday = key === dayKey(today);

                            return (
                                <TouchableOpacity
                                    key={index}
                                    style={styles.dayCell}
                                    onPress={() => setSelectedDay(date)}
                                >

                                    <View style={[
                                        styles.dayCircle,
                                        isSelected && styles.selectedCircle
                                    ]}>
                                        <Text style={[
                                            styles.dayText,
                                            isToday && styles.todayText,
                                            isSelected && styles.selectedText
                                        ]}>
                                            {date.getDate()}
                                        </Text>
                                    </View>

                                    {/* dot if something on this day */}
                                    <View style={styles.dots}>
                                        {dayItems.slice(0, 3).map(item => (
                                            <View
                                                key={item.key}
                                                style={[
                                                    styles.dot,
                                                    {
                                                        backgroundColor: item.confirmed
                                                            ? colors.success
                                                            : colors.primary
                                                    }
                                                ]}
                                            />
                                        ))}
                                    </View>

                                </TouchableOpacity>
                            );
                        })}

                    </View>

                    {/* what dot colors mean */}
                    <View style={styles.legend}>
                        <View style={[styles.dot, { backgroundColor: colors.success }]} />
                        <Text style={styles.legendText}>Confirmed</Text>
                        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                        <Text style={styles.legendText}>Proposed time</Text>
                    </View>

                </View>

                {/* list for selected day */}
                <Text style={styles.sectionTitle}>
                    {formatDay(selectedDay)}
                </Text>

                {selectedItems.map(item => (

                    <TouchableOpacity
                        key={item.key}
                        style={styles.itemCard}
                        onPress={() =>
                            navigation.navigate(
                                'EventDetails',
                                { eventId: item.eventId }
                            )
                        }
                    >

                        <View style={{ flex: 1 }}>

                            <Text style={styles.itemTitle}>
                                {item.title}
                            </Text>

                            <Text style={styles.itemTime}>
                                {formatTime(item.start)}
                                {item.end ? ` – ${formatTime(item.end)}` : ''}
                            </Text>

                        </View>

                        <Text style={[
                            styles.tag,
                            item.confirmed ? styles.confirmedTag : styles.optionTag
                        ]}>
                            {item.confirmed ? 'Confirmed' : 'Option'}
                        </Text>

                    </TouchableOpacity>

                ))}

                {!selectedItems.length && (
                    <Text style={styles.emptyText}>
                        Nothing planned
                    </Text>
                )}

            </ScrollView>

            <BottomNav
                navigation={navigation}
                active="Calendar"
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

    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16
    },

    pageTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.textPrimary
    },

    importButton: {
        backgroundColor: colors.primaryLight,
        borderRadius: 8,
        paddingVertical: 6,
        paddingHorizontal: 12
    },

    importText: {
        color: colors.primary,
        fontSize: 12,
        fontWeight: '600'
    },

    card: {
        backgroundColor: colors.white,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.divider,
        padding: 12,
        marginBottom: 20
    },

    monthRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginBottom: 10
    },

    monthTitle: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600',
        color: colors.textPrimary
    },

    // 7 columns
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap'
    },

    weekDay: {
        width: '14.28%',
        textAlign: 'center',
        fontSize: 11,
        color: colors.textSecondary,
        marginBottom: 6
    },

    dayCell: {
        width: '14.28%',
        alignItems: 'center',
        height: 46
    },

    dayCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center'
    },

    selectedCircle: {
        backgroundColor: colors.primary
    },

    dayText: {
        fontSize: 13,
        color: colors.textPrimary
    },

    todayText: {
        color: colors.primary,
        fontWeight: '700'
    },

    selectedText: {
        color: colors.white,
        fontWeight: '700'
    },

    dots: {
        flexDirection: 'row',
        gap: 2,
        marginTop: 2
    },

    dot: {
        width: 5,
        height: 5,
        borderRadius: 3
    },

    legend: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8
    },

    legendText: {
        fontSize: 11,
        color: colors.textSecondary,
        marginRight: 10
    },

    sectionTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 10
    },

    itemCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.divider,
        padding: 14,
        marginBottom: 10
    },

    itemTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary
    },

    itemTime: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 2
    },

    tag: {
        fontSize: 11,
        fontWeight: '600',
        borderRadius: 6,
        paddingVertical: 3,
        paddingHorizontal: 8,
        overflow: 'hidden'
    },

    confirmedTag: {
        color: colors.success,
        backgroundColor: '#E5F4E4'
    },

    optionTag: {
        color: colors.primary,
        backgroundColor: colors.primaryLight
    },

    emptyText: {
        fontSize: 13,
        color: colors.textSecondary
    }

});
