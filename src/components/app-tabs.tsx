import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { AppAssets } from '@/assets';
import { Colors } from '@/constants';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <NativeTabs
      backgroundColor={colors.card}
      indicatorColor={colors.primaryMuted}
      iconColor={{ default: colors.textMuted, selected: colors.primary }}
      labelStyle={{
        default: { color: colors.textMuted },
        selected: { color: colors.primary },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={AppAssets.tabIcons.home} renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={AppAssets.tabIcons.explore} renderingMode="template" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
