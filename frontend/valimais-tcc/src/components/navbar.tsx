import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { COLORS } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Route = '/home' | '/dashboard' | '/receitas' | '/lista' | '/despensa';

interface NavItem {
  label: string;
  route: Route;
  iconName: string;
  isCenter?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', route: '/home', iconName: 'home' },
  { label: 'Dashboard', route: '/dashboard', iconName: 'view-dashboard' },
  { label: 'Receitas', route: '/receitas', iconName: 'silverware-fork-knife', isCenter: true },
  { label: 'Lista', route: '/lista', iconName: 'cart' },
  { label: 'Despensa', route: '/despensa', iconName: 'fridge' },
];

const BAR_HEIGHT = 72;
const CAM_SIZE = 50;

export function NavBar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.wrapper}>

      <TouchableOpacity
        style={styles.cameraButton}
        onPress={() => router.push('/scanner')}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons name="camera" size={26} color={COLORS.green} />
      </TouchableOpacity>

      <View style={styles.bar}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.route;
          const iconColor = isActive ? COLORS.white : 'rgba(255,255,255,0.6)';

          if (item.isCenter) {

            return (
              <TouchableOpacity
                key={item.route}
                style={[styles.navItem, styles.centerItem]}
                onPress={() => router.push(item.route)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name={item.iconName as any} size={20} color={iconColor} />
                <Text style={[styles.label, isActive && styles.labelActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              key={item.route}
              style={styles.navItem}
              onPress={() => router.push(item.route)}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name={item.iconName as any} size={22} color={iconColor} />
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    overflow: 'visible',
  },

  cameraButton: {
    position: 'absolute',
    top: -(CAM_SIZE / 2),
    alignSelf: 'center',
    zIndex: 20,
    width: CAM_SIZE,
    height: CAM_SIZE,
    borderRadius: CAM_SIZE / 2,
    backgroundColor: COLORS.white,
    borderWidth: 2.5,
    borderColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 10,
  },

  bar: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },

  navItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },


  centerItem: {
    justifyContent: 'flex-end',
    paddingBottom: 6,
  },

  label: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.65)',
  },
  labelActive: {
    color: COLORS.white,
    fontFamily: 'Roboto_700Bold',
  },
});
