export function Footer() {
  return (
    <footer className="mt-auto flex flex-wrap items-center justify-center gap-x-6 border-t px-4 py-2 text-sm text-muted-foreground sm:justify-between sm:px-12">
      <span>© {new Date().getFullYear()} Lunch Pro. All rights reserved.</span>
      <span>
        Powered by{" "}
        <a href="https://imperium.rw" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-link">
          Imperium Ltd.
        </a>
      </span>
    </footer>
  );
}
