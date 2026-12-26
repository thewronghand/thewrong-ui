import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";

import type { TableColumnState } from "../types";

/**
 * 헤더를 끌거나 키보드로 옮겨 컬럼 순서를 바꾼다.
 * `isFixed`가 참인 자리는 다른 컬럼이 끼어들지 못한다.
 */
export function useHeaderReorder(
  columnState: TableColumnState | undefined,
  isFixed: (key: string) => boolean,
) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!columnState || !over || active.id === over.id) return;
    if (isFixed(String(over.id))) return;
    const order = columnState.columnOrder;
    const fromIndex = order.indexOf(String(active.id));
    const toIndex = order.indexOf(String(over.id));
    if (fromIndex === -1 || toIndex === -1) return;
    columnState.onColumnOrderChange(arrayMove(order, fromIndex, toIndex));
  };

  return { sensors, onDragEnd };
}
