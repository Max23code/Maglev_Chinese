import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { PixelIcon, PixelIconName } from '../../components/PixelIcon';
import { Button, ButtonPair, EDGES_NO_BOTTOM, Screen } from '../../components/ui';
import { AssistantChatView } from '../../components/assistant/AssistantChatView';
import type { ToolRunner } from '../../utils/assistant/runtime';
import { createAppToolRunner } from '../../utils/assistantApp/appToolRunner';
import { useAssistantChat } from '../../utils/assistantApp/useAssistantChat';
import { assistantPrefs, useAssistantPrefs } from '../../utils/prefs/assistantApp';

/** The usage notice: shown until accepted (Settings > Assistant can show it again). */
const NOTICE: { icon: PixelIconName; title: string; body: string }[] = [
  {
    icon: 'external',
    title: '发送的内容',
    body: '你的消息，以及助手查看的种子名称、大小和搜索结果，会发送给你选择的 AI 服务商。你的文件永远不会离开手机。',
  },
  {
    icon: 'shield',
    title: '密钥留在这里',
    body: "你的 API 密钥保存在本机的安全存储中，只会发送给该服务商。",
  },
  {
    icon: 'warning',
    title: '它可能出错',
    body: '确认前请检查每张卡片上的名称、大小和来源。',
  },
  {
    icon: 'check',
    title: '不点就不会执行',
    body: '它只给出建议。添加、移除或更改任何内容都需要你按「确认」。',
  },
  {
    icon: 'bandwidth',
    title: '服务商可能收费',
    body: '每条消息都会消耗你服务商账户的令牌。Maglev 只显示数量，不显示费用。',
  },
];

/** One runner for the app's lifetime: the chat controller is keyed by it, so the chat survives leaving the tab. */
let runner: ToolRunner | null = null;
const appRunner = () => (runner ??= createAppToolRunner());

export default function AssistantTab() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const prefs = useAssistantPrefs();
  const chat = useAssistantChat(appRunner());
  const openSettings = useCallback(() => router.push('/settings/assistant' as never), [router]);
  const chooseFiles = useCallback((source: string) => router.push({ pathname: '/add-torrent', params: { source } }), [router]);

  if (!prefs.warningAcceptedAt) {
    return (
      <Screen title="ASSISTANT" edges={EDGES_NO_BOTTOM}>
        <ScrollView contentContainerStyle={styles.notice}>
          <Text style={styles.lead} accessibilityRole="header">开始之前</Text>
          {NOTICE.map((n) => (
            <View key={n.title} style={styles.point}>
              <PixelIcon name={n.icon} size={20} color={colors.accentText} />
              <View style={styles.pointText}>
                <Text style={styles.pointTitle}>{n.title}</Text>
                <Text style={styles.pointBody}>{n.body}</Text>
              </View>
            </View>
          ))}
          <Text style={styles.legal}>只下载你有权下载的内容。</Text>
          <View style={styles.actions}>
            <ButtonPair>
              <Button label="我明白了" fullWidth onPress={() => assistantPrefs.update({ warningAcceptedAt: Date.now() })} />
              <Button label="以后再说" variant="secondary" fullWidth onPress={() => router.navigate('/')} />
            </ButtonPair>
          </View>
        </ScrollView>
      </Screen>
    );
  }

  return <AssistantChatView chat={chat} onOpenSettings={openSettings} onChooseFiles={chooseFiles} />;
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    notice: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
    lead: { ...type.heading, fontSize: type.size.xl, color: c.text },
    point: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
    pointText: { flex: 1, gap: spacing.xs },
    pointTitle: { ...type.bodyStrong, fontSize: type.size.lg, color: c.text },
    pointBody: { ...type.body, fontSize: type.size.md, color: c.textMuted, lineHeight: 19 },
    legal: { ...type.body, fontSize: type.size.sm, color: c.textMuted },
    actions: { gap: spacing.sm, marginTop: spacing.sm },
  });

export { ErrorBoundary } from '../../components/ErrorScreen';
