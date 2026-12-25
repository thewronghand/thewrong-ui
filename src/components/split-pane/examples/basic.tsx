import { List, ListItem } from "@thewrong/ui/list";
import { SplitPane } from "@thewrong/ui/split-pane";
import { StatusText } from "@thewrong/ui/status-text";
import { Text } from "@thewrong/ui/text";

const files = (
  <List size="small">
    <ListItem>intro.wav</ListItem>
    <ListItem>verse.wav</ListItem>
    <ListItem>chorus.wav</ListItem>
  </List>
);
const log = (
  <div style={{ padding: 12 }}>
    <StatusText size="mini" color="success">Saved</StatusText>
  </div>
);

/** Drag the lines to resize */
export default function Example() {
  return (
    <div style={{ width: "100%", height: 240 }}>
      <SplitPane panel={files} defaultPanelSize={136} minPanelSize={96} handleLabel="Resize files">
        <SplitPane panel={log} orientation="vertical" panelSide="end" defaultPanelSize={64} minPanelSize={40} minMainSize={64} handleLabel="Resize log">
          <div style={{ padding: 12 }}>
            <Text size="small">verse.wav</Text>
            <Text size="mini" color="muted">0:32, 48 kHz</Text>
          </div>
        </SplitPane>
      </SplitPane>
    </div>
  );
}
