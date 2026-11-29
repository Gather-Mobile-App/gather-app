// Import React and hooks
import React, { useEffect, useRef } from 'react';

// Import components
import {
    View,
    Text,
    Image,
    StyleSheet,
    Animated,
    StatusBar
} from 'react-native';

// Import session function
import { getSession } from '../services/authService';

// Import app colors
import colors from '../theme/colors';

export default function SplashScreen({ navigation }) {

    // Start opacity from 0
    const fade = useRef(new Animated.Value(0)).current;

    useEffect(() => {

        // Show logo slowly
        Animated.timing(fade, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true
        }).start();

        // Check session after splash animation
        const timer = setTimeout(() => {
            checkSession();
        }, 2500);

        // Clear timer when page close
        return () => clearTimeout(timer);

    }, []);

    // Check if user already logged in
    async function checkSession() {

        try {

            // Get saved session
            const result = await getSession();

            // Go to home if session exists
            if (!result.error && result.data.session) {
                navigation.replace('Home');
            } else {
                navigation.replace('Welcome');
            }

        } catch (err) {

            // Go to welcome if something wrong
            navigation.replace('Welcome');

        }
    }

    return (
        <View style={styles.container}>

            <StatusBar barStyle="light-content" />

            {/* Container for animation */}
            <Animated.View
                style={[styles.content, { opacity: fade }]}
            >

                {/* Show white logo */}
                <Image
                    source={require('../../assets/images/logo-white.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />

                {/* App name */}
                <Text style={styles.title}>
                    GATHER
                </Text>

                {/* Small text under name */}
                <Text style={styles.subtitle}>
                    Make time for each other.
                </Text>

            </Animated.View>

        </View>
    );
}

// Styles for splash page
const styles = StyleSheet.create({

    // Purple background
    container: {
        flex: 1,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center'
    },

    // Put everything in center
    content: {
        alignItems: 'center'
    },

    // Big logo size
    logo: {
        width: 180,
        height: 180,
        marginBottom: 24
    },

    // App name style
    title: {
        fontSize: 40,
        fontWeight: '700',
        letterSpacing: 4,
        color: colors.white,
        marginBottom: 16
    },

    // Small text style
    subtitle: {
        fontSize: 16,
        color: colors.white,
        opacity: 0.85,
        textAlign: 'center'
    }

});