// WordPress Toy edit screen: the shared ToyBox editor, saved by WordPress's own Update button.
import { mountEditor, type EditorConfig } from '../../core/src/editor';
import { readConfig } from '../../core/src/hostKit';

declare const wp: any;

function notice(message: string, type = 'info') {
  const n = document.createElement('div');
  n.className = `notice notice-${type === 'danger' ? 'error' : type} is-dismissible`;
  n.innerHTML = '<p></p>';
  n.querySelector('p')!.textContent = message;
  (document.querySelector('.wrap h1, .wrap .wp-heading-inline')?.parentElement ?? document.body).prepend(n);
  setTimeout(() => n.remove(), 8000);
}

function start() {
  const root = document.getElementById('toybox-editor-root');
  if (!root) return;
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const toysField = $<HTMLInputElement>('toybox-toys');
  const aspectField = $<HTMLInputElement>('toybox-aspect');
  const mode = $<HTMLSelectElement>('toybox-mode');
  const video = $<HTMLInputElement>('toybox-video');
  const videoFields = $('toybox-video-fields');
  const base = readConfig<EditorConfig>(root, 'script.toybox-config');

  // (Re)build the editor from the current form values.
  const mount = () => {
    root.querySelectorAll(':scope > :not(script)').forEach((n) => n.remove());
    const isVideo = mode.value === 'video';
    let toys: any[] = [];
    try {
      toys = JSON.parse(toysField.value || '[]');
    } catch {
      /* keep empty */
    }
    const cfg: EditorConfig = {
      ...base,
      mode: isVideo ? 'video' : 'toy',
      aspect: (aspectField.value || base.aspect) as EditorConfig['aspect'],
      videoUrl: isVideo && video.value.trim() ? video.value.trim() : null,
      toys: isVideo ? toys : toys.slice(0, 1),
    };
    mountEditor(root, cfg, {
      onChange: (list, aspect) => {
        toysField.value = JSON.stringify(list);
        aspectField.value = aspect;
        updateEmbed();
      },
      notify: (m, type) => notice(m, type === 'success' ? 'success' : type),
      alert: (_title, m) => window.alert(m),
      error: (e) => notice(String((e as Error)?.message ?? e), 'danger'),
    });
  };

  // ---- embed code: an iframe sized for the toy's shape at the chosen width
  const embedCode = document.getElementById('toybox-embed-code') as HTMLTextAreaElement | null;
  const embedWidth = document.getElementById('toybox-embed-width') as HTMLInputElement | null;
  function updateEmbed() {
    if (!embedCode || !embedWidth) return;
    embedCode.value = embedIframe(embedCode.dataset.url ?? '', embedCode.dataset.title ?? '', mode.value, aspectField.value, Number(embedWidth.value));
  }
  embedWidth?.addEventListener('input', updateEmbed);
  const copyBtn = document.getElementById('toybox-copy-embed') as HTMLButtonElement | null;
  copyBtn?.addEventListener('click', async () => {
    if (!embedCode) return;
    updateEmbed();
    try {
      await navigator.clipboard.writeText(embedCode.value);
    } catch {
      embedCode.select();
      document.execCommand('copy');
    }
    const label = copyBtn.textContent;
    copyBtn.textContent = copyBtn.dataset.copied ?? '✓';
    setTimeout(() => (copyBtn.textContent = label), 2000);
  });

  mode.addEventListener('change', () => {
    videoFields.hidden = mode.value !== 'video';
    mount();
    updateEmbed();
  });
  video.addEventListener('change', mount);
  $('toybox-pick-video')?.addEventListener('click', () => {
    const frame = wp.media({ title: 'Choose a video', library: { type: 'video' }, multiple: false, button: { text: 'Use this video' } });
    frame.on('select', () => {
      video.value = frame.state().get('selection').first().toJSON().url;
      mount();
    });
    frame.open();
    frame.content.mode('browse'); // open on the Media Library, not "Upload files"
  });
  mount();
  updateEmbed();
}

const SHAPES: Record<string, [number, number]> = { '16:9': [16, 9], '4:3': [4, 3], '1:1': [1, 1], '3:4': [3, 4] };

/**
 * The embed code: an iframe whose height fits the toy at the given width with no
 * scrolling. Below the toy there's the Full screen button and the "Finished" line
 * (64px); under a video, the player's controls (48px). "Fit content" toys can be any
 * height, so they get a generous height and the embed page scrolls if needed.
 */
export function embedIframe(url: string, title: string, mode: string, aspect: string, width: number): string {
  const w = Math.round(Math.min(2000, Math.max(240, Number.isFinite(width) ? width : 800)));
  let h: number;
  if (mode === 'video') h = Math.round((w * 9) / 16) + 48;
  else if (SHAPES[aspect]) h = Math.round((w * SHAPES[aspect][1]) / SHAPES[aspect][0]) + 64;
  else h = 560;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return (
    `<iframe src="${esc(url)}" title="${esc(title)}" width="${w}" height="${h}" ` +
    // Shrinks with narrow screens, keeping its shape (the width/height attributes are the fallback).
    `style="width:100%;max-width:${w}px;height:auto;aspect-ratio:${w} / ${h};border:0" ` +
    `allow="fullscreen; autoplay" allowfullscreen loading="lazy"></iframe>`
  );
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
