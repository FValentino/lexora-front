import LibraryNavigation from "@/components/LibraryNavigation";

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LibraryNavigation />
      {children}
    </>
  );
}
