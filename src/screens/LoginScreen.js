// Import React and useState
import React, { useState } from 'react';

// Import React Native components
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

// Import login function
import { loginUser } from '../services/authService';

// Import colors
import colors from '../theme/colors';

export default function LoginScreen({ navigation }) {

    // States for user inputs
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // States for loading and error
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Run when user click login
    async function handleLogin() {

        // Clear old error
        setError('');

        // Check if inputs are empty
        if (!email.trim() || !password) {
            setError('Please enter your email and password.');
            return;
        }

        // Start loading
        setLoading(true);

        try {

            // Send login request to Supabase
            const result = await loginUser(email, password);

            // Check if login has error
            if (result.error) {
                setError(result.error.message);
                return;
            }


            // Go to home after login
            if (result.data.session) {

                navigation.reset({
                    index: 0,
                    routes: [{ name: 'Home' }]
                });

            }

        } catch (err) {

            // Show error if something goes wrong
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
                    Welcome back
                </Text>

                {/* Text under title */}
                <Text style={styles.subtitle}>
                    Log in to your GATHER account.
                </Text>

                {/* Login and signup tabs */}
                <View style={styles.tabs}>

                    <View style={styles.activeTab}>
                        <Text style={styles.activeTabText}>
                            Log in
                        </Text>
                    </View>

                    <Pressable
                        style={styles.tab}
                        onPress={() => navigation.replace('SignUp')}
                    >
                        <Text style={styles.tabText}>
                            Sign up
                        </Text>
                    </Pressable>

                </View>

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
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={true}
                />

                {/* Show error if we have one */}
                {error !== '' && (
                    <Text style={styles.error}>
                        {error}
                    </Text>
                )}

                {/* Login button */}
                <CustomButton
                    title="Log in"
                    onPress={handleLogin}
                    loading={loading}
                />

                {/* Link to signup page */}
                <View style={styles.footer}>

                    <Text style={styles.footerText}>
                        Don't have an account?
                    </Text>

                    <Pressable
                        onPress={() => navigation.replace('SignUp')}
                    >
                        <Text style={styles.link}>
                            Sign up
                        </Text>
                    </Pressable>

                </View>

            </ScrollView>

        </SafeAreaView>
    );
}

// Styles for login page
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

    // Back button style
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

    // Error message style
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

    // Signup link
    link: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '600'
    }

});