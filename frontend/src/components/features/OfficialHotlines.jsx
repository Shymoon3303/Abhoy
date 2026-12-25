import "./OfficialHotlines.css";

// Real government numbers, transcribed from the source below. No tel: links:
// calling stays disabled in this prototype.
const SOURCE = "https://www.sec.gov.bd/e-governance-innovation";
const CHECKED = "2026-12-25";

const hotlines = [
  ["999", "National Emergency Service", "জাতীয় জরুরি সেবা"],
  ["16263", "Health Window (Shastho Batayan)", "স্বাস্থ্য বাতায়ন"],
  ["1098", "Child Support", "শিশু সহায়তা"],
  ["109", "Violence Against Women and Children", "নারী ও শিশু নির্যাতন প্রতিরোধ"],
  ["333", "Government Information and Services", "সরকারি তথ্য ও সেবা"],
];

export default function OfficialHotlines({ isBangla }) {
  const t = (en, bn) => (isBangla ? bn : en);

  return (
    <section className="official" aria-labelledby="official-title">
      <h2 id="official-title">{t("Official government hotlines", "সরকারি হটলাইন")}</h2>
      <ul>
        {hotlines.map(([number, en, bn]) => (
          <li key={number}>
            <strong>{number}</strong>
            <span>{t(en, bn)}</span>
          </li>
        ))}
      </ul>
      <p>
        {t("Dial from your phone. Listed on a government website, checked", "ফোন থেকে ডায়াল করুন। সরকারি ওয়েবসাইট থেকে নেওয়া, যাচাইয়ের তারিখ")} {CHECKED}.{" "}
        <a href={SOURCE} target="_blank" rel="noopener noreferrer">{t("Source", "উৎস")}</a>
      </p>
    </section>
  );
}
