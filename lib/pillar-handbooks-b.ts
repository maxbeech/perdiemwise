import type { Post } from "./posts";

// Pillar handbooks, batch B. Hub guides that tie the mileage, per diem and
// employer-policy clusters together. Figures come from lib/site.ts
// (IRS_MILEAGE_2026_PERIODS) and from the existing posts in lib/posts.ts:
//  - IRS business mileage: 72.5 cents to 30 June 2026, 76 cents from 1 July 2026
//    (medical/moving 20.5 then 23.5 cents; charity 14 cents, set by statute).
//  - GSA FY2027 standard CONUS rate from 1 October 2026: $113 lodging + $68 M&IE
//    = $181 a day (FY2026 standard lodging was $110; M&IE tiers $68 to $92 unchanged).
//  - First and last day M&IE is 75 per cent: $51 on the $68 rate.

const mileageReimbursementHandbook: Post = {
  slug: "mileage-reimbursement-handbook",
  title: "The Mileage Reimbursement Handbook (2026 IRS Rates)",
  description:
    "The 2026 IRS mileage rates, the 1 July change, records and FAVR, with worked sums. Read the handbook, then run your own trip in the free calculator.",
  keyword: "mileage reimbursement",
  supportingKeywords: [
    "irs mileage rate 2026",
    "mileage reimbursement rules",
    "business mileage reimbursement",
    "mileage reimbursement policy",
    "irs standard mileage rate",
    "76 cents per mile",
    "car allowance vs mileage reimbursement",
    "mileage log requirements",
    "favr reimbursement",
  ],
  longTailPhrases: [
    "how does mileage reimbursement work",
    "what is the mileage reimbursement rate for 2026",
    "does my employer have to use the irs mileage rate",
  ],
  category: "Academy",
  date: "2026-12-10",
  readMins: 10,
  schemaType: "Article",
  body: [
    { type: "p", text: "Mileage reimbursement looks simple: multiply miles by a rate. The trouble starts when the rate changes part-way through the year, when staff and employers read the rules differently, or when a flat car allowance quietly turns a tax-free payment into wages. This handbook puts the whole subject in one place. It uses the IRS rates for 2026, works through real arithmetic, and points you to the detailed guide for each topic." },
    { type: "callout", title: "TL;DR", text: "The IRS business mileage rate is 72.5 cents a mile for driving up to 30 June 2026 and 76 cents a mile from 1 July. Medical and qualifying moving mileage is 20.5 cents, then 23.5 cents. Charity stays at 14 cents. No law forces a private employer to use the IRS rate, but paying at or below it under an accountable plan, with a log, keeps the payment tax-free. Price each trip at the rate for the day it was driven, keep a log of date, place, purpose and miles, and leave commuting out of the claim." },

    { type: "h2", text: "What the IRS standard mileage rate is" },
    { type: "p", text: "The standard mileage rate is a cents-per-mile figure the IRS publishes so that nobody has to add up every cost of running a car. It comes from an annual study of the fixed and variable costs of operating a vehicle. You multiply business miles by the rate and you are finished. There are no fuel receipts to collect and no service bills to split." },
    { type: "p", text: "The IRS sets separate rates for business, medical or moving, and charitable driving. It reviews the business and medical rates. Congress sets the charity rate by law, so it stays put when the others move. The current figures sit on the IRS [standard mileage rates page](https://www.irs.gov/tax-professionals/standard-mileage-rates), and our [2026 IRS standard mileage rate guide](/blog/2026-irs-standard-mileage-rate) explains where each figure came from." },
    { type: "h3", text: "What does the standard rate cover?" },
    { type: "p", text: "It covers the cost of owning and running the vehicle: fuel, oil, tyres, maintenance, repairs, insurance, registration and depreciation. Parking fees and tolls on a business trip are not in the rate, so you claim them on top. Do not also claim fuel receipts for the same miles. That would count the same cost twice." },

    { type: "h2", text: "The 2026 rates and the change on 1 July" },
    { type: "p", text: "2026 is an unusual year. The IRS opened it at 72.5 cents a mile for business use. It then raised the rate to 76 cents from 1 July 2026, citing higher fuel costs, in IRS Announcement 2026-11. A mid-year change is rare. Our [analysis of the 2026 mileage rate trend](/blog/mileage-rate-2026-trend-analysis) looks at what pushed it up and what it means for budgets." },
    { type: "table", caption: "2026 IRS standard mileage rates by period", headers: ["Purpose", "1 Jan to 30 Jun 2026", "1 Jul to 31 Dec 2026"], rows: [
      ["Business", "72.5 cents a mile", "76 cents a mile"],
      ["Medical or moving (armed forces only)", "20.5 cents a mile", "23.5 cents a mile"],
      ["Charitable service", "14 cents a mile", "14 cents a mile"],
    ] },
    { type: "p", text: "The rate follows the date the miles were driven, not the date you file. A claim submitted in November for a May trip still uses 72.5 cents. A claim submitted in January 2027 for an August trip uses 76 cents. The 2027 rate had not been published when this guide was written on 11 December 2026. The IRS normally announces the next year's rate in December, so check its page before you pay any 2027 claim." },

    { type: "h2", text: "Does anyone have to use the IRS rate?" },
    { type: "p", text: "No. The IRS rate is not a minimum. Federal tax law does not require a private employer to reimburse business driving at the IRS rate, and it does not stop an employer paying less. What the rate gives you is a safe harbour. An employer that pays at or below it, under an accountable plan, does not need to prove the actual cost of each trip. The employee still has to show the business use: time, place, purpose and miles. Some states require employers to reimburse necessary business expenses, so check your state before you set a low rate." },
    { type: "p", text: "Pay above the rate and the excess is generally taxable wages, unless you can substantiate the actual costs or run a FAVR plan. Skip the log and the whole payment can become taxable. Our [IRS mileage reimbursement rules guide](/blog/irs-mileage-reimbursement-rules) walks through each case." },

    { type: "h2", text: "How the rate works for employees" },
    { type: "p", text: "An employee who drives their own car for work and is repaid under an accountable plan receives the money tax-free. The plan needs three things: a business connection, substantiation within a reasonable time, and the return of any excess. The [accountable plan guide](/blog/irs-accountable-plan-travel-expenses) sets out the three tests. The [2026 employer guide to mileage reimbursement](/blog/mileage-reimbursement-2026-employer-guide) turns them into payroll actions, and our [mileage reimbursement policy template](/blog/mileage-reimbursement-policy-template) gives you wording to adapt." },
    { type: "p", text: "If the employer does not reimburse the miles, the employee generally cannot deduct them on a federal return, because unreimbursed employee expenses are no longer deductible for most people. A few states differ, so check yours." },

    { type: "h2", text: "How the rate works if you are self-employed" },
    { type: "p", text: "Sole traders, freelancers and contractors deduct business driving on Schedule C. You can use the standard mileage rate or the actual costs of the car. To keep the standard rate available, you generally need to use it in the first year the car is used for business. The standard rate is also off the table if you run five or more vehicles at the same time. Publication 463 has the detail." },
    { type: "p", text: "Our guide to the [self-employed mileage deduction](/blog/mileage-tax-deduction-self-employed) covers Schedule C and the actual-expense method. For medical and charity miles, and for each type of filer, read [claiming mileage on your taxes](/blog/claiming-mileage-deduction-taxes)." },

    { type: "h2", text: "Business miles and commuting" },
    { type: "ul", items: [
      "Driving from your main workplace to a client, customer or job site.",
      "Driving between two work locations in the same day.",
      "Driving to a temporary work location away from your usual base.",
      "Trips to the bank, post office or supplier for the business.",
    ] },
    { type: "ul", items: [
      "Driving from home to your regular workplace and back.",
      "Personal errands, even when you add one to a business trip.",
      "Miles driven in a company car, for which you have no vehicle cost to repay.",
    ] },
    { type: "h3", text: "Why commuting never counts" },
    { type: "p", text: "The IRS treats the trip between home and a regular place of work as personal travel, however far it is. There are special cases, such as a home that is your principal place of business, or a temporary work site. Read Publication 463 before you rely on one. As a rule of thumb, claim the miles that go beyond your normal commute and leave the commute itself out." },

    { type: "h2", text: "Records: what a mileage log must show" },
    { type: "p", text: "The IRS wants a log made at or near the time of travel. A log rebuilt from memory months later rarely survives a query. Each line needs the same four facts." },
    { type: "table", caption: "What each mileage log line needs", headers: ["Field", "Example", "Why it matters"], rows: [
      ["Date", "17 November 2026", "Sets the rate that applies"],
      ["Destination", "Client site, Richmond", "Shows where the business trip went"],
      ["Business purpose", "Quarterly review meeting", "Separates business from personal driving"],
      ["Miles", "86 round trip", "The number you multiply by the rate"],
    ] },
    { type: "p", text: "Odometer readings for the start and end of the year help if you deduct vehicle costs yourself. Our [printable mileage log template](/blog/printable-mileage-log-template) lists the fields, and [best mileage tracking apps compared](/blog/best-mileage-tracking-apps-compared) helps if you would rather record trips automatically. For the arithmetic behind each line, including multi-leg trips, see [calculating mileage reimbursement](/blog/calculating-mileage-reimbursement). Employers generally keep employment tax records for at least four years, and the IRS suggests individuals keep tax records for at least three years from filing, so ask your accountant how long to hold logs." },

    { type: "h2", text: "Cost of 100 and 1,000 miles at each rate" },
    { type: "table", caption: "Cost of 100 and 1,000 miles at each 2026 IRS rate", headers: ["Rate", "Cents a mile", "100 miles", "1,000 miles"], rows: [
      ["Business, to 30 June 2026", "72.5", "$72.50", "$725.00"],
      ["Business, from 1 July 2026", "76", "$76.00", "$760.00"],
      ["Medical or moving, to 30 June 2026", "20.5", "$20.50", "$205.00"],
      ["Medical or moving, from 1 July 2026", "23.5", "$23.50", "$235.00"],
      ["Charity, all year", "14", "$14.00", "$140.00"],
    ] },
    { type: "p", text: "The business rate rose by 3.5 cents on 1 July. That is $3.50 more for every 100 miles and $35.00 more for every 1,000." },

    { type: "h2", text: "Three worked examples" },
    { type: "h3", text: "A sales rep in two different months" },
    { type: "p", text: "An employee drives 640 business miles in May 2026 and 710 in September 2026. Each month takes its own rate." },
    { type: "ul", items: [
      "May: 640 miles × $0.725 = $464.00",
      "September: 710 miles × $0.76 = $539.60",
      "Total reimbursement: $1,003.60",
    ] },
    { type: "h3", text: "A trip that crosses 1 July" },
    { type: "p", text: "A field visit runs from Monday 29 June to Wednesday 1 July 2026. The employee drives 180 miles on 29 June, 210 on 30 June and 195 on 1 July. Split the log at the boundary." },
    { type: "ul", items: [
      "29 and 30 June: 390 miles × $0.725 = $282.75",
      "1 July: 195 miles × $0.76 = $148.20",
      "Total reimbursement: $430.95",
    ] },
    { type: "p", text: "Pricing every mile at 76 cents would give 585 × $0.76 = $444.60. That overpays by $13.65 (390 miles × $0.035), and the excess over the IRS rate is the kind of amount payroll must treat as wages." },
    { type: "h3", text: "A self-employed designer for the year" },
    { type: "p", text: "A freelancer logs 5,000 business miles from January to June and 6,000 from July to December." },
    { type: "ul", items: [
      "January to June: 5,000 × $0.725 = $3,625.00",
      "July to December: 6,000 × $0.76 = $4,560.00",
      "Standard mileage deduction: $8,185.00",
    ] },
    { type: "p", text: "Parking and tolls for business trips are added to that figure, not folded into the rate." },

    { type: "h2", text: "Standard rate, FAVR or car allowance?" },
    { type: "p", text: "The standard rate is the default for good reason: it is simple and widely understood. Two alternatives exist, and each solves a different problem." },
    { type: "h3", text: "When does FAVR make sense?" },
    { type: "p", text: "A fixed and variable rate (FAVR) plan pays a fixed monthly amount for the costs of owning a car plus a per-mile rate for running it, both based on local data. It can pay more than the IRS rate tax-free in expensive areas. It also needs at least five qualifying drivers, regular high mileage, and a regional data feed. Most small employers find the admin heavy. Our [FAVR explainer](/blog/favr-mileage-reimbursement-explained) lists the conditions." },
    { type: "h3", text: "Is a car allowance better than mileage reimbursement?" },
    { type: "p", text: "A flat monthly allowance is easy to run, but it is generally taxable wages, whatever the miles. A per-mile reimbursement with a log can be tax-free. The right choice depends on how much your people drive. Our [IRS car allowance guide](/blog/irs-car-allowance) prices the two options side by side." },
    { type: "table", caption: "Three ways to repay business driving", headers: ["Method", "Usual tax treatment", "Admin effort", "Fits best"], rows: [
      ["IRS standard rate under an accountable plan", "Tax-free up to the rate, with a log", "Low", "Occasional and moderate drivers"],
      ["FAVR plan", "Tax-free if the plan meets IRS conditions", "High", "Large, high-mileage fleets"],
      ["Flat car allowance", "Generally taxable wages", "Very low", "Employers who accept the tax cost"],
    ] },

    { type: "h2", text: "Federal employees, GSA and the VA" },
    { type: "p", text: "Federal employees who drive a private car on official travel are paid a privately owned vehicle (POV) mileage rate set by GSA. Our [GSA mileage rate guide](/blog/gsa-mileage-rate-2026) reports that it follows the IRS business figure, 72.5 cents then 76 cents. Confirm the number you are paid on GSA's own [POV mileage reimbursement page](https://www.gsa.gov/travel/plan-book/transportation-airfare-pov-etc/privately-owned-vehicle-pov-mileage-reimbursement-rates) before you file." },
    { type: "p", text: "Veterans are in a different scheme. [VA mileage reimbursement](/blog/va-mileage-reimbursement) covers trips to VA care, with its own rate, a deductible in many cases and a short filing window. Do not use the IRS figure for a VA claim." },

    { type: "h2", text: "Mileage sits beside per diem, not inside it" },
    { type: "p", text: "Per diem pays for lodging and meals. Mileage pays for the car. One overnight trip can carry both, and each goes on its own line. [Per diem vs mileage reimbursement](/blog/per-diem-vs-mileage-reimbursement) explains the split, and [per diem and mileage rates for 2026-27](/blog/per-diem-mileage-rate-2026-2027) puts the current figures side by side. When the trip becomes a claim, the [expense report guide](/blog/expense-report-how-to-build-one) and the [travel voucher checklist](/blog/travel-voucher-what-to-include) show what to attach." },

    { type: "h2", text: "Which guide to read next" },
    { type: "table", caption: "Pick your next mileage guide", headers: ["If you are...", "Read next"], rows: [
      ["An employer writing a policy", "Mileage reimbursement policy template"],
      ["Checking the IRS rules for payroll", "IRS mileage reimbursement rules"],
      ["Self-employed and claiming a deduction", "Mileage tax deduction for the self-employed"],
      ["Weighing a car allowance", "IRS car allowance guide"],
      ["Running a large mobile team", "FAVR mileage reimbursement explained"],
      ["A federal traveller", "GSA mileage rate 2026"],
      ["Building a full travel policy", "Employer travel reimbursement handbook"],
      ["Working out per diem too", "Per diem handbook"],
    ] },
    { type: "p", text: "For the employer side in full, including accountable plans, per diem and payroll, read the [employer travel reimbursement handbook](/blog/employer-travel-reimbursement-handbook). For lodging and meals, start with the [per diem handbook](/blog/per-diem-handbook)." },

    { type: "h2", text: "Your next step" },
    { type: "p", text: "Pick one trip from your last log and run it through the [mileage reimbursement calculator](/calculators/mileage-reimbursement-calculator). It applies the rate for each trip date, so a June drive and a July drive are priced correctly. If you also claim lodging and meals, the [per diem calculator](/calculators/per-diem-calculator) uses the GSA rate for the same dates. The full set of free tools is on the [calculators page](/calculators)." },

    { type: "faq", items: [
      { q: "What is the mileage reimbursement rate for 2026?", a: "The IRS business rate is 72.5 cents a mile for driving up to 30 June 2026 and 76 cents a mile from 1 July 2026. Medical and moving mileage is 20.5 cents, then 23.5 cents. The charity rate is 14 cents all year." },
      { q: "Does my employer have to reimburse mileage at the IRS rate?", a: "Federal tax law does not require it. The IRS rate is a safe harbour for tax-free treatment, not a legal minimum. Some states require employers to reimburse necessary business expenses, so check the rules where your staff work." },
      { q: "Which rate applies to a trip that crosses 1 July 2026?", a: "Split the log at the boundary. Miles driven up to 30 June use 72.5 cents. Miles driven from 1 July use 76 cents. The date you file the claim does not change the rate." },
      { q: "Do commuting miles count?", a: "No. Driving between home and a regular workplace is personal travel. Trips to clients, between work sites or to a temporary location can count, and each one needs a log entry." },
      { q: "Is a car allowance the same as mileage reimbursement?", a: "No. A flat allowance is paid whatever the miles and is generally taxable wages. Mileage reimbursement pays for logged business miles and can be tax-free under an accountable plan." },
    ] },
  ],
  sources: [
    { label: "IRS: standard mileage rates", url: "https://www.irs.gov/tax-professionals/standard-mileage-rates" },
    { label: "IRS Publication 463: travel, gift and car expenses", url: "https://www.irs.gov/publications/p463" },
  ],
};

