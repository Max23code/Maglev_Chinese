import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { parseAuthCode } from '../../../utils/assistantApp/openrouterAuth';
import { useTheme } from '../../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../../constants/theme';
import { Button, ButtonPair } from '../../ui';
import { Field } from './Field';

/** OpenRouter's own page talks about a terminal; this is not one. */
const TERMINAL_NOTE = "OpenRouter 的页面可能会让你把代码粘贴到终端。请改为粘贴到 Maglev 这里。";

/** Sign in with OpenRouter: the primary way to get a key (noKey, editing, invalid). */
export function OpenRouterSignInButton({ onPress, primary = true }: { onPress: () => void; primary?: boolean }) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={s.wrap}>
      <Button label="使用 OpenRouter 登录" onPress={onPress} variant={primary ? 'primary' : 'secondary'} fullWidth testID="assistant-sign-in" />
      <Text style={s.caption}>一个账号可用于多种 AI 模型。在 openrouter.ai 登录，然后粘贴它显示的代码。</Text>
      <Text style={s.caption}>{TERMINAL_NOTE}</Text>
    </View>
  );
}

/** awaitingCode: paste the code. exchanging: wait. Both can be cancelled. */
export function OpenRouterCodeEntry({
  exchanging,
  error,
  onSubmit,
  onCancel,
}: {
  exchanging: boolean;
  error: string | null;
  onSubmit: (pasted: string) => void;
  onCancel: () => void;
}) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [code, setCode] = useState('');
  const codeRef = useRef(code);
  codeRef.current = code;

  // Back from the OpenRouter page: if the clipboard holds something code-shaped, fill it in (never submit).
  useEffect(() => {
    if (exchanging) return;
    const sub = AppState.addEventListener('change', async (st) => {
      if (st !== 'active' || codeRef.current) return;
      try {
        const found = parseAuthCode((await Clipboard.getStringAsync()).trim());
        if (found && !codeRef.current) setCode(found);
      } catch {
        // No clipboard access: the user can still paste by hand.
      }
    });
    return () => sub.remove();
  }, [exchanging]);

  const paste = async () => {
    let clip = '';
    try {
      clip = (await Clipboard.getStringAsync()).trim();
    } catch {
      // The empty-code hint shows from onSubmit.
    }
    setCode(clip);
    onSubmit(clip);
  };
  return (
    <View style={s.wrap}>
      <Text style={s.title}>{exchanging ? '正在获取密钥' : '在 OpenRouter 完成'}</Text>
      {exchanging ? (
        <Text style={s.caption}>请稍候。</Text>
      ) : (
        <>
          <Text style={s.caption}>登录并点击「允许」。OpenRouter 会显示一个代码。复制它，返回此处并点击「粘贴代码」。该代码 10 分钟内有效。</Text>
          <Text style={s.caption}>{TERMINAL_NOTE}</Text>
          <Field label="OpenRouter 的代码" value={code} onChangeText={setCode} placeholder="在此粘贴代码" onSubmitEditing={() => onSubmit(code)} testID="assistant-code" />
          {error ? (
            <Text style={s.error} accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : null}
        </>
      )}
      <View style={s.actions}>
        {exchanging ? null : <Button label="粘贴代码" variant="secondary" onPress={paste} testID="assistant-code-paste" />}
        <ButtonPair>
          {exchanging ? null : <Button label="继续" fullWidth onPress={() => onSubmit(code)} disabled={!code.trim()} testID="assistant-code-continue" />}
          <Button label="取消" variant="secondary" fullWidth onPress={onCancel} testID="assistant-sign-in-cancel" />
        </ButtonPair>
      </View>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    wrap: { gap: spacing.sm },
    title: { ...type.bodyStrong, fontSize: type.size.lg, color: c.text },
    caption: { ...type.body, fontSize: type.size.sm, lineHeight: 17, color: c.textMuted },
    error: { ...type.body, fontSize: type.size.sm, color: c.danger },
    actions: { gap: spacing.sm },
  });
