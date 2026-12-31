import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { useSettings } from '../../context/SettingsContext';
import { ListRow, Toggle } from '../../components/ui';
import { Card, SettingsPage } from '../../components/settings/SettingsParts';
import { NetworkRestartBanner, useNetworkStatus } from '../../components/settings/NetworkRestartBanner';
import { networkAdvancedCopy as advanced } from '../../constants/copy';

/** Asks the downloader on its own, so its answer draws the banner and not the whole page. */
function Restart() {
  const { restartPending, busy, restart } = useNetworkStatus();
  return <NetworkRestartBanner restartPending={restartPending} busy={busy} onRestart={() => void restart()} />;
}

export default function NetworkSettings() {
  const { settings, updateSettings } = useSettings();
  const router = useRouter();
  const n = settings.network;

  const set = (patch: Partial<typeof n>) => updateSettings((prev) => ({ network: { ...prev.network, ...patch } }));
  const sw = (label: string, value: boolean, onValueChange: (v: boolean) => void) => (
    <Toggle value={value} onValueChange={onValueChange} accessibilityLabel={label} />
  );

  return (
    <SettingsPage title="网络">
      <Stack.Screen options={{ headerShown: false }} />
      <Restart />

      <Card>
        <ListRow
          title="仅 Wi-Fi"
          subtitle="使用移动数据时暂停下载。"
          accessory={sw('仅 Wi-Fi', n.wifiOnly, (v) => set({ wifiOnly: v }))}
        />
        <ListRow
          title="使用移动数据分享"
          subtitle="关闭：已完成的种子会停止上传，直到连接 Wi-Fi。"
          accessory={sw('使用移动数据分享', n.seedOnMobileData, (v) => set({ seedOnMobileData: v }))}
        />
        <ListRow
          title="仅通过 VPN 下载"
          subtitle="未连接 VPN 时暂停。"
          accessory={sw('仅通过 VPN 下载', n.vpnOnly, (v) => set({ vpnOnly: v }))}
        />
      </Card>

      <Card>
        <ListRow
          title={advanced.rowTitle}
          subtitle={advanced.rowSubtitle}
          onPress={() => router.push('/settings/network-advanced' as never)}
        />
      </Card>
    </SettingsPage>
  );
}
