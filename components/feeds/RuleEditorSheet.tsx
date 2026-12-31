import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { FeedRule } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, radius, spacing, type } from '../../constants/theme';
import { Button, ButtonPair, Chip, ListRow, Sheet, TextField, Toggle } from '../ui';
import type { Feed, FeedItem } from '../../utils/feeds';
import { isInvalidPattern, matchItem } from '../../utils/feedRules';

const PREVIEW_MAX = 8;

export interface RuleEditorSheetProps {
  visible: boolean;
  rule: FeedRule;
  isNew: boolean;
  feeds: Feed[];
  /** Items from the feeds as currently loaded, by feed id. Missing means not loaded yet. */
  itemsByFeed: Record<string, FeedItem[] | undefined>;
  onClose: () => void;
  onSave: (rule: FeedRule) => void;
  onDelete?: () => void;
}

export function RuleEditorSheet({ visible, rule, isNew, feeds, itemsByFeed, onClose, onSave, onDelete }: RuleEditorSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [draft, setDraft] = useState<FeedRule>(rule);

  useEffect(() => {
    if (visible) setDraft(rule);
  }, [visible, rule]);

  const set = (patch: Partial<FeedRule>) => setDraft((d) => ({ ...d, ...patch }));
  const allFeeds = draft.feedIds.length === 0;
  const toggleFeed = (id: string) =>
    set({ feedIds: draft.feedIds.includes(id) ? draft.feedIds.filter((f) => f !== id) : [...draft.feedIds, id] });

  const watched = allFeeds ? feeds : feeds.filter((f) => draft.feedIds.includes(f.id));
  const loaded = watched.some((f) => itemsByFeed[f.id]);
  const matches = useMemo(() => {
    const out: FeedItem[] = [];
    for (const f of watched) {
      for (const item of itemsByFeed[f.id] ?? []) if (matchItem(draft, item.title).match) out.push(item);
    }
    return out;
  }, [watched, itemsByFeed, draft]);

  const badInclude = isInvalidPattern(draft.include);
  const badExclude = isInvalidPattern(draft.exclude);
  const noInclude = draft.include.trim() === '';
  const canSave = !noInclude && !badInclude && !badExclude;

  return (
    <Sheet visible={visible} onClose={onClose} title={isNew ? '新规则' : '编辑规则'} scroll={false}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.field}>
          <TextField
            onSurface
            label="名称"
            value={draft.name}
            onChangeText={(name) => set({ name })}
            placeholder="例如：我的剧 1080p"
            size="lg"
            accessibilityLabel="规则名称"
          />
        </View>

        <Text style={styles.label}>要监视的订阅源</Text>
        <View style={styles.wrap}>
          <Chip label="全部订阅源" selected={allFeeds} onPress={() => set({ feedIds: [] })} />
          {feeds.map((f) => (
            <Chip key={f.id} label={f.name} selected={draft.feedIds.includes(f.id)} onPress={() => toggleFeed(f.id)} />
          ))}
        </View>

        <View style={styles.field}>
          <TextField
            onSurface
            label="标题必须包含"
            value={draft.include}
            onChangeText={(include) => set({ include })}
            placeholder="剧名 1080p"
            mono
            size="lg"
            help="每个词都必须出现。高级：用 /pattern/ 写正则模式。"
            error={badInclude ? '该模式无效，因此不会匹配任何内容。' : noInclude && draft.include !== '' ? '请输入至少一个词。' : undefined}
            accessibilityLabel="标题必须包含的词"
          />
        </View>

        <View style={styles.field}>
          <TextField
            onSurface
            label="跳过包含以下词的标题"
            value={draft.exclude}
            onChangeText={(exclude) => set({ exclude })}
            placeholder="cam hdts"
            mono
            size="lg"
            help="只要出现任意一个词就跳过。"
            error={badExclude ? '该模式无效，因此不会跳过任何内容。' : undefined}
            accessibilityLabel="会跳过标题的词"
          />
        </View>

        <View style={styles.toggles}>
          <ListRow
            title="跳过已有的剧集"
            subtitle="每集只获取一次，即使出现其他画质。"
            accessory={
              <Toggle
                value={draft.episodes === 'new_only'}
                onValueChange={(on) => set({ episodes: on ? 'new_only' : 'all' })}
                accessibilityLabel="跳过已有的剧集"
              />
            }
          />
          <ListRow
            title="添加后暂停"
            subtitle="添加的种子会等到你继续后才开始。"
            accessory={<Toggle value={draft.startPaused} onValueChange={(startPaused) => set({ startPaused })} accessibilityLabel="添加后暂停" />}
          />
          <ListRow
            title="规则已启用"
            accessory={<Toggle value={draft.enabled} onValueChange={(enabled) => set({ enabled })} accessibilityLabel="规则已启用" />}
          />
        </View>

        <Text style={styles.label}>预览</Text>
        {watched.length === 0 ? (
          <Text style={styles.hint}>在订阅源标签页添加订阅源，即可查看此规则会抓到什么。</Text>
        ) : !loaded ? (
          <Text style={styles.hint}>正在加载订阅源</Text>
        ) : noInclude ? (
          <Text style={styles.hint}>请添加至少一个词以查看匹配结果。</Text>
        ) : matches.length === 0 ? (
          <Text style={styles.hint}>你的订阅源中目前没有匹配项。</Text>
        ) : (
          <View style={styles.preview} accessibilityLiveRegion="polite">
            <Text style={styles.previewCount}>{`当前匹配 ${matches.length} ${matches.length === 1 ? 'item matches' : 'items match'}`}</Text>
            {matches.slice(0, PREVIEW_MAX).map((m) => (
              <Text key={`${m.feedId}:${m.id}`} style={styles.previewItem} numberOfLines={2}>
                {m.title}
              </Text>
            ))}
            {matches.length > PREVIEW_MAX ? <Text style={styles.hint}>{`以及另外 ${matches.length - PREVIEW_MAX} 项`}</Text> : null}
          </View>
        )}
        <Text style={styles.hint}>检查订阅源时才会添加新项目。当前订阅源中已有的项目不会被下载。</Text>

        <View style={styles.actions}>
          {onDelete && !isNew ? <Button label="删除规则" variant="danger" fullWidth onPress={onDelete} /> : null}
          <ButtonPair>
            <Button
              label="保存"
              fullWidth
              disabled={!canSave}
              onPress={() => onSave({ ...draft, name: draft.name.trim() || draft.include.trim().slice(0, 40) })}
            />
            <Button label="取消" variant="secondary" fullWidth onPress={onClose} />
          </ButtonPair>
        </View>
      </ScrollView>
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    label: { ...type.body, fontSize: type.size.md, color: c.textMuted, marginTop: spacing.md, marginBottom: spacing.sm },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    field: { marginTop: spacing.md },
    hint: { ...type.body, fontSize: type.size.sm, color: c.textMuted, marginTop: spacing.xs },
    toggles: { marginTop: spacing.md },
    preview: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.bg },
    previewCount: { ...type.bodyStrong, fontSize: type.size.md, color: c.accentText },
    previewItem: { ...type.mono, fontSize: type.size.sm, color: c.text },
    actions: { gap: spacing.sm, marginTop: spacing.xl },
  });
