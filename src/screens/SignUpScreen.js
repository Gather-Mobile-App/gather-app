// Import React and useState
import React, { useState } from 'react';

// Import components
import {
    View,
    Text,
    Pressable,
    ScrollView,
    StyleSheet,
    StatusBar,
    Alert
} from 'react-native';

// Import safe area
import { SafeAreaView } from 'react-native-safe-area-context';

// Import icons
import { Ionicons } from '@expo/vector-icons';

// Import our components
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

// Import register function
import { registerUser } from '../services/authService';

// Import app colors
import colors from '../theme/colors';

export default function SignUpScreen({ navigation }) {

    // States for user information
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // States for loading and error
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Run when user click signup
    async function handleSignUp() {

        // Clear old error
        setError('');

        // Check if all inputs are filled
        if (
            !name.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            setError('Please fill all fields.');
            return;
        }

        // Check password length
        if (password.length < 6) {
            setError('Password must have at least 6 characters.');
            return;
        }

        // Check if passwords are same
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        // Start loading
        setLoading(true);

        try {

            // Send user information to Supabase
            const result = await registerUser(
                name,
                email,
                password
            );

            // Check if signup has error
            if (result.error) {
                setError(result.error.message);
                return;
            }


            // Go to home after signup
            if (result.data.session) {

                navigation.reset({
                    index: 0,
                    routes: [{ name: 'Home' }]
                });

            } else {

                // Ask user to check email
                Alert.alert(
                    'Check your email',
                    'Please check your email for a confirmation link.',
                    [
                        {
                            text: 'OK',
                            onPress: () =>
                                navigation.replace('Login')
                        }
                    ]
                );

            }

        } catch (err) {

            // Show error message
            setError('Something went wrong. Please try again.');

        } finally {

            // Stop loading
            setLoading(false);

        }
    }

    return (
        <SafeAreaView style={styles.container}>

            <StatusBar barStyle="dark-content" />

            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >

                {/* Back button */}
                <Pressable
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons
                        name="arrow-back"
                        size={24}
                        color={colors.textPrimary}
                    />
                </Pressable>

                {/* Page title */}
                <Text style={styles.title}>
                    Create an account
                </Text>

                {/* Small text under title */}
                <Text style={styles.subtitle}>
                    Get started with GATHER.
                </Text>

                {/* Login and signup tabs */}
                <View style={styles.tabs}>

                    <Pressable
                        style={styles.tab}
                        onPress={() => navigation.replace('Login')}
                    >
                        <Text style={styles.tabText}>
                            Log in
                        </Text>
                    </Pressable>

                    <View style={styles.activeTab}>
                        <Text style={styles.activeTabText}>
                            Sign up
                        </Text>
                    </View>

                </View>

                {/* Full name input */}
                <CustomInput
                    label="Full name"
                    placeholder="Enter your full name"
                    value={name}
                    onChangeText={setName}
                />

                {/* Email input */}
                <CustomInput
                    label="Email"
                    placeholder="Enter your email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                />

                {/* Password input */}
                <CustomInput
                    label="Password"
                    placeholder="Create a password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={true}
                />

                {/* Confirm password input */}
                <CustomInput
                    label="Confirm password"
                    placeholder="Enter password again"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={true}
                />

                {/* Show error message */}
                {error !== '' && (
                    <Text style={styles.error}>
                        {error}
                    </Text>
                )}

                {/* Create account button */}
                <CustomButton
                    title="Create account"
                    onPress={handleSignUp}
                    loading={loading}
                />

                {/* Link to login page */}
                <View style={styles.footer}>

                    <Text style={styles.footerText}>
                        Already have an account?
                    </Text>

                    <Pressable
                        onPress={() => navigation.replace('Login')}
                    >
                        <Text style={styles.link}>
                            Log in
                        </Text>
                    </Pressable>

                </View>

            </ScrollView>

        </SafeAreaView>
    );
}

// Styles for signup page
const styles = StyleSheet.create({

    // Main page background
    container: {
        flex: 1,
        backgroundColor: colors.background
    },

    // Space inside page
    content: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 24
    },

    // Back button
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        marginBottom: 28
    },

    // Main title
    title: {
        fontSize: 30,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 8
    },

    // Small text under title
    subtitle: {
        fontSize: 15,
        color: colors.textSecondary,
        marginBottom: 28
    },

    // Container for tabs
    tabs: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderRadius: 10,
        padding: 4,
        marginBottom: 28
    },

    // Selected tab
    activeTab: {
        flex: 1,
        backgroundColor: colors.primary,
        borderRadius: 8,
        alignItems: 'center',
        paddingVertical: 12
    },

    // Not selected tab
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12
    },

    // Selected tab text
    activeTabText: {
        color: colors.white,
        fontWeight: '600'
    },

    // Other tab text
    tabText: {
        color: colors.textSecondary,
        fontWeight: '500'
    },

    // Error message
    error: {
        color: colors.error,
        fontSize: 13,
        marginBottom: 16
    },

    // Bottom text container
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: 24,
        gap: 5
    },

    // Bottom text
    footerText: {
        color: colors.textSecondary,
        fontSize: 14
    },

    // Login link
    link: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '600'
    }

});