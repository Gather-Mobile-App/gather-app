import React, { useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    Platform,
    ActivityIndicator
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

import { createEvent } from '../services/eventService';
import colors from '../theme/colors';

export default function TimeOptionsScreen({ navigation, route }) {

    // get info from create event page
    const { details } = route.params;

    // keep all times user added
    const [options, setOptions] = useState([]);

    // for loading when saving event
    const [loading, setLoading] = useState(false);

    const [picker, setPicker] = useState(null);

    // default time is one hour after deadline
    const [selectedDate, setSelectedDate] = useState(
        new Date(
            new Date(details.respondBy).getTime() + 3600000
        )
    );

    // open date picker
    function openPicker() {

        setPicker(
            Platform.OS === 'ios' ? 'datetime' : 'date'
        );
    }

    // add new time to our list
    function addOption(date) {

        // meeting should be after deadline
        if (date <= new Date(details.respondBy)) {

            Alert.alert(
                'Error',
                'Meeting time must be after response deadline.'
            );

            return;
        }

        const start = date.toISOString();

        // check if user added same time before
        if (options.some(option => option.start === start)) {

            Alert.alert('Error', 'This time already exists.');

            return;
        }

        // get end time using event duration
        const end = new Date(
            date.getTime() + details.duration * 60000
        );

        // add new option without removing old ones
        setOptions(old => [
            ...old,
            {
                start: start,
                end: end.toISOString()
            }
        ]);
    }

    // when user select date or time
    function handleDateChange(event, date) {

        // user close picker without select
        if (event.type === 'dismissed' || !date) {
            setPicker(null);
            return;
        }

        setSelectedDate(date);

        // for android first date then time
        if (Platform.OS === 'android') {

            if (picker === 'date') {
                setPicker('time');
            } else {
                setPicker(null);
                addOption(date);
            }
        }
    }

    // remove selected option from list
    function removeOption(index) {

        setOptions(
            options.filter((item, i) => i !== index)
        );
    }

    // save event and times in supabase
    async function handleCreate() {

        if (loading) {
            return;
        }

        // we need minimum two options
        if (options.length < 2) {

            Alert.alert(
                'Error',
                'Please add at least two time options.'
            );

            return;
        }

        setLoading(true);

        try {

            // call function from event service
            const result = await createEvent(details, options);

            // show error if database have problem
            if (result.error) {
                Alert.alert('Error', result.error.message);
                return;
            }

            // go to page for sharing code
            // remove create pages from navigation
            navigation.reset({
                index: 1,
                routes: [
                    { name: 'Home' },
                    {
                        name: 'ShareEventCode',
                        params: { event: result.data }
                    }
                ]
            });

        } catch (error) {

            Alert.alert('Error', 'Something went wrong.');

        } finally {

            // stop loading after request finish
            setLoading(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>

            {/* page title and back button */}
            <View style={styles.header}>

                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Time options
                </Text>

            </View>

            <ScrollView contentContainerStyle={styles.content}>

                <Text style={styles.step}>
                    Step 2 of 2 · Propose when you could meet
                </Text>

                <Text style={styles.subtitle}>
                    Add at least two options. Everyone marks
                    which ones work for them.
                </Text>

                {/* loop on all times and show cards */}
                {options.map((option, index) => {

                    // change string to date
                    const start = new Date(option.start);
                    const end = new Date(option.end);

                    return (
                        <View
                            key={option.start}
                            style={styles.card}
                        >

                            {/* small box for day and date */}
                            <View style={styles.dateBox}>

                                <Text style={styles.day}>
                                    {start.toLocaleDateString(
                                        'en-US',
                                        { weekday: 'short' }
                                    ).toUpperCase()}
                                </Text>

                                <Text style={styles.dayNumber}>
                                    {start.getDate()}
                                </Text>

                            </View>

                            {/* show start and end time */}
                            <View style={styles.timeInfo}>

                                <Text style={styles.dateTitle}>
                                    {start.toLocaleDateString(
                                        'en-US',
                                        {
                                            weekday: 'short',
                                            month: 'short',
                                            day: 'numeric'
                                        }
                                    )}
                                </Text>

                                <Text style={styles.timeText}>
                                    {start.toLocaleTimeString(
                                        'en-US',
                                        {
                                            hour: 'numeric',
                                            minute: '2-digit'
                                        }
                                    )}
                                    {' – '}
                                    {end.toLocaleTimeString(
                                        'en-US',
                                        {
                                            hour: 'numeric',
                                            minute: '2-digit'
                                        }
                                    )}
                                </Text>

                            </View>

                            {/* delete this time */}
                            <TouchableOpacity
                                onPress={() => removeOption(index)}
                            >
                                <Ionicons
                                    name="close"
                                    size={20}
                                    color={colors.textSecondary}
                                />
                            </TouchableOpacity>

                        </View>
                    );
                })}

                {/* button to add more times */}
                <TouchableOpacity
                    style={styles.outlineButton}
                    onPress={openPicker}
                >
                    <Text style={styles.outlineText}>
                        Add time option
                    </Text>
                </TouchableOpacity>

                {/* show picker if its open */}
                {picker && (
                    <View>

                        <DateTimePicker
                            value={selectedDate}
                            mode={picker}
                            minimumDate={
                                new Date(details.respondBy)
                            }
                            onChange={handleDateChange}
                        />

                        {/* ios need button for adding time */}
                        {Platform.OS === 'ios' && (

                            <TouchableOpacity
                                style={styles.outlineButton}
                                onPress={() => {
                                    addOption(selectedDate);
                                    setPicker(null);
                                }}
                            >
                                <Text style={styles.outlineText}>
                                    Add selected time
                                </Text>
                            </TouchableOpacity>

                        )}

                    </View>
                )}

            </ScrollView>

            {/* save button at bottom */}
            <TouchableOpacity
                style={[
                    styles.button,
                    loading && { opacity: 0.6 }
                ]}
                onPress={handleCreate}
                disabled={loading}
            >

                {/* show loading instead of text */}
                {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text style={styles.buttonText}>
                        Create event & get code
                    </Text>
                )}

            </TouchableOpacity>

        </SafeAreaView>
    );
}

// styles for time options page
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
        backgroundColor: '#FFFFFF'
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textPrimary
    },

    content: {
        padding: 24
    },

    step: {
        color: colors.primary,
        fontSize: 13,
        marginBottom: 10
    },

    subtitle: {
        color: colors.textSecondary,
        fontSize: 13,
        marginBottom: 20
    },

    // white card for each time
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: colors.divider,
        borderRadius: 10,
        padding: 12,
        marginBottom: 10,
        gap: 12
    },

    dateBox: {
        width: 50,
        height: 55,
        backgroundColor: '#EEEDFC',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center'
    },

    day: {
        color: colors.primary,
        fontSize: 11
    },

    dayNumber: {
        color: colors.primary,
        fontSize: 20,
        fontWeight: '600'
    },

    timeInfo: {
        flex: 1
    },

    dateTitle: {
        color: colors.textPrimary,
        fontWeight: '600',
        fontSize: 14
    },

    timeText: {
        color: colors.textSecondary,
        fontSize: 12,
        marginTop: 5
    },

    // button with only purple border
    outlineButton: {
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: 8,
        padding: 14,
        alignItems: 'center',
        marginTop: 8
    },

    outlineText: {
        color: colors.primary,
        fontWeight: '500'
    },

    button: {
        backgroundColor: colors.primary,
        margin: 24,
        borderRadius: 10,
        padding: 16,
        alignItems: 'center'
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: '600'
    }

});