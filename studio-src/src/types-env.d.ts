declare module 'opentype.js' {
  export interface PathCommand {
    type: 'M' | 'L' | 'C' | 'Q' | 'Z';
    x?: number;
    y?: number;
    x1?: number;
    y1?: number;
    x2?: number;
    y2?: number;
  }
  export interface OpenTypePath {
    commands: PathCommand[];
    getBoundingBox(): { x1: number; y1: number; x2: number; y2: number };
  }
  export interface OpenTypeFont {
    names: { fullName?: { en?: string; de?: string }; fontFamily?: { en?: string } };
    unitsPerEm: number;
    getPath(text: string, x: number, y: number, fontSize: number): OpenTypePath;
  }
  export function parse(buffer: ArrayBuffer): OpenTypeFont;
}

declare module 'three/examples/fonts/*.json' {
  const value: Record<string, unknown>;
  export default value;
}
