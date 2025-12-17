import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { SuggestedMatchesScreen } from '../screens/SuggestedMatchesScreen';
import { RoommateSearchScreen } from '../screens/RoommateSearchScreen';
import { MatchDetailScreen } from '../screens/MatchDetailScreen';
import { ListingSearchScreen } from '../screens/ListingSearchScreen';
import { ListingDetailScreen } from '../screens/ListingDetailScreen';
import ConversationsScreen from '../screens/ConversationsScreen';
import ChatScreen from '../screens/ChatScreen';
import ReportScreen from '../screens/ReportScreen';
import CreateListingScreen from '../screens/CreateListingScreen';
import MyProfileScreen from '../screens/MyProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { MainStackParamList, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createStackNavigator<MainStackParamList>();
const RootStack = createStackNavigator<MainStackParamList>();

interface MainNavigatorProps {
  onLogout: () => void;
}

// Stack navigator for Home tab (includes suggested matches and search)
const HomeStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="SuggestedMatches"
        component={SuggestedMatchesScreen}
      />
      <Stack.Screen
        name="RoommateSearch"
        component={RoommateSearchScreen}
      />
      <Stack.Screen
        name="MatchDetail"
        component={MatchDetailScreen}
        options={{
          headerShown: true,
          title: 'Profile',
        }}
      />
    </Stack.Navigator>
  );
};

// Stack navigator for Search tab (includes listing search and detail)
const SearchStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="ListingSearch"
        component={ListingSearchScreen}
      />
      <Stack.Screen
        name="ListingDetail"
        component={ListingDetailScreen}
        options={{
          headerShown: true,
          title: 'Listing Details',
        }}
      />
    </Stack.Navigator>
  );
};

// Stack navigator for Messages tab (includes conversations and chat)
const MessagesStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Conversations"
        component={ConversationsScreen}
        options={{
          title: 'Messages',
        }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={({ route }) => ({
          title: route.params.otherUserName,
        })}
      />
    </Stack.Navigator>
  );
};

// Stack navigator for Profile tab
const ProfileStack = ({ onLogout }: { onLogout: () => void }) => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MyProfile"
        options={{
          title: 'Profile',
        }}
      >
        {(props) => <MyProfileScreen {...props} onLogout={onLogout} />}
      </Stack.Screen>
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          title: 'Edit Profile',
        }}
      />
      <Stack.Screen
        name="Settings"
        options={{
          title: 'Settings',
        }}
      >
        {(props) => <SettingsScreen {...props} onLogout={onLogout} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

// Main tab navigator
const TabNavigator = ({ onLogout }: { onLogout: () => void }) => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#4A90E2',
        tabBarInactiveTintColor: '#6C757D',
        tabBarStyle: {
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarLabel: 'Matches',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24 }}>👥</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchStack}
        options={{
          tabBarLabel: 'Apartments',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24 }}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesStack}
        options={{
          tabBarLabel: 'Messages',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24 }}>💬</Text>
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Profile"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24 }}>👤</Text>
          ),
        }}
      >
        {() => <ProfileStack onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

// Root navigator with modal screens
export const MainNavigator = ({ onLogout }: MainNavigatorProps) => {
  return (
    <RootStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <RootStack.Screen name="Main">
        {() => <TabNavigator onLogout={onLogout} />}
      </RootStack.Screen>
      <RootStack.Screen
        name="Report"
        component={ReportScreen}
        options={{
          presentation: 'modal',
          headerShown: true,
          title: 'Report',
        }}
      />
      <RootStack.Screen
        name="CreateListing"
        component={CreateListingScreen}
        options={{
          presentation: 'modal',
          headerShown: true,
          title: 'Create Listing',
        }}
      />
    </RootStack.Navigator>
  );
};
