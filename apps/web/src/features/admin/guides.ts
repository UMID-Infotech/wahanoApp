import { groups } from "./navigation";
type Entry = [string, string, string, string];
type Path = (typeof groups)[number]["links"][number]["path"];
type Section = Exclude<Path, "/admin/tutorials">;
// Each guide has a task, steps, expected result and troubleshooting advice.
const entries: Record<Section, Entry> = {
  "/admin/dashboard": [
    "Business overview aur reports",
    "All Services se shuru karein. Ek service aur date range chunein. Sales mein source, partner aur payment status filter lagayein. Transactions kholkar order dekhein ya CSV export karein.",
    "Overview mein summary, Partners mein net sales, Reviews mein review activity aur Operations mein pending work milega. Finance mein profit ka breakdown dekhein.",
    "Period IST mein hai. Verified collections payment date par hain. Current snapshot aur wallet cards ke filters unke labels se check karein.",
  ],
  "/admin/business-rules": [
    "Commission, wallet ya review rule badalna",
    "Rule aur service chunein. Existing values note karein. Nayi values enter karke calculation preview dekhein. Effective date aur amounts confirm karke save karein.",
    "Naya version effective hone par eligible transactions par apply hota hai. Purani sale ko uske recorded rule se reconcile karein.",
    "Agar preview galat lage to save rok dein. Rupees, coins, percentage aur threshold ki units alag hain.",
  ],
  "/admin/complaints": [
    "Complaint resolve ya reopen karna",
    "Service aur status se complaint khojein. History padhein. Open se Under Review, phir In Progress karein. Resolution remarks ke saath Resolved karein.",
    "Resolved se Closed ya dobara In Progress ja sakte hain. Closed final hai. Driver ko status update milta hai. Internal remarks private hain.",
    "Agar kisi aur admin ne status badla hai to refresh karke latest history padhein. Sensitive details remarks mein na likhein.",
  ],
  "/admin/enquiries": [
    "Callback request assign karna",
    "All Services chunein. Customer ki enquiry kholein, owner assign karein aur call ka result follow-up mein record karein.",
    "Assignment se responsible partner pata chalta hai. Follow-up next call ke liye context deta hai.",
    "Ye enquiries service se linked nahi hain. Duplicate entry se pehle phone aur latest follow-up check karein.",
  ],
  "/admin/review-plans": [
    "Review subscription ki pricing set karna",
    "Duration select karein. Price, purchase cost, GST, benefits aur availability check karke save karein.",
    "Validity subscription period set karti hai. Existing subscription ke recorded terms alag rehte hain.",
    "Cost missing ho to actual business cost confirm karein. Blank aur ₹0 ka meaning alag hai.",
  ],
  "/admin/reviews": [
    "Rating aur flagged reviews check karna",
    "Review & Rating select karein. Pending ya flagged records kholein. Ride aur feedback verify karke available moderation action chunein.",
    "Status se pata chalta hai ki review kis stage par hai. Verified rating aur total reviews alag metrics hain.",
    "Sub-admin ko sirf assigned permissions milti hain. Missing action par permissions aur current status check karein.",
  ],
  "/admin/users": [
    "Account access manage karna",
    "Email ya mobile se user khojein. Role aur current status dekhein. Access change se pehle identity verify karein, phir save karein.",
    "Role available screens decide karta hai. Blocked account sign in nahi kar sakta. Admin activity mein changes check karein.",
    "Login fail ho to active status, blocked mobile aur email check karein. Admin password recovery ki guide bhi dekhein.",
  ],
  "/admin/wallets": [
    "Driver ka coin balance samajhna",
    "Driver select karke ledger kholein. Earned, locked, unlocked, redeemed aur expired entries ko associated purchase se match karein.",
    "Eligible balance par minimum coins, coin value aur maximum redemption cap apply hote hain.",
    "Issued coins turant spendable hona zaroori nahi hai. Unlock date aur checkout hold check karein.",
  ],
  "/admin/driver-directory": [
    "Driver verification aur Verified badge",
    "Driver ki profile aur documents dekhein. Badge request par apni manual verification poori karein. Verified mark karne se pehle driver ki identity confirm karein.",
    "Badge approve hone par profile verified dikhegi. Payment request aur badge decision alag actions hain.",
    "Request na dikhe to Manage services mein badge requests aur app visibility check karein. Fee leni ho to Payments se service ki request banayein.",
  ],
  "/admin/agents": [
    "Agent account banana",
    "Add Agent kholein. Name, unique phone, email, location aur role verify karein. Referral coupon ki details check karke save karein.",
    "Active agent ko role ke hisaab se access milta hai. Referral sale ko coupon se track karein.",
    "Duplicate account ho to existing user dekhein. Coupon owner aur account status dono check karein.",
  ],
  "/admin/registrations": [
    "Franchise registration process karna",
    "Pending request kholein, contact aur location verify karein. Decision lene se pehle duplicate partner check karein.",
    "Approval ke baad partner ka account status aur access check karein.",
    "Request aur existing partner ko phone ya email se match karein. Doosra account banane se bachein.",
  ],
  "/admin/franchises": [
    "Franchise performance dekhna",
    "Partner record kholein. Contact, status aur linked sales dekhein. Dashboard ke Partners tab mein wahi period chunein.",
    "Sales se business volume aur commission report se earning pata chalti hai.",
    "Sale missing ho to referral, payment verification aur service filter check karein.",
  ],
  "/admin/agent-requests": [
    "Partner enquiry follow-up",
    "All Services par partner ki enquiry kholein. Call ke baad Connected ya Not connected chunein. Connected par conversation note add karein.",
    "Saved follow-up se team ko latest call ka outcome dikhta hai.",
    "Enquiry se account automatically approve nahi hota. Registration requests bhi check karein.",
  ],
  "/admin/partner-commissions": [
    "Commission aur outstanding reconcile karna",
    "Service, partner aur month chunein. Verified paid sales ko referral aur applicable rule se match karein. Paid amount ko payout record se verify karein.",
    "Safar mein agent ka fixed rate hai. Franchise ko monthly target tak base rate aur uske baad wali sales par above-target rate milta hai. Outstanding = earned − paid.",
    "Free aur unverified orders commission earn nahi karte. Review service ke liye uski alag rule version dekhein.",
  ],
  "/admin/payments": [
    "Payment status aur purchase cost khojna",
    "Order ID se transaction kholein. Service, amount, gateway status aur Recorded cost check karein. CSV mein Cost INR column dekhein.",
    "Successful verified collection hai. Free mein payable ₹0 hai. Pending ya Unverified ko collection mein count na karein.",
    "Cost blank ho to original order aur plan record check karein. Duplicate charge se bachne ke liye payment dobara lene se pehle gateway verify karein.",
  ],
  "/admin/drivers": [
    "Safar purchase aur activation check karna",
    "Safar Suraksha chunein. Application kholkar payment, plan aur Lawyered status check karein. Activation aur expiry dates match karein.",
    "Confirmed purchase aur active coverage alag stages hain. Awaiting confirmation mein provider confirmation pending hai.",
    "Failed sync par error aur plan mapping check karein. Retry se pehle existing activation verify karein.",
  ],
  "/admin/withdraw-requests": [
    "Withdrawal approve aur paid mark karna",
    "Pending request mein partner, sale, bank details aur commission match karein. Approve karein. Actual transfer ke baad unique transaction reference aur paid date record karein.",
    "Approved ka matlab payout ki permission hai. Paid se transfer record aur outstanding update hota hai.",
    "Duplicate reference ya amount mismatch par pehle bank record reconcile karein.",
  ],
  "/admin/coupons": [
    "Coupon issue karna",
    "Code, service, discount, validity, usage limits aur applicable partner check karein. Save karke eligible checkout mein preview karein.",
    "Coupon discount sale price ko reduce karta hai. Referral coupon partner attribution bhi decide kar sakta hai.",
    "Invalid coupon par expiry, active status, service aur usage limit check karein.",
  ],
  "/admin/coupon-usage": [
    "Coupon ka actual usage dekhna",
    "Code aur service se records filter karein. Order, discount aur partner ko payment record se match karein.",
    "Usage count aur rupee discount alag numbers hain. Commission ko Partner commissions mein verify karein.",
    "Filter period aur order status match karein. Sale ka discount net revenue se dobara deduct na karein.",
  ],
  "/admin/services": [
    "Service add, edit ya pause karna",
    "Name likhein. Auto-generated code aur slug check karein. Description, display order, website aur app visibility set karein. Fixed offer mein price, cost, GST aur validity bharein.",
    "Slug public URL hai. Code integration ki pehchaan hai. Plan-wise services ki pricing unke plans par hai. Allow new purchases off karne se sales pause hoti hain.",
    "Coming soon bhi sales rokta hai. Purane customers ke access ke liye service delete na karein. Protected code aur slug locked reh sakte hain.",
  ],
  "/admin/wahano-safar-suraksha-plans": [
    "Safar plan ki price aur validity set karna",
    "Plan edit karein. Selling price, purchase cost, GST aur validity check karein. Provider mapping aur website availability verify karein.",
    "Selling price customer ki base price hai. Purchase cost WAHANO ka service kharcha hai. GST tax hai.",
    "Nayi cost save karne se historical order ka missing cost automatically fill nahi hota.",
  ],
  "/admin/about": [
    "About us content badalna",
    "Text, image aur button ka target section set karein. Save karke public website par button click karein.",
    "Button visitor ko selected section par le jata hai.",
    "Agar destination na mile to target section ki visibility check karein.",
  ],
  "/admin/faqs": [
    "Service ka FAQ publish karna",
    "Sahi service select karein. Question aur short answer likhein. Order aur visibility check karke save karein.",
    "Public FAQ ko usi service ke page par verify karein.",
    "Galat section mein FAQ dikhe to service assignment aur display order check karein.",
  ],
  "/admin/banners": [
    "Promotional banner lagana",
    "Service, image aur destination link verify karein. Display order aur visibility set karein. Mobile aur desktop par preview dekhein.",
    "Click se visitor configured destination par jata hai.",
    "Broken link par public URL aur destination service ki availability check karein.",
  ],
  "/admin/instructions": [
    "Instructions aur benefits likhna",
    "Service choose karein. Eligibility, benefit aur use karne ka process simple steps mein likhein. Save karke public view dekhein.",
    "Customer ko service-specific process samajh aata hai.",
    "Published benefits ko actual plan terms se match karein.",
  ],
  "/admin/terms": [
    "Service terms publish karna",
    "Service aur existing terms verify karein. Approved wording update karke save karein.",
    "Selected service ka public terms section check karein.",
    "Galat terms dikhein to selection aur public service slug match karein.",
  ],
  "/admin/education": [
    "Education video publish karna",
    "Video title, category aur source check karein. Save karke public education tab mein playback verify karein.",
    "Category se video ka placement decide hota hai.",
    "Playback fail ho to source link, permissions aur category visibility check karein.",
  ],
  "/admin/categories": [
    "Education category manage karna",
    "Category name aur language labels review karein. Save karke video form aur public tab check karein.",
    "Category related videos ko ek tab mein group karti hai.",
    "Category remove karne se pehle linked videos ka assignment check karein.",
  ],
};
export const guides = groups.flatMap((g) =>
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
      "Profit, margin aur Missing Costs samajhna",
      "Dashboard → Finance mein service aur period chunein. Net revenue = base sales − coupons − wallet discount. GST exclude hota hai. Estimated gross profit = net revenue − procurement − earned commission.",
      "Example mein ₹1,000 − ₹100 coupon − ₹50 wallet = ₹850 net. ₹400 cost aur ₹100 commission ke baad ₹350 profit hai. Margin = ₹350 ÷ ₹850 × 100 = 41.18%. Gateway fees aur doosre expenses is estimate mein shamil nahi hain.",
      "2 orders missing cost ho to Payments mein same filters lagakar Recorded cost ya CSV ka Cost INR dekhein. Blank cost ko zero assume na karein. Plan edit se purana record backfill nahi hota.",
    ],
  },
  {
    label: "Login · Forgot Password",
    group: "Access",
    path: "/admin/users",
    content: [
      "Admin password reset karna",
      "Sign-in page par Forgot Password chunein. Registered admin email enter karein. Latest link kholkar New Password aur Confirm New Password bharein. Eye icon se har field check kar sakte hain.",
      "Link 15 minute ke liye valid hai aur ek baar use hota hai. Reset ke baad purane sessions expire hote hain.",
      "Inbox aur spam check karein. Demo mein real delivery ke liye local SMTP opt-in chahiye. Password ya reset link share na karein.",
    ],
  },
  {
    label: "Email notifications",
    group: "Operations",
    path: "/admin/users",
    content: [
      "Admin alerts samajhna",
      "Subject se service aur event identify karein. Order ya application reference ko Payments aur Purchases mein verify karein.",
      "Admin alerts configured inbox par jaate hain. Demo mein business emails simulate hoti hain. Renewal alert active plan ke last 30 days mein aata hai.",
      "Email na aaye to pehle transaction ka actual status dekhein. Sirf email ke liye payment ya approval repeat na karein.",
    ],
  },
];
