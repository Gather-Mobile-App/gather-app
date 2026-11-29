// Import React
import React from 'react';

// Import components we need
import {
    View,
    Text,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    StatusBar
} from 'react-native';

// Import safe area for phone screen
import { SafeAreaView } from 'react-native-safe-area-context';

// Import our app colors
import colors from '../theme/colors';

// Welcome page
export default function WelcomeScreen({ navigation }) {

    return (
        <SafeAreaView style={styles.container}>

            {/* Use dark text for status bar */}
            <StatusBar barStyle="dark-content" />

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* App logo and name */}
                <View style={styles.header}>

                    <Image
                        source={require('../../assets/images/logo-purple.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />

                    <Text style={styles.appName}>
                        GATHER
                    </Text>

                </View>

                {/* Welcome image */}
                <Image
                    source={require('../../assets/images/welcome-illustration.png')}
                    style={styles.illustration}
                    resizeMode="contain"
                />

                {/* Welcome text */}
                <View style={styles.textContainer}>

                    <Text style={styles.title}>
                        Make time for each other.
                    </Text>

                    <Text style={styles.description}>
                        Find the best time to get together,
                        without the back and forth.
                    </Text>

                </View>

                {/* Buttons for login and signup */}
                <View style={styles.buttons}>

                    {/* Go to signup page */}
                    <Pressable
                        style={styles.primaryButton}
                        onPress={() => navigation.navigate('SignUp')}
                    >
                        <Text style={styles.primaryButtonText}>
                            Create an account
                        </Text>
                    </Pressable>

                    {/* Go to login page */}
                    <Pressable
                        style={styles.secondaryButton}
                        onPress={() => navigation.navigate('Login')}
                    >
                        <Text style={styles.secondaryButtonText}>
                            Log in
                        </Text>
                    </Pressable>

                    {/* Go to event code page */}
                    <Pressable
                        style={styles.guestButton}
                        onPress={() => navigation.navigate('EventCode')}
                    >
                        <Text style={styles.guestButtonText}>
                            Join with an event code
                        </Text>
                    </Pressable>

                </View>

            </ScrollView>

        </SafeAreaView>
    );
}

// Styles for welcome page
const styles = StyleSheet.create({

    // Main background
    container: {
        flex: 1,
        backgroundColor: colors.background
    },

    // Space inside the page
    content: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 24,
        justifyContent: 'space-between'
    },

    // Put logo and name next to each other
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24
    },

    // Size of purple logo
    logo: {
        width: 38,
        height: 38,
        marginRight: 10
    },

    // App name style
    appName: {
        fontSize: 24,
        fontWeight: '700',
        letterSpacing: 2,
        color: colors.primary
    },

    // Main welcome image
    illustration: {
        width: '100%',
        height: 260,
        alignSelf: 'center'
    },

    // Container for welcome texts
    textContainer: {
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 32
    },

    // Main title
    title: {
        fontSize: 30,
        fontWeight: '700',
        color: colors.textPrimary,
        textAlign: 'center',
        marginBottom: 14
    },

    // Text under title
    description: {
        fontSize: 16,
        lineHeight: 24,
        color: colors.textSecondary,
        textAlign: 'center'
    },

    // Container for all buttons
    buttons: {
        width: '100%'
    },

    // Create account button
    primaryButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        height: 54,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12
    },

    // Text inside purple button
    primaryButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600'
    },

    // Login button with border
    secondaryButton: {
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: 12,
        height: 54,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12
    },

    // Login button text
    secondaryButtonText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: '600'
    },

    // Guest button
    guestButton: {
        alignItems: 'center',
        paddingVertical: 16
    },

    // Guest button text
    guestButtonText: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '500'
    }

});