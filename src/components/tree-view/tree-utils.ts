import type { TreeViewItem } from "./TreeView";

export interface VisibleNode {
  item: TreeViewItem;
  level: number;
  parent?: string;
  hasChildren: boolean;
}

/** 지금 보이는(펼친 조상 아래의) 항목을 화면 순서대로 편다. */
export function getVisibleNodes(
  items: readonly TreeViewItem[],
  expanded: readonly string[],
  level = 1,
  parent?: string,
): VisibleNode[] {
  return items.flatMap((item) => {
    const hasChildren = Boolean(item.children?.length);
    const node: VisibleNode = { item, level, parent, hasChildren };
    if (!hasChildren || !expanded.includes(item.value)) return [node];
    return [node, ...getVisibleNodes(item.children ?? [], expanded, level + 1, item.value)];
  });
}

export type TreeAction =
  | { type: "focus"; value: string }
  | { type: "expand"; value: string }
  | { type: "collapse"; value: string };

/** 트리의 방향키·Home·End가 할 일. 할 일이 없으면 undefined. */
export function getTreeAction(
  key: string,
  nodes: readonly VisibleNode[],
  current: string,
  expanded: readonly string[],
): TreeAction | undefined {
  const index = nodes.findIndex((node) => node.item.value === current);
  const node = nodes[index];
  if (!node) return undefined;
  const focus = (target?: VisibleNode): TreeAction | undefined =>
    target && { type: "focus", value: target.item.value };
  const isExpanded = node.hasChildren && expanded.includes(current);

  switch (key) {
    case "ArrowDown":
      return focus(nodes[index + 1]);
    case "ArrowUp":
      return focus(nodes[index - 1]);
    case "Home":
      return focus(nodes[0]);
    case "End":
      return focus(nodes[nodes.length - 1]);
    case "ArrowRight":
      if (!node.hasChildren) return undefined;
      return isExpanded ? focus(nodes[index + 1]) : { type: "expand", value: current };
    case "ArrowLeft":
      if (isExpanded) return { type: "collapse", value: current };
      return node.parent === undefined ? undefined : { type: "focus", value: node.parent };
    default:
      return undefined;
  }
}
