// src/navigation/RootNavigator.jsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography } from '../theme';
import { ChatTabIcon, ExploreTabIcon, ProfileTabIcon } from '../components/common';

// Auth screens
import SplashScreen        from '../screens/auth/SplashScreen';
import OnboardingScreen    from '../screens/auth/OnboardingScreen';
import OTPVerifyScreen     from '../screens/auth/OTPVerifyScreen';
import ProfileSetupScreen  from '../screens/auth/ProfileSetupScreen';

// Main screens
import ChatsListScreen     from '../screens/chats/ChatsListScreen';
import GroupChatScreen     from '../screens/chats/GroupChatScreen';
import ExploreScreen       from '../screens/explore/ExploreScreen';
import ProfileScreen       from '../screens/profile/ProfileScreen';
import EditProfileScreen   from '../screens/profile/EditProfileScreen';

// Group creation
import CreateGroupStep1    from '../screens/group/CreateGroupStep1';
import CreateGroupStep2    from '../screens/group/CreateGroupStep2';

// Quiz
import QuizScreen          from '../screens/quiz/QuizScreen';

// Capture War
import CaptureWarScreen        from '../screens/capture/CaptureWarScreen';
import StartCaptureWarScreen   from '../screens/capture/StartCaptureWarScreen';
import UploadPhaseScreen       from '../screens/capture/UploadPhaseScreen';
import VotingPhaseScreen       from '../screens/capture/VotingPhaseScreen';
import WarResultsScreen        from '../screens/capture/WarResultsScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ─── Tab Navigator (3 tabs only) ─────────────────────────────────────────────
function MainTabs() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 12);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'rgba(245,242,234,0.97)',
          borderTopColor: 'rgba(32,33,30,0.08)',
          borderTopWidth: 1,
          height: 64 + bottomPad,
          paddingBottom: bottomPad + 8,
          paddingTop: 10,
        },
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: 'rgba(32,33,30,0.35)',
        tabBarIcon: ({ focused }) => {
          const color = focused ? colors.ink : 'rgba(32,33,30,0.35)';
          const Icons = { Chats: ChatTabIcon, Explore: ExploreTabIcon, Profile: ProfileTabIcon };
          const Icon = Icons[route.name];
          return <Icon size={22} color={color} />;
        },
        tabBarLabel: ({ color }) => (
          <Text style={{
            fontSize: 10.5,
            fontWeight: '600',
            color,
            fontFamily: typography.body,
          }}>
            {route.name}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Chats"   component={ChatsListScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// ─── Root Stack ───────────────────────────────────────────────────────────────
export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false, animation: 'fade' }}
      >
        {/* Auth flow */}
        <Stack.Screen name="Splash"        component={SplashScreen} />
        <Stack.Screen name="Onboarding"    component={OnboardingScreen} />
        <Stack.Screen name="OTPVerify"     component={OTPVerifyScreen} />
        <Stack.Screen name="ProfileSetup"  component={ProfileSetupScreen} />

        {/* Main app */}
        <Stack.Screen name="Main"          component={MainTabs} />

        {/* Profile */}
        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
          options={{ animation: 'slide_from_right' }}
        />

        {/* Modals / sub-screens pushed on top of tabs */}
        <Stack.Screen
          name="GroupChat"
          component={GroupChatScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="CreateGroup1"
          component={CreateGroupStep1}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="CreateGroup2"
          component={CreateGroupStep2}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Quiz"
          component={QuizScreen}
          options={{ animation: 'slide_from_right' }}
        />

        {/* Capture War screens */}
        <Stack.Screen name="CaptureWar"      component={CaptureWarScreen}      options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="StartCaptureWar" component={StartCaptureWarScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="CaptureUpload"   component={UploadPhaseScreen}     options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="CaptureVoting"   component={VotingPhaseScreen}     options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="CaptureResults"  component={WarResultsScreen}      options={{ animation: 'slide_from_right' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
