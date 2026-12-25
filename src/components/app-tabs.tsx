import { usePathname } from 'expo-router';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getElevation, MAIN_TABS, MaxContentWidth, Radius, Spacing } from '@/constants';
import { useAppTheme } from '@/stores';
import type { SymbolName } from '@/types';

export default function AppTabs() {
  const pathname = usePathname();
  const hideTabBar = pathname === '/quiz/session';

  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      {hideTabBar ? (
        <TabList style={{ display: 'none' }}>
          {MAIN_TABS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} />
          ))}
        </TabList>
      ) : (
        <TabList asChild>
          <CustomTabList>
            {MAIN_TABS.map((tab) => (
              <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
                <TabButton icon={tab.icon}>{tab.label}</TabButton>
              </TabTrigger>
            ))}
          </CustomTabList>
        </TabList>
      )}
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
    icon: SymbolName;
  };

function TabButton({ children, isFocused, icon, ...props }: TabButtonProps) {
  const { colors } = useAppTheme();
  const tint = isFocused ? colors.primary : colors.textMuted;

  return (
    <Pressable {...props} style={({ pressed }) => [styles.tabPressable, pressed && styles.pressed]}>
      <View
        style={[
          styles.tabButtonView,
          { backgroundColor: isFocused ? colors.primaryMuted : 'transparent' },
        ]}>
        <SymbolView name={icon} size={20} tintColor={tint} />
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            { color: tint, fontWeight: isFocused ? '700' : '500' },
          ]}>
          {children}
        </Text>
      </View>
    </Pressable>
  );
}

function CustomTabList(props: TabListProps) {
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      {...props}
      style={[
        styles.tabListContainer,
        { bottom: Math.max(insets.bottom, Spacing.two) + Spacing.one },
      ]}>
      <View
        style={[
          styles.innerContainer,
          getElevation('md', isDark),
          { backgroundColor: colors.card, borderColor: colors.cardBorder },
        ]}>
        {props.children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    width: '100%',
    paddingHorizontal: Spacing.twoHalf,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  innerContainer: {
    paddingVertical: Spacing.oneHalf,
    paddingHorizontal: Spacing.oneHalf,
    borderRadius: Radius.xl,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexGrow: 1,
    gap: Spacing.half,
    maxWidth: MaxContentWidth,
  },
  tabPressable: {
    flex: 1,
  },
  pressed: {
    opacity: 0.78,
  },
  tabButtonView: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: Spacing.oneHalf,
    paddingHorizontal: Spacing.one,
    borderRadius: Radius.lg,
    minHeight: 52,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
  },
});
