import ContactForm from "@/components/ContactForm";

export const metadata = {
  title: "Contact",
  description: "Contact TypingPro to report a problem, suggest a practice passage or ask a question.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <section className="band">
      <div className="wrap">
        <h1>Contact</h1>
        <p>Found a bug, want a new kind of passage, or preparing for a specific test? Send a message.</p>
        <ContactForm />
      </div>
    </section>
  );
}
