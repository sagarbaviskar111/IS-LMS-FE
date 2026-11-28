import sharedStyles from "./landing.module.css";
import { WHAT_IT_IS, WHO_IT_IS_FOR, WHY_IT_EXISTS } from "@/lib/seoContent";

const CARDS: [string, string][] = [
  ["What it is", WHAT_IT_IS],
  ["Why we built it", WHY_IT_EXISTS],
  ["Who it is for", WHO_IT_IS_FOR],
];

// Plain-language answers that visitors, search engines and AI assistants can quote.
export default function LandingAbout() {
  return (
    <section id="about" className={sharedStyles.section}>
      <div className={sharedStyles.container}>
        <div className={sharedStyles.sectionHead}>
          <h2 className={sharedStyles.sectionTitle}>What is InstituteSathi?</h2>
        </div>
        <div className={sharedStyles.grid3}>
          {CARDS.map(([title, text]) => (
            <div className={sharedStyles.card} key={title}>
              <h3>{title}</h3>
              <p style={{ marginTop: 10 }}>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
