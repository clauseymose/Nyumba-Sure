import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";

export const metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/tenant"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 mb-6"
        >
          <ArrowLeft size={15} /> Back to listings
        </Link>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-8">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
            <Building2 size={22} />
            <span className="text-sm font-bold uppercase tracking-wide">Nyumba Sure</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Terms and Conditions
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Last updated: December 2026
          </p>

          <div className="space-y-5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            <section>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">1. Free to use</h2>
              <p>
                Nyumba Sure is a free rental-listing platform. We do not charge tenants, landlords,
                or any other users any fees, and no payment is required to browse listings, book a
                site visit, or contact a landlord.
              </p>
            </section>

            <section>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">2. Site visit bookings</h2>
              <p>
                When you submit a site-visit booking request, you confirm that the details you
                provide (your name, phone number, email address, preferred contact method, visit
                date, and time) are accurate. You consent to the landlord contacting you using the
                contact method you selected so they can confirm, reschedule, or arrange the visit.
              </p>
            </section>

            <section>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">3. Your responsibilities</h2>
              <p>
                You agree to provide truthful information, to use the platform only for lawful
                purposes, and not to submit false or spam booking requests. Site visits are
                arranged between you and the landlord; please communicate directly with the landlord
                about any changes or cancellations.
              </p>
            </section>

            <section>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">4. Listings and approvals</h2>
              <p>
                All landlords are reviewed and verified by our team, and every property listing is
                checked by an administrator before it is published. Nyumba Sure is not a party to
                any rental agreement between a tenant and a landlord.
              </p>
            </section>

            <section>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">5. Contact</h2>
              <p>
                Questions about these terms? Reach us at{" "}
                <a href="mailto:support@nyumbasure.com" className="text-blue-600 dark:text-blue-400 hover:underline">
                  support@nyumbasure.com
                </a>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
