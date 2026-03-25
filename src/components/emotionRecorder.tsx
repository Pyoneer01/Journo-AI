// import React, { useRef, useState } from "react";
// import {Text, View, Pressable, Platform} from "react-native";
// import { Audio } from "expo-av";
// import { StyleSheet } from "react-native";


// const SENTIMENT_API_BASE_URL =
//   process.env.EXPO_PUBLIC_SENTIMENT_API_URL ?? "http://127.0.0.1:8000";

// const SPEECH_EMOTION_ENDPOINT = "/api/v1/audio/emotion";

// export const EmotionRecorder: React.FC = () => {
//   // const mediaRecorderRef = useRef<MediaRecorder | null>(null);
//   // const chunksRef = useRef<Blob[]>([]);

//   const [recording, setRecording] = useState(false);
//   const [emotion, setEmotion] = useState<string | null>(null);


//   const recordingRef = useRef<Audio.Recording | null>(null);

//   const startRecording = async () => {
//     try {
//       const permission = await Audio.requestPermissionsAsync();
//       if (!permission.granted) return;

//       await Audio.setAudioModeAsync({
//         allowsRecordingIOS: true,
//         playsInSilentModeIOS: true,
//       });

//       console.log("Starting recording...");

//       const { recording } = await Audio.Recording.createAsync(
//         Audio.RecordingOptionsPresets.HIGH_QUALITY
//       );

//       recordingRef.current = recording;
//       setRecording(true);
//     } catch (err) {
//       console.log("Failed to start recording", err);
//     }
//   };

//   const stopRecording = async () => {
//     if (!recordingRef.current) return;

//     await recordingRef.current.stopAndUnloadAsync();

//     const uri = recordingRef.current.getURI(); // 🎯 IMPORTANT
//     setRecording(false);

//     if (!uri) return;

//     const normalizedUri =
//       Platform.OS === "android" ? uri : uri.replace("file://", "");

//     const formData = new FormData();

//     formData.append("file", {
//       uri: normalizedUri,
//       name: "audio.m4a",
//       type: "audio/mp4",
//     } as any);

//     console.log("Uploading file:", normalizedUri); //debug 

//     console.log("URI:", normalizedUri);
// console.log("Type:", typeof normalizedUri);
// console.log("File object:", formData.get("file"));

//     console.log("FormData:", formData);
//           for (const pair of formData.entries()) {
//       console.log("Key:", pair[0]);
//       console.log("Value:", pair[1]);
//     }
//     console.log("API URL:", `${SENTIMENT_API_BASE_URL.replace(/\/$/, "")}${SPEECH_EMOTION_ENDPOINT}`);

//     const response = await fetch(
//       `${SENTIMENT_API_BASE_URL.replace(/\/$/, "")}${SPEECH_EMOTION_ENDPOINT}`,
//       {
//         method: "POST",
//         body: formData
//       }
//     );

//     const result = await response.json();
//     setEmotion(result.emotion);
//   };

//   return (
//     <View style={styles.wrapper}>
      
//       <Text style={styles.title}>
//         Capture your emotions through voice
//       </Text>

//       <View style={styles.circle}>
//         {!recording ? (
//           <Pressable style={styles.micButton} onPress={startRecording}>
//             <Text style={styles.icon}>🎤</Text>
//             <Text style={styles.buttonLabel}>start</Text>
//           </Pressable>
//         ) : (
//           <Pressable style={styles.micButton} onPress={stopRecording}>
//             <Text style={styles.icon}>⏹️</Text>
//             <Text style={styles.buttonLabel}>stop</Text>
//           </Pressable>
//         )}
//       </View>

//       {emotion && (
//         <View style={styles.emotionContainer}>
//           <Text style={styles.emotionText}>
//             <Text style={{ fontWeight: "bold" }}>
//               Based on the audio recording, you seem:
//             </Text>{" "}
//             {emotion}
//           </Text>
//         </View>
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//    wrapper: {
//     flex: 1,
//     alignItems: "center",
//     padding: 20,
//   },

//   title: {
//     fontSize: 24,
//     fontWeight: "bold",
//     marginBottom: 20,
//   },

//   circle: {
//     width: 280,
//     height: 280,
//     borderRadius: 140,
//     backgroundColor: "#f4f4f5",
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 20,

//     // Shadow (RN way)
//     elevation: 5, // Android
//   },

//   micButton: {
//     width: 160,
//     height: 160,
//     borderRadius: 80,
//     backgroundColor: "#111827",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   buttonLabel: {
//     fontSize: 16,
//     color: "#fff",
//   },

//   icon: {
//     fontSize: 32,
//     color: "#fff",
//     marginBottom: 8,
//   },

//   emotionContainer: {
//     marginTop: 10,
//     paddingHorizontal: 20,
//   },

//   emotionText: {
//     fontSize: 18,
//     textAlign: "center",
//   },
// });
