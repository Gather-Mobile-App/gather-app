// Import React
import React from 'react';

// Import components
import {
    View,
    Text,
    Pressable,
    StyleSheet
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

// Import colors
import colors from '../theme/colors';

export default function EventCodeScreen({ navigation }) {

    return (
        <SafeAreaView style={styles.container}>

            {/* Temporary text for event code page */}
            <Text style={styles.title}>
                Join with an event code
            </Text>

            {/* Go back to welcome page */}
            <Pressable onPress={() => navigation.goBack()}>
                <Text style={styles.link}>Go back</Text>
            </Pressable>

        </SafeAreaView>
    );
}

// Page styles
const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center'
    },

    title: {
        fontSize: 22,
        color: colors.textPrimary,
        marginBottom: 20
    },

    link: {
        color: colors.primary
    }

});