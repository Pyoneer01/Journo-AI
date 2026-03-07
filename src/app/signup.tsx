import React, { useState } from "react";
import { View, TextInput, Button, Alert } from "react-native";
import { router } from "expo-router";
import { signUpUser } from "../services/authService";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSignup = async () => {
    const { error } = await signUpUser(name, email, password);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    Alert.alert("Success", "Account created!");
    router.replace("./(tabs)/index"); // Go back to home 
  };

  return (
    <View style={{ padding: 20 }}>

      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={{ borderWidth: 1, marginBottom: 10, padding: 10, backgroundColor: "#f9f9f9" }}
      />
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        style={{ borderWidth: 1, marginBottom: 10, padding: 10, backgroundColor: "#f9f9f9"}}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ borderWidth: 1, marginBottom: 10, padding: 10, backgroundColor: "#f9f9f9" }}
      />

      <Button title="Sign Up" onPress={handleSignup} />
    </View>
  );
}
