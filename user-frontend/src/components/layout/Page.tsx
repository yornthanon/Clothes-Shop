export function Page({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-4 py-8 md:px-8 ${className}`}>{children}</div>;
}
