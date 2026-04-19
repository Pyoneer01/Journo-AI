import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { signUpUser } from '@/services/authService';
import { Card, InputField, PrimaryButton, SecondaryButton } from '@/components/ui/primitives';
import { palette, spacing, typography } from '@/theme/tokens';

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert('Missing Info', 'Please complete all fields.');
      return;
    }

    setLoading(true);
    const { error } = await signUpUser(name, email, password);
    setLoading(false);

    if (error) {
      Alert.alert('Sign Up Failed', error.message);
      return;
    }

    Alert.alert('Account Created', 'Welcome to Journo AI.');
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBlob} />
      <View style={styles.bottomBlob} />
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.View entering={FadeInDown.duration(450)} style={styles.cardWrap}>
          <Card>
            <Text style={styles.heading}>Create your account</Text>
            <Text style={styles.subheading}>Build a mindful journaling habit with elegant emotional analytics.</Text>

            <View style={styles.form}>
              <InputField placeholder="Name" value={name} onChangeText={setName} />
              <InputField
                placeholder="Email"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <InputField
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <PrimaryButton label="Create Account" onPress={handleSignup} loading={loading} />
              <SecondaryButton label="Back to login" onPress={() => router.push('/login')} />
            </View>
          </Card>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  topBlob: {
    position: 'absolute',
    top: -80,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 120,
    backgroundColor: '#e4f0ee',
  },
  bottomBlob: {
    position: 'absolute',
    bottom: -70,
    left: -30,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: '#f0ece5',
  },
  cardWrap: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  heading: {
    ...typography.h1,
  },
  subheading: {
    ...typography.body,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  form: {
    gap: spacing.sm,
  },
});
