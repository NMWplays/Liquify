
declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
}

interface LiquifyGlassControls {
  enable(): void;
  disable(): void;
  toggle(): void;
  readonly enabled: boolean;
  lens(targets: { selector: string; track?: string; blur?: number | string; brightness?: number }[]): void;
}

interface Window {
  liquifyGlass?: LiquifyGlassControls;
}

declare module '*?worker' {
  const source: string;
  export default source;
}
