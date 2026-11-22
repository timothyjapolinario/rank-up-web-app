export function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function youtubeWatchUrl(videoId: string) {
  return /^https?:\/\//i.test(videoId)
    ? videoId
    : `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
}
