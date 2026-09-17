import { useFonts, Roboto_400Regular, Roboto_700Bold } from '@expo-google-fonts/roboto';
import { COLORS } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { View, Text, Image, TouchableOpacity, StyleSheet, StatusBar, ActivityIndicator, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

export default function CadastroScreen() {
    const router = useRouter();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const [fontsLoaded] = useFonts({
        Roboto_400Regular,
        Roboto_700Bold,
    });

    if (!fontsLoaded) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.green} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* logo */}
                    <Image
                        source={require('@/assets/images/logo2.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />

                    {/* titulo e subtitulo */}
                    <View style={styles.headerText}>
                        <Text style={styles.title}>Crie sua conta</Text>
                        <Text style={styles.subtitle}>
                            Lorem ipsum dolor sit amet consectetur. Enim facilisis
                        </Text>
                    </View>

                    {/* formulário */}
                    <View style={styles.form}>
                        {/* campo nome */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nome</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Seu nome"
                                placeholderTextColor="#AAAAAA"
                                value={nome}
                                onChangeText={setNome}
                                autoCapitalize="words"
                            />
                        </View>

                        {/* campo email */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Seu email"
                                placeholderTextColor="#AAAAAA"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        {/* campo senha */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Senha</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Sua senha"
                                placeholderTextColor="#AAAAAA"
                                value={senha}
                                onChangeText={setSenha}
                                secureTextEntry
                            />
                        </View>
                    </View>

                    {/* botão entrar */}
                    <TouchableOpacity
                        style={styles.button}
                        activeOpacity={0.85}
                        onPress={() => {
                            // navegar após cadastro
                        }}
                    >
                        <Text style={styles.buttonText}>Entrar</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flexGrow: 1,
        paddingHorizontal: 28,
        paddingTop: 24,
        paddingBottom: 32,
        justifyContent: 'space-between',
    },
    logo: {
        width: 260,
        height: 160,
        alignSelf: 'center',
        marginBottom: 5,
    },
    headerText: {
        marginBottom: 32,
    },
    title: {
        fontFamily: 'Roboto_700Bold',
        fontSize: 32,
        color: COLORS.black,
        marginBottom: 6,
    },
    subtitle: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 13,
        color: COLORS.textSecondary,
        lineHeight: 18,
    },
    form: {
        gap: 20,
        marginBottom: 40,
    },
    inputGroup: {
        gap: 6,
    },
    label: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 14,
        color: COLORS.black,
    },
    input: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 14,
        color: COLORS.black,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    button: {
        backgroundColor: COLORS.red,
        borderRadius: 30,
        paddingVertical: 16,
        alignItems: 'center',
        width: '100%',
        shadowColor: COLORS.red,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 6,
        marginTop: 'auto',
    },
    buttonText: {
        fontFamily: 'Roboto_700Bold',
        fontSize: 18,
        color: COLORS.white,
        letterSpacing: 0.5,
    },
});
