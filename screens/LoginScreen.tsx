import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { app } from '../firebaseConfig';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Login'>>();
  const fromLogout = route.params?.fromLogout === true;

  const auth = getAuth(app);

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);

      // Reset to MainTabs after successful login
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (error: any) {
      console.log(error);
      
      // Handle specific Firebase authentication errors
      if (error.code === 'auth/invalid-email') {
        Alert.alert('Login failed', 'The email address is not valid.');
      } else if (error.code === 'auth/user-not-found') {
        Alert.alert('Login failed', 'No user found with this email.');
      } else if (error.code === 'auth/wrong-password') {
        Alert.alert('Login failed', 'Incorrect password.');
      } else if (error.code === 'auth/missing-password') {
        Alert.alert('Login failed', 'Password is required.');
      } else {
        Alert.alert('Login failed', 'An error occurred. Please try again.');
      }
    }
  };

  const handleGoBack = () => {
    // Navigate to MainTabs directly (instead of goBack) to avoid empty stack issue
    navigation.navigate('MainTabs');
  };

  return (
    <View style={styles.container}>
      {/* Show back button only if NOT coming from logout */}
      {!fromLogout && (
        <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
      )}

      <Text style={styles.logo}>HUNGGO</Text>
      <Text style={styles.header}>LOG-IN</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.submitButton} onPress={handleLogin}>
        <Text style={styles.submitText}>SUBMIT</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
        <Text style={styles.registerLink}>
          Doesn’t have an account? <Text style={styles.underline}>Register.</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 100,
    paddingHorizontal: 30,
    backgroundColor: 'white',
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    padding: 10,
  },
  logo: {
    color: '#EA4335',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  input: {
    borderWidth: 0,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#f2f2f2',
    fontSize: 16,
    marginBottom: 16,
  },
  submitButton: {
    backgroundColor: '#2E7D32',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  submitText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  registerLink: {
    color: '#EA4335',
    textAlign: 'center',
    fontSize: 14,
  },
  underline: {
    textDecorationLine: 'underline',
  },
});