const employerTravelReimbursementHandbook: Post = {
  slug: "employer-travel-reimbursement-handbook",
  title: "Employer Travel Reimbursement Handbook: Policy to Payroll",
  description:
    "Build a travel expense reimbursement policy that stays tax-free: accountable plan tests, per diem, mileage, records and payroll. Start your policy today.",
  keyword: "travel expense reimbursement policy",
  supportingKeywords: [
    "accountable plan",
    "employee travel reimbursement",
    "per diem policy",
    "business travel expense policy",
    "mileage reimbursement policy",
    "non-accountable plan",
    "expense report requirements",
    "travel reimbursement tax-free",
    "company travel policy",
  ],
  longTailPhrases: [
    "how to write a travel expense reimbursement policy",
    "what makes travel reimbursement tax-free for employees",
    "what happens to travel reimbursement without an accountable plan",
  ],
  category: "Academy",
  date: "2026-12-09",
  readMins: 10,
  schemaType: "Article",
  body: [
    { type: "p", text: "A travel policy does two jobs. It tells staff what they can claim, and it decides whether the money you pay out is tax-free or taxable wages. Most employers focus on the first job and find out about the second at payroll time or in an audit. This handbook is for HR, finance teams and bookkeepers who need both jobs done properly, from the first draft of the policy to the way a claim reaches the ledger." },
    { type: "callout", title: "TL;DR", text: "Reimbursements are tax-free when they follow an accountable plan: a business connection, substantiation within a reasonable time, and the return of any excess. Per diem at or below the federal rate and mileage at or below the IRS rate (72.5 cents to 30 June 2026, 76 cents from 1 July) both fit inside it, as long as staff report the trip and keep a log. Flat allowances with no reporting are normally taxable. Write the policy down, set deadlines, keep an approval trail, and check your state's expense rules." },

    { type: "h2", text: "What an accountable plan is, and why it matters" },
    { type: "p", text: "An accountable plan is not a form you file. It is a set of rules your reimbursement process either meets or does not. If it meets them, the money you pay for business travel is not wages. It does not go on the employee's W-2 as pay, and no income tax or payroll tax is due on it. Our [accountable plan guide](/blog/irs-accountable-plan-travel-expenses) covers the background, and [is per diem taxable?](/blog/is-per-diem-taxable) shows how it plays out for daily allowances." },
    { type: "p", text: "There are three tests, and a plan must meet all of them." },
    { type: "ol", items: [
      "Business connection: the expense is incurred in the course of work, such as travel away from home for the employer.",
      "Substantiation: the employee reports the amount, date, place and business purpose within a reasonable period.",
      "Return of excess: the employee gives back any advance or allowance that is more than the substantiated expense, within a reasonable period.",
    ] },
    { type: "h3", text: "What counts as a reasonable period?" },
    { type: "p", text: "The Treasury regulation on accountable plans (Treas. Reg. 1.62-2(g)) gives a fixed-date safe harbour. If you follow it, the timing is treated as reasonable without further argument. Many policies use the same dates as their own deadlines, or shorter ones." },
    { type: "table", caption: "Fixed-date safe harbour for accountable plan timing", headers: ["Step", "Safe harbour", "Plain meaning"], rows: [
      ["Advance", "No more than 30 days before the expense", "Do not pay a travel advance months ahead of the trip"],
      ["Substantiation", "Within 60 days after the expense is paid or incurred", "The employee files the report inside two months"],
      ["Return of excess", "Within 120 days after the expense is paid or incurred", "Unspent advances come back inside four months"],
    ] },
    { type: "p", text: "These are safe harbours, not hard limits. A policy can use other reasonable timings, but the dates above are the easy ones to defend." },

    { type: "h2", text: "What happens if the plan fails?" },
    { type: "p", text: "A payment made outside an accountable plan is a non-accountable payment. It counts as wages. You withhold income tax and payroll taxes, report it on the employee's W-2, and pay your own share of employment tax on it. The employee pays tax on money that was meant to repay a real cost. That is why a flat travel stipend with no reporting is rarely a good deal. See [what is a travel stipend?](/blog/what-is-a-travel-stipend) for how stipends slip into this trap." },
    { type: "p", text: "Failure is rarely dramatic. It is usually a missing report, a late claim nobody chased, or an advance that never got reconciled. Those small gaps are what a payroll review looks for." },

    { type: "h2", text: "Per diem or actual expenses?" },
    { type: "p", text: "Both are legitimate. With actual expenses you repay what each receipt shows. With per diem you pay a set daily amount for lodging and for meals and incidentals (M&IE), so there are no meal receipts to chase. Our [per diem vs actual expense comparison](/blog/per-diem-vs-actual-expense-reimbursement) sets out the trade-offs, and [types of per diem allowances](/blog/types-of-per-diem-allowances) shows the common structures." },
    { type: "h3", text: "Why is the federal rate the ceiling?" },
    { type: "p", text: "An employer can pay per diem tax-free up to the federal rate for the place and date of travel, provided the employee reports the trip. Pay more than the federal rate and the excess is taxable wages, unless you collect receipts for the actual cost. GSA sets the lodging and M&IE rates for the continental United States each fiscal year." },
    { type: "p", text: "For FY2027, which runs from 1 October 2026, the standard CONUS rate is $113 for lodging and $68 for M&IE, a full day of $181. Cities with their own published rate use that rate instead. The five M&IE tiers are $68, $74, $80, $86 and $92. On the first and last day of a trip, M&IE is paid at 75 per cent, which is $51 on the $68 rate. The [first and last day rule](/blog/gsa-per-diem-first-and-last-day-75-percent-rule) explains why." },
    { type: "p", text: "Pay a full day of M&IE on a travel day and you pay more than the federal rate for that day. It looks like a rounding error, but it is the kind of excess that becomes wages. What changed for this fiscal year is covered in [GSA per diem rates for FY2027: what changed](/blog/gsa-per-diem-rates-fy2027-what-changed), and [IRS per diem rates explained](/blog/irs-per-diem-rates-explained) sets out who publishes what." },
    { type: "h3", text: "What is the high-low method?" },
    { type: "p", text: "The IRS offers an optional high-low method that replaces the city-by-city lookup with one daily figure for high-cost localities and one for everywhere else. For travel on or after 1 October 2026, secondary reports of IRS Notice 2026-60 give $329 a day for high-cost localities and $230 for other CONUS localities. Treat those as unverified until you have read the notice. An employer that wants to use the method needs to adopt it in the policy and follow the notice's conditions." },
    { type: "table", caption: "Policy decisions for travel reimbursement, and the usual options", headers: ["Decision", "Common options", "Watch for"], rows: [
      ["Lodging", "Actual cost up to the GSA rate, or a flat nightly rate", "Receipts for lodging; rate above GSA creates taxable excess"],
      ["Meals and incidentals", "GSA M&IE rate, high-low figure, or actual with receipts", "75 per cent on first and last day"],
      ["Rate source", "GSA city rate, standard CONUS rate, or high-low", "Check the fiscal year printed on each rate"],
      ["Mileage", "IRS standard rate, FAVR, or none", "Rate follows the date driven"],
      ["Advances", "None, or capped and dated", "Return of excess within the policy window"],
      ["Approval", "Manager sign-off, with pre-approval for costly trips", "Written audit trail"],
      ["Deadline", "30 or 60 days after travel", "Inside the 60-day safe harbour"],
    ] },

    { type: "h2", text: "Mileage in your travel policy" },
    { type: "p", text: "If staff use their own cars, the simplest rule is to pay the IRS business rate for each business mile. For 2026 that is 72.5 cents up to 30 June and 76 cents from 1 July. Anything above the rate is taxable unless you substantiate actual costs or run a FAVR plan. Require a log with date, destination, purpose and miles for every claim, and keep commuting out." },
    { type: "p", text: "Our [mileage reimbursement policy template](/blog/mileage-reimbursement-policy-template) gives you the wording, and the [2026 mileage reimbursement employer guide](/blog/mileage-reimbursement-2026-employer-guide) lists the payroll changes the mid-year rate needed. If you have a large, high-mileage team, read about [FAVR](/blog/favr-mileage-reimbursement-explained). For the full picture on rates and records, see the [mileage reimbursement handbook](/blog/mileage-reimbursement-handbook)." },

    { type: "h2", text: "Car allowances and stipends: where policies go wrong" },
    { type: "p", text: "A fixed monthly car allowance is generally taxable wages. It is paid whether the employee drives ten miles or a thousand, so it does not repay a specific, substantiated cost. The same goes for any flat stipend without reporting. Our [IRS car allowance guide](/blog/irs-car-allowance) prices a flat allowance against per-mile reimbursement." },
    { type: "p", text: "That does not make allowances forbidden. It means you should call them pay, run them through payroll, and not describe them as tax-free reimbursements. Some employers pair a small taxable allowance with per-mile reimbursement for business trips. That is fine, as long as the two are labelled and processed separately." },

    { type: "h2", text: "How to write the policy, step by step" },
    { type: "ol", items: [
      "State the purpose: the policy repays business costs and is meant to meet accountable plan rules.",
      "Say who it covers: employees, directors, contractors and volunteers, if they differ.",
      "Choose your rate structure. [How to set a per diem policy](/blog/how-to-set-per-diem-policy) compares GSA, fixed and tiered options.",
      "Define what is covered: lodging, M&IE, transport, parking, tolls, mileage. List what is not, such as alcohol or personal extras.",
      "Set the receipt rule. Many employers require a receipt for lodging and for any cost over a set amount, and none for M&IE at per diem.",
      "Set the deadlines: when claims are due, and when unspent advances come back. Use the safe-harbour dates or shorter ones.",
      "Set approvals: who signs, what needs pre-approval, and what happens when a claim is above policy.",
      "Explain exceptions and how to ask for one, so managers do not improvise.",
      "Publish it, ask for acknowledgement, and review it when rates change in October and January.",
    ] },
    { type: "p", text: "If you want a worked draft, use [a per diem policy example](/blog/per-diem-policy-example) and edit it to match the choices above. The wider framework for what staff can claim is in the [travel expense reimbursement guide](/blog/travel-expense-reimbursement-guide)." },

    { type: "h2", text: "Approval and the audit trail" },
    { type: "p", text: "An approval is only useful if you can prove it happened. Keep a record of who approved what, when, and against which version of the policy. A short checklist for each approver helps: is the trip real, are the dates right, does each line match a receipt or a log, and is the rate correct for the date and place?" },
    { type: "ul", items: [
      "Approve in a system that timestamps the decision, not in a chat message.",
      "Send high-value or out-of-policy claims to a second approver.",
      "Sample a few claims each quarter and check them against receipts and logs.",
      "Keep the policy version and the rate table used with each report.",
    ] },

    { type: "h2", text: "What belongs on an expense report" },
    { type: "p", text: "A good report makes the approver's job easy and gives an auditor what they need. The [expense report guide](/blog/expense-report-how-to-build-one) shows how to build one, and the [travel voucher guide](/blog/travel-voucher-what-to-include) covers claims tied to a single trip." },
    { type: "table", caption: "Records to keep for each travel claim", headers: ["Record", "What it proves", "Typical retention"], rows: [
      ["Trip dates and destination", "Time and place of the travel", "With the report"],
      ["Business purpose", "The business connection", "With the report"],
      ["Lodging receipt", "Actual lodging cost", "With the report"],
      ["Per diem calculation", "Rate, fiscal year and 75 per cent days", "With the report"],
      ["Mileage log", "Date, destination, purpose and miles", "With the report"],
      ["Approval record", "Who signed off and when", "As long as the report"],
      ["Advance and repayment record", "Return of excess on time", "As long as the report"],
    ] },
    { type: "p", text: "Ask your accountant how long to hold records. The IRS says employers should keep employment tax records for at least four years. Tools can take the manual work out of this. [Expense report software compared](/blog/expense-report-software-compared) looks at the options, and our [per diem calculator](/calculators/per-diem-calculator) produces an itemised, rate-backed trip total you can attach to a claim." },

    { type: "h2", text: "Payroll treatment in plain terms" },
    { type: "p", text: "Payroll needs to know which payments are reimbursements and which are pay. Tax-free reimbursements under an accountable plan are not wages and are not reported as such. Excess over the federal per diem rate or the IRS mileage rate, payments with no report, and unreturned advances go through payroll as taxable wages. Tell payroll when rates change. The business mileage rate moved on 1 July 2026, and the GSA rates moved on 1 October 2026." },
    { type: "p", text: "Business meals are generally only 50 per cent deductible for the employer, even when repaid at per diem. Your accountant can confirm how that applies to you." },

    { type: "h2", text: "State law and employee rights" },
    { type: "p", text: "Federal law does not make private employers pay per diem or reimburse most travel costs, but some states require employers to reimburse necessary business expenses. California is one example. Check your state's rules and any contract, union agreement or offer letter. Our guide to [per diem employee rights](/blog/per-diem-employee-rights) explains where an entitlement can come from." },
    { type: "p", text: "Government contractors have a different problem: their cost rules may cap billable travel at GSA rates. See [per diem for government contractors](/blog/per-diem-for-government-contractors)." },

    { type: "h2", text: "Your next step" },
    { type: "p", text: "Open your current policy and check it against the three accountable plan tests and the policy decision table above. Then fix the gaps: dated deadlines, a receipt rule, a rate source and a named approver. If you handle claims for several clients or travellers, the [bookkeeper workspace](/for/bookkeepers) collects trips in one reviewable ledger, and the [pricing page](/pricing) shows the plans. For individual trips, the free [per diem calculator](/calculators/per-diem-calculator) gives you the GSA total with the 75 per cent rule applied. Read the [per diem handbook](/blog/per-diem-handbook) next if you want to go deeper on rates." },

    { type: "faq", items: [
      { q: "What is a travel expense reimbursement policy?", a: "It is a written set of rules for what travelling staff can claim, how they prove it, and when claims are due. A good one is built to meet the accountable plan tests so that reimbursements stay tax-free." },
      { q: "Is per diem always tax-free?", a: "No. It is tax-free up to the federal rate for the place and date, when the employee reports the trip and returns any unused advance. Any excess over the rate, or any payment with no report, is taxable wages." },
      { q: "How long do employees have to submit expenses?", a: "The regulation's safe harbour treats substantiation within 60 days after the expense as reasonable. Many employers set a shorter internal deadline, such as 30 days." },
      { q: "Can we pay a flat car allowance instead of mileage?", a: "Yes, but it is generally taxable wages and should be run through payroll. Mileage reimbursement at or below the IRS rate, with a log, can be tax-free. See the [mileage reimbursement handbook](/blog/mileage-reimbursement-handbook) for the figures." },
      { q: "Do we have to reimburse travel costs by law?", a: "Federal law does not require it for most private employers. Some states require reimbursement of necessary business expenses, so check your state, and check any contract or policy that promises a payment." },
    ] },
  ],
  sources: [
    { label: "IRS Publication 463: travel, gift and car expenses", url: "https://www.irs.gov/publications/p463" },
    { label: "IRS: standard mileage rates", url: "https://www.irs.gov/tax-professionals/standard-mileage-rates" },
  ],
};

