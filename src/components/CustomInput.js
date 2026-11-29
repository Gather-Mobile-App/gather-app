// Import React
import React from 'react';

// Import components we need
import {
    View,
    Text,
    TextInput,
    StyleSheet
} from 'react-native';

// Import app colors
import colors from '../theme/colors';

// Input component for our forms
export default function CustomInput({
                                        label,
                                        placeholder,
                                        value,
                                        onChangeText,
                                        secureTextEntry = false,
                                        keyboardType = 'default'
                                    }) {

    return (
        <View style={styles.container}>

            {/* Input label */}
            <Text style={styles.label}>
                {label}
            </Text>

            {/* Get input from user */}
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={colors.textSecondary}
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType}
                autoCapitalize="none"
                autoCorrect={false}
            />

        </View>
    );
}

// Styles for input
const styles = StyleSheet.create({

    // Space between inputs
    container: {
        marginBottom: 18
    },

    // Text above input
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.textPrimary,
        marginBottom: 8
    },

    // Input box style
    input: {
        height: 54,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        paddingHorizontal: 16,
        fontSize: 15,
        color: colors.textPrimary,
        backgroundColor: colors.white
    }

});