/** Re-mounts on every navigation, so each page eases in. CSS-only: content is visible even before JS loads. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in flex flex-1 flex-col">{children}</div>;
}
