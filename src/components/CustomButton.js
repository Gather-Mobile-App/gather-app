// Import React
import React from 'react';

// Import components
import {
    Pressable,
    Text,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

// Import app colors
import colors from '../theme/colors';

// Button component for our app
export default function CustomButton({
                                         title,
                                         onPress,
                                         loading = false
                                     }) {

    return (
        <Pressable
            style={[
                styles.button,
                loading && styles.disabledButton
            ]}
            onPress={onPress}
            disabled={loading}
        >

            {/* Show loading when request is running */}
            {loading ? (
                <ActivityIndicator color={colors.white} />
            ) : (
                <Text style={styles.buttonText}>
                    {title}
                </Text>
            )}

        </Pressable>
    );
}

// Button styles
const styles = StyleSheet.create({

    // Main button style
    button: {
        height: 54,
        backgroundColor: colors.primary,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    // Text inside button
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600'
    },

    // Change opacity when loading
    disabledButton: {
        opacity: 0.6
    }

});