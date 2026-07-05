// Humanised "X ago" stamp shared by the /likes views. Kept framework-free so it
// works in both server load and client code.
export function relativeTime(iso: string | undefined): string {
	if (!iso) return '';
	const then = new Date(iso).getTime();
	if (!then) return '';
	const secs = Math.round((Date.now() - then) / 1000);
	if (secs < 60) return 'just now';
	const mins = Math.round(secs / 60);
	if (mins < 60) return `${mins}m ago`;
	const hrs = Math.round(mins / 60);
	if (hrs < 24) return `${hrs}h ago`;
	const days = Math.round(hrs / 24);
	if (days < 30) return `${days}d ago`;
	const months = Math.round(days / 30);
	if (months < 12) return `${months}mo ago`;
	return `${Math.round(months / 12)}y ago`;
}
