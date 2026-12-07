// A CSS box (background, border-radius, border with its style) drawn on a
// 2D canvas, so Phaser overlays get the corners and borders the editor and
// Preview draw with CSS. Sizes are canvas px; the caller scales design px.

export interface CssBox {
  /** Fill (colour or gradient); none = no background. */
  fill?: string | CanvasGradient;
  radius: number;
  /** CSS border-style; none, hidden or absent = no border. */
  borderStyle?: string;
  borderWidth: number;
  borderColor: string;
}

const DRAWN_BORDERS = ['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset'];

/** Whether `style` draws a border at all (CSS: only with a visible style). */
export function hasBorder(borderStyle: string | undefined): boolean {
  return !!borderStyle && DRAWN_BORDERS.includes(borderStyle);
}

/** The first number in a CSS length ('12px', '8px 4px'), or `fallback`. */
export function cssPx(value: string | number | undefined, fallback: number): number {
  if (typeof value === 'number') return value;
  const m = /-?\d+(?:\.\d+)?/.exec(value ?? '');
  return m ? parseFloat(m[0]) : fallback;
}

/** CSS border widths as px ('thin' 1, 'medium' 3, 'thick' 5; default medium). */
export function borderPx(value: string | undefined): number {
  if (value === 'thin') return 1;
  if (value === 'thick') return 5;
  return cssPx(value, 3);
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Draw the box in (x, y, w, h): background under the border, border inside the edge (border-box). */
export function drawCssBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, box: CssBox): void {
  ctx.save();
  if (box.fill) {
    roundRect(ctx, x, y, w, h, box.radius);
    ctx.fillStyle = box.fill;
    ctx.fill();
  }
  const bw = Math.min(box.borderWidth, w / 2, h / 2);
  if (hasBorder(box.borderStyle) && bw > 0) {
    ctx.strokeStyle = box.borderColor;
    const ring = (inset: number, lw: number) => {
      ctx.lineWidth = lw;
      roundRect(ctx, x + inset, y + inset, w - inset * 2, h - inset * 2, Math.max(0, box.radius - inset));
      ctx.stroke();
    };
    if (box.borderStyle === 'double' && bw >= 3) {
      // Two lines, each a third of the width, at the outer and inner edges.
      ring(bw / 6, bw / 3);
      ring(bw - bw / 6, bw / 3);
    } else {
      if (box.borderStyle === 'dashed') ctx.setLineDash([bw * 3, bw * 2]);
      if (box.borderStyle === 'dotted') {
        ctx.setLineDash([0, bw * 2]);
        ctx.lineCap = 'round';
      }
      ring(bw / 2, bw);
    }
  }
  ctx.restore();
}

type BoxedText = { context: CanvasRenderingContext2D; width: number; height: number; updateText(): unknown };
const textBoxes = new WeakMap<BoxedText, CssBox | undefined>();

/**
 * Draw `box` behind a Phaser text (instead of its square backgroundColor),
 * on every redraw: Phaser scales its context once, right after clearing the
 * canvas and before drawing the lines, so the box goes in there. Call before
 * the change that redraws the text; undefined = no box.
 */
export function setTextBox(text: BoxedText, box: CssBox | undefined): void {
  if (!textBoxes.has(text)) {
    const update = text.updateText;
    text.updateText = function (this: BoxedText) {
      const b = textBoxes.get(this);
      if (!b) return update.call(this);
      const ctx = this.context;
      const scale = ctx.scale;
      ctx.scale = (x: number, y: number) => {
        scale.call(ctx, x, y);
        ctx.scale = scale;
        drawCssBox(ctx, 0, 0, this.width, this.height, b);
      };
      try {
        return update.call(this);
      } finally {
        ctx.scale = scale;
      }
    };
  }
  textBoxes.set(text, box);
}
