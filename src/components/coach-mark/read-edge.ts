/** 상자의 테두리. 꼬리가 이어 그린다. */
export interface Edge {
  width: number;
  color: string;
  face: string;
  radius: number;
  /** 꼬리의 밑변이 테두리보다 더 안쪽까지 덮을 길이. 그림으로 그린 선은 테두리 자리에서 조금 벗어난다. */
  cover: number;
}

/** 불투명도가 0인 색의 계산된 값. `rgba(0, 0, 0, 0)`이나 `oklab(0 0 0 / 0)`이다. */
const isClear = (color: string) => color === "transparent" || /[,/]\s*0\)$/.test(color);

/**
 * 테마가 상자에 그린 테두리를 읽는다. 꼬리는 상자에 마스크를 거는 테마에서 잘리지 않게 상자 밖에 있어, CSS로는 물려받지 못한다.
 *
 * - 테두리를 비우고 윤곽선을 겹쳐 그리는 테마가 있어 둘 다 본다.
 * - 색을 그림에만 적은 테두리는 읽을 수 없다. 선으로 그린 그림과 같은 아이콘의 색으로 긋는다.
 * - 그림자로만 가르는 테마에서는 옅은 선을 두른다.
 */
export function readEdge(panel: HTMLElement): Edge {
  const style = getComputedStyle(panel);
  const lines = [
    { width: parseFloat(style.borderTopWidth), color: style.borderTopColor },
    { width: style.outlineStyle === "none" ? 0 : parseFloat(style.outlineWidth), color: style.outlineColor },
  ];
  const isDrawn = style.borderImageSource !== "none";
  const unknown = isDrawn ? { width: 2, color: "var(--color-icon-primary)" } : { width: 1, color: "var(--color-border-subtle)" };
  const line = lines.find(({ width, color }) => width > 0 && !isClear(color)) ?? unknown;
  return {
    ...line,
    face: isClear(style.backgroundColor) ? "var(--color-bg-surface)" : style.backgroundColor,
    radius: parseFloat(style.borderTopLeftRadius) || 0,
    cover: isDrawn ? 2 : 0,
  };
}
