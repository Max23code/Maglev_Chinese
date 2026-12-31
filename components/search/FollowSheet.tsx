import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { Button, ButtonPair, ListRow, Sheet, Toggle } from '../ui';
import type { FollowTarget } from '../../utils/follow';
import { getFeedAutomation } from '../../utils/prefs/feedAutomation';
import { commitFollow } from './followAction';

export interface FollowSheetProps {
  target: FollowTarget | null;
  onClose: () => void;
  /** Called after the show was saved (or was already followed). */
  onDone: (target: FollowTarget, status: 'followed' | 'already') => void;
}

const SOURCE_NOTE = {
  anime: 'Maglev 会在 Nyaa 上关注此剧的新剧集。',
  tv: "Maglev 会关注 EZTV 的最新发布。在高峰时段发布的剧集可能会漏掉。",
} as const;

/** Confirm sheet for "Follow this". Automatic download starts off. */
export function FollowSheet({ target, onClose, onDone }: FollowSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [auto, setAuto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAuto(false);
    setBusy(false);
    setError(null);
  }, [target]);

  const globalOff = !getFeedAutomation().enabled;

  const submit = async () => {
    if (!target || busy) return;
    setBusy(true);
    setError(null);
    const out = await commitFollow(target, auto);
    setBusy(false);
    if (out.ok) onDone(target, out.status);
    else setError(out.message);
  };

  return (
    <Sheet visible={!!target} onClose={onClose} title={target ? `Follow ${target.title}?` : '关注'} subtitle="新剧集会显示在订阅源中。">
      {target ? (
        <View style={styles.body}>
          <Text style={styles.note}>{SOURCE_NOTE[target.kind]}</Text>
          <ListRow
            title="自动下载新剧集"
            subtitle={auto && globalOff ? '这也会开启订阅源的自动下载。' : undefined}
            accessory={<Toggle value={auto} onValueChange={setAuto} accessibilityLabel="自动下载新剧集" />}
          />
          {error ? (
            <Text style={styles.error} accessibilityLiveRegion="assertive">
              {error}
            </Text>
          ) : null}
          <ButtonPair>
            <Button label={busy ? 'Following…' : '关注'} fullWidth onPress={submit} disabled={busy} />
            <Button label="取消" variant="secondary" fullWidth onPress={onClose} />
          </ButtonPair>
        </View>
      ) : null}
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    body: { gap: spacing.md },
    note: { ...type.body, fontSize: type.size.md, lineHeight: 18, color: c.textMuted },
    error: { ...type.body, fontSize: type.size.md, color: c.danger },
  });
