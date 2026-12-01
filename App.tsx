import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RecoilRoot } from 'recoil';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import MenuScreen from './screens/MenuScreen';
import CartScreen from './screens/CartScreen';
import ConfirmOrderScreen from './screens/ConfirmOrderScreen';
import OrderStatusScreen from './screens/OrderStatusScreen';
import ProfileScreen from './screens/ProfileScreen';
import BottomTabNavigator from './navigation/BottomTabNavigator';
import GlobalCountdownManager from './components/GlobalCountdownManager';
import { RootStackParamList } from './types/navigation';
import { LogBox } from 'react-native';

const Stack = createNativeStackNavigator<RootStackParamList>();
LogBox.ignoreLogs(['[Reanimated] Reduced motion setting is enabled on this device.']);

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <RecoilRoot>
        <GlobalCountdownManager />
        <NavigationContainer>
          <Stack.Navigator initialRouteName="MainTabs">
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Menu" component={MenuScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Cart" component={CartScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ConfirmOrder" component={ConfirmOrderScreen} />
            <Stack.Screen name="OrderStatus" component={OrderStatusScreen} options={{ headerShown: false }}/>
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="MainTabs" component={BottomTabNavigator} options={{ headerShown: false }} />
          </Stack.Navigator>
        </NavigationContainer>
      </RecoilRoot>
    </GestureHandlerRootView>
  );
}