const perDiemMileageRate20262027: Post = {
  slug: "per-diem-mileage-rate-2026-2027",
  title: "Per Diem and Mileage Rates 2026-27: What Applies",
  description:
    "Per diem covers lodging and meals. Mileage covers your car. See both current rates side by side with worked sums, then check your own trip.",
  keyword: "per diem mileage rate",
  supportingKeywords: [
    "per diem mileage",
    "gsa per diem mileage rates 2026",
    "per diem mileage calculator",
    "per diem per mile",
    "current per diem mileage rate",
    "gsa mileage rate 2026",
    "irs mileage rate 2026",
    "fy2027 per diem rates",
    "per diem vs mileage",
  ],
  longTailPhrases: [
    "is mileage included in per diem",
    "what is the current per diem and mileage rate",
    "can you claim per diem and mileage on the same trip",
  ],
  category: "Academy",
  date: "2026-12-11",
  readMins: 9,
  schemaType: "Article",
  body: [
    { type: "p", text: "Searches for a per diem mileage rate mix up two different things. Per diem is a daily allowance for lodging and meals. Mileage is a per-mile payment for driving your own car. They come from different places, change on different dates, and sit on different lines of a claim. This guide shows the current figures side by side and works through three trips so you can see where each one applies." },
    { type: "callout", title: "TL;DR", text: "There is no single per diem mileage rate. Per diem is a daily lodging and meals allowance: the FY2027 standard CONUS rate from 1 October 2026 is $113 lodging plus $68 meals and incidentals, $181 a day. Mileage is separate: the IRS business rate is 76 cents a mile from 1 July 2026 (72.5 cents before). Mileage is not inside per diem, so a trip with a car and an overnight stay can carry both. Do not claim fuel on top of the mileage rate." },

    { type: "h2", text: "Per diem and mileage are different allowances" },
    { type: "p", text: "Per diem pays for staying somewhere. It covers a hotel room, meals and small incidentals such as tips. Mileage pays for getting there in your own vehicle. It covers fuel, wear, insurance and the other running costs of the car. A day trip by car may need only mileage. A flight and a hotel may need only per diem. A road trip with an overnight stay needs both." },
    { type: "table", caption: "What each number covers", headers: ["Number", "Covers", "Does not cover", "Set by"], rows: [
      ["Lodging, $113 a night (FY2027 standard)", "The hotel room, up to the cap", "Meals, mileage, parking", "GSA"],
      ["M&IE, $68 a day (FY2027 standard)", "Meals and a flat $5 for incidentals", "Hotel, mileage, tolls", "GSA"],
      ["Business mileage, 76 cents from 1 July 2026", "Running costs of your own car", "Parking, tolls, meals, hotel", "IRS"],
      ["Charity mileage, 14 cents", "Driving for a qualified charity", "Business trips", "Congress"],
    ] },
    { type: "p", text: "For the background on each, read [what per diem covers](/blog/what-does-per-diem-cover) and [per diem vs mileage reimbursement](/blog/per-diem-vs-mileage-reimbursement)." },
    { type: "h3", text: "Can you claim per diem and mileage on the same trip?" },
    { type: "p", text: "Yes. Per diem and mileage pay for different costs, so claiming both on one trip is not double counting. The only thing to avoid is claiming the same cost under two labels, such as fuel receipts on top of the mileage rate. If your employer pays for the hotel directly, the lodging line drops out, but any mileage claim stays." },

    { type: "h2", text: "Who sets each rate, and when does it change?" },
    { type: "p", text: "The two sets of figures run on different calendars. GSA per diem follows the federal fiscal year, which starts on 1 October. Lodging in some places also varies by month, as [lodging rates change by season](/blog/lodging-rates-change-by-season) explains. The IRS mileage rate is normally set once a year, but 2026 had a rare second change on 1 July." },
    { type: "table", caption: "Who sets each rate and when it changes", headers: ["Rate", "Set by", "Usual change date", "2026 note"], rows: [
      ["Per diem, lodging and M&IE", "GSA", "1 October, each fiscal year", "FY2027 standard lodging rose from $110 to $113"],
      ["Business mileage", "IRS", "1 January, announced in December", "Rose from 72.5 to 76 cents on 1 July"],
      ["Medical or moving mileage", "IRS", "1 January", "Rose from 20.5 to 23.5 cents on 1 July"],
      ["Charity mileage", "Congress", "Only if the law changes", "Stayed at 14 cents"],
    ] },
    { type: "h3", text: "Which rate does your employer have to use?" },
    { type: "p", text: "That depends on who you are. Federal employees follow the federal travel rules and GSA rates. A private employer can follow the same rates, which is common because the federal per diem rate is the tax-free ceiling under an accountable plan, or pay less, or set its own policy. A freelancer does not receive per diem at all but can deduct travel costs and business miles. Our guides to [IRS mileage reimbursement rules](/blog/irs-mileage-reimbursement-rules) and [whether per diem is taxable](/blog/is-per-diem-taxable) cover the private-sector side, and the [self-employed mileage deduction guide](/blog/mileage-tax-deduction-self-employed) covers freelancers." },

    { type: "h2", text: "The current figures, side by side" },
    { type: "table", caption: "Current per diem and mileage figures as at 11 December 2026", headers: ["Item", "Figure", "Applies from", "Source"], rows: [
      ["Standard lodging, FY2027", "$113 a night", "1 October 2026", "GSA"],
      ["Standard M&IE, FY2027", "$68 a day", "1 October 2026", "GSA"],
      ["Standard full day", "$181", "1 October 2026", "GSA"],
      ["First and last day M&IE (75 per cent)", "$51", "1 October 2026", "GSA"],
      ["Business mileage, second half of 2026", "76 cents a mile", "1 July 2026", "IRS"],
      ["Business mileage, first half of 2026", "72.5 cents a mile", "1 January 2026", "IRS"],
      ["Medical or moving mileage", "23.5 cents (20.5 before 1 July)", "1 July 2026", "IRS"],
    ] },
    { type: "p", text: "The last standard lodging rate, for FY2026, was $110, so trips that start before 1 October 2026 may use it. The M&IE tiers did not change for FY2027. They are $68, $74, $80, $86 and $92, and the standard rate sits at $68. Many cities have their own rate, so a city name alone does not tell you which one applies. Use the [per diem calculator](/calculators/per-diem-calculator) or the [per diem rates pages](/per-diem) to look one up. For what moved this year, read [GSA per diem rates for FY2027: what changed](/blog/gsa-per-diem-rates-fy2027-what-changed)." },
    { type: "p", text: "The 76-cent rate runs to 31 December 2026. The IRS had not published the 2027 rate when this was written, and it normally does so in December. Check the IRS page before you pay a 2027 claim." },

    { type: "h2", text: "What is the GSA per diem mileage rate?" },
    { type: "p", text: "People search for a GSA per diem mileage rate, but GSA publishes two separate things: per diem rates for lodging and meals, and a privately owned vehicle (POV) mileage rate for federal employees who drive their own car on official travel. Our guide to the [GSA mileage rate for 2026](/blog/gsa-mileage-rate-2026) reports that the POV rate follows the IRS business rate, 72.5 cents before 1 July and 76 cents from 1 July." },
    { type: "p", text: "Federal employees should still confirm the number on GSA's own [POV mileage reimbursement rates page](https://www.gsa.gov/travel/plan-book/transportation-airfare-pov-etc/privately-owned-vehicle-pov-mileage-reimbursement-rates) before they file. Private employers are not bound by it. Many use the IRS rate because it is the tax-free ceiling under an accountable plan. The [2026 IRS standard mileage rate guide](/blog/2026-irs-standard-mileage-rate) has the full set, and the [rate trend analysis](/blog/mileage-rate-2026-trend-analysis) covers the 1 July change." },

    { type: "h2", text: "Three worked examples" },
    { type: "h3", text: "A day trip by car, mileage only" },
    { type: "p", text: "An employee drives 120 miles round trip to a client on 14 December 2026 and pays a $12.50 toll. There is no overnight stay, so no lodging per diem. Whether meals are paid on a day trip depends on the employer's policy, so none are included here." },
    { type: "ul", items: [
      "Mileage: 120 × $0.76 = $91.20",
      "Toll, claimed as a separate cost: $12.50",
      "Total: $103.70",
    ] },
    { type: "h3", text: "An overnight trip with both" },
    { type: "p", text: "An employee drives 210 miles each way to a conference. They leave on Tuesday 17 November 2026 and return on Wednesday 18 November. The hotel is in a standard-rate area, and the rate is paid at the cap." },
    { type: "ul", items: [
      "Mileage: 420 × $0.76 = $319.20",
      "Lodging: 1 night × $113 = $113.00",
      "M&IE: first day $51 + last day $51 = $102.00",
      "Total: $319.20 + $113.00 + $102.00 = $534.20",
    ] },
    { type: "h3", text: "A trip that crosses 1 October" },
    { type: "p", text: "An employee drives 150 miles each way for a trip from Wednesday 30 September to Friday 2 October 2026, staying two nights in a standard-rate area. The night of 30 September falls in FY2026 at $110. The night of 1 October falls in FY2027 at $113. M&IE is $68 in both years." },
    { type: "ul", items: [
      "Lodging: $110 + $113 = $223.00",
      "M&IE: 30 September $51 + 1 October $68 + 2 October $51 = $170.00",
      "Mileage: 300 × $0.76 = $228.00",
      "Total: $223.00 + $170.00 + $228.00 = $621.00",
    ] },
    { type: "p", text: "The mileage change on 1 July works the same way. Take a late claim for two drives of 200 miles, one on Tuesday 30 June and one on Wednesday 1 July 2026. The June drive is 200 × $0.725 = $145.00. The July drive is 200 × $0.76 = $152.00. The total is $297.00. Pricing both at 76 cents would give $304.00, which overpays by $7.00." },
    { type: "p", text: "These examples assume a standard-rate area. In a city with its own published rate, swap $113 and $68 for that city's figures for the right fiscal year and month. They also assume the traveller was away overnight where lodging is claimed. For any drive after 31 December 2026, look up the 2027 mileage rate first, because 76 cents is only certain through the end of this year. A quick check takes a minute and avoids a correction later." },

    { type: "h2", text: "Do not double count: a checklist" },
    { type: "ul", items: [
      "Mileage is not inside per diem. Claim it on its own line.",
      "Do not claim fuel receipts on top of the mileage rate for the same miles.",
      "Parking and tolls are not in the mileage rate. Claim them separately.",
      "Do not claim lodging per diem for a night the employer or a client paid for directly.",
      "Take away provided meals from M&IE, as the rules require. See [are provided meals deducted from per diem?](/blog/are-provided-meals-deducted-from-per-diem).",
      "Pay M&IE at 75 per cent on the first and last day, not 100 per cent.",
      "Price each drive at the mileage rate for the day it was driven.",
      "Check the fiscal year printed on any per diem rate before you copy it.",
    ] },
    { type: "p", text: "For the arithmetic of a mileage line, see [calculating mileage reimbursement](/blog/calculating-mileage-reimbursement). For the wider guides, the [per diem handbook](/blog/per-diem-handbook) covers lodging and meals in depth, and the [mileage reimbursement handbook](/blog/mileage-reimbursement-handbook) covers the car side." },

    { type: "h2", text: "Your next step" },
    { type: "p", text: "Run your own trip. The [per diem calculator](/calculators/per-diem-calculator) applies the GSA rate and the 75 per cent rule for your city and dates. The [mileage reimbursement calculator](/calculators/mileage-reimbursement-calculator) applies the IRS rate for each trip date. Add the two results to get the claim. If you only need meals, try the [meals and incidentals calculator](/calculators/meals-and-incidentals-calculator). Drivers paid by the mile can use the [truck driver per diem calculator](/calculators/truck-driver-per-diem-calculator) for the daily allowance side." },

    { type: "faq", items: [
      { q: "What is per diem mileage?", a: "It is two separate things that people often join together. Per diem is a daily allowance for lodging and meals. Mileage is a per-mile payment for driving your own vehicle. A trip can carry both, each on its own line." },
      { q: "What are the GSA per diem mileage rates for 2026?", a: "GSA's per diem rates cover lodging and meals: the FY2027 standard rate is $113 plus $68 from 1 October 2026. Mileage is a different rate. Our guide reports that the GSA POV rate follows the IRS business figure, 72.5 cents before 1 July and 76 cents from 1 July. Federal employees should confirm it on the GSA POV page." },
      { q: "Is there a per diem mileage calculator?", a: "Yes. Use a per diem calculator for lodging and meals, and a mileage calculator for the car. Add the two totals for an overnight trip by car. PerDiemWise has both, free, and each applies the rate for the dates you enter." },
      { q: "What does per diem per mile mean?", a: "Per diem is a rate per day, not per mile. A rate per mile is mileage reimbursement. If a job quotes pay per mile, that is wages. A per diem for meals on the road is a separate daily amount." },
      { q: "What is the current per diem and mileage rate?", a: "As at 11 December 2026, the standard CONUS per diem is $113 for lodging and $68 for meals and incidentals, $181 a day. The IRS business mileage rate is 76 cents a mile from 1 July 2026. The 2027 mileage rate had not been published." },
    ] },
  ],
  sources: [
    { label: "GSA: privately owned vehicle (POV) mileage reimbursement rates", url: "https://www.gsa.gov/travel/plan-book/transportation-airfare-pov-etc/privately-owned-vehicle-pov-mileage-reimbursement-rates" },
    { label: "GSA: per diem rates", url: "https://www.gsa.gov/travel/plan-book/per-diem-rates" },
  ],
};

export const HANDBOOK_B_POSTS: Post[] = [
  mileageReimbursementHandbook,
  employerTravelReimbursementHandbook,
  perDiemMileageRate20262027,
];
