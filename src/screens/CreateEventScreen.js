import React, { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    Platform
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

import colors from '../theme/colors';

export default function CreateEventScreen({ navigation }) {

    // here we keep values from inputs
    const [title, setTitle] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');

    // default duration is one hour
    const [hours, setHours] = useState(1);
    const [minutes, setMinutes] = useState(0);

    // set tomorrow for default deadline
    const [respondBy, setRespondBy] = useState(
        new Date(Date.now() + 86400000)
    );

    // for showing date or time picker
    const [picker, setPicker] = useState(null);

    // when user change date or time
    function handleDateChange(event, selectedDate) {

        // close picker if user cancel
        if (event.type === 'dismissed') {
            setPicker(null);
            return;
        }

        if (!selectedDate) {
            return;
        }

        setRespondBy(selectedDate);

        // android have separate picker for time
        if (Platform.OS === 'android') {

            if (picker === 'date') {
                setPicker('time');
            } else {
                setPicker(null);
            }
        }
    }

    // check inputs before go next page
    function handleNext() {

        // title cannot be empty
        if (!title.trim()) {
            Alert.alert('Error', 'Please enter event title.');
            return;
        }

        // change hours to minutes
        const duration = hours * 60 + minutes;

        if (duration === 0) {
            Alert.alert('Error', 'Please select duration.');
            return;
        }

        // deadline should not be in past
        if (respondBy <= new Date()) {
            Alert.alert('Error', 'Select a future deadline.');
            return;
        }

        // send all event info to next screen
        navigation.navigate('TimeOptions', {
            details: {
                title: title.trim(),
                location: location.trim(),
                description: description.trim(),
                duration: duration,
                respondBy: respondBy.toISOString()
            }
        });
    }

    return (
        <SafeAreaView style={styles.container}>

            {/* top part of page */}
            <View style={styles.header}>

                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Create event
                </Text>

            </View>

            {/* user can scroll if keyboard open */}
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >

                <Text style={styles.step}>
                    Step 1 of 2 · Event details
                </Text>

                {/* input for event name */}
                <Text style={styles.label}>
                    Event title
                </Text>

                <TextInput
                    style={styles.input}
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Group project meeting"
                />

                {/* location is not required */}
                <Text style={styles.label}>
                    Location (optional)
                </Text>

                <TextInput
                    style={styles.input}
                    value={location}
                    onChangeText={setLocation}
                    placeholder="Library, Room 110"
                />

                {/* user can write more about event */}
                <Text style={styles.label}>
                    Description (optional)
                </Text>

                <TextInput
                    style={[styles.input, styles.description]}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Plan the final presentation"
                    multiline
                />

                <Text style={styles.label}>
                    Duration
                </Text>

                {/* two boxes for hours and minutes */}
                <View style={styles.durationRow}>

                    {/* change hours */}
                    <View style={styles.counter}>

                        <TouchableOpacity
                            onPress={() =>
                                setHours(Math.max(0, hours - 1))
                            }
                        >
                            <Text style={styles.counterButton}>
                                −
                            </Text>
                        </TouchableOpacity>

                        <Text>{hours} h</Text>

                        <TouchableOpacity
                            onPress={() =>
                                setHours(Math.min(23, hours + 1))
                            }
                        >
                            <Text style={styles.counterButton}>
                                +
                            </Text>
                        </TouchableOpacity>

                    </View>

                    {/* change minutes by 15 */}
                    <View style={styles.counter}>

                        <TouchableOpacity
                            onPress={() =>
                                setMinutes(Math.max(0, minutes - 15))
                            }
                        >
                            <Text style={styles.counterButton}>
                                −
                            </Text>
                        </TouchableOpacity>

                        <Text>{minutes} min</Text>

                        <TouchableOpacity
                            onPress={() =>
                                setMinutes(Math.min(45, minutes + 15))
                            }
                        >
                            <Text style={styles.counterButton}>
                                +
                            </Text>
                        </TouchableOpacity>

                    </View>

                </View>

                <Text style={styles.label}>
                    Respond by
                </Text>

                {/* click here to select deadline */}
                <TouchableOpacity
                    style={styles.input}
                    onPress={() =>
                        setPicker(
                            Platform.OS === 'ios'
                                ? 'datetime'
                                : 'date'
                        )
                    }
                >

                    <Text style={styles.dateText}>
                        {respondBy.toLocaleString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit'
                        })}
                    </Text>

                </TouchableOpacity>

                {/* only show picker when user click */}
                {picker && (
                    <View>

                        <DateTimePicker
                            value={respondBy}
                            mode={picker}
                            onChange={handleDateChange}
                            minimumDate={new Date()}
                        />

                        {/* done button for ios */}
                        {Platform.OS === 'ios' && (
                            <TouchableOpacity
                                onPress={() => setPicker(null)}
                            >
                                <Text style={styles.step}>
                                    Done
                                </Text>
                            </TouchableOpacity>
                        )}

                    </View>
                )}

            </ScrollView>

            {/* button for next step */}
            <TouchableOpacity
                style={styles.button}
                onPress={handleNext}
            >
                <Text style={styles.buttonText}>
                    Next: add time options
                </Text>
            </TouchableOpacity>

        </SafeAreaView>
    );
}

// all styles for this page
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
        padding: 24
    },

    step: {
        color: colors.primary,
        fontSize: 13,
        marginBottom: 20
    },

    label: {
        fontSize: 12,
        color: colors.textSecondary,
        marginBottom: 6
    },

    // same style for all inputs
    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        padding: 14,
        fontSize: 14,
        color: colors.textPrimary,
        marginBottom: 18
    },

    description: {
        minHeight: 65,
        textAlignVertical: 'top'
    },

    durationRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20
    },

    counter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        padding: 12
    },

    counterButton: {
        color: colors.primary,
        fontSize: 22
    },

    dateText: {
        fontSize: 14,
        color: colors.textPrimary
    },

    // main button at bottom
    button: {
        backgroundColor: colors.primary,
        borderRadius: 10,
        margin: 24,
        padding: 16,
        alignItems: 'center'
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: '600'
    }

});