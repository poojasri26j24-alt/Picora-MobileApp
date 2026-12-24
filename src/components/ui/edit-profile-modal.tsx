import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { Radius, Spacing, Typography } from '@/constants';
import { AVATAR_COLORS, useAppTheme, type UserProfile } from '@/stores';

export type EditProfileModalProps = {
  visible: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (updates: { displayName: string; email: string; avatarColor: string }) => void;
};

export function EditProfileModal({
  visible,
  profile,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const { colors: theme } = useAppTheme();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [email, setEmail] = useState(profile.email);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setDisplayName(profile.displayName);
      setEmail(profile.email);
      setAvatarColor(profile.avatarColor);
      setError(null);
    }
  }, [profile, visible]);

  const handleSave = () => {
    const trimmedName = displayName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter a name with at least 2 characters.');
      return;
    }
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }

    onSave({
      displayName: trimmedName,
      email: trimmedEmail,
      avatarColor,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
          onPress={(event) => event.stopPropagation()}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>Edit Profile</Text>
            <Pressable
              accessibilityLabel="Close edit profile"
              hitSlop={10}
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView
                name={{ ios: 'xmark', android: 'close', web: 'close' }}
                size={16}
                tintColor={theme.textSecondary}
              />
            </Pressable>
          </View>

          {/* Avatar Color Picker */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>AVATAR COLOUR</Text>
            <View style={styles.colorRow}>
              {AVATAR_COLORS.map((hex) => {
                const selected = avatarColor === hex;
                return (
                  <Pressable
                    key={hex}
                    accessibilityRole="button"
                    accessibilityLabel={`Select avatar color ${hex}`}
                    onPress={() => setAvatarColor(hex)}
                    style={[
                      styles.colorDot,
                      {
                        backgroundColor: hex,
                        borderColor: selected ? theme.text : 'transparent',
                        borderWidth: selected ? 2.5 : 0,
                      },
                    ]}>
                    {selected ? (
                      <SymbolView
                        name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                        size={16}
                        tintColor="#FFFFFF"
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Name Input */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>USER NAME</Text>
            <TextInput
              value={displayName}
              onChangeText={(text) => {
                setDisplayName(text);
                setError(null);
              }}
              placeholder="Your name"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.cardBorder,
                },
              ]}
            />
          </View>

          {/* Email Input */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>EMAIL ID</Text>
            <TextInput
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError(null);
              }}
              placeholder="you@example.com"
              placeholderTextColor={theme.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.cardBorder,
                },
              ]}
            />
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
          ) : null}

          <View style={styles.actions}>
            <Button label="Cancel" variant="secondary" onPress={onClose} style={styles.btn} />
            <Button label="Save Changes" variant="primary" onPress={handleSave} style={styles.btn} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 12, 24, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...Typography.heading,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: {
    gap: Spacing.oneHalf,
  },
  label: {
    ...Typography.overline,
    letterSpacing: 0.9,
  },
  colorRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  colorDot: {
    width: 38,
    height: 38,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    ...Typography.body,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.twoHalf,
    minHeight: 46,
  },
  errorText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingTop: Spacing.one,
  },
  btn: {
    flex: 1,
  },
});
