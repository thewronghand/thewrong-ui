import { SplitPane } from "@thewrong/ui/split-pane";
import { Text } from "@thewrong/ui/text";
import { useState } from "react";

/**
 * Drag the lines to resize
 *
 * Double-click a line to go back to the first size.
 */
export default function Example() {
  const [filesWidth, setFilesWidth] = useState(120);
  const [logHeight, setLogHeight] = useState(64);
  const files = (
    <div style={{ padding: 12 }}>
      <Text size="small" weight="medium">Files</Text>
      <Text size="mini" color="muted">{filesWidth}px wide</Text>
    </div>
  );
  const log = (
    <div style={{ padding: 12 }}>
      <Text size="small" weight="medium">Log</Text>
      <Text size="mini" color="muted">{logHeight}px tall</Text>
    </div>
  );
  return (
    <div style={{ width: "100%", height: 200 }}>
      <SplitPane panel={files} panelSize={filesWidth} onPanelSizeChange={setFilesWidth} defaultPanelSize={120} minPanelSize={88} minMainSize={120} handleLabel="Resize files">
        <SplitPane panel={log} panelSize={logHeight} onPanelSizeChange={setLogHeight} orientation="vertical" panelSide="end" defaultPanelSize={64} minPanelSize={60} minMainSize={64} handleLabel="Resize log">
          <div style={{ padding: 12 }}>
            <Text size="small">Drag the lines to resize</Text>
          </div>
        </SplitPane>
      </SplitPane>
    </div>
  );
}
