import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Mic2 } from 'lucide-react-native';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

export default function VoiceAssistantEntry({ onPress }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const glow = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 1500, useNativeDriver: true }),
    ]));
    glow.start();
    return () => glow.stop();
  }, [pulse]);

  return (
    <View style={styles.card}>
      <View style={styles.copy}>
        <Text style={styles.eyebrow}>VOICE ASSISTANT</Text>
        <Text style={styles.heading}>Tap and Speak</Text>
        <Text style={styles.subtitle}>Speak your task, let AI organize it for you.</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Tap and Speak. Open the Voice Assistant." onPress={onPress} style={({ pressed }) => [styles.buttonWrap, pressed && styles.pressed]}>
        <Animated.View style={[styles.glow, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.48] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.16] }) }] }]} />
        <LinearGradient colors={['#9785F5', '#7059DE', '#4D3BAF']} start={{ x: 0.12, y: 0 }} end={{ x: 0.92, y: 1 }} style={styles.button}>
          <Mic2 color={colors.white} size={27} strokeWidth={2.15} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 120, marginBottom: spacing.md, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, ...shadows.card },
  copy: { flex: 1, minWidth: 0 }, eyebrow: { ...typography.label, color: colors.primary, fontSize: 8, marginBottom: 5 },
  heading: { ...typography.heading, color: colors.text, fontSize: 19 }, subtitle: { ...typography.caption, color: colors.muted, marginTop: 4, maxWidth: 215 },
  buttonWrap: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center' }, glow: { position: 'absolute', width: 66, height: 66, borderRadius: 33, backgroundColor: '#8E7AF0', shadowColor: '#7258DD', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.48, shadowRadius: 16, elevation: 7 },
  button: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.34)', ...shadows.floating }, pressed: { transform: [{ scale: 0.94 }], opacity: 0.92 },
});
