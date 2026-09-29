import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, getCategoryIcon } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';
import { MenuCard } from '@/components/menu-card';
import { StatCard } from '@/components/stat-card';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// dados mockados para o frontend
const PRODUTOS_EXP = [
    { id: 'h1', name: 'Leite UHT Integral', date: '10/01/2026', category: 'Laticínios', imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&q=80' },
    { id: 'h2', name: 'Ovo 12 unid.', date: '10/01/2026', category: 'Mercearia', imageUrl: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=200&q=80' },
    { id: 'h3', name: 'Banana', date: '10/01/2026', category: 'Hortifrúti', imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&q=80' },
    { id: 'h4', name: 'Bolo de Chocolate', date: '10/01/2026', category: 'Mercearia', imageUrl: '' },
];

const DASH_STATUS = [
    { iconName: getCategoryIcon('Hortifrúti'), label: 'Hortifrutti', value: '12 itens' },
    { iconName: getCategoryIcon('Laticínios'), label: 'Laticínios', value: '5 itens' },
    { iconName: getCategoryIcon('Mercearia'), label: 'Mercearia', value: '28 itens' },
    { iconName: getCategoryIcon('Congelados'), label: 'Congelados', value: '10 itens' },
];

export default function HomeScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

            <Header userName="SeuNome" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.screenTitle}>Home</Text>

                {/* produtos próximos ao vencimento */}
                <View style={styles.expiringCard}>
                    <MaterialCommunityIcons
                        name="pin"
                        size={28}
                        color={COLORS.green}
                        style={styles.pin}
                    />
                    <Text style={styles.expiringTitle}>Produtos próximos ao vencimento</Text>
                    {PRODUTOS_EXP.map((product, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.expiringRow}
                            activeOpacity={0.75}
                            onPress={() => router.push({
                                pathname: '/produto-detalhe',
                                params: {
                                    id: product.id,
                                    name: product.name,
                                    category: product.category,
                                    quantity: '1',
                                    unit: 'unidade',
                                    validade: product.date,
                                    status: 'expira_breve',
                                    imageUrl: product.imageUrl ?? '',
                                },
                            })}
                        >
                            <Text style={styles.expiringName}>{product.name}</Text>
                            <Text style={styles.expiringDate}>{product.date}</Text>
                        </TouchableOpacity>
                    ))}
                    <TouchableOpacity style={styles.verMaisBtn} activeOpacity={0.8}>
                        <Text style={styles.verMaisText}>Ver mais</Text>
                    </TouchableOpacity>
                </View>

                {/* menu */}
                <View style={styles.actionGrid}>
                    <View style={styles.actionRow}>
                        <MenuCard
                            iconName="silverware-fork-knife"
                            title="Gerar Receita"
                            description="Veja receitas para os seus produtos em estoque"
                            onPress={() => router.push('/receitas')}
                            style={styles.actionCardHalf}
                        />
                        <MenuCard
                            iconName="clipboard-list"
                            title="Lista de Compras"
                            description="Veja e edite sua lista de compras"
                            onPress={() => router.push('/lista')}
                            style={styles.actionCardHalf}
                        />
                    </View>
                    <View style={styles.actionRow}>
                        <MenuCard
                            iconName="plus-circle"
                            title="Adicionar à despensa"
                            description="Cadastre novo item"
                            onPress={() => { }}
                            style={styles.actionCardHalf}
                        />
                        <MenuCard
                            iconName="fridge"
                            title="Minha Despensa"
                            description="Veja os produtos que você tem à sua disposição"
                            onPress={() => router.push('/despensa')}
                            style={styles.actionCardHalf}
                        />
                    </View>
                </View>

                {/* dash */}
                <View style={styles.dashboardCard}>
                    <View style={styles.dashboardHeader}>
                        <View style={styles.dashboardTitleRow}>
                            <MaterialCommunityIcons name="view-dashboard" size={22} color={COLORS.green} />
                            <Text style={styles.dashboardTitle}>Dashboard</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.verMaisBtn2}
                            onPress={() => router.push('/dashboard')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.verMaisText2}>Ver mais</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.dashboardBody}>
                        <View style={styles.totalBlock}>
                            <Text style={styles.totalLabel}>Itens na Despensa</Text>
                            <Text style={styles.totalNumber}>47</Text>
                            <Text style={styles.totalSub}>Total registrados</Text>
                        </View>

                        <View style={styles.statGrid}>
                            {DASH_STATUS.map((stat, index) => (
                                <StatCard
                                    key={index}
                                    iconName={stat.iconName}
                                    label={stat.label}
                                    value={stat.value}
                                    style={styles.statCardItem}
                                />
                            ))}
                        </View>
                    </View>
                </View>
            </ScrollView>

            <NavBar />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    screenTitle: {
        fontFamily: 'Roboto_700Bold',
        fontSize: 28,
        color: COLORS.black,
        marginTop: 8,
        marginBottom: 14,
    },

    expiringCard: {
        backgroundColor: COLORS.red,
        borderRadius: 14,
        padding: 16,
        paddingTop: 20,
        marginBottom: 16,
    },
    pin: {
        position: 'absolute',
        top: -15,
        transform: [{ rotate: '-30deg' }],
    },
    expiringTitle: {
        fontFamily: 'Roboto_700Bold',
        fontSize: 14,
        color: COLORS.white,
        marginBottom: 10,
    },
    expiringRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    expiringName: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 13,
        color: COLORS.white,
        flex: 1,
    },
    expiringDate: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 13,
        color: COLORS.white,
    },
    verMaisBtn: {
        alignSelf: 'flex-end',
        marginTop: 8,
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },
    verMaisText: {
        fontFamily: 'Roboto_700Bold',
        fontSize: 12,
        color: COLORS.white,
    },

    actionGrid: {
        gap: 10,
        marginBottom: 16,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 10,
    },
    actionCardHalf: {
        flex: 1,
    },

    dashboardCard: {
        backgroundColor: '#EEF7E8',
        borderRadius: 16,
        padding: 14,
        gap: 12,
        borderColor: '#D7E9C4',
        borderWidth: 0.5,
        height: 250,
    },
    dashboardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dashboardTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    dashboardTitle: {
        fontFamily: 'Roboto_700Bold',
        fontSize: 17,
        color: COLORS.black,
    },
    verMaisBtn2: {
        borderWidth: 1,
        borderColor: COLORS.green,
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 5,
    },
    verMaisText2: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 12,
        color: COLORS.green,
    },
    dashboardBody: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
    },
    totalBlock: {
        justifyContent: 'center',
        minWidth: 90,
        backgroundColor: '#d4e9c3ff',
        borderRadius: 12,
        padding: 10,
        height: "100%",
    },
    totalLabel: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 11,
        color: COLORS.textSecondary,
        marginBottom: 2,
    },
    totalNumber: {
        fontFamily: 'Roboto_700Bold',
        fontSize: 42,
        color: COLORS.green,
        lineHeight: 48,
    },
    totalSub: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 11,
        color: COLORS.textSecondary,
    },
    statGrid: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    statCardItem: {
        width: '47%',
    },
});
