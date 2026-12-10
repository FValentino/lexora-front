import Link from "next/link";

type BackLinkProps = {
  href: string;
  children: React.ReactNode;
};

export default function BackLink({ href, children }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="mb-4 inline-block text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid"
    >
      <span aria-hidden="true">←</span> {children}
    </Link>
  );
}