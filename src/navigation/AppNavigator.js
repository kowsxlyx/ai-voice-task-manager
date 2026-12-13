import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CheckSquare, House, Lightbulb, UserRound } from 'lucide-react-native';
import HomeScreen from '../screens/HomeScreen';
import TasksScreen from '../screens/TasksScreen';
import InsightsScreen from '../screens/InsightsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { colors, radii } from '../constants/theme';

const Tab = createBottomTabNavigator();
const tabIcons = { Home: House, Tasks: CheckSquare, Insights: Lightbulb, Profile: UserRound };

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const Icon = tabIcons[route.name];
        return {
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginTop: 1, marginBottom: 4 },
          tabBarIcon: ({ color, focused }) => <Icon color={color} size={20} strokeWidth={focused ? 2.4 : 1.8} />,
          tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, borderTopWidth: 1, height: 66, paddingTop: 9, paddingBottom: 8, elevation: 0 },
          tabBarItemStyle: { borderRadius: radii.md },
        };
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
