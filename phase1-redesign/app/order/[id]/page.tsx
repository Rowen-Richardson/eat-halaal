import Link from "next/link";
import { BrandLink } from "@/components/brand";
import { OrderExperience } from "@/components/order-experience";

export default function OrderPage() {
  return (
    <>
      <main className="desktop-layout website">
        <header className="masthead"><BrandLink /><Link className="back-link" href="/">← Explore</Link></header>
        <section className="web-order">
          <h1>Corner Grill</h1>
          <div className="verified">✓ Verified Halaal · Owner claimed<p>[Certifier] certificate, valid to [expiry date]</p></div>
          <OrderExperience variant="desktop" />
        </section>
      </main>

      <main className="mobile-layout mobile-order">
        <div className="mobile-order-photo">Restaurant photo</div>
        <section>
          <header><h1>Corner Grill</h1><Link href="/" aria-label="Back to feed">← Feed</Link></header>
          <div className="mobile-verified">✓ Verified Halaal · Owner claimed<p>[Certifier] certificate, valid to [expiry date]</p></div>
          <OrderExperience variant="mobile" />
        </section>
      </main>
    </>
  );
}
