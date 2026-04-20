'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  imageFileToAvatarDataUrl,
  loadProfileAvatar,
  saveProfileAvatar,
  type ProfileAvatar,
} from '@/lib/avatar-storage';

const PRESET_EMOJIS = ['🍋', '😊', '🌿', '☀️', '💛', '🍊', '🌟', '✨', '🥤', '🧊', '🍯', '🐝'];

type Props = {
  userLabel: string;
};

function defaultInitial(userLabel: string): string {
  const t = userLabel.trim();
  if (!t || t === '未登录' || t === '访客') return '柠';
  return t.slice(0, 1);
}

export default function ProfileAvatarSection({ userLabel }: Props) {
  const panelId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<ProfileAvatar | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAvatar(loadProfileAvatar());
  }, []);

  const apply = useCallback((next: ProfileAvatar | null) => {
    saveProfileAvatar(next);
    setAvatar(next);
    setError(null);
  }, []);

  const handleFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      setError(null);
      const dataUrl = await imageFileToAvatarDataUrl(file);
      if (!dataUrl) {
        setError('请选择较小的 JPG/PNG/WebP 图片');
        return;
      }
      if (dataUrl.length > 450_000) {
        setError('图片压缩后仍过大，请换一张较小的图');
        return;
      }
      apply({ kind: 'dataUrl', dataUrl });
    },
    [apply],
  );

  const initial = defaultInitial(userLabel);

  return (
    <div className="shrink-0">
      <div className="flex flex-col items-center gap-2 sm:items-start">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="group relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-white shadow-md ring-2 ring-leaf/20 transition hover:ring-leaf/50 focus:outline-none focus-visible:ring-4 focus-visible:ring-leaf/40"
          aria-expanded={open}
          aria-controls={panelId}
        >
          {avatar?.kind === 'dataUrl' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar.dataUrl} alt="" className="h-full w-full object-cover" />
          ) : avatar?.kind === 'emoji' ? (
            <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-lemon/40 to-leaf/30 text-4xl leading-none">
              {avatar.value}
            </span>
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-leaf to-teal-600 font-display text-3xl font-bold text-white">
              {initial}
            </span>
          )}
          <span className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/55 to-transparent pb-1 opacity-0 transition group-hover:opacity-100">
            <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-dark">更换</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="text-xs font-medium text-leaf hover:underline"
        >
          {open ? '收起' : '更换头像'}
        </button>
      </div>

      {open ? (
        <div
          id={panelId}
          className="mt-4 w-full max-w-sm rounded-2xl border border-dark/10 bg-white p-4 shadow-lg sm:max-w-none"
        >
          <p className="text-xs font-semibold text-dark/55">选一个柠檬系表情，或上传本地照片（自动压缩）</p>
          <div className="mt-3 grid grid-cols-6 gap-2">
            {PRESET_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => apply({ kind: 'emoji', value: em })}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border text-xl transition hover:border-leaf hover:bg-leaf/5 ${
                  avatar?.kind === 'emoji' && avatar.value === em
                    ? 'border-leaf bg-leaf/10 ring-2 ring-leaf/30'
                    : 'border-dark/10 bg-cream/50'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleFile} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-full border-2 border-leaf bg-white px-4 py-2 text-xs font-semibold text-leaf transition hover:bg-leaf hover:text-white"
            >
              上传图片
            </button>
            <button
              type="button"
              onClick={() => apply(null)}
              className="text-xs font-medium text-dark/50 hover:text-dark hover:underline"
            >
              恢复默认
            </button>
          </div>
          {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
