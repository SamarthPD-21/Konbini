import { NativeTabs } from 'expo-router/native-tabs';

import { K } from '@/constants/konbini';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={K.sumi}
      indicatorColor={K.vermilion}
      iconColor={{ default: K.cream, selected: K.paper }}
      labelStyle={{ default: { color: K.cream }, selected: { color: K.gold } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
