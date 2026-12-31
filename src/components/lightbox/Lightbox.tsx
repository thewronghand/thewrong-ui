import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "@/components/_shared/icons";
import { useCallback, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { useDialogLayer } from "@/components/_shared/use-dialog-layer";
import { usePresence } from "@/components/_shared/use-presence";
import { Portal } from "@/lib/Portal";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface LightboxImage {
  src: string;
  /** 이미지가 보여 주는 것. 장식이 아니므로 비우지 않는다. */
  alt: string;
  /** 아래에 보일 설명. */
  caption?: ReactNode;
}

export interface LightboxProps {
  images: readonly LightboxImage[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 보고 있는 이미지의 위치(0부터, 제어). */
  value?: number;
  /** @default 0 */
  defaultValue?: number;
  onValueChange?: (index: number) => void;
}

const ZOOM_SCALE = 2;
/** 이만큼(px) 옆으로 밀면 다음 이미지로 넘긴다. */
const SWIPE_DISTANCE = 60;

const CONTROL_CLASS =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-circle bg-bg-toast text-fg-toast outline-none enabled:hover:opacity-80 focus-visible:ring-button focus-visible:ring-fg-toast disabled:cursor-not-allowed disabled:opacity-30 [&_svg]:size-5";

interface LightboxContentProps extends LightboxProps {
  presenceRef: (node: HTMLElement | null) => void;
}

function LightboxContent({ images, open, onOpenChange, value, defaultValue = 0, onValueChange, presenceRef }: LightboxContentProps) {
  const messages = useMessages();
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
  const [rawIndex, setIndex] = useControllable(value, defaultValue, onValueChange);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  /** 넘긴 방향. 처음 열 때는 0이라 밀려 들어오지 않는다. */
  const [direction, setDirection] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; pan: { x: number; y: number }; hasMoved: boolean } | null>(null);
  const sheetRef = useCallback(
    (node: HTMLDivElement | null) => {
      setSheet(node);
      presenceRef(node);
    },
    [presenceRef],
  );
  useDialogLayer(sheet, open, () => onOpenChange(false));

  const index = Math.min(Math.max(0, rawIndex), images.length - 1);
  const image = images[index];
  if (!image) return null;

  const resetZoom = () => {
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
  };
  const goTo = (next: number) => {
    if (next < 0 || next >= images.length || next === index) return;
    resetZoom();
    setDirection(next > index ? 1 : -1);
    setIndex(next);
  };
  const toggleZoom = () => {
    setIsZoomed(!isZoomed);
    setPan({ x: 0, y: 0 });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: images.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next);
  };

  const handlePointerDown = (event: PointerEvent<HTMLImageElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, pan, hasMoved: false };
  };
  const handlePointerMove = (event: PointerEvent<HTMLImageElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5 && !drag.hasMoved) {
      drag.hasMoved = true;
      setIsDragging(true);
    }
    if (!isZoomed || !drag.hasMoved) return;
    // 확대한 이미지가 화면 밖으로 사라지지 않게 늘어난 만큼만 옮긴다.
    const limitX = (event.currentTarget.offsetWidth * (ZOOM_SCALE - 1)) / 2;
    const limitY = (event.currentTarget.offsetHeight * (ZOOM_SCALE - 1)) / 2;
    setPan({
      x: Math.min(limitX, Math.max(-limitX, drag.pan.x + dx)),
      y: Math.min(limitY, Math.max(-limitY, drag.pan.y + dy)),
    });
  };
  const handlePointerUp = (event: PointerEvent<HTMLImageElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setIsDragging(false);
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (!drag.hasMoved) toggleZoom();
    else if (!isZoomed && Math.abs(dx) > SWIPE_DISTANCE) goTo(index + (dx < 0 ? 1 : -1));
  };

  return (
    <Portal>
      <div
        {...slot("lightbox")}
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={messages.imageViewer}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="ui-motion-fade fixed inset-0 z-overlay flex flex-col text-fg-toast outline-none"
      >
        {/* 이미지에 집중하도록 모드와 상관없이 어두운 시트색을 쓴다. */}
        <div {...slot("lightbox-backdrop")} aria-hidden="true" onClick={() => onOpenChange(false)} className="absolute inset-0 bg-bg-toast opacity-95" />
        <div className="relative flex shrink-0 items-center justify-between gap-2 p-3">
          <span aria-live="polite" className="px-2 text-sm tabular-nums">
            {images.length > 1 && (
              <>
                <span aria-hidden="true">{index + 1} / {images.length}</span>
                <span className="sr-only">{messages.imagePosition(index + 1, images.length, image.alt)}</span>
              </>
            )}
          </span>
          <span className="flex gap-1">
            <button {...slot("lightbox-control")} type="button" aria-label={isZoomed ? messages.zoomOut : messages.zoomIn} onClick={toggleZoom} className={CONTROL_CLASS}>
              {isZoomed ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}
            </button>
            <button {...slot("lightbox-control")} type="button" aria-label={messages.close} onClick={() => onOpenChange(false)} className={CONTROL_CLASS}>
              <X aria-hidden="true" />
            </button>
          </span>
        </div>
        <div className="pointer-events-none relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 sm:px-20">
          <img
            key={image.src}
            src={image.src}
            alt={image.alt}
            draggable={false}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              dragRef.current = null;
              setIsDragging(false);
            }}
            style={
              {
                transform: isZoomed ? `translate(${pan.x}px, ${pan.y}px) scale(${ZOOM_SCALE})` : undefined,
                "--motion-from": `${direction * 32}px`,
              } as CSSProperties
            }
            className={cn(
              "pointer-events-auto max-h-full max-w-full touch-none object-contain select-none",
              direction === 0 ? "ui-motion-pop" : "ui-motion-shift",
              // 끄는 동안에는 손을 바로 따라간다.
              !isDragging && "transition-transform duration-control ease-out motion-reduce:transition-none",
              isZoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
            )}
          />
        </div>
        {images.length > 1 && (
          <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
            <button {...slot("lightbox-control")} type="button" aria-label={messages.previousImage} disabled={index === 0} onClick={() => goTo(index - 1)} className={cn(CONTROL_CLASS, "pointer-events-auto")}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <button {...slot("lightbox-control")} type="button" aria-label={messages.nextImage} disabled={index === images.length - 1} onClick={() => goTo(index + 1)} className={cn(CONTROL_CLASS, "pointer-events-auto")}>
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
        <div {...slot("lightbox-caption")} className="pointer-events-none relative min-h-14 shrink-0 px-6 py-4 text-center text-sm">{image.caption}</div>
      </div>
    </Portal>
  );
}

/**
 * 이미지를 화면 가득 크게 보는 창. 상품 사진이나 첨부 이미지를 누를 때 연다.
 *
 * - ←·→로 넘기고 ESC로 닫는다. 이미지를 누르면 두 배로 커지고, 커진 채 끌면 옮겨진다. 터치에서는 옆으로 밀어 넘긴다.
 * - 여는 작은 이미지는 `<button>`으로 감싸 키보드로도 누를 수 있게 한다.
 *
 * @example
 * ```tsx
 * <Lightbox images={photos} open={open} onOpenChange={setOpen} value={index} onValueChange={setIndex} />
 * ```
 */
export function Lightbox({ open, ...props }: LightboxProps) {
  const presence = usePresence(open);
  return presence.isMounted ? <LightboxContent open={open} presenceRef={presence.ref} {...props} /> : null;
}
