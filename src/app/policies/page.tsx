export default function PoliciesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Official Policies</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
          Terms, Cancellation, Refund & Privacy
        </h1>
      </div>

      <section className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-white">Terms & Conditions</h2>
        <ul className="list-disc pl-5 space-y-2 text-xs leading-relaxed text-cinema-muted">
          <li>karurcinemas.com is the official authorized online ticket-booking source for Karur Cinemas.</li>
          <li>Ticket availability and pricing details are subject to change by theatre management.</li>
          <li>Children above the age of 3 years will be charged for a full ticket.</li>
          <li>Online convenience fees and applicable GST are shown transparently prior to checkout.</li>
        </ul>
      </section>

      <section id="cancellation" className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-white">Cancellation & Refund Policy</h2>
        <ul className="list-disc pl-5 space-y-2 text-xs leading-relaxed text-cinema-muted">
          <li>
            Karur Cinemas does not have a customer-initiated cancellation facility for online or box-office tickets. All ticket sales are final unless a show is cancelled, rescheduled, or the facility is closed due to unforeseen circumstances.
          </li>
          <li>
            If a show is cancelled or rescheduled by management, online customers receive a full refund via their original payment method. Box-office ticket holders must present their original physical ticket at the theatre counter (management is not responsible for lost or stolen physical tickets).
          </li>
          <li>
            For failed transactions where money is deducted without ticket confirmation, auto-refunds are typically processed within 7 working days. Customers may check booking history or submit a Reach Us inquiry with their transaction reference.
          </li>
        </ul>
      </section>

      <section id="privacy" className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-white">Privacy Policy</h2>
        <p className="text-xs leading-relaxed text-cinema-muted">
          Karur Cinemas collects voluntarily provided personal details (such as name, mobile number, and email ID) during registration, ticket booking, and support inquiries, along with technical session data required for security and booking verification. Privacy-related inquiries can be directed to{" "}
          <a href="mailto:KarurCinemas@gmail.com" className="text-cinema-gold underline">
            KarurCinemas@gmail.com
          </a>
          .
        </p>
      </section>
    </div>
  );
}
