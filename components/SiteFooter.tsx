export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--rule)] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--muted-2)] text-center sm:text-left">
            Memory estimates based on typical usage. Speed estimates are theoretical maximums.
          </p>
          <div className="flex items-center gap-4 text-xs text-[var(--muted-2)]">
            <span>Built for the local AI community</span>
            <a
              href="https://twitter.com/geniusyinka"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--foreground)] transition-colors"
            >
              @geniusyinka
            </a>
            <a
              href="mailto:info@pithoslabs.org"
              className="hover:text-[var(--foreground)] transition-colors"
            >
              info@pithoslabs.org
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
