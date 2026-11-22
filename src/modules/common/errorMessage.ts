export function errorMessage(cause: unknown) {
  return cause instanceof Error ? cause.message : 'Something went wrong while loading RankUp data.'
}
