// CSS text-decoration (underline / line-through) for Phaser texts, which have
// none. Phaser draws each line with one context.fillText at the aligned x and
// the alphabetic baseline, so while it redraws, each filled line also gets a
// bar in the fill style (gradient and shadow included, as in CSS).

export type Decoration = 'underline' | 'line-through';

type Drawable = {
  context: CanvasRenderingContext2D;
  updateText(): unknown;
};

const decorations = new WeakMap<Drawable, Decoration | undefined>();

export function decorationOf(value: string | undefined): Decoration | undefined {
  return value === 'underline' || value === 'line-through' ? value : undefined;
}

/** Where the bar goes for a line drawn at baseline `y` in a `px` font, and its thickness. */
export function decorationBar(deco: Decoration, y: number, px: number): { y: number; h: number } {
  const h = Math.max(1, px / 15);
  return { y: (deco === 'underline' ? y + px * 0.12 : y - px * 0.3) - h / 2, h };
}

/** Set the decoration `text` draws (call before the change that redraws it). */
export function setDecoration(text: Drawable, deco: Decoration | undefined): void {
  if (!decorations.has(text)) {
    const update = text.updateText;
    text.updateText = function (this: Drawable) {
      const d = decorations.get(this);
      if (!d) return update.call(this);
      const ctx = this.context;
      const fill = ctx.fillText;
      ctx.fillText = (s: string, x: number, y: number, maxWidth?: number) => {
        fill.call(ctx, s, x, y, maxWidth);
        const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(ctx.font)?.[1] ?? '16');
        const bar = decorationBar(d, y, px);
        ctx.fillRect(x, bar.y, ctx.measureText(s.trimEnd()).width, bar.h);
      };
      try {
        return update.call(this);
      } finally {
        ctx.fillText = fill;
      }
    };
  }
  decorations.set(text, deco);
}
