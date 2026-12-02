import { ToyFrame } from './toyHost';
import { blockedNotice } from './player';
import type { Theme } from './theme';
import type { Aspect, CompletionRecord, ToySpec } from './types';

export interface StandaloneOptions {
  sdkUrl: string;
  baseUrl?: string;
  /** Box shape. 'auto' lets the toy set its own height via the SDK. */
  aspect?: Aspect;
  lockdown?: boolean;
  theme?: Theme;
  onComplete?: (rec: CompletionRecord) => void;
  onLog?: (spec: ToySpec, data: unknown) => void;
  /** The toy tried to navigate away and was stopped (hosts can log this). */
  onBlocked?: (spec: ToySpec) => void;
  /** Show a "Full screen" button under the toy (default true, where the browser allows it). */
  fullscreen?: boolean;
  /** Words for the button (defaults are English). */
  labels?: { fullscreen?: string; exitfullscreen?: string };
}

const RATIOS: Record<Exclude<Aspect, 'auto'>, string> = {
  '16:9': '16 / 9',
  '4:3': '4 / 3',
  '1:1': '1 / 1',
  '3:4': '3 / 4',
};

/**
 * A single toy on its own: no video behind it.
 * The toy is told `hasVideo: false`, so pause/play/seek do nothing and toys
 * can hide video-only buttons such as "Rewatch".
 */
export class StandaloneToy {
  /** The toy's box. */
  readonly root: HTMLElement;
  /** The box plus its "Full screen" bar (this is what goes full screen). */
  readonly wrap: HTMLElement;
  private frame: ToyFrame | null = null;
  private onFullscreen = () => this.syncFullscreen();
  private fsButton: HTMLButtonElement | null = null;

  constructor(
    container: HTMLElement,
    private opts: StandaloneOptions,
  ) {
    this.wrap = document.createElement('div');
    this.wrap.className = 'tb-standalone-wrap';
    this.root = document.createElement('div');
    this.root.className = 'tb-standalone';
    this.wrap.appendChild(this.root);
    // Phones (iPhone Safari) can't put a page element full screen, so no button there.
    if (opts.fullscreen !== false && document.fullscreenEnabled) {
      const btn = (this.fsButton = document.createElement('button'));
      btn.type = 'button';
      btn.className = 'tb-standalone-fs';
      btn.onclick = () => {
        if (document.fullscreenElement === this.wrap) document.exitFullscreen().catch(() => {});
        else this.wrap.requestFullscreen?.().catch(() => {});
      };
      const bar = document.createElement('div');
      bar.className = 'tb-standalone-bar';
      bar.appendChild(btn);
      this.wrap.appendChild(bar);
      document.addEventListener('fullscreenchange', this.onFullscreen);
      this.syncFullscreen();
    }
    this.applyThemeBackground();
    container.replaceChildren(this.wrap);
  }

  private syncFullscreen() {
    const btn = this.fsButton;
    if (!btn) return;
    const on = document.fullscreenElement === this.wrap;
    const words = on ? this.opts.labels?.exitfullscreen ?? 'Exit full screen' : this.opts.labels?.fullscreen ?? 'Full screen';
    btn.textContent = (on ? '✕ ' : '⛶ ') + words;
    btn.setAttribute('aria-pressed', String(on));
  }

  /** Full screen shows the toy on its own background colour. */
  private applyThemeBackground() {
    const t = this.opts.theme;
    if (!t) return;
    this.wrap.style.setProperty('--tb-fs-bg', t.page || t.surface);
    this.wrap.style.setProperty('--tb-fs-fg', t.text);
  }

  /** Show (or replace) the toy. */
  show(spec: ToySpec, aspect: Aspect = this.opts.aspect ?? '16:9') {
    this.frame?.destroy();
    this.root.classList.toggle('tb-auto', aspect === 'auto');
    this.root.style.aspectRatio = aspect === 'auto' ? '' : RATIOS[aspect];
    const frame = new ToyFrame(spec, {
      baseUrl: this.opts.baseUrl ?? location.href,
      sdkUrl: this.opts.sdkUrl,
      hasVideo: false,
      lockdown: this.opts.lockdown,
      theme: this.opts.theme,
      emit: (msg) => {
        if (msg.type === 'complete') this.opts.onComplete?.({ cueId: spec.id, label: spec.label, at: 0, result: msg.result });
        else if (msg.type === 'log') this.opts.onLog?.(spec, msg.data);
        else if (msg.type === 'resize' && aspect === 'auto') frame.el.style.height = `${Math.ceil(msg.height)}px`;
        else if (msg.type === 'navigated') {
          frame.el.replaceWith(blockedNotice());
          this.opts.onBlocked?.(spec);
        }
      },
    });
    if (aspect === 'auto') frame.el.style.height = '320px'; // until the toy reports its size
    this.root.appendChild(frame.el);
    this.frame = frame;
  }

  /** Use a different theme from the next show(). */
  setTheme(theme: Theme) {
    this.opts.theme = theme;
    this.applyThemeBackground();
  }

  destroy() {
    document.removeEventListener('fullscreenchange', this.onFullscreen);
    if (document.fullscreenElement === this.wrap) document.exitFullscreen().catch(() => {});
    this.frame?.destroy();
    this.wrap.remove();
  }
}
