import { companySettingsLink, groups } from "./navigation";
type Entry = [string, string, string, string];
type Path =
  | (typeof groups)[number]["links"][number]["path"]
  | typeof companySettingsLink.path;
type Section = Exclude<Path, "/admin/tutorials">;
// Each guide has a task, steps, expected result and troubleshooting advice.
const entries: Record<Section, Entry> = {
  "/admin/company-settings": [
    "Manage company details",
    "Review the prefilled company identity, website, contact numbers and logo URL. Save to update public website and mobile app.",
    "Admin notification emails are private and read-only. Login and SMTP configuration are unchanged.",
    "Reload if another administrator changed the settings. Existing unrelated database records are never overwritten.",
  ],
  "/admin/dashboard": [
    "Read your business reports",
    "Start with All Services, select a date range and narrow the results by service. In Sales, filter by source, partner or status. Open a transaction or export the CSV.",
    "Overview shows totals. Finance explains profit. Partners ranks sales. Reviews and Operations show activity and work awaiting action.",
    "Dates use IST. Verified sales use the payment date. Other attempts use their creation date. Check the labels on current balances and snapshot cards.",
  ],
  "/admin/business-rules": [
    "Change commission, wallet or review rules",
    "Choose a service and rule. Note the current values, enter the proposed values and check the preview before saving.",
    "The new version applies to eligible transactions from its effective date. Reconcile earlier sales against their recorded rules.",
    "Check whether each field expects rupees, coins, a percentage or a count. If the preview looks wrong, stop before saving.",
  ],
  "/admin/complaints": [
    "Resolve or reopen a complaint",
    "Filter by service and status. Read the history. Move an Open case to Under Review, then In Progress. Add resolution remarks when marking it Resolved.",
    "A resolved case can be closed or moved back to In Progress. Closed is final. Drivers receive status updates. Staff notes remain private.",
    "If another administrator has changed the case, refresh and review the latest history before acting.",
  ],
  "/admin/enquiries": [
    "Assign a callback",
    "Select All Services. Open the enquiry, assign an owner and record the call outcome in the follow-up.",
    "The assignment identifies who should call. Follow-up notes help the next person continue the conversation.",
    "Callback enquiries have no service link. Check the phone number and recent notes before creating another record.",
  ],
  "/admin/reviews": [
    "Review ratings and flagged feedback",
    "Choose Review & Rating. Open a pending or flagged review. Check the ride and feedback before taking a moderation action.",
    "The status shows where the review is in the process. The verified rating and total review count measure different things.",
    "If an action is missing, check the current status and the permissions assigned to the sub-admin.",
  ],
  "/admin/users": [
    "Manage account access",
    "Select Create sub-admin in Accounts. Enter a unique email and initial password. Check only required features. Select a view permission first to unlock related actions. Save, then filter by Sub-Admin to edit or deactivate access.",
    "New staff have no access by default. Permission changes end active sessions. Service editing includes plan pricing. Sales and commission summaries are read-only. Blocked users cannot sign in. Review changes in Admin activity.",
    "For sign-in issues, check the account status, blocked numbers and email. For an administrator, see Forgot Password.",
  ],
  "/admin/wallets": [
    "Reconcile a driver’s wallet",
    "Open the ledger and match credits, redemptions and expired coins to the relevant purchase.",
    "The minimum balance, coin value and redemption cap determine how much of the available balance can be applied.",
    "Issued coins may still be locked. Check the unlock date and any temporary checkout reservation.",
  ],
  "/admin/driver-directory": [
    "Verify a driver and manage the Verified badge",
    "Open the driver profile and inspect the documents. Complete your manual checks before marking the driver Verified.",
    "The badge displays on the verified profile. If a fee applies, create a separate service payment request in Payments.",
    "If a request is missing, check badge requests and mobile visibility in Manage services. Payment alone does not grant a badge.",
  ],
  "/admin/agents": [
    "Create an agent account",
    "Open Add Agent. Verify the name, unique phone number, email, location and role. Review the referral coupon before saving.",
    "An active agent can access the screens assigned to their role. The coupon links eligible sales to that agent.",
    "If the account already exists, check the user record and coupon owner before trying again.",
  ],
  "/admin/registrations": [
    "Review franchise registrations",
    "Open a pending request. Verify contact details and location. Check for an existing partner before deciding.",
    "After approval, check the partner’s account status and access.",
    "Match the phone or email to the existing partner to avoid a duplicate account.",
  ],
  "/admin/franchises": [
    "Check franchise performance",
    "Open a franchise record. Check contact details, status and sales. Select the same reporting period in Dashboard → Partners.",
    "Sales show business volume. Partner commissions show earnings.",
    "For a missing sale, check the referral, payment verification and service filter.",
  ],
  "/admin/agent-requests": [
    "Follow up on a partner enquiry",
    "Choose All Services. Open the enquiry and record Connected or Not connected after the call. Add a note when connected.",
    "The latest follow-up tells the team what happened on the call.",
    "An enquiry does not approve an account. Check Registration requests separately.",
  ],
  "/admin/partner-commissions": [
    "Reconcile partner earnings",
    "Choose a service, partner and month. Match verified sales to referrals and the applicable rule. Check each paid amount against its payout.",
    "Safar agents earn a fixed amount per eligible sale. Franchises earn the base rate through the monthly target and the higher rate on subsequent sales. Outstanding = earned − paid.",
    "Free and unverified orders earn no commission. Check the separate rule version for review sales.",
  ],
  "/admin/payments": [
    "Check a payment and its recorded cost",
    "For a payment request, select a driver and service. Check Cost to Wahano including GST, enter the margin before GST and the rate, then verify the driver total. Search by order ID to check collection and cost.",
    "Successful indicates verified collection. Free means nothing was payable. Pending and unverified attempts do not count as collections.",
    "If cost is blank, open Dashboard → Finance → Update missing cost. Check gateway evidence before asking for a second payment.",
  ],
  "/admin/drivers": [
    "Check a purchase and service activation",
    "Select Safar Suraksha. Open the application and compare the payment, plan, Lawyered response and coverage dates.",
    "A confirmed purchase may still be awaiting provider confirmation. Activation and expiry determine the coverage period.",
    "If sync fails, check the error and provider plan mapping. Verify existing coverage before retrying.",
  ],
  "/admin/withdraw-requests": [
    "Approve and record a withdrawal",
    "Match the request to the partner, sale, bank details and commission. Approve it. After the transfer, record the unique transaction reference and payment date.",
    "Approved authorizes the payout. Paid records the transfer and updates outstanding commission.",
    "If the reference is duplicated or the amount differs, reconcile the bank record before proceeding.",
  ],
  "/admin/coupons": [
    "Issue a coupon",
    "Check the code, service, discount, validity, usage limits and partner. Save and preview an eligible checkout.",
    "The coupon reduces the sale price. A referral coupon can also determine which partner receives credit.",
    "If a code fails, check expiry, active status, eligible service and remaining uses.",
  ],
  "/admin/coupon-usage": [
    "Verify coupon usage",
    "Filter by code and service. Match the order, discount and partner to the payment record.",
    "The number of uses and the total rupee discount are different measures. Check earnings under Partner commissions.",
    "Match the dates and order status. The received amount already reflects the discount.",
  ],
  "/admin/services": [
    "Add, edit or pause a service",
    "Choose WAHANO Service or Third Party Service. Check the service integration. Safar and Review have fixed workflows. For an internal verification service select Verified Driver and approve requests manually. Enter a provider service ID only if assigned. Enter the name and review the generated code and slug. Set the description, display order and website and app visibility. Enter cost including GST, margin before GST, GST rate and validity for a fixed offer. Confirm the calculated final price.",
    "The slug controls the public URL. The code identifies the service in integrations. For plan-based services, edit the plan directly in Manage Services, including Review subscription durations and price history. Turn off Allow new purchases to pause sales.",
    "Coming soon also pauses sales. Keep existing customer access in mind. Protected codes and slugs may be locked.",
  ],
  "/admin/wahano-safar-suraksha-plans": [
    "Create or update a public plan",
    "Select an existing service and check the price, cost and tax. For Safar, enter the numeric Lawyered Plan ID assigned to this product. It is separate from the service ID. Changes affect new orders only. Add separate web and mobile images, YouTube links and thumbnails. Enter the three translations and choose up to four banner highlights.",
    "Review all five steps. Previous retains edits. Submit saves the linked plan. The existing Safar purchase route remains limited to Safar plans.",
    "If saving fails, check the service, image sizes and YouTube URL. Use 1280 × 720 px thumbnails. Do not substitute zero for unknown costs.",
  ],
  "/admin/about": [
    "Edit the About section",
    "Update the text, image and button destination. Save and test the button on the public website.",
    "The button takes visitors to the chosen section.",
    "If it leads nowhere, check whether the destination section is visible.",
  ],
  "/admin/faqs": [
    "Publish a frequently asked question",
    "Choose the service, write a clear question and short answer, then verify order and visibility before saving.",
    "The question appears on the selected service page when published.",
    "If it appears in the wrong place, check the service assignment and display order.",
  ],

  "/admin/terms": [
    "Publish global terms",
    "Publish payment terms first. Add optional service terms from the service selector. Missing translations fall back to English.",
    "Preview each language, publish and check the version history.",
    "New purchases and custom payments require acceptance of the current version.",
  ],
  "/admin/education": [
    "Publish an education video",
    "Check the title, category and video source. Save and test playback in the public education section.",
    "The category determines which tab lists the video.",
    "Check the source URL, viewing permissions and category visibility if playback fails.",
  ],
  "/admin/categories": [
    "Organize education categories",
    "Review each category name and language label. Save and check the video form and public tab.",
    "A category groups related videos under one tab.",
    "Review linked videos before removing a category.",
  ],
};
export const guides = [
  ...groups,
  { title: "Account", links: [companySettingsLink] } as const,
].flatMap((g) =>
  [...g.links].flatMap((l) =>
    l.path === "/admin/tutorials"
      ? []
      : [
          {
            label: l.label,
            group: g.title,
            path: l.path,
            content: entries[l.path],
          },
        ],
  ),
);
export const extra: {
  label: string;
  group: string;
  path: Section;
  content: Entry;
}[] = [
  {
    label: "Finance · Gross profit",
    group: "Overview",
    path: "/admin/dashboard",
    content: [
      "Understand gross profit, margin and missing costs",
      "In Dashboard → Finance, select a service and date range. Total revenue includes successful payments and custom requests. Gross profit deducts Cost to Wahano and estimated GST on positive margin. Subtract earned commission separately. These estimates do not replace invoice tax.",
      "For ₹14,160 received and ₹11,800 cost, the difference is ₹2,360. At 18%, estimated GST is ₹360 and gross profit is ₹2,000. After ₹400 commission, ₹1,600 remains. Gateway fees and other expenses are excluded.",
      "If any order lacks a cost, the subtotal covers known orders only. Profit and margin stay pending. Use Update missing cost to review the affected orders.",
    ],
  },
  {
    label: "Login · Forgot Password",
    group: "Access",
    path: "/admin/users",
    content: [
      "Reset a staff or partner password",
      "Use /wahano/admin/login for administrators and sub-admins, /wahano/agent/login for agents or /wahano/franchise/login for franchises. Choose Forgot Password and enter your own registered email. Open the latest link and enter the same new password in both fields. Use each eye icon to check your entry.",
      "The single-use link expires in 15 minutes. Resetting the password ends previous sessions.",
      "Check spam and the registered address. Local delivery requires SMTP opt-in. Never share your reset link.",
    ],
  },
  {
    label: "Email notifications",
    group: "Operations",
    path: "/admin/users",
    content: [
      "Understand email alerts",
      "Read the service and event in the subject. Verify the reference in Payments or Purchases.",
      "Admin alerts go to the configured inbox. Demo business alerts are simulated. Eligible active plans receive a renewal reminder in the last 30 days.",
      "If a message is missing, check the actual transaction before acting. Do not repeat a payment or approval just to trigger an email.",
    ],
  },
  {
    label: "Missing purchase costs",
    group: "Finance",
    path: "/admin/dashboard",
    content: [
      "Record a historical procurement cost",
      "Select a service and period in Dashboard → Finance. Choose Update missing cost. Match each reference to a supplier record. Enter rupees per order or use Fill blank costs for one plan. Check each date and override individual amounts when rates changed.",
      "For older payment requests enter the historical GST rate as well. Leave unknown costs blank. Confirm any genuine zero, enter the invoice reference and preview the subtotal. Save & recalculate records the administrator, time and reason separately from the original sale. Check Cost history and the refreshed report.",
      "Save up to 100 orders at once. If another administrator saved first, reopen the list. Never substitute today’s plan price or zero for an unknown cost. Contact support if a saved correction is wrong.",
    ],
  },
];
