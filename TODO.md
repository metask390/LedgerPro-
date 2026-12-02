# BizData ToDo

## Deliver the responsive admin shell and navigation
- Display the `BizData` brand clearly.
- Remove the old left sidebar.
- Provide a wide professional top navbar on desktop.
- Provide a clean app-style bottom navigation bar on mobile.
- Use a modern deep-blue, clean-white, subtle-success-green visual system that is wide for laptops and responsive for phones.

## Deliver the dashboard overview
- Show Total Users, Total Active Deals, Total Pending Collection, and Total Profit Distributed from current application records.
- Show owner performance summaries with owner photo, total investment, and total profit earned so far.
- Show a clear empty state such as “No data available. Please add from settings.” when there are no records; do not seed fake data.

## Deliver owner management
- Let the admin add/edit up to exactly four owners.
- Capture Owner Name, WhatsApp Number, Total Investment, and Photo Upload.
- Keep owner records ready for the later database-backed integration.

## Deliver customer and deal creation
- Capture Name, WhatsApp Number, unique Tracking ID, and optional Photo.
- Capture mobile/product model and actual amount.
- Capture markup percentage and instantly calculate Total Price.
- Capture advance payment and monthly installment.
- Instantly calculate Pending Amount and Estimated Duration in months/years.
- Save newly entered records in the current frontend persistence layer without adding fake records.

## Deliver customer detail and installment tracker
- Clicking a customer opens the complete deal profile.
- Show a 12-month Jan–Dec installment grid.
- Provide an Add Next Year action.
- Allow an admin to mark a specific month paid with a tick button.
- Show paid history with green checkmarks.
- On approval, reduce pending balance, calculate markup profit for that payment, and show equal owner-share math across four owners.

## Keep delivery ready for the user's Supabase pass
- Keep business calculations isolated and deterministic.
- Keep the current frontend records easy to replace with Supabase reads/writes.
- Do not claim Supabase is connected in this pass because the user will connect it separately.
