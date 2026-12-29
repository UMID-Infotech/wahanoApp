import { useCompany } from "@/shared/api/companySettings";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SafarSurakshaBottomNav } from "@/features/website/safar-suraksha/components/SafarSurakshaBottomNav";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({ meta: [{ title: "Privacy Policy | Wahano Safar Suraksha" }] }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  const company = useCompany();
  const brand = company?.brandName ?? "WAHANO";
  return (
    <SafarSurakshaLanguageProvider>
      <div
        className="min-h-screen bg-paper text-copy-800"
        style={{ colorScheme: "light" }}
      >
        <header className="border-b border-copy-200">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
            <Link to="/" aria-label={brand + " home"}>
              <img
                src={company?.logoUrl || "/images/wahano-logo.jpeg"}
                alt={brand}
                className={
                  "h-10 w-auto " +
                  (company?.logoUrl ? "rounded bg-brand-950 px-2" : "")
                }
              />
            </Link>
            <Link to="/" className="text-sm font-semibold text-brand-800">
              Home
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-5 pb-32 pt-8 leading-7 sm:pt-12">
          <article lang="en">
            <h1 className="mb-6 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {brand} – PRIVACY POLICY
            </h1>
            <p className="my-3">Effective Date: 19 November 2026</p>
            <p className="my-3">Last Updated: 19 November 2026</p>
            <p className="my-3">
              Website:{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href={company?.websiteUrl}
              >
                {company?.websiteUrl ?? "—"}
              </a>
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              1. Introduction
            </h2>
            <p className="my-3">
              Sahita CabsWale Innovations Private Limited, operating under the
              brand name Wahano (“Wahano”, “Company”, “we”, “us” or “our”),
              respects your privacy and is committed to protecting your personal
              information.
            </p>
            <p className="my-3">
              This Privacy Policy explains how we collect, use, store, access,
              disclose and protect personal information when you visit{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href={company?.websiteUrl}
              >
                {company?.websiteUrl ?? "—"}
              </a>
              , purchase a membership, contact our support team or use
              associated services.
            </p>
            <p className="my-3">
              Wahano operates as the retail distribution, marketing, customer
              education and first-level support partner for a digital dashboard
              and associated services delivered through Sproutech Solutions
              Private Limited, operating under the Lawyered brand.
            </p>
            <p className="my-3">
              This Privacy Policy should be read together with our Terms &amp;
              Conditions.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              2. Information We Collect
            </h2>
            <p className="my-3">
              Depending on the services used and information required for
              membership registration, we may collect the following categories
              of personal information.
            </p>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              2.1 Personal Information
            </h3>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Full name.</li>
              <li>Mobile number.</li>
              <li>Email address.</li>
              <li>Residential or communication address, where required.</li>
              <li>
                Date of birth and age-related information, where required for
                insurance eligibility or verification.
              </li>
            </ul>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              2.2 Vehicle and Document Information
            </h3>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Vehicle registration number.</li>
              <li>Vehicle category and type.</li>
              <li>Driving licence information, where required.</li>
              <li>Vehicle registration certificates.</li>
              <li>Vehicle insurance information.</li>
              <li>Other vehicle-related documents.</li>
              <li>Traffic challan information.</li>
            </ul>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              2.3 Payment and Transaction Information
            </h3>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Membership purchase details.</li>
              <li>Payment status.</li>
              <li>Transaction reference numbers.</li>
              <li>Invoice and billing information.</li>
              <li>Applicable tax details.</li>
            </ul>
            <p className="my-3">
              Payments may be processed through authorised third-party payment
              gateways.
            </p>
            <p className="my-3">
              Wahano does not intend to collect or store customers’ complete
              debit card details, credit card security codes, UPI PINs or
              banking passwords.
            </p>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              2.4 Dashboard and Membership Information
            </h3>
            <p className="my-3">
              Information associated with the membership may include:
            </p>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Dashboard registration and account information.</li>
              <li>Membership purchase and activation status.</li>
              <li>Vehicle and document information.</li>
              <li>Wallet point balances and usage records.</li>
              <li>Challan checking and payment information.</li>
              <li>Customer support requests.</li>
              <li>
                Legal assistance requests and related service information.
              </li>
              <li>Insurance enrolment and policy-related information.</li>
            </ul>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              2.5 Technical Information
            </h3>
            <p className="my-3">
              When customers visit our website, certain technical information
              may be collected, including:
            </p>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>IP address.</li>
              <li>Browser type.</li>
              <li>Device information.</li>
              <li>Operating system.</li>
              <li>Website usage information.</li>
              <li>Cookies and similar technologies.</li>
              <li>Website interaction and diagnostic information.</li>
            </ul>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              3. How We Use Personal Information
            </h2>
            <p className="my-3">
              We may use personal information for the following purposes:
            </p>
            <ol className="my-4 list-decimal space-y-1 pl-6">
              <li>Processing membership purchases.</li>
              <li>Generating invoices and payment confirmations.</li>
              <li>
                Facilitating membership registration and dashboard activation.
              </li>
              <li>
                Sharing required information with Sproutech Solutions Private
                Limited / Lawyered LOTS24x7.
              </li>
              <li>
                Facilitating insurance enrolment with the relevant insurer and
                authorised TPA.
              </li>
              <li>Providing customer education and onboarding assistance.</li>
              <li>Explaining dashboard features and usage.</li>
              <li>Responding to customer queries and complaints.</li>
              <li>Providing membership-related communications and updates.</li>
              <li>Maintaining business, accounting and transaction records.</li>
              <li>Detecting fraudulent activity and preventing misuse.</li>
              <li>Improving website functionality and customer experience.</li>
              <li>Complying with legal and regulatory obligations.</li>
            </ol>
            <p className="my-3">
              Marketing communications shall be subject to applicable consent
              and communication preference requirements.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              4. Sharing of Personal Information
            </h2>
            <p className="my-3">
              Wahano may share relevant personal information with the following
              entities where necessary for membership and service delivery.
            </p>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              4.1 Sproutech Solutions Private Limited / Lawyered LOTS24x7
            </h3>
            <p className="my-3">
              Legal Entity: Sproutech Solutions Private Limited
            </p>
            <p className="my-3">
              Address: India Accelerator Coworking, Lower Ground Floor,
              LG-007-02, MGF Metropolis Mall, MG Road, Gurugram, Haryana –
              122002, India.
            </p>
            <p className="my-3">
              Website:{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href="https://www.lawyered.in"
              >
                www.lawyered.in
              </a>
            </p>
            <p className="my-3">
              Email:{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href="mailto:info@lawyered.in"
              >
                info@lawyered.in
              </a>
            </p>
            <p className="my-3">
              Sproutech Solutions Private Limited operates the underlying
              dashboard and associated service infrastructure under the Lawyered
              brand.
            </p>
            <p className="my-3">
              Relevant customer information may be made available to the service
              provider for:
            </p>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Membership registration.</li>
              <li>Dashboard account creation and activation.</li>
              <li>Customer and vehicle information management.</li>
              <li>Document management.</li>
              <li>Challan checking and payment facilities.</li>
              <li>Legal assistance requests.</li>
              <li>Wallet point administration.</li>
              <li>Insurance enrolment coordination.</li>
              <li>Technical and operational support.</li>
            </ul>
            <p className="my-3">
              The service provider provides Wahano with an administrative
              dashboard through which authorised Wahano personnel can access
              relevant membership and customer information for sales
              administration, activation assistance and customer support.
            </p>
            <p className="my-3">
              Customer information is maintained within the relevant systems and
              administrative infrastructure provided by the service provider,
              subject to the applicable contractual and legal arrangements.
            </p>
            <p className="my-3">
              Wahano and Sproutech Solutions Private Limited may each retain or
              access relevant information for their respective authorised
              business and service-delivery purposes.
            </p>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              4.2 Insurance Provider
            </h3>
            <p className="my-3">
              Relevant customer information may be shared with the applicable
              insurance entities for enrolment, policy administration,
              verification and claims processing.
            </p>
            <p className="my-3">The current master policy identifies:</p>
            <p className="my-3">Insurer: Zuno General Insurance Limited.</p>
            <p className="my-3">
              Policyholder / insured entity: Sproutech Solutions Private
              Limited.
            </p>
            <p className="my-3">
              Insurance intermediary: Marsh India Insurance Brokers Private
              Limited.
            </p>
            <p className="my-3">
              Third-Party Administrator: Volo Health Insurance TPA Private
              Limited.
            </p>
            <p className="my-3">
              The insurer and TPA may process information for eligibility
              verification, enrolment, policy administration, claim processing
              and related insurance services.
            </p>
            <p className="my-3">
              The insurer and TPA process information in accordance with
              applicable insurance regulations and their respective privacy
              policies.
            </p>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              4.3 Payment Gateway and Financial Service Providers
            </h3>
            <p className="my-3">
              Relevant transaction information may be shared with authorised
              payment gateways, banks and financial service providers for
              payment processing, verification, reconciliation and legally
              required refunds.
            </p>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              4.4 Technology and Hosting Providers
            </h3>
            <p className="my-3">
              We may use authorised service providers for website hosting, cloud
              infrastructure, security, communication, analytics and technical
              support.
            </p>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              4.5 Franchise and Travel Partners
            </h3>
            <p className="my-3">
              Where a customer purchases through an authorised franchise or
              travel partner, limited information may be shared for purchase
              attribution, membership onboarding and customer assistance.
            </p>
            <p className="my-3">
              Such information must be used only for authorised purposes and in
              accordance with applicable privacy requirements.
            </p>
            <h3 className="mb-2 mt-6 text-lg font-semibold text-copy-900">
              4.6 Government and Regulatory Authorities
            </h3>
            <p className="my-3">
              Information may be disclosed where required by applicable law,
              court orders, regulatory directions or lawful requests from
              competent authorities.
            </p>
            <p className="my-3">
              Wahano does not sell customers’ personal information to third
              parties for their independent marketing purposes.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              5. Role of Wahano and Third-Party Service Providers
            </h2>
            <p className="my-3">
              Wahano is responsible for the collection and processing activities
              undertaken by it in connection with its website, retail
              distribution, customer communication and support operations.
            </p>
            <p className="my-3">
              Sproutech Solutions Private Limited / Lawyered LOTS24x7 provides
              and administers the underlying dashboard and associated service
              facilities.
            </p>
            <p className="my-3">
              Depending on the particular processing activity and contractual
              arrangement, each entity may act as an independent Data Fiduciary
              or as a processor acting on behalf of another entity under
              applicable law.
            </p>
            <p className="my-3">
              The respective roles and responsibilities shall be governed by
              applicable law and the contractual arrangements between the
              parties.
            </p>
            <p className="my-3">
              Customers should also review the applicable privacy policies of
              the respective service providers.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              6. Data-Sharing Arrangement Between Wahano and Sproutech Solutions
              Private Limited
            </h2>
            <p className="my-3">
              Wahano and Sproutech Solutions Private Limited currently exchange
              and access relevant customer information for membership
              registration, dashboard activation, customer support and
              associated service delivery.
            </p>
            <p className="my-3">
              Sproutech Solutions Private Limited provides Wahano with
              administrative dashboard access through which authorised Wahano
              personnel can view relevant customer and membership information.
            </p>
            <p className="my-3">
              Both organisations may retain relevant information for their
              respective authorised operational and legal purposes.
            </p>
            <p className="my-3">
              The formal written data-sharing agreement between Wahano and
              Sproutech Solutions Private Limited is currently pending
              finalisation and execution.
            </p>
            <p className="my-3">
              Until the agreement is executed, both organisations are required
              to handle customer information only for authorised purposes and in
              accordance with applicable privacy and data protection laws,
              including applicable requirements concerning security, access
              control, retention, deletion, grievance handling and breach
              notification.
            </p>
            <p className="my-3">
              The pending agreement does not remove or reduce either
              organisation’s independent legal responsibilities for the personal
              information it processes.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              7. Consent and Lawful Processing
            </h2>
            <p className="my-3">
              Wahano collects and processes personal information for specified
              and legitimate purposes in accordance with applicable Indian
              privacy and data protection laws.
            </p>
            <p className="my-3">
              Where consent is legally required, we will obtain it through an
              appropriate affirmative action.
            </p>
            <p className="my-3">
              Customers may withdraw consent where processing is based on
              consent, subject to applicable law.
            </p>
            <p className="my-3">
              Withdrawal of consent may affect our ability to facilitate certain
              membership or associated services.
            </p>
            <p className="my-3">
              Such withdrawal does not invalidate processing lawfully undertaken
              before the withdrawal or processing otherwise permitted or
              required by law.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              8. Data Storage and Retention
            </h2>
            <p className="my-3">
              Relevant customer and membership information may be maintained
              through:
            </p>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>
                Wahano’s authorised business and customer support records.
              </li>
              <li>
                The administrative dashboard and infrastructure provided by
                Sproutech Solutions Private Limited / Lawyered LOTS24x7.
              </li>
              <li>Relevant insurer and TPA systems.</li>
              <li>Authorised payment gateway and transaction records.</li>
            </ul>
            <p className="my-3">
              Both Wahano and the service provider may retain or access
              information relevant to their respective operational and legal
              responsibilities.
            </p>
            <p className="my-3">
              Information shall be retained only for as long as necessary for
              the purposes for which it was collected, including:
            </p>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Membership administration.</li>
              <li>Customer support.</li>
              <li>Service delivery.</li>
              <li>Financial and accounting records.</li>
              <li>Legal and regulatory compliance.</li>
              <li>Dispute resolution.</li>
              <li>Fraud prevention and security.</li>
            </ul>
            <p className="my-3">
              Information may be retained for longer where required by
              applicable law or for the establishment, exercise or defence of
              legal claims.
            </p>
            <p className="my-3">
              When information is no longer required, it shall be erased or
              anonymised in accordance with applicable legal obligations and
              retention requirements.
            </p>
            <p className="my-3">
              Customers should note that information maintained independently by
              an insurer, TPA or other service provider is also subject to that
              entity’s retention policies and applicable laws.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              9. Data Security
            </h2>
            <p className="my-3">
              We take reasonable technical and organisational measures to
              protect personal information against unauthorised access,
              disclosure, alteration, loss or misuse.
            </p>
            <p className="my-3">
              Access to relevant customer information is intended to be
              restricted to authorised personnel for legitimate business and
              service-delivery purposes.
            </p>
            <p className="my-3">
              The dashboard and its administrative infrastructure are maintained
              by the relevant service provider.
            </p>
            <p className="my-3">
              Customers are advised not to share their passwords, OTPs, payment
              credentials or other confidential authentication information.
            </p>
            <p className="my-3">
              Although reasonable security measures are implemented, no
              electronic transmission or storage system can be guaranteed to be
              completely secure.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              10. Cookies and Website Technologies
            </h2>
            <p className="my-3">
              Our website may use cookies and similar technologies to:
            </p>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Improve website functionality.</li>
              <li>Understand website traffic.</li>
              <li>Maintain user preferences.</li>
              <li>Improve website security.</li>
              <li>Analyse website performance.</li>
              <li>Improve customer experience.</li>
            </ul>
            <p className="my-3">
              Customers may manage cookies through their browser settings.
            </p>
            <p className="my-3">
              Where legally required, appropriate notice and consent mechanisms
              will be provided.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              11. Customer Privacy Rights
            </h2>
            <p className="my-3">
              Subject to applicable law, customers may have the right to:
            </p>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Obtain information about personal data being processed.</li>
              <li>
                Request correction or updating of inaccurate personal
                information.
              </li>
              <li>
                Request erasure of personal information where legally
                permissible.
              </li>
              <li>Withdraw consent where processing is based on consent.</li>
              <li>
                Raise grievances concerning the processing of personal
                information.
              </li>
              <li>
                Nominate another individual to exercise applicable rights in
                circumstances permitted by law.
              </li>
            </ul>
            <p className="my-3">
              Requests relating to information independently processed by
              Sproutech Solutions Private Limited, Zuno General Insurance
              Limited or the TPA may also need to be submitted directly to the
              relevant organisation.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              12. Children’s Personal Information
            </h2>
            <p className="my-3">
              The Wahano membership is primarily intended for adult drivers,
              vehicle owners and authorised users.
            </p>
            <p className="my-3">
              We do not knowingly seek personal information directly from
              children for independent membership purchases.
            </p>
            <p className="my-3">
              Where the processing of children’s personal information is
              required, applicable parental consent and other legal requirements
              shall be followed.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              13. Third-Party Websites and Applications
            </h2>
            <p className="my-3">
              Our website may contain links to or integrations with third-party
              websites, applications, payment gateways and service platforms.
            </p>
            <p className="my-3">
              Wahano does not control the privacy practices of independently
              operated third-party platforms.
            </p>
            <p className="my-3">
              Customers should review the relevant privacy policies before
              submitting personal information to such platforms.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              14. Marketing and Communication
            </h2>
            <p className="my-3">
              We may communicate with customers through telephone calls, SMS,
              email, WhatsApp or other permitted communication channels for:
            </p>
            <ul className="my-4 list-disc space-y-1 pl-6">
              <li>Purchase confirmations.</li>
              <li>Membership activation.</li>
              <li>Important service notifications.</li>
              <li>Customer support.</li>
              <li>Membership information.</li>
              <li>
                Promotional communications, where appropriately authorised.
              </li>
            </ul>
            <p className="my-3">
              Customers may opt out of promotional communications in accordance
              with applicable law.
            </p>
            <p className="my-3">
              Essential transactional and service-related communications may
              continue where necessary to fulfil the membership or comply with
              legal obligations.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              15. Personal Data Breaches
            </h2>
            <p className="my-3">
              In the event of a personal data breach affecting information under
              our responsibility, we shall take appropriate steps to
              investigate, contain and address the incident.
            </p>
            <p className="my-3">
              Where required by applicable law, affected individuals and
              relevant authorities shall be notified within the prescribed
              timelines.
            </p>
            <p className="my-3">
              Where a breach occurs within the infrastructure or operations of
              an independent service provider, the relevant contractual and
              statutory incident-response responsibilities shall apply.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              16. Changes to This Privacy Policy
            </h2>
            <p className="my-3">
              We may update this Privacy Policy from time to time to reflect
              changes in our business operations, technology, service-provider
              arrangements or applicable laws.
            </p>
            <p className="my-3">
              Updated versions will be published on{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href={company?.websiteUrl}
              >
                {company?.websiteUrl ?? "—"}
              </a>{" "}
              with a revised effective date or last- updated date.
            </p>
            <p className="my-3">
              Customers are encouraged to review this policy periodically.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              17. Privacy and Grievance Contact
            </h2>
            <p className="my-3">
              For questions, complaints or requests concerning personal
              information collected or processed by Wahano, customers may
              contact:
            </p>
            <p className="my-3">Privacy and Grievance Contact – Wahano</p>
            <p className="my-3">
              Company: Sahita CabsWale Innovations Private Limited
            </p>
            <p className="my-3">Brand: Wahano</p>
            <p className="my-3">Contact Person: Ruchika Chhabra</p>
            <p className="my-3">
              Designation: Customer Support / Grievance Contact
            </p>
            <p className="my-3">
              Email:{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href={company ? "mailto:" + company.supportEmail : undefined}
              >
                {company?.supportEmail ?? "—"}
              </a>
            </p>
            <p className="my-3">
              Phone:{" "}
              <a href={company ? "tel:" + company.grievanceNumber : undefined}>
                {company?.grievanceNumber ?? "—"}
              </a>
            </p>
            <p className="my-3">Registered Office: {company?.address ?? "—"}</p>
            <p className="my-3">
              Website:{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href={company?.websiteUrl}
              >
                {company?.websiteUrl ?? "—"}
              </a>
            </p>
            <p className="my-3">
              Requests will be acknowledged and addressed within the timelines
              prescribed by applicable law.
            </p>
            <p className="my-3">
              For information independently processed by Sproutech Solutions
              Private Limited / Lawyered LOTS24x7 or the insurer, customers may
              also contact the respective organisations through their published
              privacy and grievance channels.
            </p>
            <h2 className="mb-3 mt-9 text-xl font-bold text-ink">
              18. Governing Law
            </h2>
            <p className="my-3">
              This Privacy Policy shall be governed by the applicable laws of
              India, including the Digital Personal Data Protection Act, 2023,
              and the rules and regulations made thereunder, to the extent
              applicable and in force.
            </p>
            <p className="my-3">{brand}</p>
            <p className="my-3">Driver Protection &amp; Digital Dashboard</p>
            <p className="my-3">
              Operated by Sahita CabsWale Innovations Private Limited
            </p>
            <p className="my-3">{company?.address ?? "—"}</p>
            <p className="my-3">
              Website:{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href={company?.websiteUrl}
              >
                {company?.websiteUrl ?? "—"}
              </a>
            </p>
            <p className="my-3">
              Email:{" "}
              <a
                className="text-brand-800 underline underline-offset-2"
                href={company ? "mailto:" + company.supportEmail : undefined}
              >
                {company?.supportEmail ?? "—"}
              </a>
            </p>
          </article>
        </main>
        <SafarSurakshaBottomNav />
      </div>
    </SafarSurakshaLanguageProvider>
  );
}
