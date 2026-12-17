import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CheckSquare, House, Lightbulb, Mic2, UserRound, Video } from 'lucide-react-native';
import HomeScreen from '../screens/HomeScreen';
import TasksScreen from '../screens/TasksScreen';
import InsightsScreen from '../screens/InsightsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import VoiceAssistantScreen from '../screens/VoiceAssistantScreen';
import MeetingAssistantScreen from '../screens/MeetingAssistantScreen';
import CalendarScreen from '../screens/CalendarScreen';
import TaskFormScreen from '../screens/TaskFormScreen';
import NotificationCenterScreen from '../screens/NotificationCenterScreen';
import { colors, radii } from '../constants/theme';

const Tab = createBottomTabNavigator();
const tabIcons = { Home: House, Tasks: CheckSquare, Voice: Mic2, Meetings: Video, Insights: Lightbulb, Profile: UserRound };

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
          tabBarLabelStyle: { fontSize: 9, fontWeight: '600', marginTop: 1, marginBottom: 4 },
          tabBarIcon: ({ color, focused }) => Icon ? <Icon color={color} size={19} strokeWidth={focused ? 2.4 : 1.8} /> : null,
          tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, borderTopWidth: 1, height: 66, paddingTop: 9, paddingBottom: 8, elevation: 0 },
          tabBarItemStyle: { borderRadius: radii.md },
        };
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Voice" component={VoiceAssistantScreen} />
      <Tab.Screen name="Meetings" component={MeetingAssistantScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="VoiceAssistant" component={VoiceAssistantScreen} options={{ tabBarButton: () => null, tabBarStyle: { display: 'none' } }} />
      <Tab.Screen name="TaskForm" component={TaskFormScreen} options={{ tabBarButton: () => null, tabBarStyle: { display: 'none' } }} />
      <Tab.Screen name="Calendar" component={CalendarScreen} options={{ tabBarButton: () => null }} />
      <Tab.Screen name="Notifications" component={NotificationCenterScreen} options={{ tabBarButton: () => null, tabBarStyle: { display: 'none' } }} />
    </Tab.Navigator>
  );
}
