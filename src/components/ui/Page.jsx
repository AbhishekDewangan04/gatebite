export default function Page({ children, className = "" }) {
  return (
    <main className={`mx-auto w-full max-w-[1440px] overflow-x-hidden px-4 pb-24 pt-10 sm:px-5 md:px-8 ${className}`}>
      {children}
    </main>
  );
}