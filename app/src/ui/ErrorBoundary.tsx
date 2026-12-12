import { Component, type ComponentChildren } from "preact";
import { recordError } from "../core/problem";

/** Fehler beim Zeichnen: Rettungsbildschirm des Startschutzes statt leerer Seite. */
export class ErrorBoundary extends Component<{ children: ComponentChildren }, { failed: boolean }> {
  state = { failed: false };
  componentDidCatch(error: unknown) {
    recordError(error);
    this.setState({ failed: true });
    const g = (window as unknown as { __guard?: { rescue(r?: string): void }; __guardShown?: boolean });
    g.__guardShown = false;
    g.__guard?.rescue(error instanceof Error ? error.message : String(error));
  }
  render() { return this.state.failed ? null : this.props.children; }
}
