
import { COLORS } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { View, Text, Image, TouchableOpacity, StyleSheet, StatusBar, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Cadastro } from '@/services/api';
import { salvarToken, salvarUsuario } from '@/services/storage';

export default function CadastroScreen() {
    const router = useRouter();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleCadastro() {
        if (!nome.trim() || !email.trim() || !senha.trim()) {
            Alert.alert('Atenção', 'Preencha todos os campos.');
            return;
        }

        setLoading(true);
        try {
            const data = await Cadastro(nome.trim(), email.trim(), senha);
            await salvarToken(data.token);
            await salvarUsuario(data.usuario);
            router.replace('/home');
        } catch (error: any) {
            Alert.alert('Erro', error.message || 'Não foi possível realizar o cadastro.');
        } finally {
            setLoading(false);
        }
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
                            Preencha os dados abaixo para começar a organizar sua despensa.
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

                    {/* link para login */}
                    <TouchableOpacity onPress={() => router.push('/login')} style={styles.loginLink}>
                        <Text style={styles.loginLinkText}>Já tem uma conta? <Text style={styles.loginLinkBold}>Entrar</Text></Text>
                    </TouchableOpacity>

                    {/* botão cadastrar */}
                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        activeOpacity={0.85}
                        onPress={handleCadastro}
                        disabled={loading}
                    >
                        {loading
                            ? <ActivityIndicator color={COLORS.white} />
                            : <Text style={styles.buttonText}>Cadastrar</Text>
                        }
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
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
        marginBottom: 16,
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
    loginLink: {
        alignSelf: 'center',
        marginBottom: 24,
    },
    loginLinkText: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 13,
        color: COLORS.textSecondary,
    },
    loginLinkBold: {
        fontFamily: 'Roboto_700Bold',
        color: COLORS.red,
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
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        fontFamily: 'Roboto_700Bold',
        fontSize: 18,
        color: COLORS.white,
        letterSpacing: 0.5,
    },
});
