import Link from "next/link";
import { BrandLink } from "@/components/brand";

export default function WebOrderPage() {
  return (
    <main className="website">
      <header className="masthead">
        <BrandLink />
        <Link className="back-link" href="/">← Explore</Link>
      </header>
      <section className="web-order">
        <h1>Corner Grill</h1>
        <div className="verified">✓ Verified Halaal · Owner claimed<p>[Certifier] certificate, valid to [expiry date]</p></div>
        <div className="order-layout">
          <div className="menu">
            <div className="menu-item"><div className="menu-photo">Photo</div><div><h2>Lamb chops</h2><p>R185</p></div><button>+</button></div>
            <div className="menu-item"><div className="menu-photo">Photo</div><div><h2>Chicken prego roll</h2><p>R79</p></div><button>+</button></div>
            <div className="menu-item"><div className="menu-photo">Photo</div><div><h2>Beef burger</h2><p>R85</p></div><button>+</button></div>
            <div className="menu-item"><div className="menu-photo">Photo</div><div><h2>Masala chips</h2><p>R45</p></div><button>+</button></div>
            <div className="menu-item"><div className="menu-photo">Photo</div><div><h2>Mango lassi</h2><p>R35</p></div><button>+</button></div>
          </div>
          <aside className="order-summary">
            <h2>Your order</h2>
            <p>Tap + to start an order for collection.</p>
            <div className="total"><b>Total</b><b>R0</b></div>
          </aside>
        </div>
      </section>
    </main>
  );
}
