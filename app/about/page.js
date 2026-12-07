import Link from "next/link";

export const metadata = {
  title: "About",
  description: "Learn how TypingPro prepares data-entry candidates for difficult words, punctuation, numbers and realistic typing tests.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <section className="band">
      <div className="wrap prose">
        <h1>About TypingPro</h1>
        <p>
          TypingPro was built after a real data entry typing test: 40 WPM at home dropped to 13 WPM in the exam hall,
          because the passage was full of difficult words, brackets, semicolons and numbers that ordinary typing
          practice never covers.
        </p>
        <p>
          So the tests here are deliberately hard. Passages mix long legal, medical and technical vocabulary with signs,
          CNIC numbers, amounts and codes, and the exam view behaves like test software: no live highlighting, and a word
          turns red only after you type it wrong.
        </p>
        <h3>How scoring works</h3>
        <ul>
          <li>5 characters (including spaces and signs) count as 1 word.</li>
          <li>Each word with one or more mistakes deducts 5 characters.</li>
          <li>Net WPM = (characters typed − 5 × wrong words) ÷ 5 ÷ minutes.</li>
          <li>Accuracy = adjusted characters ÷ characters typed.</li>
        </ul>
        <p>Practice passages are sample text written for this site; all names, CNICs and figures in them are invented.</p>
        <p><Link className="btn" href="/test">Take a test</Link></p>
      </div>
    </section>
  );
}
