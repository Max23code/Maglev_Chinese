import React from 'react';
import { PEER_TIMEOUT_OPTIONS, type PeerTimeoutMins, type SeedingDurationLimit, type SeedingRatioLimit } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { ListRow, Toggle } from '../ui';
import { Card, ChipGroup, parseIntIn } from './SettingsParts';
import { SliderSetting } from './SliderSetting';

// Slider stops for the two queue sizes. The engine takes any whole number, but nobody runs more than 100 at once.
const COUNT_STOPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100];
const COUNT_MAX = 100;
const countTyping = (title: string) => ({
  title,
  subtitle: `请输入 1 到 ${COUNT_MAX} 之间的数字。`,
  toText: String,
  parse: (raw: string) => parseIntIn(raw, 1, COUNT_MAX),
  error: `请输入 1 到 ${COUNT_MAX} 之间的整数。`,
});

const RATIOS: { value: SeedingRatioLimit; label: string }[] = [
  { value: 0, label: '不限' },
  { value: 1.0, label: '×1' },
  { value: 1.5, label: '×1.5' },
  { value: 2.0, label: '×2' },
  { value: 3.0, label: '×3' },
];
const DURATIONS: { value: SeedingDurationLimit; label: string }[] = [
  { value: 0, label: '不限' },
  { value: 3600, label: '1 hour' },
  { value: 21600, label: '6 hours' },
  { value: 86400, label: '24 hours' },
];

const stopCopy = {
  title: '完成后停止',
  subtitle: '完成的种子会停止，而不是继续做种。',
  limitsWhileOn: '仅对在其自身选项中设置为继续做种的种子生效。',
} as const;

const TIMEOUT_LABELS: Record<PeerTimeoutMins, string> = {
  5: '5 min',
  10: '10 min',
  30: '30 min',
  60: '1 hour',
  180: '3 hours',
  360: '6 hours',
  720: '12 hours',
  0: '从不',
};

/** Active downloads, sharing at once and seeding limits. Rendered on Settings > Speed and sharing. */
export function QueueSection() {
  const { settings, updateSettings } = useSettings();
  const b = settings.bandwidth;

  const set = (field: 'maxActiveDownloads' | 'maxActiveUploads') => (n: number) =>
    updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, [field]: n } }));

  return (
    <>
      <Card>
        <SliderSetting
          label="同时下载数"
          caption="多余的种子会在队列中等待。"
          stops={COUNT_STOPS}
          value={b.maxActiveDownloads}
          format={String}
          onChange={set('maxActiveDownloads')}
          typing={countTyping('同时下载数')}
        />
        <SliderSetting
          label="同时做种数"
          stops={COUNT_STOPS}
          value={b.maxActiveUploads}
          format={String}
          onChange={set('maxActiveUploads')}
          typing={countTyping('同时做种数')}
        />
        <SliderSetting
          label="卡住的种子在以下时间后停止"
          caption="释放一个队列位置，并每小时重试一次。"
          stops={PEER_TIMEOUT_OPTIONS}
          format={(v) => TIMEOUT_LABELS[v as PeerTimeoutMins]}
          value={b.peerTimeoutMins}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, peerTimeoutMins: v as PeerTimeoutMins } }))}
        />
      </Card>
      <Card>
        <ListRow
          title={stopCopy.title}
          subtitle={stopCopy.subtitle}
          accessory={
            <Toggle
              value={b.stopWhenDone}
              onValueChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, stopWhenDone: v } }))}
              accessibilityLabel={stopCopy.title}
            />
          }
        />
        {/* Kept, and still changeable, while the switch is on: a torrent set to keep sharing in its own options
            still stops at these limits. The captions say so. */}
        <ChipGroup
          label="做种直到上传量达到文件大小的此倍数"
          caption={b.stopWhenDone ? stopCopy.limitsWhileOn : '×1 表示一份完整副本，×2 表示两份。'}
          options={RATIOS}
          value={b.seedingRatioLimit}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, seedingRatioLimit: v } }))}
        />
        <ChipGroup
          label="最多做种时长"
          caption={b.stopWhenDone ? stopCopy.limitsWhileOn : '超过此时长后停止做种。'}
          options={DURATIONS}
          value={b.seedingDurationLimitSeconds}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, seedingDurationLimitSeconds: v } }))}
        />
      </Card>
    </>
  );
}
