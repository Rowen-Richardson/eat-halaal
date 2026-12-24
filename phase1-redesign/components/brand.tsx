import Image from "next/image";
import Link from "next/link";

export function BrandLink() {
  return (
    <Link className="brand" href="/" aria-label="Eat Halaal home">
      <Image src="/eat-halaal-mark.png" alt="" width={34} height={48} />
      <span>EAT HALAAL</span>
    </Link>
  );
}
