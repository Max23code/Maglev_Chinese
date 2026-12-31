import React from 'react';
import { Stack } from 'expo-router';
import { ListRow, Toggle } from '../../components/ui';
import { View } from 'react-native';
import { Card, Caption, SettingsPage } from '../../components/settings/SettingsParts';
import { spacing } from '../../constants/theme';
import { ExperimentalTag } from '../../components/ui';
import { assistantPrefs, useAssistantPrefs } from '../../utils/prefs/assistantApp';
import { ProviderSection } from '../../components/assistant/provider/ProviderSection';
import { SectionHeader } from '../../components/ui';

const fmt = (n: number) => n.toLocaleString();

export default function AssistantSettings() {
  const p = useAssistantPrefs();
  const used = p.tokensUsed.input + p.tokensUsed.output;
  return (
    <SettingsPage title="助手">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <ListRow
          title="助手"
          subtitle="添加助手标签页。关闭时不会发送任何内容。"
          accessory={
            <Toggle
              value={p.enabled}
              onValueChange={(v) => assistantPrefs.update({ enabled: v })}
              accessibilityLabel="助手"
            />
          }
        />
        {used > 0 ? (
          <ListRow
            title="已用令牌"
            value={fmt(used)}
            subtitle={`${fmt(p.tokensUsed.input)} sent · ${fmt(p.tokensUsed.output)} received`}
          />
        ) : null}
        {p.warningAcceptedAt ? (
          <ListRow
            title="再次显示使用提示"
            subtitle="下次打开助手标签页时会看到。"
            onPress={() => assistantPrefs.update({ warningAcceptedAt: null })}
          />
        ) : null}
      </Card>
      <View style={{ gap: spacing.sm }}>
        <ExperimentalTag />
        <Caption>实验性功能。可能出错，功能也可能变化。</Caption>
      </View>
      <SectionHeader title="服务商" />
      <ProviderSection />
    </SettingsPage>
  );
}
