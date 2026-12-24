import Link from "next/link";
import { BrandLink } from "@/components/brand";

export default function WebSuggestPage() {
  return (
    <main className="website">
      <header className="masthead">
        <BrandLink />
        <Link className="back-link" href="/">← Explore</Link>
      </header>
      <section className="web-suggest">
        <h1>Found somewhere good?</h1>
        <div className="suggest-layout">
          <div className="photo-upload">Add a photo</div>
          <form>
            <label>Name of the spot<input /></label>
            <label>Area<input /></label>
            <label>Why should we go?<textarea /></label>
            <fieldset>
              <legend>How do you know it is Halaal?</legend>
              <button type="button">Saw a certificate</button>
              <button type="button">Owner told me</button>
              <button type="button">Not sure</button>
            </fieldset>
            <button className="action-full" type="submit">Share this spot</button>
          </form>
        </div>
      </section>
    </main>
  );
}
