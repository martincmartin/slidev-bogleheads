// The part of @slidev/client that the components use, for vue-tsc only
// (tsconfig.components.json). The package ships its TypeScript source, which
// fails this project's strict options in about 80 places, so vue-tsc reads
// this declaration instead. Vite still bundles the real package. From
// node_modules/@slidev/client/logic/slides.ts in Slidev 53.1: check it after
// an upgrade.
export declare function onSlideEnter(
  cb: (to: number, from: number | undefined) => unknown,
): void
