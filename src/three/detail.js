// The turntable and course have separate bundles, so the setting belongs to
// one renderer. Geometry caches include the quality in their key.
export let detailed=true
export const isDetailed=()=>detailed
export function levelOfDetail(high){detailed=high}
