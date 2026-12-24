"use client";

import { useState } from "react";

const items = [
  { name: "Lamb chops", price: 185 },
  { name: "Chicken prego roll", price: 79 },
  { name: "Beef burger", price: 85 },
  { name: "Masala chips", price: 45 },
  { name: "Mango lassi", price: 35 },
];

export function OrderExperience({ variant }: { variant: "desktop" | "mobile" }) {
  const [count, setCount] = useState(0);

  if (variant === "mobile") {
    return (
      <>
        <nav className="mobile-menu-tabs" aria-label="Menu categories"><button className="active">Grill</button><button>Sides</button><button>Drinks</button></nav>
        <div className="mobile-menu">
          {items.map((item) => (
            <div className="mobile-menu-item" key={item.name}>
              <div className="menu-photo">Photo</div>
              <div><h2>{item.name}</h2><p>R{item.price}</p></div>
              <button onClick={() => setCount((value) => value + 1)} aria-label={`Add ${item.name}`}>+</button>
            </div>
          ))}
        </div>
        <aside className="mobile-checkout">
          <ol aria-label="Checkout steps"><li className="active"><b>1</b> Menu</li><li><b>2</b> Details</li><li><b>3</b> Review</li></ol>
          <p>{count ? `${count} item${count === 1 ? "" : "s"} selected` : "Tap + to start an order for collection"}</p>
          <button disabled={!count}>Continue</button>
        </aside>
      </>
    );
  }

  return (
    <div className="order-layout">
      <div className="menu">
        {items.map((item) => (
          <div className="menu-item" key={item.name}>
            <div className="menu-photo">Photo</div><div><h2>{item.name}</h2><p>R{item.price}</p></div>
            <button onClick={() => setCount((value) => value + 1)} aria-label={`Add ${item.name}`}>+</button>
          </div>
        ))}
      </div>
      <aside className="order-summary"><h2>Your order</h2><p>{count ? `${count} item${count === 1 ? "" : "s"} selected` : "Tap + to start an order for collection."}</p><div className="total"><b>Total</b><b>R0</b></div></aside>
    </div>
  );
}
