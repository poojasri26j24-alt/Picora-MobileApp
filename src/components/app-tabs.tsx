import { NativeTabs } from 'expo-router/native-tabs';

import { AppAssets } from '@/assets';
import { useAppTheme } from '@/stores';

export default function AppTabs() {
  const { colors } = useAppTheme();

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
