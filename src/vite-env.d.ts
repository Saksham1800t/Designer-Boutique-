/// <reference types="vite/client" />
declare const __REPO__: string;
declare const __BRANCH__: string;

declare module '*.jsx' {
  const Component: (props: Record<string, unknown>) => JSX.Element | null;
  export default Component;
}
