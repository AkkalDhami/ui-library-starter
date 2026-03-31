import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="relative text-lg font-medium sm:text-xl">
      <span>ServerCN</span>
    </Link>
  );
}
