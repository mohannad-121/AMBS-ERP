# AMBS Production System — User Guide

The AMBS Production System is the production planning and stock control web app of AM Building Solutions DWC LLC. It keeps the master data (customers with their projects, vendors and subcontractors, drivers, attributes, raw materials, parts, products and their Bills of Materials, work centers). It also runs the daily work from start to end: sales orders that plan what is missing, purchasing and vendor receipts, production and subcontracting, stock transfers, counts, scrap and replenishment, deliveries with drivers and trips, and customer invoices and payments. Stock is held per **custody location**, and every stock change is a permanent entry in the movement ledger. The app also includes engineering tools: a steel weight calculator, a market sections catalogue, a product take-off calculator and bar/plate nesting. This guide explains every page, form, status and common error message.

## The menu, grouped by app (Dec 2026) 🗂️
Keywords: menu, left menu, sidebar, where is, find a page, apps, groups, navigation, القائمة
- The left menu (and the home apps and the phone's More) is grouped like Odoo apps:
  - **Overview**: Dashboard, Alerts
  - **CRM**: Pipeline, Customers, Contact Tree, Visits & check-ins (owner), Marketing (owner only), Sales Control. A salesman's CRM folder holds Pipeline, Customers, **Daily Visits**, **Time Clock** and Permissions.
  - **Operations** (Utrkash): **Overview › Sales orders** lists every confirmed order (SO, with the customer's PO / LPO) to give it a driver.
  - **Sales**: Quotations & Orders, Invoices
  - **Purchase**: Purchasing, Vendor offers, Vendors
  - **Manufacturing**: Production, Bills of Materials, Work Centers, Change orders
  - **Inventory**: Inventory, Deliveries, Packing & Dispatch, Replenishment, Quality, Lots & Serials, Stock holds
  - **Tracking**: Stock by Location, Stock Movements
  - **Transport**: Live Tracking, Load planning, Drivers, WhatsApp (the Transport report is on Deliveries)
  - **Products**: Attributes, Raw Materials, Parts, Products
  - **Planning**: Plan to order, Purchase Planning, Planning Sheets, Part lead times
  - **Cutting**: Product Calculator, Product Nesting, Steel Weight Calculator, Market Sections
  - **System**: Reports, Settings
- Older help may say *Operations › Deliveries* or *Master Data › Products*: the page is the same, now under its app above.
- On a **phone**, the menus of the current app stay in a row at the top of the page (e.g. Quotations & Orders · Customers · Invoices).
- **Contact buttons**: a customer page shows **Sales orders** and **Invoiced** (confirmed invoices, AED incl. VAT, and what is still due; click for the list). A vendor that works for you as a subcontractor shows **At subcontractor** (our material at their site), next to **Purchases** and **Production orders**.

## Using AMBS on your phone 📱
Keywords: phone, mobile, iphone, android, app, install, home screen, tab bar, bottom menu, more menu, back button, موبايل, تطبيق, جوال

On a phone AMBS works like a phone app:
- **Red header** at the top shows the page name. On a form or record a **← back arrow** appears; the phone's own back button also closes the form or record. The **🔍 search** icon searches every menu and record.
- **Tab bar at the bottom**: **Home** (dashboard), **Deliveries**, **Sales**, **Stock** (Live Tracking) and **More**. **More** opens every page as big tiles, plus *Ask AMBS*, *Refresh data* and *Sign out*.
- The page's main button (for example **+ New**) floats at the bottom right.
- In forms, **Save** and **Cancel** stay fixed at the bottom of the screen. For codes, tap **"Tap to use C-00x"** under the Code box.
- Small windows (confirmations, receipts) slide up from the bottom.
- **Install it like an app**: on iPhone open the site in Safari → **Share** → **Add to Home Screen**. On Android open it in Chrome → **⋮** → **Add to Home screen** / **Install app**. It then opens full screen with the red AM icon, like any other app.

## Sending a trip to a driver: the trip request (ticket) 🎫
Keywords: trip request, ticket, send to driver, driver link, whatsapp driver, accept trip, طلب رحلة
- Every time a driver is assigned (Assign driver, a new or edited trip, a stock transfer with a driver), the **Send to the driver** window opens by itself — there is no tick box any more.
- **Send to driver** opens WhatsApp with a **trip request**: from where → to where (map links), the customer's phone, the distance, the **price** and the items, plus one link to **accept or decline**. The live-location link is *not* in it.
- The driver opens the link: a small AMBS assistant shows the ticket and asks *Do you accept this trip?* — the driver taps **Accept** (or types **OK** / yes) or **Decline** (asked to confirm).
- **Accepted** → the driver taps **Start live location** and sharing starts; the office sees the trip live. The trip shows *Accepted · not sharing yet* until then.
- **Declined** → no trip: the trip is set to *Cancelled* (noted "Declined by the driver") and the order is back under **Waiting for a driver** to assign someone else.
- Until the driver answers, the trip shows *Waiting for the driver to accept*. The answer arrives in real time with a pop-up (bell) for the person who made the trip. Sending again makes a new request and the old link stops working.
- The driver's **route sheet PDF** and the drivers' trip register PDF show only where the goods go (**TO**), not where they leave from.
- **Accepting is asked twice**: after *Accept* (or typing OK) the driver must tap *Yes, I accept* — a tap by mistake does not take the trip.
- **Cancel on the road** (accident, breakdown…): the driver taps *Can’t continue? Cancel this trip* on the live page (or *Cancel it* in the chat), chooses a reason and confirms. Sharing stops, the trip turns *Cancelled* with the reason, the order goes back to *Waiting for a driver*, and **everyone online** gets a ⚠ pop-up to call the driver.
- **The office can cancel too**: open the trip → ⚙ **Actions → Cancel trip**, choose the reason (accident, breakdown, driver not available, customer cancelled, other) and add details. The driver's phone shows *The office cancelled this trip* with the reason within 30 seconds and stops sharing. Nothing leaves the stock.
- Trip requests work on the website only (they need the AMBS cloud).

## Attributes: sizes, colors and capacities that make variants (Dec 2026) 🎨
Keywords: attributes, attribute values, size, colour, color, capacity, make variants, خصائص
- **Products › Attributes** lists the choices a part comes in, like **Size**, **Color** or **Capacity**, each with its values (4.5 × 3.1 m, 6.5 × 3.1 m · Yellow, Green · 2 t, 3 t). Click **New**, type the attribute name and one value per line. Click an attribute in the list to edit it. **Swatch color** is optional: write the color as a word, like red, blue, yellow, black or dark green; capitals become small letters, a dot shows the color as you type, and codes such as #ff0000 are not accepted. A value named like a color (Red, Yellow…) gets its swatch by itself.
- **Display type** (as in Odoo) is how the choice looks on sales orders, production plans and dispatch: **Radio** buttons, **Pills**, a **Select** list, **Color** swatches, **Multi-checkbox** (the customer can pick several, e.g. Extras: Lifting eye + Spare pin) or **Image** tiles (each value gets a **Picture** box in the form). It does not change BOMs or cost.
- **Variant creation**: **Instantly** — every ticked combination is a variant (stock item) now. **Dynamically** — no variants up front; a variant is made when a confirmed sales order picks that combination (or click **Add Variant** on the part and choose the values). **Never** — information only: no variants and not used for BOM *Apply on*, but it can still be chosen on a sales order line. **Multi-checkbox** needs **Never** (AMBS switches it for you). Variant creation is **locked** once a part or product uses the attribute.
- On a **part**, the **Attributes & variants** section shows every attribute with its values as chips. Tick the values the part comes in and save: AMBS creates **one variant (stock item) per combination**, with a code like PART-001-3T-GALVANISED. Saving again never makes duplicates.
- Untick a value later and its variants stay (their stock and history are kept); the Variants list marks them **Value no longer ticked** so you can archive them.
- A value that a part or variant still uses cannot be removed from the attribute; untick it on those parts first. An attribute used by a part cannot be deleted.
- Older variants with a typed Size or Color: the Attributes page shows **Convert to attributes**. One click creates the Size and Color attributes, ticks them on each part and links every variant. Stock, codes and names do not change.

## One BOM for every variant: options and "Apply on" (Dec 2026) 🧩
Keywords: variant bom, apply on, options, one bom for all variants, bom lines per variant
- A **product** can have **Options** (on the product form), like Capacity 2 t / 3 t or Finish Galvanised / Safety yellow. They use the same attributes as parts.
- On a **BOM line**, tick **Apply on** values when the line is used only for some variants or options: yellow paint only for *Safety yellow*, a 90 kg channel only for *3 t*. Values of the same attribute mean *any of them*; values of different attributes must *all* match. Leave it empty and the line is always used.
- A product BOM line **without a fixed variant** packs the part variant that matches the chosen options. Example: the product is ordered in *Safety yellow*, so the Deck panel (Safety yellow) variant is packed. If the part has more attributes than the product, you still choose its variant when packing.
- When you plan production or pack a dispatch job for a product with options, pick each option on the product line. The parts list and raw material demand follow your choice.
- **BoM overview** (on a part or product page, next to Edit BOM) shows the whole tree for the chosen options: parts, raw materials, quantities and cost. Raw material cost uses the material's rate (AED per kg for KG stock, otherwise AED per stock unit); a bought part uses its **Cost per unit** (a variant its **Variant cost**); operations add their labour and a subcontractor its charge per part.
- Kits: an AMBS product is already a kit. It is packed from its parts and delivered, not manufactured. Parts with a Part BOM are what gets manufactured.

## BoM quantity, variant BOMs and Exclude For (Dec 2026) 📐
Keywords: bom quantity, produces, exclude for, variant bom, bom for many pieces
- **Reference**: a short name for any BOM (e.g. *Heavy frame 3 t*). It shows in the BOM list and the BoM overview.
- **BoM quantity (makes)** on a Part BOM: how many parts the BOM makes. Raw material lines and operation minutes are entered for that many (e.g. 20 kg of plate and 60 minutes make 10 frames). Production orders, sales-order planning and Replenishment divide by it automatically. Leave 1 to enter everything per part.
- **Own BOM for one variant**: on a part's **Variants** list, click **Own BOM** on a variant. It starts as a copy of the part BOM lines that apply to that variant; change what is different and save. That variant then always uses its own BOM instead of the part BOM. Variant BOMs show in the BOM list as *Variant*. Delete the variant BOM first if you want to delete the variant.
- **Exclude For** (on the part or product form, under Attributes / Options): pick two values that never go together, like *Capacity: 3 t* with *Color: blue*. On a part, no variant is made for that combination (existing ones are tagged *Excluded*: archive them if unused). On a product, that combination cannot be picked on a sales order, production plan or dispatch job.
- **BoM overview for any quantity**: type a **Quantity** in the overview to see materials, labour and cost for that many, plus the cost of one.

## Alternative BOMs, lead time, readiness, by-products (Dec 2026) 🧪
Keywords: alternative BOM, second BOM, another BOM, compare BoMs, lead time, days to prepare, readiness, consumed in operation, by-product, offcut, custom value, customer request
- **Add another BOM** (part page → Bill of Materials): an alternative way to make the same part, with its own **Reference** (required, e.g. *Welded frame*). It starts as a copy of the main BOM. A **production order** shows a **Bill of Materials** choice when the part has alternatives, and a **reordering rule** can pick one too. Otherwise the main BOM (or the variant's own BOM) is used. Delete the alternatives before the main BOM.
- **Compare BoMs** (part page): the main BOM, the alternatives and the variants' own BOMs side by side: quantity per part of each component (wastage included), operation minutes, lead time, made by and by-products.
- **Days to prepare** and **Manufacturing lead time** on a Part BOM: a production order shows **Planned start** (the day it was made + days to prepare) and **Planned finish** (+ lead time).
- **Manufacturing readiness**: *When all components are available* (default) or *When the components of the first operation are available*. The production order shows **Components: Ready** or **Waiting: …**.
- **Consumed in operation** on a component line: ties it to one operation (paint at *Painting*, bolts at *Assembly*). The production order's **Work steps** show what each step uses.
- **By-products**: what else comes out when the BOM is made (e.g. usable offcuts), for the BoM quantity. A production order keeps them for its quantity, and **Receive pieces** brings them into stock with the pieces (in proportion; the last receipt brings the rest).
- **Custom value** on an attribute value (Attributes → edit → tick *Custom value*): when that value is picked on a sales order line, a **Customer's request** box appears (e.g. *RAL 5015 sky blue*). It is required, and it prints with the options on the order, delivery note and invoice.

## Work centers and operations: labour time and cost (Dec 2026) 🏭
Keywords: work center, workcenter, operations, labour, labor, minutes, hourly cost, routing
- **Manufacturing › Work Centers** lists where parts are worked on, like the saw, the welding bay or the paint shop, each with a **rate in AED per hour**.
- On a **Part BOM**, the **Operations** section lists the work steps for one part: the operation (Cutting, Welding, Painting…), its work center and the **minutes per part**. An operation can use **Apply on** too: painting only for the Safety yellow variant.
- A **production order** copies the operations as **Work steps** (minutes × pieces). Open the order, click **Work steps**, press **Start** when a step begins and **Done** (with the actual minutes) when it is finished. AMBS records who did it and when. When every step is Done the order is **To Close**. Steps don't block receiving pieces.
- An operation with no work center can carry its **Own rate (AED / hour)** instead (see *Six Odoo additions*).
- The **BoM overview** adds each operation's labour cost (minutes ÷ 60 × hourly rate) to the raw material cost, so you see the full cost of one part or product.
- A work center used by an operation cannot be deleted; remove it from the BOM first.

## Confirm a sales order: AMBS plans what is missing (Dec 2026) 📋
Keywords: confirm sales order, confirm order, what is missing, plan production, make purchase requests, تأكيد الطلب
- On a **sales order**, the customer's **PO / LPO number** and its date are two fields on the order page: type them when the customer sends the PO. **Confirm** is one click and does not ask for them. A product with options (Capacity, Finish…) gets one picker per option on its order line. **Several lines per order**: click **Add Line** for each configuration. The same product can be on several lines with different options (e.g. RPC, BPC and YHD sets on one order); only two lines with the same product *and* the same options are refused (put them on one line). Each line is delivered, invoiced and shown on the delivery note separately.
- **Invoice address (optional)** on the sales order: where the invoice goes when it is not the project (e.g. the customer's accounts department, PO box). A new order for the same customer fills it from their last order. The tax invoice PDF prints it as **Invoice to**; empty = the project address.
- **Confirm** shows what will be created, then checks every open line against free stock (on hand, plus what is already being made or bought, minus what other confirmed orders need):
  - a **product** that is short is broken down into its parts with the chosen options;
  - **parts we make** that are short get a **draft production order** (with its raw materials and work steps);
  - **raw materials and bought items** that are short get a **draft purchase request per vendor** (the **1st choice** vendor that lists the item under **What this vendor supplies**, or else the vendor you last bought it from; bundle sizes round the quantity up). Items with no vendor at all are named in the message, so you can buy them by hand.
- **Vendor priority** (backup vendor): when several vendors list the same item, open the item → **Vendors**. The list is in order: **1st choice**, then **Backup**. New purchase requests (sales order planning and Replenishment) go to the 1st choice. Click **Make 1st** to move a backup to the top (e.g. while the first vendor is out of stock). On a **Draft** purchase request, **Switch to <vendor>** moves it to the next vendor in the list that sells every item on it. Sample: the anchor bolt is bought from **Paradis**, backup **Backup Supplier (placeholder)**.
- **Sets are delivered as their parts** (Dec 2026): a product with a Product BOM (e.g. K-003 Safety Net set) goes out as its parts, with the options of the order line (colour, finish, support type). Finished sets in stock are used first, if any. **Partial delivery** shows the parts each set sends and what is at the store. The order counts sets delivered.
- **Backorder or no backorder** (Odoo *Create Backorder?*): on **Partial delivery**, when you deliver less than is open, a tick appears: **No backorder: close what is not delivered now**. Leave it off and the rest stays to deliver later (backorder). Tick it and the rest is closed: not delivered, not invoiced, stock stays in the store; the order line shows *No backorder: 3 not delivered* and the order becomes Delivered. Later, a partly delivered order can still do the same from ⚙ Actions › **Close the rest (no backorder)**. Not possible below what is already invoiced (edit or cancel the invoice first).
- **Cancel order** only while **nothing is delivered** and no invoice is confirmed (as in Odoo). Once part is delivered, use **Close the rest (no backorder)** instead.
- **Replace component on a production order** (production order → **Replace component** button): before any piece is received (and, for a subcontractor, before material is sent), swap all or part of one component for another item, with a reason, e.g. anchor bolt 110 MM → 120 MM. The BOM does not change; the order then uses and reserves the new item, its line says **Added: replaces …**, and the change is listed under **Components replaced**.
- **Remove / replace parts** (sales order → ⚙ **Actions**): before delivery, per part of the sets still to deliver, enter how many to **leave out**, and optionally **Send instead** another variant (e.g. anchor bolt 110 MM → 120 MM), with a **reason**. Under **Extra parts** add parts sent free with the next delivery of that set (e.g. spare bolts); they print as *Extra … × qty* on the delivery note. The set stays the same product. The next deliveries (Partial delivery or the driver's Delivered) use it; a partial delivery takes its share. Changes are logged under **Parts removed or replaced** on the order.
- **Delivery** (like Odoo): as soon as a quotation is **sent**, a **Delivery** button with a truck stands on the quotation / order page, for salesmen too. It opens the delivery **WH/OUT/…** with the **delivery note** beside it (click it to open it large, **Print** to print it; no prices). The status is **Draft** (the quotation is not confirmed yet), **Waiting** (something is not in stock), **Ready** (everything is in stock) or **Done** (the goods left). Nothing has to be created by hand. The office clicks **Validate** when the goods leave without a driver, or **Assign driver**; with a driver, marking the trip delivered makes it Done. Changing **Quantity** to less than **Demand** asks **Create Backorder** (a new delivery WH/OUT/…-2 for the rest) or **No Backorder** (the rest is closed). With more than one delivery the button opens their list. Salesmen can see and print it; they cannot validate.
Keywords: delivery note, delivery order, delivery slip, WH/OUT, validate, backorder, truck button, where is the delivery note after sending the quotation
- **Delivery note** (also on the sales order or trip → ⚙ Actions / trip header): a one-page PDF with only the sets and loose items and their quantities, any part removed or replaced as a **Remark**, and signature boxes for the **driver** and the **customer**. The **Packing list** stays the store's part-by-part list with pictures.
- **Attach signed copy** (delivered trip): upload a photo or PDF of the delivery note the customer signed. It shows on the trip (Open) and marks the note **Signed & returned**. Photos the driver scans on the phone still come in for approval as before.
- **Own drivers and hired transporters** (Dec 2026): on a driver, **Works for** = *Our company* or a vendor (a transport company you hire), plus the driver's **Vehicle category** (1 TON … LOWBED TRAILER) and **Plate no.**. On the transport company's vendor form, **Transport rates** gives its price per trip for each vehicle category.
- **Trip cost**: Assign driver / a trip has one truck block under Driver: **Vehicle category** (the truck type, sets the hired rate) and **Plate no.** (which truck), both filled from the driver, plus **Price (AED)**. With a hired transporter's driver the price fills in from its rate (you can still type another). The trip page shows *Own driver* or *Hired from …*.
- **Several orders on one truck**: when assigning a driver to another order, choose **Same truck as (shared trip)** and pick a trip that has not left yet. The new delivery gets its own trip number with the same driver, vehicle and date (those boxes are hidden while a shared trip is chosen), and the truck's cost (the first price plus what you enter) is **split equally** between the trips.
- **Transport report** (Inventory › Deliveries → **Transport report**): pick From / To dates. Shows trips and cost per driver / transporter, what is **owed to each hired transporter** (delivered trips) and what is still to come, trips per vehicle category, and the cost of every delivery (shared trips marked). **Excel (CSV)** and **PDF** export the delivery list.
- Everything created is linked to the order: open it and click **Created by this order**. The drafts still need your **Release** / **Order** as usual, so nothing happens without a person checking it.
- The confirmed order itself appears in **Deliveries**, ready for a driver, as before.
- Deleting a sales order also removes its untouched draft production orders and purchase requests; anything already released or ordered stays, without the link.

## Sales prices and customer invoices (Dec 2026) 🧾
Keywords: sales price, customer invoice, create invoice, tax invoice, payment, register payment, reconcile, invoice pdf, فاتورة
- **Sales price**: on a product, part or part variant form, **Sales price (AED, optional)**. On an attribute, every value can have an **Extra price** (can be minus, e.g. BARE −200). On a sales order line the **Unit price** fills itself: sales price + the extra prices of the chosen options, and changes when you change the item or an option. Type your own price and it stays. A variant with its own sales price uses it as it is. Sample: K-003 safety net set 2,400 AED, HD +150, BARE −200, Knee brace +120, Both +260.
- **Invoices** (Odoo Invoicing, policy *ordered quantities*): open a confirmed sales order → **Create invoice** → choose **Regular invoice**, **Down payment (percentage)** or **Down payment (fixed amount)** → **Create Draft**. A regular invoice copies every quantity not invoiced yet at the order's prices with **VAT 5%**; after a down payment the final invoice shows the full quantities minus the down payment. Change the date, due date, quantities and prices of a draft on the page itself (VAT % is under Other Info), or bill only part of the quantities (0 takes a line off; **Actions → Invoice what was delivered** fills what is delivered but not yet invoiced, for per-truck billing), then **Confirm**: it gets its number **INV/2026/00001** (one sequence per year) and can no longer be changed.
- **In Payment → Reconcile → Paid** (Odoo bank reconciliation): a **Bank** or **Cheque** payment that settles the invoice shows **In Payment** until the money is seen in the bank; then open the invoice → **Reconcile** and it becomes **Paid**. **Cash** is settled at once. The Payments table shows *Waiting for the bank* / *Reconciled*. The Invoices page has an **In payment** tab.
- **Configuration codes** (Odoo variant *Internal Reference*): open a product with options → **Configuration codes** button: one short code per configuration, e.g. **RPC** = Red, PC, Extension leg. The code is shown in front of the options on sales orders, deliveries, delivery notes and invoices. The sample safety net set has all 27: colour + finish + support (RPC, RPCK knee brace, RPCLK both, RBARE …).
- **Register payment** (Bank, Cash or Cheque, with a reference): a smaller amount is a partial payment. The invoice shows **Not paid**, **Partially paid** or **Paid**. More than the amount due is refused.
- **Delete** a draft, or **Cancel invoice** on a confirmed one that has no payment yet: it stays on record as *Cancelled* (its number is not reused) and its quantities can be invoiced again.
- **Sales › Invoices** lists every invoice with total, amount due and status, the money still to collect, and late due dates. On **Sales orders** the **To invoice** tab shows orders with quantities not invoiced yet. Invoice **PDF** (Tax invoice) from the invoice's ⚙ Actions.
- A sales order with a confirmed invoice cannot be edited, cancelled or deleted: cancel the invoice first. **Set to Quotation** brings a cancelled order with nothing delivered back to Draft.

## Prices on purchases, VAT 5% and margin (Dec 2026) 💰
Keywords: purchase price, unit price, vendor price, vat, 5%, margin, profit, cost, import supplier, trn, سعر, ضريبة
- **Vendor prices**: edit a vendor → **What this vendor supplies** → **Price per unit, AED** on each item (Odoo: the vendor's price on the product's Purchase tab). The vendor page shows the price next to each item.
- **Purchase requests have prices**: every line gets a **Unit price**. Leave it empty and AMBS uses the vendor's price, else the item's cost. Drafts made by a sales order, Replenishment, dropship or the backup-vendor switch take the vendor's price by themselves. The request page, the list (**Total (AED)**) and the purchase order PDF show **Untaxed amount, VAT 5%, Total**.
- **Import supplier** (tick on the vendor form): a vendor outside the UAE. Its purchases show **no VAT (reverse charge)**: you declare 5% as reverse charge and recover it on the same VAT return (see "Reverse-charge VAT and the VAT return") (Odoo: the *Import* fiscal position).
- **Advance payment** and **Letter of credit** (number and bank) are fields on the purchase request; they print on the purchase order PDF.
- **Sales orders and quotations** show **Untaxed amount, VAT 5%, Total (VAT incl.)** and the **Margin** = untaxed amount − the cost of what is sold (from the BOM costs, raw material rates and part costs; it says which lines still have no cost). The sales order PDF prints the VAT and the total.
- **Customer TRN**: edit a customer → **TRN (tax number)**. The tax invoice PDF prints the customer's TRN and yours (Settings › Tax registration).

## Subcontracting: parts made by another company (Dec 2026) 🤝
Keywords: subcontracting, subcontractor, made by, send materials, electroplating, plating, service purchase, subcontractor bill, pay the subcontractor, Metal Solutions, Creative Color, Super Galvanizing, cutting, welding, powder coating, galvanizing, before finishing, stock by location, resupply, مقاول باطن, تصنيع خارجي, ارسال المواد

Like Odoo's BoM Type *Subcontracting*: another company (e.g. **Metal Solutions** cuts and welds, **Creative Color** powder coats, **Super Galvanizing** galvanizes) makes a part from the components you send them.
- **Part BOM › Made by**: choose *Subcontractor · <vendor>* instead of *In house*, and optionally their **charge per part** (AED). The charge adds to the cost in the **BoM overview**.
- **Service purchase (paying the subcontractor)**: with a charge per part, every **Receive pieces** on a subcontracted order adds those pieces to one **service purchase** to the subcontractor (e.g. Electroplating Company, 40 couplers × 2.50 AED). It is received with the pieces (no stock move of its own), shows **To bill** under Vendor Bills, and the bill goes into the vendor statement and the VAT return. The production order shows it under **Service purchase**.
- If the subcontractor has **no address** or there is **no charge per part**, the production order and **Release** warn you. The dashboard lists subcontracted orders that **wait for materials to be sent** and those with **pieces to receive**.
- **Part BOM lines can be parts**, not only raw materials: *MAIN BODY 3.0 M PC* is made from 1 *MAIN BODY 3.0 M (BEFORE FINISHING)*, which Metal Solutions makes from 3 m of tube. A part cannot be made from itself.
- A **production order** for such a part goes to the subcontractor automatically (from the BOM). After **Release**, click **Send materials**: the components move from your store to *Vendor / Subcontracting* (made automatically the first time; the vendor's existing stock site is used if it has one). Then **Receive pieces** when the parts come back: the components are used up **at the subcontractor**, and the finished parts arrive in your store. Receiving before sending says *Send the materials to … first*. The order page shows *Subcontracted to …*: needed, sent, used, and what is at the subcontractor now.
- **Worked example** (Sales › Quotations & Orders, top right, admins): **Load the worked example** adds the fictional customer *DEMO Example Contracting (fictional)* with **S00001** (LPO DEMOLPO001: 10 sets each of RPC, RHD, BPC, BHD, YPC, YHD = 60 sets) with every step done — raw materials bought and received, material sent to Metal Solutions / Creative Color / Super Galvanizing and the pieces back, drilling produced, delivered on one trip with a hired **12 M TRAILER**, invoice confirmed and paid — and **S00002** (DEMOLPO002, 2 × RPC) made the same way and **ready to deliver**: try Remove / replace parts, Assign driver, the Packing list and the Delivery note there. It buys everything it uses, so real orders keep their stock. **Remove example** deletes the customer with all its orders, purchases, production orders, stock moves, trip and invoice; the stock goes back to exactly what it was. Needs the AM Safety Net System set (sample data).
- **Confirming a sales order** plans every level: e.g. 2 sets RPC → drilling orders in house, Metal Solutions orders for the parts before finishing, Creative Color orders for the PC parts.
- **Tracking › Stock by Location** shows every item with one column per place: your stores, then each vendor / subcontractor site, then customer sites. Click a place card to see only its items, or tick *Only items at a vendor / subcontractor*.
- The movement feed shows **Sent to subcontractor** (store → vendor site) and the receipt as **Made in production**.
- **Dropship to a subcontractor** (the vendor delivers straight to the subcontractor; the material never enters your store): on a released subcontracted order click ⚙ **Actions › Dropship from vendor** instead of **Send materials**. It makes draft purchase requests (one per 1st-choice vendor) with **Deliver to** = the subcontractor's site, linked to the order. Order them as usual and **Receive** them when the subcontractor confirms (ask them for the signed delivery note or a photo); the received quantity counts as sent for the order and shows in the subcontractor balance. A purchase request made by hand can also use **Deliver to** = a subcontractor's site. Cancelling the order cancels its draft dropship requests; an already ordered one must be cancelled or received first.
- **Return to store** / **Scrap material** (subcontracted order → ⚙ **Actions**): while material of the order is still at the subcontractor, bring some back to your store, or write it off there with a **reason** (e.g. cutting loss, damaged in coating). If the order is still open, **Send materials** offers it again. An order can only be **cancelled** once nothing of it is left at the subcontractor.
- **Scrap** (Inventory › Inventory → **Scrap** card): write off any item at any location (your store or a subcontractor's site) with a reason. Each scrap gets an **SP/00001**-style number. The **Scrap** tab on the Inventory page lists every scrap (reference, item, quantity, from, reason, order).
- **Subcontractor balance** (bottom of Tracking › Stock by Location): per subcontractor and item, **Sent = Used in parts + Returned + Scrapped + Still there**. Raw material still there that no open order needs is an offcut: **Scrap offcuts** writes it off with the reason *Offcut kept by subcontractor*.
- The sample data includes the **AM Safety Net System 4.0 × 3.1M** set up this way: **Colour** (Red, Blue, Yellow) × **Steel finish** (PC, HD, **BARE**) × **Support Type** (Extension leg, Knee brace, Both) = **27 configurations** from one Product BOM (RPC … YHD are the extension leg sets). It has 200 of every raw material and bought part, a 2 × RPC sales order, and the tube already sent to Metal Solutions (192 / 8 m, 198 / 2 m, 188 / 12 m).
- **BARE** is the untreated set for urgent orders: it ships the parts *before finishing* and the plain adjustable coupler, so no Creative Color or Super Galvanizing step is needed.
- **Knee brace** parts: KNEE BRACE (BEFORE FINISHING) is cut and welded by Metal Solutions from 1.2 m of 50×50 and 0.5 m of 60×60 tube, then powder coated (KNEE BRACE PC) or galvanized (KNEE BRACE HD). *Both* means 2 extension legs and 2 knee braces per set. The extension leg is 1.5 m.
- The **anchor bolt** is one part with a **Length** attribute (100, 110, 120 MM), 200 of each. The set uses the 110 MM; Paradis sells it, together with the adjustable and double couplers.

## Reordering rules and the Replenishment page (Dec 2026) 🔁
Keywords: reordering rule, min max, minimum stock, replenishment, reorder, snooze, اعادة الطلب
- On a **raw material** (Stock section) or a **part**, fill **Reorder at (min)** and **Order up to (max)**. Leave both empty for no rule.
- **Inventory › Replenishment** lists every item with a rule: on hand, **forecast** (on hand + being made or bought − what open production and confirmed sales orders need), min / max and **To order**. When the forecast drops below the min, AMBS suggests ordering up to the max; raw materials round up to whole bundles.
- **Create drafts** makes draft production orders for parts we make first, then draft purchase requests per vendor (the 1st choice vendor that lists the item, or else the vendor you last bought it from), using the new forecast. Nothing is ordered until you confirm each draft. Items with no vendor stay on the page as *Buy (no vendor lists it)*.
- **Part variants** have their own rule: open the part → **Variants** → **Edit** a variant → **Reorder at (min)** / **Order up to (max)**. The Variants list shows each variant's **Min / Max**. A variant with no rule of its own uses its **part's rule**, so one rule on the part covers every variant (e.g. keep 20–50 of each bolt color). Replenishment then shows one row per variant (tagged *Variant of …*, with *part rule* under Min / Max when it is inherited) and makes a production order or a purchase request for that exact variant. A bought variant goes to the vendor that lists the variant, else the vendor that lists its part, else the vendor you last bought it from.
- **Forecast breakdown**: on Inventory › Replenishment click an item's **Forecast** number. It lists, line by line, what is on hand in each store (and at subcontractors), what is being made (+), being bought (+), on open sales orders (−) and still needed by open production orders (−), with links to each document.
- **Multiple quantity** (optional, next to Reorder at / Order up to): the To order quantity is rounded up to a multiple of it, e.g. **6** for whole 6 m bars of steel tube (Odoo *Multiple Quantity*). Raw materials are also rounded to whole bundles.
- **Trigger**: **Manual** (default) — the item waits on Inventory › Replenishment with its **To order** quantity until you press **Order once** on its row (a draft for that item only). **Auto** — see below.
- **Auto rules** (Dec 2026): set **Trigger** to **Auto** on a raw material, part or variant (Manual by default). Auto items get their drafts made by themselves once a day — the first time someone opens AMBS that day — with the note *Scheduler (Auto rule)*. **Run scheduler** on Replenishment does it now. They are still **drafts**: nothing is ordered or made until someone confirms. **Create drafts for N items** still covers every item below its minimum, Auto or not.
- **Route and Vendor on a rule**: on a part or variant, **Route** can be *Buy* (purchase request) or *Manufacture* (production order) instead of the Part source; **Vendor** fixes who the purchase request goes to instead of the 1st choice vendor.
- **Order to max**: on a line that is above its minimum but below its maximum, orders up to the maximum now (e.g. to fill a vendor order).
- **Snooze**: hides a line until a date (1 day, 1 week, 1 month or a date you choose). Snoozed lines don't count on the red menu number, in **Create drafts** or in the scheduler. **Wake up** brings it back.
- **Automate**: on a Manual line below its minimum, switches the rule to **Auto** in one click.
- **Suggest min / max**: looks back 30 days to 1 year at what was really used (production, deliveries, scrap) and suggests min = daily use × lead time (the vendor's lead time, else 7 days) and max = min + 30 days of use. **Apply suggestions** saves them; items with no use keep their rule.
- **Horizon**: click it at the top of Replenishment. Sales orders due later than today + that many days don't count in the forecast yet. Empty = every open order counts.

## Lots and serial numbers (Dec 2026) 🏷️
Keywords: lot, batch, heat number, serial, serial number, SN, traceability, recall, which customer got, lot on delivery note, serial on packing list
- **On the papers**: the driver's **packing list** prints the lot / serial numbers that left on that trip (before delivery it leaves a blank *Lot: ____* line for tracked items, to write in), and the **delivery note** lists them under *Lots / serial numbers*.
- Turn it on per item: open a **raw material**, **part** or **product** → Edit → **Tracking**: *No tracking*, *By lot* (e.g. a steel heat number or a paint batch) or *By serial number* (one number per piece, e.g. a pump or a hoist). Part variants follow their part.
- **Stock coming in** gets a number: the **Vendor Receipt** has a **Lot number** (or **Serial numbers**, one per piece, separated by commas or new lines) under each tracked line; **Receive pieces** on a production order has the same box. Leave it empty and AMBS names it: lots *LOT-YYMMDD-01*, serials *<item code>-00001* and up.
- **Stock going out** (production, packing, deliveries, transfers, adjustments) uses the **oldest lots first**. To pick one, type or choose it in **Lot / serial number** on the Transfer, Adjustment or Stock Check form (it shows the lots at that place, oldest first). A transfer carries the same lots to the new place.
- A serial number can be in stock only once; a lot can never go below zero.
- **Inventory › Lots & Serials** lists every lot and serial in stock (item, quantity, where, when and how it came in). Tick *Show used and delivered lots* for the history. Click a lot for its **traceability**: every movement with the vendor or customer and the document — e.g. which customer received serial PUMP-00002, or which vendor delivery heat HEAT-1 came from.
- An item's page shows its **Lots & serial numbers**; each stock event shows the lot on every line.
- Stock already on hand when tracking is switched on has no lot; it is used first.
- **Production traceability**: **Receive pieces** on a production order asks which **lot** of each tracked component was used (or serial numbers), *Oldest first* if you leave it. The lot page of a finished lot or serial then shows **Made from** (the component lots, each clickable back to its vendor receipt), and a component lot shows **Used to make** (the finished lots / serials and the production order). Example: serial PUMP-00002 → made from paint lot HEAT-2 → received from the vendor.

## Reports: stock value, production analysis, work center efficiency, favorites (Dec 2026) 📊
Keywords: stock value, valuation, planned vs actual, moves analysis, production cost, real cost, work center efficiency, OEE, favorites, save search
- **System › Reports** now has:
  - **Stock value**: every item and place with on hand × average cost, and the total in the title. The average comes from the purchase prices, landed costs and production costs saved on the movements (made parts: materials + labour + subcontractor charge). The typed cost (raw material rate, **Cost per unit**, **Variant cost**) is only used when a movement has no price of its own. *Estimated* marks stock from before costs were saved. Items with no cost show *—*.
  - **Production: planned vs actual**: for each production order with pieces received, what the BOM planned for those pieces against what was really used (e.g. after **Replace component** or closing short).
  - **Production cost: BOM vs real**: the planned cost against the real cost (material really used + the actual minutes of the steps done + the subcontractor charge).
  - **Work center efficiency**: steps done, planned time, actual time and efficiency (planned ÷ actual) per work center.
- **Done** on a work step now asks the **Actual minutes** (the planned time is filled in). The step shows *actual …* under the planned time.
- **★ Favorites** next to a list's search box: **Save current search…** keeps the search chips, status filter, group by and sort under a name (on this computer). Pick it later to get the same view back; **Delete a favorite…** removes one. Search first: with an empty search box there is nothing to save, and the app says so.

## Six Odoo additions: costs, own rate, In Progress / To Close, Duplicate, open purchase drafts, count sheet (Dec 2026) ✨
Keywords: cost, variant cost, own rate, in progress, to close, start, duplicate, copy, open draft purchase, RFQ, count sheet, apply all, physical inventory
- **Cost on bought parts and variants** (Odoo Cost / Variant cost): type it on the part or variant form. The BoM overview then prices bought parts too, so *Lines without a price* stays empty. A part made here keeps its BOM cost; the typed cost is used only when it has no approved BOM.
- **Own rate on an operation** (Odoo): in a Part BOM, leave the operation's **Work center** on *Own rate (no work center)* and type **Own rate (AED / hour)**. Its minutes are priced at that rate in the BoM overview, on the production order steps and in Reports. Operations can be added even before any work center exists.
- **Production order stages** (Odoo MO): Draft → Released → **In Progress** → **To Close** → Completed. Press **Start** (on the first work step, or on the order when it has no steps): the order goes In Progress. Each step shows **To Do**, then **Start** → **In Progress** → **Done**. When every step is Done the order is **To Close**: press **Receive pieces**. The Production list has Released / In Progress / To Close tabs. Subcontracted orders keep Released → Completed.
- **Duplicate** (Odoo ⚙ Actions › Duplicate): on a sales order it makes a new draft with the same customer, customer PO, invoice address and lines, then opens it so you pick the other project (another site on the same LPO). On a part, product or raw material it makes a copy with the next free code and its BOMs (main and alternative), then opens the copy. Stock, variants and history are not copied.
- **Open draft purchase requests fill up** (Odoo keeps adding lines to an RFQ while it is still an RFQ): confirming a sales order, or creating drafts on Replenishment, adds its lines to the vendor's open **Draft** purchase request for the same store instead of making a new one. The same item adds up on one line. The sales order still lists that request under *Created by this order*. Dropship requests and requests with receipts are never filled up.
- **Count sheet** (Odoo Physical Inventory › Apply all): Inventory → **Count stock** opens every item at one location with its quantity on record. Type the counted quantity on as many lines as you counted (the difference shows at once), use *Find* to filter, then **Apply all**. Each changed line is saved as a stock count; empty lines are not touched. Tick *Show items with no stock here too* to count new items. To count one item, use **Count** on its Track page.

## Warehouses: sub-locations, steps, putaway, removal, rules per store (Dec 2026) 🏬
Keywords: sub-location, shelf, zone, parent location, putaway, input, quality control, output, pick, pre-production, post-production, 2 steps, 3 steps, FIFO, LIFO, FEFO, expiry, resupply, warehouse, store rule
- **Sub-locations**: Settings → Locations → **Add Custody Location** → pick a **Parent location** (e.g. *Shelf A* inside *Main Store*). It shows as **Main Store / Shelf A** everywhere, with its own column on Stock by Location.
- **Store steps** (edit a store that has no parent):
  - **Receipts** 1 / 2 / 3 steps: with 2 steps, vendor receipts land in **Input** and a **Ready** transfer Input → stock is made; with 3 steps, Input → **Quality Control** first, and validating that transfer makes the next one to stock.
  - **Deliveries** 2 steps: confirming a sales order makes a **pick** transfer Stock → **Output**; Deliver then ships from Output by default. Cancelling the order cancels its pick.
  - **Manufacturing** 2 / 3 steps: releasing a production order makes a transfer of its components to **Pre-production**, and the order uses them there. With 3 steps the finished pieces land in **Post-production** and a transfer back to the store is made.
  - The step locations are made by themselves inside the store. Every step is a **Ready** transfer on **Inventory › Transfers**: validate it when the goods really moved.
- **Putaway location** (raw material or part form): received goods go straight to that sub-location of the store (e.g. bolts to *Shelf A*). With receipt steps, the last step goes there.
- **Removal strategy** (raw material or part form): *FIFO* (oldest lot first, default), *LIFO* (newest first) or *FEFO* (the lot that expires first). With FEFO, the Vendor Receipt asks an **Expiry date** for each tracked line; the lot page shows it.
- **Reordering rule per store**: **Store** on the rule makes the forecast count only that store (and its sub-locations), and drafts are made for that store. **Route → Resupply from another store** makes a **Ready** transfer from the chosen store instead of a purchase (Odoo inter-warehouse resupply).

## Dark mode 🌙
Keywords: dark mode, night mode, theme, light mode, الوضع الليلي
- The **moon** icon in the top bar (on a phone: in the red header) switches to dark mode; the **sun** icon switches back.
- Until you choose, AMBS follows your device: if the phone or computer is set to dark, AMBS is dark too.
- Choosing your device's own setting again makes AMBS follow the device again.
- Every open AMBS tab switches together. The choice is kept on each device (set it once per phone / computer).
- PDFs, photos and printed papers are never darkened.

## What changed in November 2026 (owner requests) 🆕
Keywords: vendor, supplier renamed, driver, delivery, trip, papers, tracking, live, excel, phone +971, required

- **Automatic codes**: every New form shows the next code as a grey hint in the small **Code** box next to the name — **C-001** customers, **V-001** vendors, **D-001** drivers, **RM-001** raw materials, **Part-001** parts, **PDT-001** products (the number is one after the highest in use). Press **Tab** in the Code box to fill it in, or just leave it empty — it is given automatically when you save. You can always type your own code or change it later; it must be unique.
- **Nothing you type is lost (drafts)**: every New / Add / Edit form is saved in this browser while you type. If you click another menu, the breadcrumb, or refresh the page, nothing is lost — after a refresh the form comes back by itself with a yellow "Your unsaved draft is back" bar, and the list page shows **Unsaved draft — Continue / Discard**. Only **Save** or **Cancel** (which asks first) clears a draft. A chosen photo file cannot be kept in a draft — pick it again before saving. **Drafts follow you to every device**: they are stored in the cloud under your own sign-in, so a form started on the laptop shows as **Unsaved draft — Continue** when you open that page on your phone (and saving it on one device removes it everywhere). Other employees never see your drafts.
- **Moving field titles**: in forms, an empty text box shows its title inside the box; when you click in or type, the title slides up onto the box's top border (the box gets a blue outline) and the example hint (e.g. *e.g. Emaar Construction LLC*) appears in the box. Dropdowns, dates and notes boxes keep their title above.
- **Nothing is marked "Required"** any more. A save only stops when something truly cannot work, for example a record without a name.
- **Customers**: the form is laid out like an Odoo contact: the **Logo** square on the left (click **Add Logo**), the **Name** as a big title, **Email** and **Phone** on the icon lines under it, then **Code** and **Website** (optional, e.g. `www.emaar.com`, saved as https://…) on label rows. The form is general info only: projects are added on the customer page with **+ Project**. Phone boxes already show **+971**; type the rest, e.g. `50 123 4567`.
- **Project window (customer form)**: in the customer form, tab **Projects** shows one card per project. **+ Add Project** opens a window in the middle of the screen with two choices at the top: **Create a new project** (name, location, contact person, Google Maps link, consultant, notes, assign to, drawings) or **Choose an existing project** (search any project of another customer by its name, customer or address, pick it, then **Confirm**: a copy with its name, address, map link and consultant is added to this customer; the other customer keeps his own). Click a card to open it again: **Save & Close**, **Discard** (undoes the changes) or **Remove** (only while the project has no sales). Nothing is stored until the customer form is saved.
- **Customer projects**: one customer can have many projects. Open the customer: the **Projects** list sits under the details (vendors show their **Locations** there: company address and factory / pickup sites, with **+ Location**) → **+ Project**: **Project Name**, **Location (Delivery address)**, **Google Maps URL**, **Contact person name** and **Phone number**. Every project is a delivery location: a sales order's **Project** and a dispatch job's **Project (delivery location)** pick it, so its trips, drivers, km, orders, dispatch jobs and stock left on site are all linked. Click a project name to see everything about it (sales orders, dispatch jobs, trips with driver and vehicle, delivered count, km, stock on site); **Edit project** changes it; **Remove project** only appears while the project has no history. The packing list prints the project's name and address under **Location** and its contact person and phone under **Contact number**.
- **Google Maps location**: customers, vendors and delivery trips have a **Google Maps link** box. In Google Maps open the place → **Share → Copy link** and paste it (coordinates like `25.2048, 55.2708` also work). A small 📍 **pin** next to the address then opens the location — on the customer page, the trip list, the driver's "Where now" and Live Tracking. A new trip takes the customer's map link automatically, and the link is included in the Excel export.
- **Logo / photo** for customers and vendors: click **Edit** and choose it in the **Logo / photo** box at the top of the form (drivers: **Photo**). The record page only shows the picture; it can be changed only from Edit. PNG, JPEG, WebP or GIF up to 10 MB; it is optimized automatically. Drivers work the same way: a **Driver photo** box in the driver form, or click the driver's avatar in the Drivers list or on the driver's page.
- **Suppliers are now called Vendors**. Form: **Name** with the small **Code** box, phone, email, **Company address** + its Google Maps link (half and half), then **Factory address 1** + Google Maps link with a **+** to add more factories, and at the bottom **What this vendor supplies**: the **raw materials and bought parts** (including part variants such as *Bolt · 2t · red*) you buy from them, each with optional **Bundles**. Each item can be listed once per vendor. The vendor page shows them under **Items supplied**; a material's or bought part's page lists its **Vendors**. Sales order confirm and **Replenishment** send short items to the vendor that lists them; if no vendor lists an item, they use the vendor you last bought it from.
- **Processing companies are now vendors** (Dec 2026): galvanizers, painters and other companies that work on your parts are added under **Purchase › Vendors** and used as **subcontractors** (see *Subcontracting*). Their old records, sites and stock were moved into Vendors by themselves.
- **Raw materials**: the form starts with **Material name**, followed by code, category and a **Material photo** box. **Parts** and **Products** have a **Part photo** / **Product photo** box in the form. A photo is added, changed or removed only from **Edit**; the list and the item page just show it. The old safety stock field was replaced by **reordering rules** (see *Reordering rules and the Replenishment page*).
- **Bills of Materials**: **Create BOM** opens a large window with a search box and the full list, each item shown with its photo — type part of a name or code to narrow it down. Item search boxes elsewhere (BOM lines, sales, stock) also show photos. Click a BOM row to see what is inside. In the BOM form there is no "Add line" button: it opens with one line, and the next line appears by itself only after the current one is complete (raw material + formula, or part + quantity); empty lines are ignored.
- **Drivers & Deliveries** (`#/drivers`): add drivers with the same form layout as customers (photo square on the left, the name as a big title, phone under it; then Code, WhatsApp and Notes; then a **Documents** section) — code (D-001 …), phone, photo and three optional **document attachments** — **Driving licence**, **Mulkiya** and **Emirates ID** (a photo or a PDF of each). (Driver type, vehicle type and the papers tick box were removed in Dec 2026.) The documents are **optional** (since Dec 2026): any driver can be chosen for a trip and can start and deliver it with or without them. The driver card shows **Papers OK** when all three are attached, otherwise a grey *2 of 3 documents* / *No documents* tag (just information, nothing is blocked). Each trip has a packing number (PL2026-11-001), customer, project, system, short description, from / delivery location, distance in km, priority, status (Next → On the way → Delivered), delivery date and signed delivery note status. Export everything with **PDF** or **Excel** (Excel has a Deliveries sheet and a Drivers sheet); each driver's page has its own PDF / Excel under **⚙ Actions**.
- **WhatsApp** (`#/whatsapp`, Transport menu) has two tabs:
  - **Status cards**: **New status card** → a picture and/or a text (up to 700 characters), with a phone preview. **Write the text on the picture** (on by default) draws the text on a dark band under the photo — or, with no photo, makes a brand-coloured picture of the text — so it always shows even when WhatsApp drops captions; switch it off to send the text as the caption. **Tap a card to post it**: on a phone the share menu opens with the picture ready — pick WhatsApp → **My status** (top of the list) → send. On a computer a **QR code** shows: scan it with the phone camera, the card opens there, tap **Post to Status** (the first time the phone asks to sign in, then opens the card; "Download the picture instead" is under the code). Tick the **✓** on several cards and press **Post N to Status** to post them together. Edit and Delete are under **⋯** on each card. The card counts how many times it was posted. WhatsApp does not let a website (or its API) post a status by itself, so the last tap is always on the phone. Tip: add AMBS to the phone's home screen; long-pressing the icon offers **Status**, which opens this page.
  - **Send a trip to drivers**: 1 choose a delivery that waits for a driver (same list as Deliveries), 2 type the price you offer, the date, vehicle and a note, 3 tick the drivers (drivers without a phone or with missing papers cannot be ticked) and click **Send to the ticked drivers**. With two or more drivers, WhatsApp's share window opens once with the message: tick all the drivers there (as saved in your contacts) and send — they get it at the same time (WhatsApp allows up to 5 chats per share). A website cannot open several chats in one click, so **Or send one by one** under the button is the fallback; it walks through the drivers one by one: **Open WhatsApp** opens the chat with the trip request ready (from/to with map links, the load, the price, "Reply YES"), send it, then **Sent — next driver**. The request is listed under **Sent requests**; when a driver answers on WhatsApp, click **Give the trip** next to their name — the usual Assign driver opens with that driver, price, date and vehicle filled in. No WhatsApp Business account is needed (each message is one tap).
- **Live Tracking** (`#/tracking`): every movement reads **From → To** (vendor → store, store → store, store → production, store → customer site with a 📍 map pin) with the **trip and driver** that carried it; a **Waiting to be delivered** panel lists open dispatch jobs and sales orders per item with from → to and the assigned trip (or an **Assign driver** button). The **Movement feed** is a timeline grouped by day: one card per movement (a transfer shows once, not as an out line and an in line), coloured by kind — green *stock in*, orange *stock out*, blue *moved*, purple *production*, amber *correction* — with the item, quantity, from → to (or *at* a location), the balance left there, the reference, the trip and who did it. Click an item name to track it. Also: where every item is now (click a row to track it), filters for item type, location, movement type and dates, a **Track** timeline per item, and an Excel export. Dashboard, Live Tracking and Drivers refresh themselves every 30 seconds.
- **Dashboard**: one slim line with a greeting and today's date, a one-line summary and four quick buttons (**New sales order**, **New purchase**, **Move stock**, **Make parts**); four number cards (trucks on the road, orders waiting for a driver, delivered this month, items in stock); the **Needs your attention** list (urgent first, red number); a small bar chart of **deliveries in the last 7 days**; **Trucks out and waiting**; and the latest stock movements.

## Master data vs daily work
Keywords: master data, data entry, operations, deliveries, assign driver, to deliver, delivered, trip

- **Typed once, changed rarely** (master data): the **Products** app (Attributes, Raw Materials, Parts, Products), **Manufacturing › Bills of Materials** and **Work Centers**, customers, vendors and drivers. Stores are in **System › Settings**. Older help may call this *Master Data*.
- **Daily work, almost no typing**: Quotations & Orders, Purchasing, Production, Inventory, Deliveries, Packing & Dispatch, Replenishment, Invoices. Older help may call this *Operations*.
- **Inventory** (`#/inventory`) shows how much of every item we have and where, with the tabs **Movements**, **Transfers** and **Scrap**, and the cards **Move stock**, **Correct a quantity**, **Count stock** and **Scrap**.
- **Inventory** (`#/inventory`): the balance table is **sorted by item code** (Part-002 before Part-010, then by location), and so is the **Stock Movement Report PDF** (every section: **Stock**, the **Monthly summary** and **Movement details** — newest first within each item); click any row of it to open that item's details — its picture, where it is now, the balance over time and every movement, with PDF / Excel by dates. The details page also has **Transfer**, **Adjust** and **Count** buttons that open the stock form with that item and the location holding most of it already filled in; after you confirm, the new movement shows in the item's PDF / Excel report.
- **Deliveries are not typed in.** When a sales order is **confirmed** or a dispatch job is saved, it appears in **Inventory → Deliveries → Waiting for a driver** with the customer, delivery address, map and items already filled.
- Click **Assign driver**: choose the driver (only a driver document with an expired date stops it), the km, and for sales orders the store it ships from and **On this truck**: how much of each line goes on this truck (filled with the next scheduled delivery, up to what is in the store; **Fill what can leave now** fills the most). When the order has a delivery plan, choose the **Scheduled delivery** this truck carries: its quantities and date fill in. That creates the trip. An order can have **several trucks booked at once** (e.g. Monday, Wednesday, next week): *Waiting for a driver* lists each scheduled delivery that has no truck yet. **Mark as delivered** sends only that truck's quantity, taken off its own scheduled delivery; the rest stays on the order (backorder). The driver's **Packing list** prints only what is on that truck and the **Rev** of its scheduled delivery ("changed since: print again" when the plan changed).
- On the trip click **Start**, then **Mark as delivered** — Mark as delivered also takes the goods out of stock and closes the order. No separate "record delivery" step is needed.
- **Other trip** is only for trips that are not linked to an order.

## Working with records (Nov 2026)
Keywords: edit, save, discard, status bar, smart buttons, tabs, history, sort, filter, group by, pages, more details

- Every record (sales order, purchase, production order, dispatch job, part, material, location…) opens like a printed document: the type in small capitals, the number in large letters and the customer, vendor or item name under it. The status shows once, in the status bar at the top right.
- **New** and **Edit** forms have the same heading: the type in small capitals, then **New** (grey) for a new record or the record's number when editing. Long explanations inside a form fold into **How these fields work**; click to read them.
- **Assign driver** opens with a delivery card: the customer, where it goes (with *Open in Google Maps*) and, for dispatch jobs, the store it leaves from and the items. For a sales order, **On this truck** comes first: a table with Ordered, Delivered and Still to deliver per item and a box (tinted column) to type how much goes on this truck. **Fill what can leave now** fills the boxes from what is in the store.
- **Customer, vendor and driver** pages show the type (CUSTOMER / VENDOR / DRIVER) above the name, one-click **Call**, **WhatsApp**, **Email** and **Map** buttons under it, then a row of count tiles (sales orders, deliveries, km…) that open their lists. Empty details are hidden; click **Edit** to fill them. On a vendor, **Items supplied** is what the vendor lists, **Items bought** is what you have actually ordered from them.
- A **trip** page opens with DELIVERY TRIP and the trip number, the customer under it, then the route (From store → truck and km → To site, with *Open in Google Maps*), the Driver / Dates / Paperwork cards and **On the truck** as picture rows with quantities. The transport line (vehicle, own or hired driver, cost) is at the bottom.
- Pop-up windows show an icon for what they are about, the action as the title (e.g. **Snooze**) and the item or record it applies to as a grey line under it. Buttons sit in a light bar at the bottom: Cancel on the left, the action on the right.
- Every page with an explanation (including the Steel, Product and Nesting tools, Accounting and Live Tracking) shows it folded as **How this page works**: click it to read, click again to hide. On **Replenishment** the **Horizon** is the chip at the top of the list (click it to change). On the **Planning sheet**, each order column has its status colour as a stripe on top, and only the cells with a quantity are tinted. Quantities show up to 3 decimals (e.g. 24.667), and an empty list shows a centred message with the page icon.
- **New** and **Edit** open on the page itself (not a pop-up). The top shows the path, e.g. *Customers / Emaar / Edit Customer*, with **Save** and **Cancel**.
- Sales orders, purchases, production orders, plans, dispatch jobs and trips have a **status bar** (e.g. Draft → Confirmed → Delivered) with the next step as a button on the left: Confirm, Assign driver, Mark ordered, Receive, Release, Receive pieces, Start trip, Mark as delivered.
- **Start trip** is one click. **Mark as delivered** asks once, because it takes the goods out of stock.
- Record pages show fields in two columns and a **History** log on the right (created, updated, stock movements, trips). Related lists (sales orders, deliveries, stock, movements, BOMs…) are small **smart buttons** with their count at the top right of the page, like Odoo: click one to open that list on its own; click the record's name in the breadcrumb (or **← name**) to go back. Lists with nothing in them have no button.
- In lists: click a column header to **sort** (click again to reverse), use the status buttons (**All / Draft / Confirmed …**) to filter, **Group by…** to group rows, and the ‹ › pager when there are more than 80 rows.
- The raw-material form is split into clear sections: **Material** (name + code, category, unit, dimensions, photo), **Stock** (bundle quantity, opening stock), **Section & rates** (section profile, stock length, AED per kg / per piece) and **Notes & status**. Parts and products use the same sectioned layout.
- On a phone, list rows show as stacked cards.
- **Document numbers** (Dec 2026) run in order, one sequence per year: sales orders **SO-2026-0001, SO-2026-0002…**, purchases **PR-2026-0001**, production orders **MO-2026-0001**, dispatch jobs **DSP-2026-0001**, packing **PK-2026-0001**. Records made before this kept their old numbers (like SO-ACC5D0CB), so papers already sent still match. Invoices and bills keep their own sequences (INV/2026/00001, BILL/2026/00001); trips stay PL2026-12-001.
- Record pages show money with two decimals, number columns on the right, the status as a coloured badge, and **Untaxed / VAT / Total** in a totals box under the lines. In forms, fields you may leave empty carry a small grey **optional** tag.

## Odoo-style layout (Nov 2026)
Keywords: menu, top bar, open record, click row, breadcrumb, new button, search

- The menu is a **sidebar on the left**, grouped by app: Overview, Sales, Purchase, Manufacturing, Inventory, Tracking, Transport, Products and System (see *The menu, grouped by app*). On a phone or narrow window, open it with the ☰ button at the top left.
- **Live driver locations**: open a driver → **Location link** → **Send on WhatsApp** (or Copy link). The driver opens the link on the phone and taps **Start sharing** (allow location; keep the page open — the screen stays on). **Drivers → Map view** (pin icon) then shows each driver's photo and name on a red pin at their latest position, refreshed every 20 seconds; a grey pin means the last position is older than 15 minutes. Click a pin for when it was updated, speed, the current trip, **Open** and **Google Maps**. **New link** in the same window stops the old link working. Live locations work on the website only (not the local demo copy). The trip's **Driver route sheet** → **WhatsApp** message also contains the driver's live-location link for that trip. At the delivery the driver records the signed **delivery note**: in the **AMBS Driver phone app** they tap **Delivered — scan delivery note**, which opens a document scanner like WhatsApp's (it finds the page edges, crops and straightens the page); on the web link they tap **Delivered — scan delivery note**, take a picture, check the green corners the page placed on the paper's corners (drag them if needed) and tap **Done**; the page straightens it and whitens the paper like a scanner. Pictures that are not a written paper (sky, wall, floor, a blank page) are refused, in the app and on the web. They check it and tap **Send for approval**; the phone shows *Waiting for approval* and keeps sharing the location. The office gets it under the bell (**Delivery notes to approve**); the person who created the trip also gets the pop-up with sound. This happens **in real time** — within a second or two of the driver sending the photo, with no page refresh (approvals and denials made by a colleague also update everyone's bell at once). If AMBS is in a background tab or minimised, the computer or phone also shows a system notification, once you allow notifications the first time the browser asks. Click it to see the photo, trip, customer, time and where it was taken, then **Approve** (the driver's live location closes, the phone shows *Delivery approved*, and the usual **Mark delivered** confirmation opens — stock leaves the store) or **Deny** (optional reason; the phone shows *Delivery note not approved* with the reason and can send a new photo; then **Chat on WhatsApp** with the driver). The trip page shows each photo with *Waiting for approval / Approved / Denied* and an **Approve / deny** button while waiting. The view-only owner cannot decide. A photo sent from the general driver link (not a trip's WhatsApp link) is matched to the trip the driver is *On the way* with. The driver's page also lists their delivery photos. When a new version of AMBS is published, an open tab shows **A new version of AMBS is ready → Reload now** (an old tab does not get new features such as photo approvals). **Stop sharing** on the phone closes the location without a photo.
- **Follow one driver live** (Dec 2026): open the driver (Drivers → click the driver) → the **Live location** panel near the top (or the red **Live location** button) shows a map with the driver as a **red truck with the driver's name above it**, refreshed every 15 seconds. The trip's **road route** is drawn: a blue line for the whole trip (from the store / pickup pin to the destination pin) and a red line for the road the driver still has to drive, with the km and minutes left by road. The Drivers **Map view** uses the same truck pins. The truck moves **the moment the driver's phone sends** (about every 10 seconds while driving, every 30 seconds when standing still) and glides to its new spot. The phone only sends fresh GPS positions, so a truck that stops moving really has stopped, or the phone has paused sharing. **Important:** the phone shares only while the driver keeps the AMBS link page open on the screen — locking the phone or switching to WhatsApp / Google Maps pauses it (the map then says *Last seen … ago*); opening the page again restarts it straight away. The badge says **● Live** (green, pulsing pin), **Last seen …** (no update for 15 minutes — the phone page was closed) or **Not sharing** (send the **Location link** on WhatsApp first). When the driver has a trip on the way (or the next assigned trip), the trip's destination is a red pin with a dashed line and the straight-line km left. The map follows the driver; drag it to look around and **Follow driver** brings it back. **Google Maps** opens the driver's exact position.
- **Map view**: **Customers** and **Vendors** have a third view button (pin icon) next to Kanban / List. It opens a map inside the app with a red pin for every place that has a Google Maps link — the company's logo (or initials) and name on the pin. A customer gets one pin per project; a vendor one for its address and one per factory site. Click a pin for **Open** (the record) or **Google Maps**. Searching the page filters the pins; a note at the bottom counts places without a map link. The choice of view is remembered.
- **Customers, Vendors and Drivers** show cards, several per row. Type in the search box to filter, click a card to open it. Customers, Vendors, Drivers, **Raw Materials, Parts and Products** have a **Kanban / List** switch (part cards show on hand, source and BOM; a part or product page has a **Bill of Materials** tab with Edit BOM / Create BOM) (material cards show the photo, on-hand quantity, stock status, bundle size and number of vendors; a material's page shows on hand, on order, opening stock, bundle, stock length, rates and a **Vendors** tab) at the top right (cards or table rows); the choice is remembered. A customer's page has a **Deliveries** tab listing every trip for that customer.
- In every list, **click a row** to open the record as a full page. The breadcrumb at the top (e.g. *Customers / Emaar*) goes back to the list.
- Lists have **no buttons on the rows** — click a row or card to open the record.
- On a record page only the next step (Confirm, Assign driver, Receive, Start trip …) and **Edit** are visible. Everything else — **PDF**, **Excel**, **Packing list**, **Partial delivery**, **Cancel**, **Archive**, **Variants**, **Delete** — is under the **⚙ Actions** menu at the top right.
- Map links are a small 📍 pin next to the address; click it to open Google Maps.
- **Ask AMBS** is the small round chat button at the bottom right.
- **New** (top right of a list) adds a record.
- **Search bar in the top bar** (press `/` or Ctrl+K): Type what you want and the best answers are there at once: **pages**, **things to do** (*new customer*, *assign a driver*, *buy*) and every **record** (customers, projects, opportunities, quotations, invoices, vendors, purchases, drivers, trips, items). It works **word after word**: type a word and press **Enter**, it stays as a tag; the next word narrows what is left (*crm* → *pipeline* → *new*). **Enter** on the empty box opens the first result; a click opens any result at any time; with one result left, Enter opens it straight away. **Backspace** removes the last word. Every result shows its place, e.g. **AMBS / CRM / Pipeline**, and can be found by it. Several words work together in any order: *crm pipeline new* → New opportunity; *trips shabir* → the trips of Shabir; a phone number or an order number works too. A small typing mistake is fine. **Show all** under a group shows every match. The large box on **Home** is the same search.

## Studio: add, rename or hide fields yourself (Dec 2026) 🛠️
Keywords: studio, custom field, new field, add field, extra field, hide field, rename field, change label, customize form, own fields

**Since 4 Dec 2026 the Studio button is hidden everywhere** (owner's request). Fields already added, renamed or hidden with Studio keep working. Before that, administrators could change the screens without a developer, like Odoo Studio. The purple **Studio** button was on:
1. **The list page** of Customers, Vendors, Drivers, Raw Materials, Parts, Products, **Quotations & Orders, Purchasing (purchase requests), Deliveries (trips), Production (production orders and production plans) and Packing & Dispatch (dispatch jobs)**, next to the Kanban / List / Map switch or at the top of the list.
2. **The record page** (open one customer, vendor, driver, item, sales order, purchase, trip, production order, production plan or dispatch job), next to ⚙ Actions.
3. **The New / Edit form** of those records, next to Save (for deliveries both *Assign driver* and *Other trip*). On sales orders, purchases, trips, production orders, production plans and dispatch jobs the added fields appear in a **More info** section at the bottom of the form and under the details on the record page.

Studio opens a panel on the right. At the top choose what you are designing: **Form**, **Record page** or **List page**.
- **Add field**: click a type (Text, Multiline text, Whole number, Decimal, Amount (AED), Date, Date & time, Checkbox, Selection, Tags, Email, Phone, Link), give it a label (e.g. *TRN number*, *Customer type*), choices for a Selection (one per line), optional help text, where it goes on the form (left column, right column or a *More info* section), whether it is **Required**, and where it shows: the form, the record page, the list view as a column and the cards (columns and card lines: customers, vendors and drivers). Click **Add field** — it is there at once for everyone.
- **Change a field**: in Studio click any field on the page (or use the **Fields** tab) to rename it or **Hide** it on that screen. Hidden fields keep their data; **Show** brings them back. Name and Code are needed to save, so they can be renamed but not hidden. Each screen (form, record page, list) has its own names and hidden fields.
- An added field can be moved up / down, edited or **Deleted** (values already typed stay in the records but are no longer shown).
- Values of added fields are saved with the record, shown on its page, searchable from the list search box (and the list chip search for columns), and kept in backups.
Only administrators and the owner see Studio (staff do not); changes are stored in the company settings and apply to every user.

## Where did the button go? (⚙ Actions menu)
Keywords: where is delete, where is pdf, missing button, button gone, button disappeared, actions menu, gear, settings icon, archive button, cancel button, partial delivery, excel button, packing list button, fewer buttons, وين زر, وين الحذف, اختفى الزر

AMBS shows only the buttons you need right now (like Odoo):
- **Lists** have no buttons on the rows. **Click the row or card** to open the record.
- On a record page, the **next step** (Confirm, Assign driver, Mark ordered, Receive, Release, Receive pieces, Start trip, Mark as delivered) and **Edit** are at the top.
- Everything else is in the **⚙ Actions** menu at the top right of the record: **PDF**, **Excel**, **Packing list** (sales orders), **Partial delivery**, **Cancel** / **Cancel order** / **Cancel job**, **Archive** / **Restore**, **Variants** (parts), links such as **Driver**, **Sales order**, **Dispatch job**, and **Delete** (always last, in red).
- **Print packing list** stays visible on dispatch jobs and trips.
- Production plans: **New production plan** is a card at the top of the Production page; saved plans are listed under **Production plans** at the bottom.
- Store locations: open **Settings → Locations**, click the location row → **Edit**, and **⚙ Actions → Archive / Delete**.
- Map links are a small 📍 pin next to the address.

If a button is not in the menu either, the record's status does not allow it (for example **Delete** disappears after the first delivery or receipt).

## Owner area (super admin): see every employee's work 👑
Keywords: owner, super admin, manager view, boss, team activity, who did what, employee work, full access, all rights, items and stock, owner overview, المالك, المدير, شغل الموظفين

**Only the super admin (Moaath) can export or download contacts or data** (Download contacts, Export everything, the contact list, the backup file, and **Marketing**, the email to many contacts). Administrators, salesmen and Operations have no export button and cannot open Export & import.

The owner (role **owner**, super admin) has **every right**: view, create, edit, delete, import and export, on every page. They always land on the **Dashboard** (after signing in and after every refresh). The menu:
- **Dashboard** (first in the menu): trucks on the road, orders waiting for a driver, delivered this month, items in stock; **Needs your attention**; deliveries of the last 7 days; trucks out and waiting; **Sales targets**; **Sales today**; **Who worked today**; **What happened last**. The old "Owner overview" page is now part of it.
- **Team activity** (second): every action by every employee, by person and period, with search.
- **Items & stock** (folder **Inventory**): every raw material, part and product — how much, where, and the last movement with who made it. Click an item for its tracking timeline.
- Under them: the Contact List, the Quotation List, CRM, and every other menu of AMBS, each folder with its own icon, the same as an administrator (Sales, Purchase, Accounting, Manufacturing, Inventory, Transport, Products, System).

The owner can do everything an administrator can: change records, company settings and users, approve, clear data, import a backup and export everything. Posted stock movements cannot be rewritten by anybody; correct them with an adjustment.

Every save and stock movement records the signed-in person (their name, or their email). Records saved before this was added show as "Someone".

## Settings (`#/settings`)

**Settings** is at the bottom of the menu and at the top of every page (on a phone: **More → Settings**). The super admin and administrators see every setting there; each row says how it is set now.

- **People**: Users & sign-ins (`#/users`), Employees, Purchase approval (the amount from which a Manager must approve).
- **Company**: Company profile, Document layout, Locations (`#/places`).
- **Change the screens**: add, rename or hide fields (Studio), product options.
- **Sales**: requests of the salesmen, time limits and work hours, give contacts to another salesman, who changed what.
- **Data**: Import from Excel, Export and backup, demo data, clear data.

### How do I add a new user?

1. **Settings → Users & sign-ins → Add user**.
2. Type the name and the email, choose the **Job** (Salesman, Manager, Operations, Purchase, Store, Driver, Accounts; the super admin can also choose Administrator) and click **Add user**.
3. Send the message AMBS shows to the new person: open the site, click **Create account**, type the email and a password of 12 letters or more, and type the code that comes by email.

Click a person to change the job or to switch the sign-in off (**Can sign in**). The data of that person stays. Only the super admin can change an administrator; nobody can change their own sign-in.

## Import from Excel (`#/import`)

**Settings → Import from Excel** (super admin and administrators). It reads **.xlsx** and **.csv**.

1. Choose **Customers and contacts**, **Vendors** or **Items**.
2. Choose the file. AMBS finds the sheet, the line with the titles and the columns by itself. No file yet? **Download the empty sheet**, fill it in Excel and choose it.
3. Check the numbers: new, already in AMBS, left out. Open **Columns** to correct a column. Choose the salesman for the new customers if you want. Then click **Import**.

- Nothing is saved before **Import**. On the website AMBS saves a copy of everything first: undo with **Export & import → Automatic backup → Go back to this**.
- Several people of one company: one row for each person, with the company name on every row.
- What is already in AMBS is not overwritten; only empty boxes are filled, unless you choose the value of the file (see *Duplicates*). The same company with or without LLC is one company. Importing the same file again adds nothing.
- A phone number that is not from the UAE, or a wrong email, goes to the notes, and the page says so.
- Items: a code that is already used is the same item; its stock does not change. **Stock now** is only for new items. Products (made of parts) are not imported.
- An old **.xls** file: open it in Excel, **Save As**, choose **Excel Workbook (.xlsx)**. Up to 3,000 rows and 10 MB in one file.

## Automatic daily backup 🛟

Keywords: backup, automatic backup, daily backup, restore, go back, undo, lost data, deleted by mistake, recover, yesterday

**System → Export & import** (`#/export`; **only the super admin**, Moaath) → card **Automatic backup**.

- AMBS saves a copy of everything every night at 02:00 (UAE time). Copies stay for 30 days, and the first one of each month for a year.
- **Go back to this** next to a copy makes AMBS exactly as it was then, for everybody. What was typed after that time goes away. AMBS first saves a copy of today (**Before going back**), so it can be undone from the same list.
- **Save a copy now**: use it before a big change.
- The copies are kept in the same cloud database as AMBS. Click **Export everything** once a month as well and keep that ZIP on a computer or disk.
- The website on localhost (demo) has no automatic backup.

## Export everything / move to Odoo or another CRM 📦
Keywords: export, export all, export everything, download data, excel, sheet, csv, zip, odoo, move to odoo, migrate, migration, other crm, zoho, hubspot, salesforce, import in odoo, contact list export, backup, all data

**System → Export & import** (`#/export`; **only the super admin**, Moaath).
1. Click **Export everything**. One ZIP file is downloaded. Nothing is changed or deleted in AMBS.
2. Open **START HERE** in the ZIP: it names the Odoo page of every file.

Inside the ZIP:
- **1 Odoo**: Excel files numbered in the order they are imported: contact tags, contacts (companies, people, projects, vendors, drivers), products, vendor prices, bills of materials, opportunities, quotations, orders still to deliver, purchases still to receive, unpaid invoices and bills, stock on hand, employees. Finished documents are in **History** (optional).
- **2 Any other CRM**: Contacts, Deals and Products as CSV.
- **3 Everything in Excel**: every table as readable sheets.
- **4 Files**: pictures, drawings, proposals, papers, delivery photos.
- **5 AMBS backup**: the file **Import Backup** reads.

In Odoo: open the page, click the gear → **Import records**, upload the file, **Test**, then **Import**. Importing the same file again updates the rows and makes no duplicates (except Stock on hand: once only). Made for Odoo 19 or newer. Invite the employees in Odoo first, with the same emails, so each customer keeps its salesperson.

**Only the contact list** downloads the contacts as one Excel sheet. Demo data is left out unless you tick the box.

## Guide button: learn the whole job from start to end 🎓
Keywords: guide, tutorial, lessons, training, learn, teach me, walkthrough, academy, how do I start, new user, onboarding, شرح, تعليم

Click **Guide** in the top bar (on a phone, the **?** icon in the red header). At the top is **The whole job, A to Z**: one continuous journey of 27 steps (about 20 minutes) that runs one practice order through the whole system — customer and project, raw material, vendor, part with its BOM, product, driver, then the sales order, Confirm, the purchase (Mark ordered, Receive, bill, payment), production (Release, Receive pieces), delivery (Assign driver, Start trip, Mark as delivered, signed note), invoice, payment, Reconcile, and finally the Accounting page and the Dashboard. At every step the guide opens the right record (**Take me there**), points at the real button, and ticks the step off from the real data; **Do it for me** performs the step while you watch. Everything it makes is named **Practice …**, its invoice and bill are numbered in the year 0000 (INV/0000/00001) so your real numbering is not used, and **Remove practice data** (at the end, or on the Guide page) deletes all of it and puts the stock back exactly as it was. Below it is a course of 69 short lessons in 10 chapters, in the order of the work from start to end: 1 find your way around, 2 set up your company (profile, stores and store steps, attributes, raw materials, work centers, vendors and subcontractors, customers and projects, drivers), 3 products and recipes (parts, variants, Part BOM with operations, alternative BOMs, products with options and prices, BoM overview), 4 sell (sales order, confirm, duplicate, worked example), 5 buy (purchase, receive, dropship), 6 make (production orders, Start / steps / To Close, receive pieces, replace component, subcontracting, plans), 7 stock (inventory, count sheet, scrap, transfers, lots, replenishment, stock by location), 8 deliver (deliveries, assign driver, packing list and delivery note, start and deliver, partial delivery, dispatch jobs, transport report), 9 invoice and get paid, 10 check and control (dashboard, reports, owner view, backups, tools). A printable PDF of the same guide exists too (AMBS-Complete-Guide.pdf).

Open a lesson to read why it matters, then click **Start lesson**. A small guide card walks you through the real system: it highlights the exact menu item or button to click and ticks each step off by itself when you have really done it (for example, when the record is saved). **Take me there** opens the right page for you, **Skip** moves on, **–** makes the card small and **×** closes it. Your progress is kept in this browser, so you can stop and continue later.

## Sample data for practice 🧪
Keywords: sample data, demo data, example data, test data, practice, training, fill with data, empty system, بيانات تجريبية

For administrators, **Settings → Add demo data** (the same button is in **Contact Tree**, for the owner too) fills the whole system with about four months of practice work, next to the real data: its own store and items with BOMs, 7 vendors, 5 drivers, 10 employees, customers with projects (the office's and every salesman's), leads and visits, about 90 sales documents in every stage, purchases with bills, production orders, deliveries with trips, invoices paid, half paid and overdue, a return with a credit note, and accounting entries. Names end in **(Demo)**, codes start with **DEMO**, and invoice and bill numbers start at 90001, so real numbers keep their own order. Real stock does not change, but **totals and reports count the demo data until it is removed**. **Remove demo data** takes all of it out, with everything made on top of it for practice. If real orders use demo items, the question lists them by number and they are deleted together with the demo data when you confirm. If a real item, company or stock movement uses it, nothing is removed and the message names that record: change it, then remove again. No working hours are made up in the Time Clock.

**Clear data (keep parts & raw materials)** on the same card deletes everything except your parts and raw materials: you type DELETE to confirm and a backup file is downloaded first. On the website, demo data is added for everyone signed in, so only do it on a workspace meant for practice.

## Get started: first-day setup checklist ✅
Keywords: start, getting started, first time, setup, new system, empty system, where do I begin, first steps, begin, onboarding, من وين ابدا, بداية

Do these once, in this order:
1. **Company profile**: **Settings** (`#/settings`) → **Company profile** — company name, operator name, address, phone, logo (used on every PDF).
2. **Store**: in **Settings → Locations**, check you have a store such as **Main Store · DIP**. If not, click **Add Custody Location** (shelves and store steps are optional).
3. **Attributes**: **Products → Attributes → New** (`#/attributes`) — colours, finishes, sizes, with extra prices.
4. **Raw materials**: **Products → Raw Materials → New** (`#/materials`), with their rate and a reordering rule if you want one.
5. **Work centers**: **Manufacturing → Work Centers → New** (`#/workcenters`), with the rate per hour (optional).
6. **Vendors and subcontractors**: **Purchase → Vendors → New** (`#/suppliers`), with what each vendor supplies (**What this vendor supplies** at the bottom of the form).
7. **Customers** with their projects: **Sales → Customers → New** (`#/customers`). **Drivers**: **Transport → Drivers → New** (`#/drivers`).
8. **Parts** and **Products**: **Products → Parts / Products → New**, with their attributes, variants, options and prices.
9. **Bills of Materials**: **Manufacturing → Bills of Materials → New** (`#/bom`) — one for each part you make (with operations and *Made by*); a product's parts are its Product BOM.

Then the daily work: sell (Quotations & Orders — Confirm plans what is missing), buy (Purchasing), make (Production), deliver (Deliveries), invoice (Invoices). Ask me *"job 1"*, *"job 2"* or *"job 3"* for a full walk-through, or press **Guide** for the lessons.

## Job 1 (A to Z): buy raw materials and receive them 🛒
Keywords: job 1, first job, test job, buy, purchase walkthrough, receive goods, how to buy steel, purchase to stock, A to Z, step by step, شراء خطوة بخطوة

Goal: the store has the raw materials, received from a vendor.
1. **Add the raw materials**: **Products → Raw Materials → New** (`#/materials`). Example: `MS SHS 50×50×2.5 mm` (unit TUBE, bundle 10) and `Galvanized bolt M12×100` (unit PCS, bundle 100). Opening stock 0 → **Save**.
2. **Add the vendor**: **Purchase → Vendors → New** (`#/suppliers`). Name, phone, address, Google Maps link. Add the **Company address** and any **Factory addresses** (press **+** for more) → **Save**.
3. **Create the purchase**: **Purchase → Purchasing → New** (`#/purchase`). Vendor, receiving location **Main Store · DIP**, lines SHS 50 and bolts 500 → **Save** (status Draft).
4. **Order it**: open the purchase → **Mark ordered**.
5. **Receive it**: click **Receive** → delivery note (e.g. `DN-1001`) → quantities → **Confirm Receipt**.

Check: Raw Materials shows 50 TUBE and 500 PCS; **Live Tracking** shows *Vendor → Main Store*; the vendor's page has the purchase in its **Purchases** tab.

## Job 2 (A to Z): make parts and a product 🏭
Keywords: job 2, second job, make parts, production walkthrough, manufacture, bom then production, A to Z, build product, تصنيع خطوة بخطوة

Goal: parts are made in the store and a product is defined.
1. **Add the parts**: **Products → Parts → New** (`#/parts`), source **Manufactured**, unit PCS. Example: `Edge protection post 1.2 m` and `Handrail tube 2.0 m`.
2. **Part BOMs**: **Manufacturing → Bills of Materials → New** (`#/bom`) → pick the part → raw material + formula (post: SHS `1/5`, then bolts `2`; handrail: SHS `1/4`). The next line appears when the current one is complete → **Create BOM**.
3. **Product**: **Products → Products → New** (`#/products`) — `Edge Protection Kit`, unit SET; under **Product parts** add the post **2** and the handrail **2** → **Save** (this is its Product BOM).
4. **Make the parts**: **Manufacturing → Production → New** (`#/production`) → part, quantity 20, location Main Store → **Save Draft** → open it → **Release** → (**Start** / **Done** on the work steps, if it has operations) → **Receive pieces**. Repeat for the handrail.

Check: Parts show 20 posts and 20 handrails; raw materials went down (SHS 50 → 41, bolts 500 → 460); Live Tracking shows *Main Store → Used in production* and *Made in production → Main Store*.

## Job 3 (A to Z): sell, pack, deliver with a driver, export 🚚
Keywords: job 3, third job, sell and deliver, dispatch walkthrough, delivery walkthrough, assign driver steps, packing list steps, customer delivery, A to Z, export reports, تسليم خطوة بخطوة

Goal: a product is packed, delivered to a customer by a driver, and the reports are exported.
1. **Customer**: **Sales → Customers → New** (`#/customers`) — name, code, phone (+971 is already there), email, website (optional), logo → **Save**. Then on the customer page → **Projects** → **+ Project** for each project (name, delivery address, Google Maps link, contact person, phone).
2. **Driver**: **Transport → Drivers → New** (`#/drivers`) — name, phone, vehicle category and plate (documents are optional).
3. **Dispatch job**: **Inventory → Packing & Dispatch → New** (`#/dispatch`) — reference, source store, customer, delivery site, product, quantity 5, fulfilment **Pack from parts** → **Save Job**.
4. **Assign a driver**: **Inventory → Deliveries** (`#/deliveries`) → the job is under **Waiting for a driver** → **Assign driver**. Choose the driver; the km fill in → **Assign driver**. The trip gets a number like **PL2026-11-001** and the **Send to the driver** window opens for the WhatsApp trip request.
5. **Packing list**: open the trip (click its row) → **Print packing list**. The PDF lists every line **sorted by item code**: a very large picture with the item code as a small line at the top of the picture box (there is no separate Code column), then item, quantity and unit, under a slim product band; check each line while loading and get the signatures.
   A dispatch job's **Requested quantity** may be **0** (for example to set the job up now and fill in the quantity later).
6. **Deliver**: on the trip → **Start trip** → **Mark as delivered** → confirm. This takes the goods out of stock and closes the job.
7. **Export**: **Deliveries → PDF / Excel**; the driver's page → **⚙ Actions → PDF / Excel**; **Live Tracking → Movements PDF / Movements Excel**; **Reports → Stock PDF**.

Check: the parts went down by (5 × parts per kit); Live Tracking shows *Main Store → customer* with the trip and driver; the customer's **Deliveries** tab shows the trip; the Dashboard counts it.

## Add a driver 🚗
Keywords: add driver, new driver, driver form, truck driver, vehicle, licence, license, mulkiya, papers, driver photo, سائق, اضافة سائق, رخصة

1. **Transport → Drivers** (`#/drivers`) → **New**.
2. Fill **Driver name**, **Phone number** (+971 is already there), **Code** (press Tab for the next D-00x), **Works for** (our company or a transport company you hire), **Vehicle category** (1 TON … LOWBED TRAILER), **Plate no.** (e.g. Dubai A 12345), optional **Driver photo** and **Notes**.
3. Optional: under **Documents (photo or PDF)** attach the **Driving licence**, **Mulkiya (vehicle registration)** and **Emirates ID** — a phone photo or a PDF up to 700 KB each. To replace one, choose a new file; to delete one, tick **Remove this attachment**.
4. **Save driver**.

The driver card shows the photo, plate number, documents status (Papers OK, or a grey *x of 3 documents* / *No documents* tag — documents are optional) and where the driver is now. Click the card for the driver's page: the **Trips** tab comes first — choose a **Month** to see that month's trips, km and trip prices; every trip row opens the trip; **Price (AED)** can be typed straight into the table (saved when you leave the box). The **Driver details** tab shows the code, phone, plate number and the three documents (click one to open it). **⚙ Actions → PDF / Excel** export the trips of the chosen month.

## Driver papers rule (why a driver is blocked) 🛂
Keywords: blocked driver, papers missing, expired licence, cannot assign driver, driver not allowed, papers expired, no papers, cannot start trip, السائق ممنوع, اوراق ناقصة

Since December 2026 driver documents are **optional**: some customers never ask for them, so any driver can be given a trip, start it and deliver it with or without the licence, Mulkiya and Emirates ID attached.

Only one thing stops a driver: a document whose **expiry date has passed**. Then **Assign driver**, **Start trip** and **Mark as delivered** are refused with a message such as "Driving licence expired 03 Dec 2026". Fix it: open the driver → **Edit** → attach the new document and its date (or clear the old date) → **Save**. The driver card shows *Papers OK*, *2 of 3 documents* or *No documents* only as information.

## Deliveries page: what is waiting and what is on the road 📦
Keywords: deliveries page, to deliver, waiting for driver, ready to leave, on the road, delivery trips, trip list, filter trips, delivery status, التوصيلات

**Inventory → Deliveries** (`#/deliveries`):
- **Deliveries summary** (top of the page): **Waiting for a driver** (ready, no transport yet), Ready to leave, On the road, Delivered, All trips, and **Signed note missing** (delivered trips whose signed delivery note is not back yet: click it to list them, then tick *Note signed* or **Attach signed copy** on the trip). Under it: **Delivered this month** with the number of trips and sets / pieces.
- **Red numbers on the menu** (side menu, home apps and phone menu): something waits for you. **Deliveries** = orders ready without transport (no driver yet); **Replenishment** = items below their minimum (to order); **Quotations & Orders** = confirmed orders still to invoice. Hover the number to see what it counts.
- **Waiting for a driver**: every **scheduled delivery** of a confirmed sales order (or the whole order when it has no plan) and every **open dispatch job** without a truck yet, with customer, address (📍 pin), items and requested date, and the **Assign driver** button. Nothing is typed in — it appears automatically.
- **Delivery trips**: a timeline grouped by trip date — one card per trip, coloured by status (blue *ready to leave*, orange *on the road*, green *delivered*, grey *cancelled*). Each card shows the packing no., Urgent, from → to (📍), km, customer / project, driver / vehicle, the items carried and, once delivered, the signed-note status. Buttons on the card: **Start trip**, **Delivered**, **Mark note signed** and **Open**. Click the packing no. or the driver's name to open them. Filter by search, driver, status, priority and month.
- Top right: **PDF** and **Excel** export the filtered trips; **Other trip** creates a trip not linked to an order.

## Assign a driver to an order (create the trip)
Keywords: assign driver, give to driver, create trip, send with driver, choose driver, ship from, km, تعيين سائق, ارسال مع سائق

1. **Deliveries → Waiting for a driver** → **Assign driver** on the order (also on the sales order or dispatch job page).
2. Pick the **Driver** (only a driver with an expired document is refused). **Same truck as** puts the order on a trip that has not left yet; the truck cost is split.
3. For a sales order choose **Ship from** (the store); AMBS suggests the store that has the stock.
4. Check the **Vehicle category** and **Plate no.**, **Distance (km)** (filled automatically — see "How is the distance calculated?"), **Trip date**, **Priority** and **Signed delivery note** status → **Assign driver**.

A trip is created with status **Next** and a packing number **PL<year>-<month>-<nnn>**, and the **Send to the driver** window opens (see *Sending a trip to a driver*). The order leaves *Waiting for a driver* and shows under *Ready to leave*.

## How is the distance calculated?
Keywords: distance, km, kilometres, automatic distance, route, road distance, google maps api, المسافة

Whenever a form has two places — Assign driver, New trip, Transfer Stock and a new dispatch job — AMBS calculates the road distance by itself and fills **Distance (km)**.
- It reads each place's **Google Maps URL** (short maps.app.goo.gl links work — the AMBS website expands them) or its **Latitude / Longitude**. Add one of them to every store, customer site and vendor site.
- The road distance comes from OpenStreetMap routing. **No Google Maps API key is needed** and nothing is billed.
- If the road route cannot be reached, an estimate (straight line × 1.3) is shown with "≈".
- A number you type yourself is kept. "Distance not calculated" means one of the two places has no map link or coordinates.
- On a **New trip**, **From** must match a saved location name (e.g. *Main Store*) to be measured.

## Start a trip and mark it delivered
Keywords: start trip, on the way, delivered, mark delivered, finish delivery, close trip, delivery done, بدء الرحلة, تم التسليم

1. Open the trip (click its row in **Deliveries**).
2. **Start trip** (one click) → status **On the way**; Live Tracking and the driver card show it on the road.
   - You do not have to click it when the trip was sent to the driver: as soon as the driver opens the link and starts sharing the live location, the trip turns **On the way** by itself (an office computer with AMBS open picks it up within seconds). The trip that switches is the one last sent to that driver, even if the driver has older trips waiting. If it cannot switch (e.g. the driver's papers expired), a yellow message says why.
3. When the customer has the goods → **Mark as delivered** → confirm. (If the driver sent a delivery note photo, **Approve** it from the bell first.)
4. Attach the customer's signed note with **Attach signed copy**, or click **Mark note signed**.

**Mark as delivered** takes the goods out of the store (parts for *Pack from parts*, products for *Finished stock*, or the sales order lines), posts the movement *store → customer* with the trip and driver, and closes the order (**Mark as delivered**). When the driver brings back the customer's **signed delivery note** (packing list), tick its **Paper status** box in the **Delivery trips** list on the Deliveries main page (ticked = *Signed*, unticked = *Pending*; works for any trip that isn't cancelled), or open the delivered trip and click **Mark note signed** (or **Mark note missing**; **Mark note pending** undoes it). The change is shown in the trip's history. Before delivery the papers status can also be set with **Edit**. Note: this is different from the driver's **Official papers** (licence / Mulkiya on file). **⚙ Actions** has **Driver**, **Sales order** / **Dispatch job** links and **Delete trip**.

## Other trip (not linked to an order)
Keywords: other trip, manual trip, trip without order, return trip, collect, transfer trip, رحلة اخرى

**Deliveries → Other trip** creates a trip with any customer, project, system, description, from / to, map link, km, priority and driver. After choosing the customer, pick the **Project** from that customer's projects: the delivery location and Google Maps link fill in by themselves (a customer with one project gets it chosen automatically), and the packing list prints it as **To Location** with the project's contact person. A project that is not saved yet can be typed in **Project (not in the list)** — better: add it on the customer page with **+ Project** first. It does **not** move stock. Use it for collections, returns or site visits.

## Delivery and driver reports (PDF / Excel)
Keywords: export deliveries, delivery report, driver report, trips excel, trips pdf, driver pdf, km report, monthly deliveries, تقرير التوصيل, تقرير السائق

- **Deliveries → PDF / Excel**: the trips currently shown (use the filters first, e.g. a month or a driver). The PDF (**Delivery Report**: open deliveries, monthly summary, trip register) lists in its **Items** column every item on each trip as code, name and quantity (e.g. *PT-001  Edge protection post  × 20*) — no photos. Statuses print as **Scheduled** / **In transit** / **Delivered**. Trips without items (Other trip) show —. The driver's **⚙ Actions → PDF** looks the same. Excel has a **Deliveries** sheet and a **Drivers** sheet (papers, trips, km, status).
- **Driver page → ⚙ Actions → PDF / Excel**: that driver's trips and papers.
- Every PDF button has a **View PDF** button next to it: **View PDF** opens the PDF viewer (look first, then Download / Open in new tab), the PDF button itself saves the file straight to **Downloads**. Excel files go to **Downloads** (Ctrl+J); Excel may ask you to click **Enable Editing**.

## Live Tracking: where every item is and where it went 🛰️
Keywords: live tracking, track item, where is my item, item history, from to, movement trail, who delivered, which driver, track, تتبع, وين البضاعة

**Transport → Live Tracking** (`#/tracking`):
- **On the road now**: trips on the way with driver and 📍 destination.
- **Waiting to be delivered**: open orders per item, from → to, and their trip (or **Assign driver**).
- **Where every item is now**: balance per item and location.
- **Every movement**: every stock change as **From → To** (vendor → store, store → production, store → customer …) with the trip and driver, and the balance left. Filter by item type, location, movement type and dates.
- Click an item (**Track**) for its full timeline from receipt to delivery.
- **Movements PDF** and **Movements Excel** (top of the page) export the movements.

The page refreshes itself every 30 seconds.

## Google Maps link (copy and paste a location) 🗺️
Keywords: google maps, map link, location link, share location, coordinates, pin, map, خريطة, رابط الموقع

1. In Google Maps (phone or computer) open the place.
2. **Share → Copy link**.
3. Paste it in the **Google Maps link** box of the customer, vendor, location or trip. Coordinates like `25.2048, 55.2708` also work.

A 📍 pin then appears next to the address everywhere (customer page, deliveries, trips, Live Tracking) and the link is on the packing list and in Excel exports. A new trip copies the customer's link automatically.

## Search bar (open a page)
Keywords: search, global search, find record, find customer, find part, quick search, ctrl k, slash, بحث

Press `/` or **Ctrl+K**, or click the search bar at the top. Type a page or menu name, such as **quotations**, **CRM** or **inventory**. Results show the menu path, such as **AMBS / CRM / Pipeline**. Press **Enter** once to open the highlighted page, use the arrow keys to choose another, or click a result. The Home search works the same way. These search bars show permitted pages and menus only. To find a customer, quotation number or other record, open its page and use that page's search and filters.

## Navigating the app (sidebar and pages)
Keywords: menu, sidebar, navigation, pages, where is, find page, القائمة, صفحة

The left sidebar is grouped by app, in the order of the work:

1. **Overview**: **Dashboard** (`#/dashboard`), **Alerts** (`#/alerts`).
2. **CRM**: **Pipeline** (`#/pipeline`), **Customers** (`#/customers`). **Sales**: **Quotations & Orders** (`#/sales`), **Invoices** (`#/invoices`).
3. **Purchase**: **Purchasing** (`#/purchase`), **Vendor offers** (`#/offers`), **Vendors** (`#/suppliers`, previously Suppliers; processing companies are vendors now).
4. **Manufacturing**: **Production** (`#/production`), **Bills of Materials** (`#/bom`), **Work Centers** (`#/workcenters`), **Change orders** (`#/ecos`).
5. **Inventory**: **Inventory** (`#/inventory`), **Deliveries** (`#/deliveries`), **Packing & Dispatch** (`#/dispatch`), **Replenishment** (`#/replenish`), **Lots & Serials** (`#/lots`), **Stock holds** (`#/holds`).
6. **Tracking**: **Stock by Location** (`#/stockloc`), **Stock Movements** (`#/movement`).
7. **Transport**: **Live Tracking** (`#/tracking`), **Load planning** (`#/loads`), **Drivers** (`#/drivers`).
8. **Products**: **Attributes** (`#/attributes`), **Raw Materials** (`#/materials`), **Parts** (`#/parts`), **Products** (`#/products`).
9. **Planning**: **Plan to order** (`#/opplan`), **Capacity plan** (`#/capacity`), **Purchase Planning** (`#/planning`), **Planning Sheets** (`#/sheets`), **Part lead times** (`#/leadtimes`).
10. **Cutting**: **Product Calculator** (`#/prodcalc`), **Product Nesting** (`#/nesting`), **Steel Weight Calculator** (`#/steel`), **Market Sections** (`#/market`).
11. **System**: **Reports** (`#/reports`), **Settings** (`#/settings`).

**Quality** (`#/quality`) is in the **Inventory** group.

On a narrow screen or phone, the sidebar is hidden. Open it with the menu button at the top left of the top bar. Press **Escape** or tap outside it to close it.

**New** and **Edit** forms open on the page itself, with **Save** and **Cancel** at the top; small confirmations (Receive, Assign driver…) open in a window that closes with **×**, a click outside it, or **Escape**.

## Top bar buttons
Keywords: top bar, Refresh, Sign out, clock, header, user, reload data

The top bar shows the path of the current page (e.g. *Customers / Emaar*) and these items:

- **Back** (top left) returns to the page or record you came from, one step at a time; the browser's own back button does the same. **⊞** (apps) goes to **Home**; the **search bar** (press **/** or **Ctrl+K**) jumps to any page.
- **Guide** opens the lessons (see *Guide button*); the **moon / sun** switches dark mode; the **bell** shows your drafts and what needs someone.
- **Company search when adding a customer**: in *Customers → New* type at least 3 letters of the company in the name. The list shows first *Already in AMBS* (click = open that customer, so nobody adds it twice), then companies on *Google Maps* with their address. Click one: name, full address, phone (if Google has one), website and the Google place are filled in. Nothing is saved until **Save customer**. Every field can also be typed by hand. Saving a company that is already a customer is stopped (same Google place) or asked once more (same name or phone). A salesman is only told that a company of another salesman is already in AMBS, never by whom. The search needs a Google key on the server; without it the list only shows AMBS customers.
- **Live updates (real time)**: everything a colleague saves (a customer, a lead, an attached file, a check-in, a trip, stock) and every location shows on the other screens by itself within a moment, without refreshing. The small light in the top bar is green while AMBS is live and orange while it reconnects (then it checks every 20 seconds). The bell lists the last changes under *Just now*. A form that is open is not disturbed: the changes appear when it is closed. Salesmen still receive only their own customers, leads and sales.
- **Refresh** reloads the latest saved data and shows "Workspace refreshed." It refuses with "Close the current form before refreshing." while a form is open.
- In the browser demo a chip reads **Saved in this browser**. On the website a **Sign out** button appears instead.
- An avatar and the signed-in person appear at the far right.

The sidebar footer shows the company name and either **Browser workspace** or **Cloud workspace**.

## Browser workspace vs cloud workspace
Keywords: demo mode, local, offline, browser, cloud, Supabase, where is my data saved, workspace, تجريبي

The app runs in one of two modes:

- **Browser workspace** (demo mode) stores all data only inside this browser (IndexedDB) on this computer. No sign-in is needed and you act as administrator. Data does not reach other computers, other browsers or other browser profiles. Clearing the browser's site data deletes it. Use **Settings** → **Export Backup (JSON)** regularly (`#/settings`). The sidebar shows **Browser workspace** and the top bar shows **Saved in this browser**.
- **Cloud workspace** (the website, ambs-erp.vercel.app) shares one company workspace through the AMBS cloud. Everyone signs in with an authorized email and sees the same data live. The top bar shows **Sign out**.

The **website is always the cloud workspace**. A copy opened on this computer (localhost) is the browser demo: its data stays in that browser only. If a colleague cannot see your data, check that you both use the website.

If the cloud service isn't configured, the app shows a **Supabase setup** message. An administrator has to fix that in the deployment.

## Sign in to AMBS (cloud workspace)
Keywords: login, sign in, log in, password, email, account, تسجيل الدخول

When the cloud workspace is active, the app opens on **Sign in to AMBS**.

1. Enter your **Email** and **Password**.
2. Click **Sign in**.

The same screen also has **Create account** and **Forgot password?**.

Your sign-in is kept for the current browser tab session. If you close the tab, you may have to sign in again. Sessions refresh automatically while you work. If a session expires, you see "Your session expired. Sign in again."

Common sign-in messages:
- "This account does not have AMBS access." means your email isn't enabled as an AMBS member. Ask the administrator.
- "Confirm your account email before signing in." means you haven't entered the confirmation code yet.
- "AMBS cloud storage is temporarily unavailable. Try again shortly." means the cloud service is down. Wait and retry.

## Create an AMBS account (first-time setup)
Keywords: sign up, register, create account, confirmation code, verify email, new user, تسجيل حساب

1. On the sign-in screen, click **Create account**.
2. Enter your authorized **Email** and a **Password** of 12 to 72 characters.
3. Click **Email me a code**.
4. Open your inbox (check Spam too) and find the AMBS confirmation code (6–8 digits).
5. Enter it in **Confirmation code** and click **Confirm and sign in**. **Start again** goes back to the first step.

Errors you might see:
- "This email is not enabled for AMBS." Only emails that an administrator has added as members can register. There is no self-service membership and no user-management screen in the app.
- "Enter your authorized email and a password of 12 to 72 characters."

If confirmation succeeds but no session is returned, the app shows "Email confirmed. Sign in with your password."

## Forgot password / reset password
Keywords: forgot password, reset password, recover, reset code, change password, نسيت كلمة السر

1. On **Sign in to AMBS**, click **Forgot password?**.
2. Enter your AMBS **Email** and click **Send reset code**.
3. Check your inbox and Spam for the reset code, enter it in **Reset code**, and click **Verify code**. **Request another code** restarts the process.
4. On **Choose a new password**, type a **New password** of 12 to 72 characters and click **Save new password**. You are signed in straight away.

If the code is wrong or expired, you see "Unable to verify the reset code. Request a new code." There is no "change password" page inside the app. Use this reset flow instead.

## Administrator vs staff permissions
Keywords: admin, staff, role, permission, access denied, not allowed, صلاحيات, مسؤول

In the cloud workspace, each member is **admin**, **staff** or **owner** (super admin: every right, see *Owner area*). Members and roles are set by the administrator in the database, not inside the app. In the browser workspace you are always admin.

Both roles see the same pages and buttons. The server enforces these rules when you save:

- Only an **admin** can change **Company profile** settings (company name, operator name, logo and so on) or import backups that change the legacy archive. Staff get "Only an administrator can edit company settings or import the archive."
- Only an admin can initialize an empty workspace. Otherwise: "An administrator needs to initialize AMBS."
- Staff can create and edit master data and run all operations: purchasing, production, inventory and dispatch. They can also save Product Calculator take-offs.
- Nobody can change or delete posted stock movements: "Existing stock movements cannot be changed or removed."

## Dashboard overview 📊
Keywords: dashboard, home, overview, kpi, summary, what to do, to do, main page, الرئيسية, لوحة

The **Dashboard** (`#/dashboard`) is written in plain words:
- **4 numbers**: Trucks on the road, Orders waiting for a driver, Delivered this month, Items in stock. Click one to open its page.
- **Needs your attention**: one list of only the things that need someone, urgent ones first with a red number, each with the next step (click the row). The first 7 show; **Show more** opens the rest — orders waiting for a driver (**Assign driver**), trips ready to leave (**Start trip**), deliveries on the road, draft sales orders (**Confirm**), purchases to order or receive, production to release or receive, drivers with expired papers, items below their reorder minimum, items out of stock or running low. When nothing is waiting: "All done. Nothing is waiting for you."
- **Trucks out and waiting**: every trip on the road or ready to leave — packing no., driver → customer, address. Click to open the trip.
- **Latest stock movements**: the last 6 movements (hidden on phones) as sentences ("Utrkash recorded a transfer stock — DN-2001"). Click to open it; **Live Tracking →** shows everything.

The page refreshes itself every 30 seconds.

## Searching lists and picking records in forms
Keywords: search, filter, find record, picker, dropdown, typo, بحث

- **List search**: most lists (materials, parts, products, companies, BOMs, dispatch, stock) have a search box at the top, such as "Search by name, code or size…". It matches code, name, category, size and color. It tolerates small typos and splits letters from numbers, so "shs50" finds "SHS 50". The counter on the right shows how many records match.
- **List search works word after word**: type and press **Enter** and the word becomes a chip with an **×**. If what you type is one exact value in a column, Enter makes an exact chip such as **Driver: Shabir Ahmad** or **Customer: Sobha Realty** (the row count is shown next to it). If several values match (e.g. *post* → 3 parts), Enter keeps the plain word (**Has: post**) and the exact values are listed under it to pick. Every new chip narrows the list; two values of the same column mean "either one" (Customer: A **or** B). Backspace in the empty box removes the last chip, the **×** at the right clears them all, ↓ to a record + Enter opens it. Chips stay while the page refreshes and clear when you go to another page. The **Search items** box on Live Tracking works the same way.
- **Searchable pickers** in forms (for example **Item / SKU**, **Product**, **Supplier**, **Raw Material**): click the box to see all choices, type to narrow them, then click one. Arrow-down moves into the list and Enter picks the only match. If you type but don't click a choice, the field stays empty and the form reports a missing selection.
- **"No matching records"** means nothing active matches. Archived records don't appear in pickers.

## Add a customer or vendor (supplier, subcontractor, transporter) 🏢
Keywords: add customer, add vendor, new vendor, new supplier, import supplier, add import supplier, import vendor, foreign supplier, overseas vendor, processor, processing company, vendor, subcontractor, transporter, client, company, contact, TRN, VAT, tags, payment terms, credit limit, logo, عميل, مورد, شركة, زبون

1. Open **Sales → Customers** (`#/customers`) or **Purchase → Vendors** (`#/suppliers`). Processing companies (galvanizing, painting) and transport companies are vendors.
2. Click **New** (top right). Every company type uses one short form:
   - **Customers** (Odoo contact layout): Logo square | big Name, Email and Phone icon lines; then Code | Website rows. General info only: projects are added on the customer page. Projects are added on the customer page (**+ Project**).
   - **Vendors** (Odoo contact layout, like customers): Logo square | big Name, Email and Phone icon lines; then Address and Google Maps | Code rows. General info only: factory addresses are added on the vendor page with **+ Location**.
   - A vendor that makes parts for you is used as a **subcontractor** on a Part BOM (*Made by*); its site holding your material is made by itself. A transport company gets **Transport rates** per vehicle category.

3. Click **Save**.

Other fields (Dec 2026):
- Customers: **Short name** (e.g. *Emaar*, used in lists, planning sheets and messages) and **TRN** (printed on tax invoices).
- Vendors: **Lead time (days)** from order to delivery; **Import supplier** for a vendor outside the UAE (charges no VAT; its bills are reverse charge — see *Reverse-charge VAT and the VAT return*); under **What this vendor supplies** each item's **unit price**, used on new purchases.

The list shows cards with the logo (or initials), name, phone, address and open orders. Use the Kanban / List switch for a table.

## Customer and vendor page (smart buttons)
Keywords: customer page, customer profile, customer details, smart buttons, customer history, supplier page, open orders of customer, credit limit warning, صفحة العميل, ملف العميل

Click a company card (or row) to open its page:

- **Header**: logo, name, code, type, status and tags.
- **Smart buttons** with live numbers (boxes with nothing to show are hidden). Click one to jump to its tab:
  - Customers: **Sales orders**, **Ordered value**, **Deliveries**, **Dispatch jobs**
  - Customers also: **Invoiced** (confirmed invoices and what is still due)
  - Vendors: **Purchases**, **Receipts**, **Items supplied**, and for subcontractors **Production orders** and **At subcontractor**
  - All: **Stock at sites**, **Contacts**, **Locations**
- **Details**: TRN, email and phone (click to email or call), website, address, payment terms, credit limit or lead time, account manager.
- Smart buttons (top of the page) for the company's sales orders, deliveries, dispatch jobs, purchases, production orders, stock held at its sites, stock movements and report by dates; click one to open the list. The **Projects** (customers) / **Locations** (vendors) block sits under the details. Click a row to open it.

If a customer's open sales orders are worth more than its **Credit limit**, the page shows a warning and an **Over limit** badge. The limit is a reminder only; it doesn't block orders. **Edit** is at the top right; **Delete** is under **⚙ Actions**.

## Add company locations (sites) 📍
Keywords: site, location, address, project site, delivery site, Google Maps, latitude, longitude, موقع, عنوان

Company sites are added inside the company record:

1. Open the customer or vendor and click **Edit**, or create a new one. (Customers usually add sites as **projects** with **+ Project**; vendors with **+ Location**.)
2. Under **Company locations**, click **Add Location**.
3. Fill **Location name** (required, and unique within that company). Optionally add **City / emirate**, **Address**, **Google Maps URL**, **Latitude**, **Longitude** and **Location notes**.
4. Tick **Use as AMBS stock custody location** only if AMBS stock will be physically held there and tracked.
5. Click **Save**.

**Google Maps URL** must be an HTTPS Google Maps link (google.com/maps, maps.google…, or maps.app.goo.gl). Otherwise you see "Enter a valid HTTPS Google Maps link." Latitude and longitude must be entered together: "Enter both latitude and longitude in range." A location with a map link or coordinates shows an **Open in Google Maps** button.

To remove a site, click **Remove line** on it and save. The site is archived, which is blocked if stock or open operations use it: "This location is used by stock or an open operation."

## What is a custody location?
Keywords: custody location, warehouse, store, stock location, where stock is, مخزن, موقع المخزون, مستودع

A **custody location** is a place where AMBS stock is counted. Every balance in the app is per item **and** per custody location. Purchases are received into one, production consumes and produces at one, and dispatch ships from one.

There are two kinds:
1. **AMBS's own locations**, such as a factory, store or yard. Add them in **Settings → Locations** → **Add Custody Location** (`#/places`). They always count as custody locations.
2. **Company sites** (customer or vendor locations; a subcontractor's site is made by itself). They count only when **Use as AMBS stock custody location** is ticked in that company's record. Example: AMBS stock kept at a customer's project site.

Only active custody locations appear in **Receiving custody location**, **Production location**, **Fabrication location**, **Source custody location**, **From location** / **To location** and **Custody location** fields. Sites of an archived company drop out of these lists.

## Add an AMBS custody location (warehouse / store)
Keywords: add location, new warehouse, add store, factory, custody, Settings, مخزن جديد, موقع

1. Open **Settings → Locations** (`#/places`).
2. Click **Add Custody Location** (top right).
3. Enter **Location name** (required, and unique among AMBS's own locations). Optionally add **City / emirate**, **Address**, **Google Maps URL**, **Latitude**, **Longitude** and **Location notes**.
4. Click **Save**.

The location appears in the **Locations** table with Company "AMBS" and is immediately available in every custody location dropdown. There is no tick box here because AMBS's own locations are always stock custody locations.

If the name already exists, you see "This location name is already in use."

## Why is the custody location list empty?
Keywords: custody location empty, no locations, dropdown empty, can't select location, location missing, لا يوجد موقع, القائمة فارغة

If a **Custody location**, **Receiving custody location**, **Production location**, **Fabrication location** or **From/To location** dropdown is empty or is missing a site, check these points:

1. **No AMBS location exists yet.** Go to **Settings → Locations** → **Add Custody Location** (`#/places`) and create one, for example "Main Store".
2. **The site belongs to a company but isn't marked for custody.** Open the customer or vendor, click **Edit**, and tick **Use as AMBS stock custody location** on that site. Save.
3. **The location is archived.** In **Settings → Locations**, check its Status and click **Restore** for an AMBS location. A company site removed in its company form becomes archived. Add it again in the company record.
4. **The owning company is archived.** Restore the company.
5. **You are in a different workspace or browser.** Data in the browser workspace is per browser. Click **Refresh** or check the workspace mode.

Note that **Customer delivery site** in dispatch is different: it lists all active sites of the chosen customer, whether or not they hold stock.

## Make a customer site hold AMBS stock
Keywords: customer site stock, consignment, stock at site, track at customer, custody at customer, مخزون عند العميل

To keep AMBS stock tracked at a customer's site, for example materials left on a project:

1. Open **Customers** (`#/customers`), find the customer and click **Edit**.
2. Under **Company locations**, find the site, or click **Add Location** to create it.
3. Tick **Use as AMBS stock custody location**.
4. Click **Save**.

The site now appears in custody dropdowns as "Customer name / Site name". You can then:
- **Move stock** to it on **Inventory**.
- Tick **Keep delivered stock tracked at customer site** on a dispatch job.

You can't untick custody on a site that still has a balance or open operations: "This location is used by stock or an open operation." Move or reconcile the stock first.

## Send parts to a processing company and back (galvanizing, painting) 🏭
Keywords: processing company, processor, send to galvanizing, galvanize, painting, powder coating, shift parts, send parts out, subcontractor, outside processing, transfer to processor, return from processor, ارسال للجلفنة, شركة معالجة, دهان

**The usual way now is subcontracting** (see *Subcontracting*): the company is a **vendor** (**Purchase → Vendors**), the Part BOM of the finished part says **Made by: Subcontractor · <vendor>**, and its production order has **Send materials** and **Receive pieces**. AMBS then knows what they hold, used, returned and scrapped.

**To just move stock there by hand** (no production order):
1. **Inventory → Inventory → Move stock**.
2. **Item / SKU**: the part. **From location**: your store (e.g. Main Store · DIP). **To location**: *Company / Processing site*.
3. **Quantity to transfer**, and the delivery note in **Reference / notes** (e.g. *DN-2001 for galvanizing*) → save.

The store goes down, the processor's site goes up (total stock is unchanged). **Live Tracking** shows *Main Store → Processing company*, and the company's page and card show what is sitting there (**Stock at this company's sites**, "N items here").

**When they come back:** **Move stock** again from the vendor's site to your store, with their delivery note.

To record the truck as well, add a trip with **Deliveries → Other trip** (it does not move stock).

## Edit, archive, restore or delete a location
Keywords: edit location, archive location, delete location, rename warehouse, remove site, حذف موقع

Go to **Settings → Locations** (`#/places`). Every location, both AMBS and company sites, is listed with these actions:

- Click the location row: its page shows company, address, custody flag, current stock, linked operations and recent movements, with **Edit** and **⚙ Actions → Archive / Delete**.
- **Open in Google Maps** appears when a map link or coordinates exist.
- **Edit** (AMBS locations) opens the location form. For company sites, the button is **Edit company** and opens the company record. "Edit company locations from their company record."
- **Archive** / **Restore** (AMBS locations) removes the location from new selections or brings it back. Archiving is blocked while it has a balance or open plans, orders, purchases or dispatch jobs: "Resolve balance and open operations at this location first."
- **Delete** removes it permanently. This works only if nothing references the location: "This location is used elsewhere. Remove its links first, or archive it."

## Add a raw material 📦
Keywords: add raw material, new material, steel, tube, sheet, aluminium, stock item, مادة خام, إضافة مادة

1. Open **Products → Raw Materials** (`#/materials`).
2. Click **New** (top right).
3. **Code** shows the next free code as a hint (RM-001, RM-002 …) — press Tab to use it or leave it empty. You can change it, but it must be unique across materials, parts, products and variants.
4. Fill **Material name *** and optionally **Category** (suggestions: Tubes, Steel sections, Sheets, Accessories).
5. Choose **Unit**, for example PCS, M, KG or TUBE.
6. Optionally fill **Bundle quantity (units per bundle)**, a **reordering rule** (Reorder at / Order up to / Multiple quantity / Trigger), **Tracking** (lot or serial), **Putaway** and **Removal**, **Opening / initial stock** (see the next section), **Section profile (links to calculators)**, **Stock length (m)**, **Rate (AED per kg)**, **Rate (AED per piece)**, **Dimensions / specifications**, **Image** and **Notes**.
7. Keep **Active (available for planning and movements)** ticked.
8. Click **Save material**.

The material is now available for Part BOMs, purchase requests and stock movements.

## Opening stock for a new raw material
Keywords: opening stock, initial stock, starting balance, first stock, رصيد افتتاحي

You can post an opening balance only while **creating** a raw material:

1. In the **New** raw material form, enter **Opening / initial stock** greater than 0.
2. The **Opening stock custody location** field appears. Choose where the stock physically is.
3. Click **Save material**. An "Opening stock" movement is posted to the ledger.

Rules and messages:
- "Choose a custody location for opening stock." appears if you leave the location empty. If the list is empty, add a location first. See "Why is the custody location list empty?".
- "Activate the material before posting opening stock." appears if **Active** is unticked.
- For count units such as PCS, the quantity must be whole: "Opening stock must be a whole number."

After saving, the field is read-only. Later corrections use **Inventory** → **Count stock** or **Correct a quantity**. For opening stock of parts, products or variants, use **Correct a quantity** or **Count stock**.

## Raw Materials list columns and stock status
Keywords: on hand, safety stock, low stock, watch, on order, available after, material status, min stock, نقص المخزون

The **Raw Materials** table (`#/materials`) shows these columns:

- **Opening**: the opening stock that was posted.
- **On hand**: the physical balance across **all** custody locations.
- **Bundle**: the units per bundle.
- **On order**: unreceived quantities on purchase requests in status Ordered.
- **Avail. after**: On hand plus On order.
- Items below their **reordering rule's minimum** show on **Inventory › Replenishment** (red number on the menu).
- **State**: Active or Archived.

Click a card or row to open the material; **Edit** is at the top and **Delete** under **⚙ Actions**. **Stock report** (top right) opens **Reports**. Materials below their reorder minimum appear on **Replenishment** and under *Needs your attention* on the Dashboard.

## Units of measure
Keywords: unit, UOM, PCS, KG, meter, M², unit error, وحدة

Standard units: PCS, TUBE, SHEET, SET, M, M², M³, MM, KG, G, T, L, ROLL, BOX, PACK, PAIR, BUNDLE. You can type another unit using capital letters, numbers, spaces, / or - (up to 24 characters). Otherwise you see "Enter a stock unit using letters, numbers, spaces, / or -." Typing M2 or M3 becomes M² or M³.

- **Measured units** (M, M², M³, MM, KG, G, T, L) accept decimals.
- **Count units** (PCS, SET, TUBE …) need whole numbers for parts, variants and products: "Use a whole quantity for parts, variants and products."

You cannot change a unit once the item is used in a BOM, variant, purchase, order, dispatch or stock movement: "This unit is used in a BOM, variant or operational record." A Part BOM line must use the raw material's own unit.

## Add a part (manufactured, purchased or stocked)
Keywords: add part, component, new part, manufactured, purchased, stocked, part source, قطعة, مكون

1. Open **Products → Parts** (`#/parts`) and click **New**.
2. Fill **Code** and **Name** (required, unique). Optionally add **Category** (suggestions: Safety net, Aluminium, Steel / fabricated parts, Fasteners / accessories).
3. Set **Stock unit**, optionally **Dimensions / specifications**, then **Part source**:
   - **Manufactured**: made from a Part BOM, in house or by a subcontractor. It needs an approved Part BOM, and it is the only source allowed in production orders.
   - **Purchased**: bought from suppliers. It can be on purchase requests and needs no BOM.
   - **Stocked**: an item simply held in stock. It can also be purchased and needs no BOM.
4. Optionally add **Cost per unit** (bought parts), **Sales price**, tracking, putaway, removal, a reordering rule, **Image** and **Notes**; under **Attributes & variants** tick the values it comes in (see *Attributes*). Then click **Save**.

The Parts list shows **Quantity on hand** (including variant stock) Click a part to open it: **Edit** at the top, the **Bill of Materials** tab, and **⚙ Actions → Variants / Archive / Delete**. You can't change the source while draft or released production orders use the part: "Close open production orders before changing this part’s source."

## Part variants (size / color SKUs)
Keywords: variant, size, color, SKU, yellow, red, net size, مقاس, لون

Use variants when one part comes in several sizes or colors that are stocked separately, for example nets 4.5 × 3.1 m in Yellow and Red.

1. The usual way (Dec 2026): tick the part's **Attributes & variants** values and save; AMBS makes one variant per combination (see *Attributes*).
2. By hand: open the part → **⚙ Actions → Variants** → **Add Variant** and choose the values (for attributes set to *Dynamically*).
3. Each variant can have its own **Sales price**, **Variant cost**, reordering rule, picture and **Own BOM**.

Important rules:
- Once a part has variants, stock is kept **per variant**. The generic part can no longer be moved: "Select an active stock SKU. Parts with variants use the specific variant SKU."
- The generic part's balance must be zero first: "Reconcile generic stock for this part before enabling variant stock."
- Open operations on the generic part must be closed: "Close open operations using the generic part SKU before adding variants."
- A variant takes its unit from the parent part.
- To archive a part, archive its variants first: "Archive this part’s variants first."

## Old packing-workbook parts (no longer added)
Keywords: PK parts, workbook parts, NET-STD, automatic parts, packing list, why parts exist, deleted parts come back, أجزاء تلقائية

Since December 2026 the app **no longer adds** the old packing-workbook parts (NET-STD-…, PK-001 …) by itself, and the **Product parts** list on a product shows **only the parts that exist under Products → Parts**. Parts you delete stay deleted. To use a part in a product, create it under **Parts** first.

## Add a finished product 🧩
Keywords: add product, finished product, safety net system, product setup, new product, منتج, إضافة منتج

1. Open **Products → Products** (`#/products`) and click **New**.
2. Fill **Code** and **Name** (required, unique).
3. Choose or type a **Category** (for example Safety net).
4. Set **Stock unit** (usually PCS) and **Quantity**, a whole number used as the default quantity on new dispatch jobs.
5. Optionally add a **Sales price**, **Options** (attribute values it is sold in, with *Exclude For*), an **Image** and **Notes**.
6. In **Product parts**, search parts by name or code and click **+ Add** next to the one you want, then type how many go **in one product**. Added parts move to the **top of the list**, in the order you added them, with the search results below (✕ removes one); the badge shows how many parts are added. **Total for quantity** shows in-one-product × Quantity.
7. Click **Save**.

Saving with part quantities creates or updates the product's **Product BOM**, which is approved by default. A product needs a Product BOM before you can plan or dispatch it.

## Add or change a picture (image) 🖼️
Keywords: image, picture, photo, upload, logo, change image, remove image, صورة, رفع صورة

Raw materials, parts, products, variants, customers and vendors (as a logo), drivers and the company profile logo can have a picture. Locations cannot.

1. Open the record's **Edit** form (or **Add …**).
2. In **Image**, choose a file. A preview appears.
3. Click **Save**. The image is resized and compressed automatically.

To delete a saved picture, tick **Remove saved image** and save. Choosing a new file replaces the old one.

Allowed: PNG, JPEG, WebP or GIF up to 10 MB ("Choose a PNG, JPEG, WebP or GIF under 10 MB."). Errors:
- "Image must be 10 MB or smaller."
- "Use a PNG, JPEG, WebP or GIF image."
- "The image could not be opened."
- "This image is too detailed to save. Choose a smaller image."

Pictures appear as thumbnails in lists, on record pages and in the product parts table. Records without one show a box icon. The company logo appears on PDF headers.

## Enlarge a picture (image viewer)
Keywords: zoom image, enlarge photo, view picture big, full size, lightbox, تكبير الصورة

Click any thumbnail picture in a list, a record page or the product parts table. It opens enlarged in the centre of the screen with its name as a caption.

To close it, click the **×** button, click anywhere outside the picture, or press **Escape**. The placeholder box icon shown for records without a picture does not open.

## View a record and its linked information
Keywords: view, details, history, linked operations, where used, record details, تفاصيل

Click any master record (card or row) to open its page:

- The picture, status, category, specifications, unit, source and contact details.
- **Linked locations** for companies, with **Open in Google Maps**.
- **Product parts** for products.
- **Stock by location** (or **Stock at linked sites** for companies): the current balances.
- **Linked operations**: production plans, orders, purchases and dispatch jobs that use the record, click a row to open it.
- **Used in BOMs**: for raw materials, the Part BOMs that use them; for parts, the Product BOMs. Each has an **Open BOM** button.
- **Recent linked stock movements**: the last 15.

Operation pages (plans, orders, purchases, dispatch, stock events) have **PDF** under **⚙ Actions**.

## Archive, restore or delete master records
Keywords: archive, deactivate, restore, delete, remove, inactive, أرشفة, حذف

**Archive** keeps history but hides the record from new selections. **Delete** removes it permanently.

- **Archive** (on customers, vendors, materials, parts, products and variants) is blocked when:
  - the item still has stock: "Move, consume or reconcile remaining stock before archiving this SKU."
  - it is in an approved active BOM: "Remove this item from active BOMs before archiving it."
  - it is in an open plan, order, purchase or dispatch: "This record is used in an open operation."
  - a part still has active variants: "Archive this part’s variants first."
  - a company's custody sites hold stock: "Resolve stock or open operations at this company’s custody sites first."
  - a customer has open dispatch jobs: "Close this customer’s open dispatch jobs first."
- **Restore** brings it back. For raw materials you can also untick **Active** in Edit.
- **Delete** only works if nothing references the record: "This record is used elsewhere. Remove its links first, or archive it."

## Bill of Materials page (BOM) 🧾
Keywords: BOM, bill of materials, recipe, formula, structure, قائمة المواد

The **Bill of Materials** page (`#/bom`) lists every part and product with **Recipe type**, **Sizes**, **Colors**, **Lines** and **Status**.

There are two levels of BOM:
- **Part → Raw Materials** (Part BOM): how much raw material one manufactured part consumes.
- **Product → Parts** (Product BOM): how many of each part make one complete product.

Status values:
- **Approved**: ready for operations.
- **Review required**: saved but not approved, or a legacy recipe. Operations refuse it.
- **Missing**: no BOM yet.

Use **New** (top right) and pick the part or product, or click a row: a row with a BOM opens it (with **Edit BOM**; **Delete BOM** is under ⚙ Actions), a row marked **Missing** opens the BOM editor. **Delete BOM** removes only the recipe. A part or product page also has a **Bill of Materials** tab with **Edit BOM**.

Purchased and Stocked parts don't need a Part BOM. Manufactured parts do.

## Create a Part BOM (raw material consumption)
Keywords: part BOM, consumption formula, wastage, material usage, recipe for part, معادلة الاستهلاك, هدر

1. On **Bill of Materials** (`#/bom`), click **Create BOM**, choose the part and click **Continue**. Alternatively, click **BOM** on the part in **Parts**.
2. For each **Raw material line**:
   - pick the **Raw Material**. **Unit** fills in from the material's stock unit and must stay the same.
   - enter the **Consumption formula** per **one** part, for example `1/10 + 1/30` or `0.25*4`.
   - enter **Wastage %** (0–100) and optional **Line notes**.
3. Below each line, the app previews "Evaluated X · including wastage Y".
4. A new line appears by itself when the current one is complete; **Remove line** drops one. A line can also be **another part** (e.g. the part *before finishing*), use **Apply on** for some variants only, and be **Consumed in operation**.
5. Optional: **Reference**, **BoM quantity**, **Operations** (work center or own rate, minutes), **Made by** (in house or a subcontractor with its charge), **Days to prepare**, **Manufacturing lead time**, **Readiness** and **By-products** (see the Dec 2026 sections above).
6. Keep **Approve for operational use** ticked and click **Create BOM** or **Save BOM**.

Required quantity = formula result × (1 + wastage%/100) × quantity produced ÷ BoM quantity. If you see "Approve the Part BOM for … first.", open the BOM, tick **Approve for operational use** and save.

## BOM formula rules and errors
Keywords: formula error, invalid formula, division by zero, parenthesis, wastage error, خطأ المعادلة

Consumption formulas accept only numbers, + − * /, decimal points and parentheses. Up to 240 characters are allowed. Units and letters are not.

Error messages:
- "Enter a formula (maximum 240 characters)." The formula is empty or too long.
- "Use only numbers and +, −, *, /, parentheses." Remove letters, units or other symbols.
- "Missing closing parenthesis."
- "Division by zero."
- "Unexpected formula input." There is extra text, for example two numbers with no operator.
- "Formula result must be finite and nonnegative."
- "Material usage must be zero or greater." A result of 0 is allowed (Dec 2026).
- "Wastage must be within 0–100%."
- "The BOM line unit must match the raw material stock unit."
- "Add at least one BOM line."
- "This BOM changed in another tab. Reopen it to edit."

## Create a Product BOM (parts per product)
Keywords: product BOM, parts list, product recipe, components per product, kit, مكونات المنتج

There are two ways to set it up:
- **Through the product form**: in **Product parts** click **+ Add** on a part, enter how many go **in one product**, and save. See "Add a finished product".
- **Through the BOM page**: on **Bill of Materials** (`#/bom`), click **Create BOM** or **Edit BOM** on the product.

In the BOM form, each **Part line** has:
1. **Part**: pick from the parts list.
2. **Quantity per product**: whole numbers for count units, decimals for measured units.
3. **Size / color SKU**: optional. Choose a fixed variant, or leave "Select during planning / dispatch" to choose it later.

Click **Add Line** for more parts, tick **Approve for operational use**, then **Create BOM** / **Save BOM**.

Rules:
- "Use one Product BOM line per part and size / color SKU."
- "Choose a size / color SKU belonging to this part."
- Without an approved Product BOM, plans and dispatch show "Save the Product BOM for … first."

## Production page overview 🏭
Keywords: production, manufacturing, plan, order, MO, fabrication, إنتاج, تصنيع

The **Production** page (`#/production`) has two tables:

- **Production orders** (numbers start with **MO-**): actually manufacture a **Manufactured part** or one of its variants. Completing an order consumes raw materials and adds the part to stock.
- **Production plans** (numbers start with **PLAN-**): plan finished products. A plan explodes products → parts → raw materials, compares demand with stock and can **reserve** raw material demand. A plan never moves physical stock.

**New production order** and **New production plan** are the two cards at the top of the page; saved plans are listed under **Production plans**. You can also open a new plan directly with `#/plan-new`.

Production orders make **parts**, not finished products. See "How do I get finished product stock?".

## Create a production plan
Keywords: production plan, plan products, material requirement, MRP, demand, خطة إنتاج

1. On **Production** (`#/production`), click **New production plan** at the top of the page.
2. Fill **Reference / project** (required) and choose a **Production location** (a custody location).
3. Optionally choose **Customer (optional)** and **Customer site (optional)**.
4. In each **Product line**, choose a **Product** and the **Requested product quantity** (whole number). The product's parts appear with **Standard quantity**, an editable **Adjusted quantity** and, for parts with variants, a required **Part variant**.
5. Click **Add Product** for more lines.
6. Review the live panels:
   - **Required parts**.
   - **Consolidated raw material demand**: Required, Physical, Reserved elsewhere, Pending purchases and Shortage.
   - **BOM trace**: which part needs which material, with formula and wastage.
7. Click **Save Plan**. The plan is saved as **Draft**.

Errors include "Enter a plan name.", "Add at least one product.", "Save the Product BOM for … first." and "Approve the Part BOM for … first."

## Production plan statuses (Draft, Reserved, Closed)
Keywords: plan status, reserve, close reservation, draft plan, حجز

- **Draft**: saved, with no effect on availability. On the plan page: **Reserve**, **Edit**; **⚙ Actions → Download PDF / Delete**.
- **Reserved**: click **Reserve** → **Confirm** ("Record the saved material requirements as reserved planning demand. Physical stock stays the same."). The plan's raw materials now count as **Reserved elsewhere** for other plans and orders at the same location. They also produce **Reserved demand shortage** alerts when stock is short.
- **Closed**: click **Close reservation** → **Confirm** to release the reservation. This is the final state.

The plan page shows products, parts, consolidated raw materials and the BOM trace. Closing a plan does not consume stock or produce anything. Actual production happens through production orders. If someone changed the plan meanwhile, you see "This plan status has changed." Click **Refresh** and try again.

## Create a production order (manufacture a part)
Keywords: production order, manufacture part, work order, MO, fabrication order, أمر إنتاج

1. On **Production** (`#/production`), click **New**.
2. Pick the **Part to manufacture**. Only active parts with source **Manufactured** are listed.
3. Enter **Quantity to manufacture** (whole number) and choose the **Fabrication location**. Materials are consumed there and the finished part is received there.
4. If the part has variants, choose the **Part variant**.
5. If the part has alternative BOMs, choose the **Bill of Materials**. Optionally add **Customer**, **Customer site** and **Notes**. A subcontracted part goes to the vendor named on its BOM by itself.
6. Check the **Required raw materials** preview for shortages.
7. Click **Save Draft**.

The order needs an approved Part BOM ("Approve the Part BOM for … first."). "Choose a manufactured part." appears if the part's source isn't Manufactured. Most orders are made for you as drafts when a sales order is confirmed or by Replenishment. You can also start one from the **Move stock** form: when you move more of a manufactured part than is available, it offers **Create Production Order**.

## Production order statuses (Draft → Released → In Progress → To Close → Completed)
Keywords: release order, start, in progress, to close, complete order, receive pieces, cancel order, order status, إكمال الإنتاج

- **Draft**: editable. On the order page: **Release**, **Edit**; **⚙ Actions → Cancel / PDF / Delete**.
- **Released**: click **Release** ("Reserve the raw materials for this order. Physical balances stay the same."). The materials count as reserved at the fabrication location (with manufacturing steps, a pick to Pre-production is made).
- **In Progress**: press **Start** on the first work step (or on the order when it has no steps). Each step goes **To Do → In Progress → Done**; **Done** asks the actual minutes.
- **To Close**: every step is Done; the pieces are still to receive.
- **Completed**: click **Receive pieces** and type how many came out (choose component lots if tracked). The components are used by the BOM and the part (or variant) and any by-products come into stock. Receive part now and the order stays open, or close it short. If a component is short, it is refused with "Insufficient stock for …". Completed orders can't be edited or deleted.
- **Cancelled**: **Cancel** from Draft or Released, before any piece is received. This releases the requirement without any stock change.
- Subcontracted orders go Released → (Send materials) → Completed. **Replace component** (button on the order) swaps a component before any piece is received.

"The order already changed status." means someone else acted first. Click **Refresh**. The order page shows the requirements and the BOM trace; **PDF** is under **⚙ Actions**.

## Reading the raw material requirement table
Keywords: shortage, covered, reserved elsewhere, pending purchases, physical, requirement table, نقص

Plans and production orders show a table with one row per raw material **at the chosen location**:

- **Required**: the quantity this plan or order needs, including wastage.
- **Physical**: the current balance at that location.
- **Reserved elsewhere**: quantities held by other **Released** orders and **Reserved** plans at the same location.
- **Pending purchases**: unreceived quantities on **Ordered** purchase requests delivering to that location.
- **Shortage**: Required − (Physical − Reserved elsewhere), shown in red. **Covered** (green) means enough is free.

Pending purchases are shown for information but do not reduce the shortage. Stock at other locations doesn't count. Move it there first with **Move stock**, or buy it with a purchase request.

## Create a purchase request 🛒
Keywords: purchase, buy, purchase request, PR, order material, supplier order, شراء, طلب شراء

1. Open **Purchasing** (`#/purchase`) and click **New**.
The form looks like Odoo: the main fields at the top with their labels on the left, then two tabs.
2. Top left: choose the **Vendor** (type to search) and optionally the **Vendor site**.
3. Top right: **Deliver to** — the store where the goods arrive, or a subcontractor's site for a dropship — and an optional **Reference** (notes).
4. **Products** tab: a table with one row per item — **Product** (raw materials and parts or variants with source **Purchased** or **Stocked**), **Quantity**, the **Unit** (shown by itself), **Unit price** and **Subtotal**. An empty unit price uses the vendor's price (*What this vendor supplies*), else the item's cost; the grey number in the box shows that price.
5. Click **+ Add a line** for more items (one line per SKU); the bin icon removes a line, and an empty row is ignored. **Untaxed amount**, **VAT 5%** (or *VAT (import: reverse charge)* for an import supplier) and **Total** update as you type.
6. **Other information** tab: **Advance terms** (e.g. "30% before shipping"; to record money actually paid use **Pay advance** on the saved purchase — see *Advance payments and letters of credit*) and any custom fields.
7. Click **Save**. The request is saved as **Draft** with a number starting **PR-**. Most drafts are made for you by sales order confirm and Replenishment; they add their lines to the vendor's open Draft request for the same store.

Errors:
- "Add at least one line and use one line per SKU."
- "Choose a raw material or a purchased or stocked component."
- "Quantity must be zero or greater." Since Dec 2026 every quantity in AMBS accepts **zero or more**; only negative or empty values are refused.
- "Purchased component quantity must be a whole number." (count units)

## Purchase request statuses
Keywords: purchase status, mark ordered, partially received, received, cancel purchase, حالة الشراء

- The purchase shows the untaxed amount, **VAT 5%** (0 for an import supplier: reverse charge) and the total.
- **To approve**: when roles are set and a non-manager's purchase is at or above the approval limit, **Send for approval** puts it here; a Manager clicks **Approve** or **Send back** (see *User roles and purchase approval*).
- **Draft**: on the purchase page **Mark ordered**, **Edit**; **⚙ Actions → Cancel / PDF / Delete**.
- **Ordered**: click **Mark ordered** → **Confirm**. Quantities now show as **On order** on Raw Materials and as **Pending purchases** in requirement tables. Next step: **Receive** (**Cancel** is under ⚙ Actions).
- **Partially received**: shown while Ordered with some quantity received. **Edit** and **Delete** disappear after the first receipt.
- **Received**: set automatically when every line is fully received.
- **Cancelled**: from Draft or Ordered ("Cancel the unreceived requirement. Received stock remains in the ledger.").

"This purchase status has changed." means another user or tab already changed it. The purchase page shows Ordered, Received and Outstanding per line and the receipts; **PDF** is under **⚙ Actions**.

## Receive goods from a supplier (record receipt) ✅
Keywords: receive, receipt, goods received, GRN, delivery note, supplier delivery, استلام, استلام بضاعة

1. On **Purchasing** (`#/purchase`), click the request in status **Ordered** to open it and click **Receive**.
2. The form **Supplier Receipt · PR-…** shows "Receiving into [location]".
3. Enter **Delivery note / reference** (required, and unique for this purchase).
4. For each line, enter the received quantity. The label shows the outstanding quantity. Leave 0 for items not delivered.
5. **Transport → Delivered by**:
   - **Vendor's own driver delivered it** (the usual case): optionally type the vendor driver's name / phone and vehicle.
   - **Our company driver collected it** (the vendor has no driver): choose **Our driver** (the vehicle fills in from the driver), check **Collected from (vendor address)** — the vendor site on the request is chosen first, other vendor factories / the company address can be picked — and the **Distance (km)** from that Google Maps address to the receiving location is calculated automatically (you can type over it). Set the **Pickup date**. A driver with an expired document cannot be chosen.
6. For tracked items type the **lot** or **serial numbers** (and **expiry date** with FEFO); empty = AMBS names them.
7. Click **Confirm Receipt**.

A "Supplier receipt" movement adds the stock at the receiving location (or the item's putaway shelf; with receipt steps it lands in Input and a Ready transfer is made). When everything is received, the status becomes **Received**. Partial receipts can be repeated with new references.

When our driver collected the goods, a pickup trip (PL-number, status **Delivered**) is saved for that driver: it shows in **Deliveries**, on the driver's page (trips and km) and in the trip details (**Vendor**, route vendor → our store, distance, and a **Purchase request** button). The purchase page has a **Transport · who brought the goods** table (date, delivery note, vendor's driver or our driver with phone, vehicle, route and distance).

**Purchase order PDF** (open the purchase → **PDF**): vendor, phone, vendor site, receiving location and Google Maps links at the top; every line with its **Code** and **Description**, ordered / received / outstanding; then **Goods receipts**: each receipt's date and delivery note, who delivered it (vendor delivery, or our driver with phone, vehicle and trip number), route, distance and the items received (code, name, quantity), with the total AMBS transport km and a link to each pickup address; signature lines for **Prepared by**, **Driver** and **Received by (store)**.

Errors:
- "Mark this request ordered before confirming a receipt."
- "Receipt exceeds the outstanding quantity for …"
- "Enter a received quantity." (all lines are 0)
- "Enter a receipt reference."
- "This purchase already has a receipt with that reference."
- "Received component quantity must be a whole number."

## Inventory page: stock on hand, Movements, Transfers and Scrap
Keywords: inventory, stock, balance, stock movements, ledger, where is stock, مخزون, رصيد, حركة المخزون

- **Inventory** (`#/inventory`) lists every item with its **Code**, picture, **Type**, **Custody location** and **Physical balance** (only non-zero balances, sorted by code, searchable). Click a row for the item's **Track** page (where it is, balance over time, every movement, and **Transfer**, **Adjust**, **Count** buttons).
- Tabs: **Movements** (every stock event; also **Tracking → Stock Movements**, `#/movement`), **Transfers** (typed by hand and store steps) and **Scrap**.

The cards at the top (older help calls them Transfer Stock, Stock Adjustment and Stock Check):
- **Move stock**: move stock between custody locations, optionally with a driver.
- **Correct a quantity**: add or remove stock with a reason.
- **Count stock**: the count sheet — type what you counted for many items, then **Apply all**.
- **Scrap**: write off a quantity with a reason (SP/00001).

Each form shows a live note such as "Available X at [location] · after: Y". The note turns amber when the result would be negative.

## Transfers typed by hand (Receipt, Delivery, Internal)
Keywords: transfer, new transfer, receipt, delivery, internal, IN, OUT, INT, draft, validate, typed by hand, manual transfer

**Inventory → Transfers** tab lists transfers typed by hand and the step transfers of stores with 2 or 3 steps. The red number on the tab counts the open ones (Draft and Ready).

1. Click **New transfer**. Choose the kind:
   - **Receipt**: stock comes in. Numbers look like IN-00001.
   - **Delivery**: stock goes out. Numbers look like OUT-00001.
   - **Internal**: stock moves from one of our locations to another. Numbers look like INT-00001.
2. Fill in the partner (any customer or vendor; optional), the location (and the **To** location for Internal), the date, a reference, notes and the item lines. Save: the transfer is a **Draft**.
3. **Mark as To Do** makes it **Ready**.
4. **Validate** posts the stock movement and makes it **Done**. A Delivery or Internal transfer is refused if there isn't enough stock at the location.

A Draft or Ready transfer can be edited or **Cancelled**. Only a Draft or Cancelled one can be deleted. A Done transfer can't be changed; its movement shows on the Movements tab.

## Transfer stock between locations
Keywords: transfer, move stock, relocate, send to site, نقل مخزون, تحويل

1. On **Inventory** (`#/inventory`), click **Move stock**.
2. Pick the **Item / SKU**. Parts with variants must use the variant SKU.
3. Choose the **From location** and **To location**. Both must be custody locations and must differ.
4. Optionally choose **Related company (optional)** and **Related company site (optional)**. A site owned by one company is linked automatically.
5. Enter **Quantity to transfer** (whole numbers for parts, variants and products) and optional **Reference / notes**.
6. Optional — **Driver**: tick **Assign a driver to this transfer**, pick the **Driver** (a driver with an expired document is refused), check **Plate no.**, **Distance (km)** (filled automatically), **Trip date** and **Priority**.
7. Click **Confirm Transfer**.

**Exact address**: when the chosen location's company has several Google Maps addresses (company address, factories, sites — e.g. METAL SOLUTION INDUSTRIES with a Sharjah and a Dubai factory), an **Exact address (from / to)** list appears. Pick where the stock really goes; the distance and the driver's map link use that address. A stock location is matched to its company by owner, or by the same name.

The form is split into sections: **Item & quantity**, **Route** (shows the road distance between the two locations), **Driver (optional)**, **Related company (optional)** and **Reference / notes**.
With a driver, the stock moves at once and a trip (packing no. **PL…**) is created in **Deliveries**; the driver then **Starts** it and marks it **Delivered**. The trip page shows what was carried and a **Stock transfer** button.

To send stock to a customer's site, that site must be a custody location. See "Make a customer site hold AMBS stock".

Errors:
- "Choose different source and destination locations."
- "Insufficient stock for … Available …"
- "The selected stock location belongs to a different company."

If a manufactured part is short at the source, the form offers **Create Production Order**.

## Record a stock adjustment
Keywords: adjustment, write off, damage, scrap, add stock, remove stock, correct stock, تسوية, تعديل المخزون

Use an adjustment for damage, losses, found stock, or to load opening stock of parts or products. (To write off waste with its own SP number, use **Scrap**.)

1. On **Inventory** (`#/inventory`), click **Correct a quantity**.
2. Pick the **Item / SKU** and **Custody location**.
3. Enter **Adjustment (+ or −)**: a positive number adds stock, a negative number removes it.
4. Enter **Reason for adjustment** (required).
5. Tick **I am authorized to record this adjustment**.
6. Click **Confirm Adjustment**.

Errors:
- "Confirm authorization and enter the adjustment reason."
- "Enter a nonzero adjustment."
- "Use a whole quantity for parts, variants and products."
- "Insufficient stock for …" (a balance can never go below zero)

The adjustment is recorded with the signed-in person's name and can't be edited afterwards. To correct a mistake, record an opposite adjustment.

## Physical stock check (stock count)
Keywords: stock count, stock take, physical count, cycle count, reconcile, inventory count, جرد

**Many items at once (usual)**: **Inventory → Count stock** opens the count sheet for one location: type the counted quantity on each line you counted, then **Apply all** (empty lines are not touched).

**One item**: open the item's Track page → **Count**, then:
1. The item and location are filled in.
2. Check the **Item / SKU** and **Custody location**. The note shows the current system balance.
3. Enter the counted quantity in **Physical count** (0 or more).
4. Enter **Reason / count reference**, for example "Monthly count Nov".
5. Click **Confirm Count**.

The app posts the difference (physical − system) as a "Physical Stock Check" event and stores both the system count and the physical count, which you can see on the movement's page. If the count equals the system balance, a zero-change record is still kept.

Errors:
- "Enter a stock count reference."
- "Stock changed while this count was open. Reopen it and verify the physical quantity." (on the count sheet: Apply all refuses and asks you to reopen the sheet) Another movement happened during your count. Reopen the form and count again.

## Stock movement ledger (history cannot be edited)
Keywords: ledger, history, audit, movement log, undo movement, delete movement, سجل

Every stock change is an **event** in the ledger: Opening stock, Supplier receipt, Production completion, Transfer Stock, Record Stock Adjustment, Physical Stock Check, Scrap, Sent to subcontractor, Customer delivery and Verified legacy opening.

- View the ledger on **Inventory → Movements** tab or **Reports** → **Movement ledger** (`#/reports`).
- Opening a movement shows when and by whom it was recorded (the signed-in person), the reference, related company, site and document, and each line's change and current balance. It has links such as **Open purchase**, **Open order** or **Open dispatch**; **PDF** is under **⚙ Actions**.
- Events **cannot be edited or deleted**. Correct mistakes with a new **Correct a quantity** or **Count stock**. Operations with posted stock (completed orders, purchases with receipts, jobs with deliveries) can't be deleted either.

## Quotations & Orders page 🧾
Keywords: sales order, sales orders, customer order, sell, selling, order from customer, SO, مبيعات, طلبية, طلب زبون, بيع

**Quotations & Orders** (`#/sales`) is in the sidebar under **Sales**. It records what a customer ordered and delivers it in one or more shipments.

- The cards at the top show **Open orders**, **Awaiting delivery**, **Past requested date** and **Open order value** (from unit prices).
- The list shows each order with its customer, order date, requested delivery date (red when it has passed), number of items, a **Delivered** progress bar, value and status.
- Tabs include **To invoice** (confirmed orders with quantities not invoiced yet).
- Click an order to open it. The next step (**Confirm**, **Assign driver**, **Create invoice**) and **Edit** are at the top; **PDF**, **Packing list**, **Delivery note**, **Partial delivery**, **Duplicate**, **Remove / replace parts**, **Cancel order** and **Delete** are under **⚙ Actions** (only the ones allowed for its status); **Close the rest (no backorder)** is a button on a partly delivered order.
- **Sales deliveries** at the bottom lists every delivery posted from sales orders.

A sales order can contain **any stock item**: products, parts (for example loose safety nets), variants or raw materials, with several lines per order.

## Salesmen: private customers, Sleeping and Floating (Dec 2026) 🔒
Keywords: salesman, salesmen, sales role, private, privacy, my customers, contact list, contacts, cannot see customer, can't see customer, customer missing, hidden customer, other salesman, owner of customer, assign customer, give customer, move customer, sleeping, sleeping customer, floating, floating customer, 90 days, 104 days, 3 months, reminder, warning, visible to everyone, super admin, owner view, noman, sanoob, view only stock, salesman stock, خصوصية, عملاء, مندوب

A user with the business role **Sales** (set by an administrator in **Settings › Users & sign-ins**) is a **salesman**.
- **His menu**: Dashboard, **Daily Visits**, **CRM › Pipeline, Customers, Permissions**, **Contact List**, **Quotation List** (his quotations and orders), and **Stock › Inventory**. Nothing else: no raw materials, parts or products pages, no stock movements, drivers, deliveries, purchasing, invoices, accounting or settings.
- **Private lists**: he sees only **his own** customers, leads, requests and quotations. Another salesman's are hidden from him (the server does not send their names, contacts, prices or conversation). The **owner**, administrators and the office roles see everything.
- **Margin** (our profit) on an order is not shown to a salesman; the office and the owner see it.
- **Stock is view-only** for a salesman: one list with the item, its code and how much is in our stores. There are no movements and no add, edit or delete button.
- **Short form**: on a new request or quotation a salesman does not see *Customer's reference, Order date, Requested delivery date, Expected month* or *Invoice address*. The office still sees them and can fill them in.
- **Whose is it?** What a salesman adds is his. The office gives a customer to a salesman with the **Salesman** field on the customer form (*Office (no salesman)* takes it back); his leads and orders for that customer move with him. A customer with no salesman belongs to the office and salesmen do not see it. Leads have the same **Salesman** field for the office.
- **His work** is the normal flow: opportunity on the Pipeline → **New Quotation** → **Send** → the customer accepts → **Confirm** (one click). Delivery, drivers and invoices are then done by the store and accounts, so those buttons are not shown to him.
- **Sleeping**: no call, visit, request or quotation for **90 days**. Still private. It is listed on the salesman's Dashboard under *Your sleeping customers*.
- **Floating**: after **104 days** every salesman gets a notice and sees the customer (or open lead). The owner changes all these days in **Sales Control › Time limits**. The first salesman who saves a **request** for it (or logs a call on a floating lead) becomes its owner and it is private again. A customer with a confirmed order still being delivered never floats.
- The office and the owner see a **Salesmen** table at the top of **CRM › Customers**: customers, open leads, requests & quotations, orders, sleeping and floating per salesman.
- Administrators no longer have the **Owner view** menu; only the owner account (super admin) has it.

## Sales targets (Dec 2026)
Keywords: target, targets, sales target, goal, monthly target, how much did the salesman sell, reached, to go, commission, performance

- The owner or an administrator opens **CRM › Sales Control › Targets**, types an amount in AED beside each salesman and clicks **Save**. It counts from that month on, every month, until it is changed. The arrows ‹ › show other months; a month that is over cannot be changed.
- **Reached** = the orders confirmed in that month, without VAT. A cancelled order does not count.
- The owner sees the progress of everybody on the **Dashboard**. A salesman sees only their own target, on the **Dashboard**. Click a line to see the orders and the months before.
- To remove a target, empty the box and click **Save**.

## The customer accepts a quotation online (Dec 2026)
Keywords: online quotation, accept, decline, customer link, online acceptance, sign, signature, approve quotation, customer answer, link, viewed by the customer

- Open a quotation and click **Send**. The message already has a link: **See it and accept it here**. Send it by email or WhatsApp as always.
- The customer opens the link on a phone or computer, **without a sign-in**. They see the lines and the total, can open the PDF, and click **Accept** or **Decline**. There is no signature.
- **Accept**: the quotation becomes a **Sales Order** by itself. The salesman and the owner get a notice. The missing items are planned when somebody of the office opens AMBS.
- **Decline**: the customer picks a reason and can write a note. The notice shows the reason. Change the quotation and send it again: the **same link** shows the new revision.
- The messages beside the quotation show **Quotation viewed by the customer**, **Accepted online** or **Declined online**.
- Send the link again: ⚙ **Actions** → **Copy the customer link** on a sent quotation.
- After the **Expiration** date, or when the quotation is cancelled or being changed, the customer cannot accept; the page says why.
- The owner switches it off, or changes how many days a new quotation is valid, in **CRM Configuration › Settings**.

## CRM menus of the super admin: Sales, Reporting, Configuration (Dec 2026)
Keywords: crm configuration, crm reporting, odoo menu, my activities, teams, sales teams, team members, activity types, activity plans, stages, add a stage, tags, lost reasons, forecast, leads report, activities report

Only the owner account (super admin) has these. They are at the top of the CRM pages, like in Odoo, and in the side bar under CRM.

- **Sales**: My Pipeline, **My Activities** (everything planned, with late, today and later), My Quotations, **Teams** (a card per team with its numbers) and Customers.
- **Reporting** (in the left menu: **Forecast & Reports**): **Forecast** works like Odoo: one column per month of the expected closing, and **None** when some have no month yet. Pull a card to another month, or click **+** to add an opportunity to a month. Each column shows the expected revenue and how much of it is *likely* (revenue × chance). The line on top shows everything open, the forecast and what is won this month. **All Teams** shows the forecast of one team or one salesperson. Then **Pipeline**, **Leads** and **Activities**. Choose what to measure and how to group; click a bar or a line to see what is in it.
- **Configuration › Settings**: the online answer on or off, and the days a new quotation is valid.
- **Configuration › Sales Teams** and **Teams Members**: who is in which team, and the monthly target of each person. The Pipeline can then be filtered by team.
- **Configuration › Activity Types** and **Activity Plans**: the kinds of activity, and plans of several steps (for example call, then visit, then email). Choose a plan in the window for a new activity.
- **Configuration › Stages**: add, rename, move or delete your own stages of the pipeline. New, Qualified, Proposition and Won stay, but can be renamed. Cards in a deleted stage go back to the stage before it.
- **Configuration › Tags** and **Lost Reasons**: the lists everybody chooses from.

## Locked contacts, Ask to edit and Sales Control (Dec 2026) 🛡️
Keywords: locked, contact locked, edit contact, ask to edit, permission, one day, 24 hours, request, requests, approve, deny, sales control, super admin, moaath, owner, download contacts, contact list, export contacts, time limits, what changed, log, history, handover, salesman leaves, resign, switch off sign-in, deleted contact, delete customer, protected copy

- A salesman can change a contact (name, phone, email, contact people) for **24 hours** after it was added. After that it is **locked**. He opens it, clicks **Ask to edit** and writes why. The owner or an administrator clicks **Approve** or **Deny** in **Sales Control › Requests**. An approved contact is open for 24 hours.
- Always allowed: filling in an **empty** field, logging calls, the next action, priority and interests.
- **Nobody except an administrator can delete a customer or a lead.** A salesman and the office staff cannot.
- **Sales Control** (owner and administrators) has five tabs: **Requests**, **Targets** (a monthly sales target for each salesman), **Contact list** (download all contacts, move them between salesmen, switch off the sign-in of somebody who leaves), **What changed** (only the important things: new and changed contacts, visits, reasons, quotations, approvals) and **Time limits** (sleeping, floating, quotation warning, hours to edit).
- **Move contacts**: on **Customers** choose the board view, columns **Salesman**, and drag the card; or **Move everything of one salesman**. His open orders move too.

## Contact lists: filters, sort, board, priority and interests (Dec 2026) 🗂️
Keywords: filter customers, filter leads, filter contacts, sort, columns, board, kanban, chart, high, med, medium, low, priority, interest, interests, interested in, safety nets, touched, untouched, timeline, related list, notes, log a call, next action, select many, bulk

**CRM › Customers** has these tools. Opportunities are on **CRM › Pipeline**.
- **Filter panel** (left; on a phone click **Filters**): system filters, last action, related records, emails, then the fields: priority, interested in, added, salesman and more. Click a title to fold it. The number is how many contacts match.
- **Search, Sort, Columns, pages** above and under the list. Three views: **list**, **board** (drag cards between HIGH, MED and LOW) and **chart**.
- Tick several contacts to **send an email** or **set the priority** for all of them.
- **Priority and interests**: open the contact → **Change**. Interests are words separated by commas, for example *Safety nets, Scaffolding*. They become filters by themselves.
- **A customer's page** works like Odoo: **New Quotation** and **Log a visit** at the top, the buttons **Opportunities, Sales, Visits** open what is linked, then the details, the **Contacts** and the **Projects**. The column on the right has *Send message*, *Log note*, *Activity* and everything that happened, newest first. Calls are under ⚙ Actions › *Log call*.
- A contact **email** is checked when it is saved: typing mistakes such as *gmial.com* and domains that take no mail are refused. Whether one mailbox exists inside a correct domain cannot be known without writing to it.

## Contact List and Quotation List (Dec 2026) 📇
Keywords: search contacts, search name for, related company, filters, group by, favorites, contact list, contacts list, all contacts, phone book, people, quotation list, quotations list, list of quotations, all quotations, sort, filter by salesman, call, whatsapp, sidebar

Two pages that stand by themselves in the left menu, for the salesmen, the administrators and the owner. A salesman sees only his own.
- **Personal number** 📱: every contact person has a **Phone** (work) and a **Personal number**. It is written once, on the contact of the customer, and everything is connected to it: choose the person on an opportunity, a project or a visit and the numbers come by themselves; type a personal number there and it is saved on the contact (a new name becomes a contact). Change the contact and his opportunities and projects follow. **WhatsApp** (Send, Send message, visits) uses the personal number first. Searching a number finds the person, and AMBS says when a number is already saved for somebody else. Printed documents and the drivers' messages only show the work phone. After the contact is locked, a salesman can still fill in an empty personal number; changing one needs **Ask to edit**.
- **Contact List** works like Contacts in Odoo: every company and right under it its own contacts, written *Company, Person*. In the owner's account **Contact List** and **Quotation List** are folders in the left menu: click one and it drops down to **All**, **Owner** and every salesman, with the number of records (on a phone: a row of buttons at the top of the page). One click shows only that person's contacts or quotations. A new user with the role Sales appears there by himself.
  - **Search**: type a word. The list under the box offers *Search Name for*, *Related Company*, *Email*, *Phone*, *Tag* and *Salesperson*; **Enter** takes the first. The search becomes a label: two words in the same label mean *or*, two labels mean *and*. **Backspace** or × removes a label. The small arrow beside *Related Company*, *Tag* and *Salesperson* shows the matches.
  - **Customers with missing information** (customers without an email, customers with no phone number): type **no email**, **no phone**, **no personal number**, **no contact person**, **no address** or **no TRN** and press **Enter**, or tick it in **Filters**. The number at the top right is how many there are. *No phone number* means no work phone and no personal number. It lists customers; tick **Persons** too to see the people instead. Two of them together mean *and*: *no address* with *no phone* shows the customers that miss both. The column you ask for (Address, TRN…) is shown by itself. Click a line to open the customer and fill it in. The search on Home finds them too: type *customers without email*.
  - **Typing mistakes are forgiven**: *no addres*, *witout emial* and *no fone* are understood, and half a word is enough (*no add*). A name written a little wrong shows the closest contacts, with a line that says so. Numbers must be right.
  - The arrow in the box opens **Filters** (Persons, Companies, what is missing, Archived), **Group By** (Salesperson, Company, Country) and **Favorites** (save a search with a name).
  - List or cards (buttons on the right), 80 on a page, the icon at the end of the titles chooses the columns. A line opens the company with that contact marked.
  - The customer box of an opportunity or quotation finds people the same way: choose *Company, Person* and the document is for that person. **Search more…** opens the whole list.
  - The contact of an opportunity without a customer stays in the Pipeline.
- **Quotation List**: every quotation with its order date, customer (with the logo), salesperson, total, status, invoice status and activities. A total in blue has something to invoice. The small button at the right of the column titles chooses the columns: promised delivery, contact, project and customer PO can be added. The picture before a name is the customer's logo (add it on the customer page: click the picture); without a logo it is a coloured letter. Tabs **All, To send, Sent, Accepted, Cancelled**, and **Late** or **To invoice** when there is something in them. For salesmen and the owner this is the only page for quotations and orders; the office also has Quotations & Orders with the delivery schedule.
- **Everything is clickable**: a line opens the customer, opportunity or quotation; the customer and the project open their own page; a phone number calls and the icon beside it opens WhatsApp; an email writes; the number under *Quotations* shows that customer's quotations; the contact of a quotation shows that customer's contacts; a status or a salesperson filters the list; a column title sorts it. Click the × of a filter to remove it.

## Create new while you search (Dec 2026) ➕
Keywords: create new, create while searching, new customer from visit, new project from quotation, not in the list, create and edit, add customer without leaving the page

Every **Customer**, **Contact** and **Project** box in CRM and Sales works like Odoo: type a name; when it is not in the list, click **Create “name”** (added at once) or **Create and edit…** (the full form opens on top and comes back). No need to open the customer page first.
- **Log a visit** and **New Quotation**: a new customer or project can also just be typed. It is added when you press Save. In a visit the new contact is added too.
- Type *Company, Person* to add a new person to a company that is already there: **Create contact “Person” in Company**.
- A new project takes the address of the customer; change it later on the project.
- The delivery trip, production plan, production order and dispatch job have the same **Create** for the customer and the project.

## New customer on one page: contacts, projects, terms (Dec 2026) 🧾
Keywords: new customer, add customer, create customer, contact person, add contact, related contacts, add project while creating customer, project in customer form, payment terms, credit limit, tags, job position, emirate, zip, address, notes, smart buttons, customer form, odoo contact

**CRM › Customers › New** (or *Add a customer* on Home) is one page, like a contact in Odoo. Fill what you know and press **Save customer** once: the customer, the contact people and the projects are saved together.
- Top: logo, **name** (type 3 letters to find the company), company (only when the customer is a person), email, phone. Left: address (street, city, emirate, ZIP, country) and TRN. Right: job position, website, **Tags** (Enter adds a tag).
- Tab **Contacts**: **+ Add Related Contacts** opens the window *Create Related Contacts*. Choose **Contact** (a person: name, job position, email, phone), **Invoice**, **Delivery** or **Other** (each with its own address; the name can stay empty). **Save & Close**, **Save & New** for the next one, or **Discard**. Click a card to change or **Remove** it. On the customer's page **Contacts › Add** does the same and saves at once.
- The **Invoice** contact fills the invoice address of new quotations, prints on invoices and gets them when you click Send. The **Delivery** contact shows under the customer and prints as *Deliver to* when the quotation has no project.
- Tab **Projects**: **+ Add Project**: name, location, contact person, phone, Google Maps link, consultant, notes, drawings. An empty location takes the address of the customer. Choosing a contact person fills the phone.
- Tab **Sales & Purchase**: salesperson, **payment terms** (they fill every new quotation), priority, reference (code), short name. Tab **Accounting**: credit limit (office) and what is invoiced. Tab **Notes**.
- The buttons on top (**Opportunities, Sales, Visits**) save the customer and go straight to a new opportunity, quotation or visit.
- **Edit** opens the same page; contacts and projects can be added there too. After 24 hours a salesman can still add people and projects and fill empty fields; other changes need *Ask to edit*.

## The salesman's practice guide (Dec 2026) 🤝
Keywords: guide for salesman, practice, training, test the system, how to start, learn, noman, sanoob, new customer to confirmed order, remove practice data

A salesman sees **Try it once: New customer to confirmed order** on Home and on the Dashboard, and under **Guide**. 12 steps on the real screens: new customer, contact, project, save, log a visit, quotation, send, confirm, pipeline. The red ring shows where to click, or press **Do it for me**. **Remove practice data** at the end deletes everything that was made. Administrators can start it from the Guide button too.

## Contact tree and demo data (Dec 2026) 🌳
Keywords: tree, contact tree, tree view, see salesman contacts, noman contacts, sanoob contacts, contact list as a tree, hierarchy, demo, demo data, add demo data, remove demo data, practice data, test data, example contacts

**CRM › Contact Tree**: company → salesman → Customers / Leads → contact → projects, quotations, files, contact people and the last visits.
- It reads from top to bottom: the company, the salesmen, then the customers and leads of the chosen salesman. **Click a salesman** to see his contacts; click the company to see everyone. *Office* holds the contacts without a salesman.
- **Click a contact** to open its branch under it: projects with their quotations and files, other quotations, people (a phone number starts a call) and the last visits. Click any line to open it, or **Open customer** / **Open opportunity** for the full page. One contact is open at a time.
- **Search** (name, project, phone, order number) looks in all salesmen.
- **Add demo data** (top right): four months of practice work for the whole system, marked *(Demo)*: customers, leads, projects with drawings and proposals, quotations, confirmed and delivered orders, invoices, visits, one sleeping and one floating customer, and two requests to approve, plus the purchases, production and deliveries behind them. It has its own items and store, so real stock does not change; totals and reports count it until it is removed. The phone numbers and emails are not real.
- **Remove demo data** takes all of it away, also what was made on demo customers for practice. If real stock was moved for a demo order, or a real record uses a demo item, the message says which one: undo that first.

## Time Clock, live route and the AMBS Sales app (Dec 2026) ⏱️
Keywords: time clock, check in, check out, clock in, clock out, timer, late, late check in, 08:45, end shift, start shift, break, day log, attachments, attach photo, live route, route map, where is noman, where is sanoob, timesheet, hours, overtime, correct hours, forgot to check out, day off, time off, message to salesman, apk, android app, phone app, sales app, install app, notification

**Time Clock** (salesman: under Overview; owner: first page of Sales CRM; administrator: under Sales).

**The salesman**
- The big ring shows the time of today, the bars show the last 7 days: tap a bar to see that day.
- **Check in**: the place is saved (location must be on) and the timer runs from 00:00:00. The work day starts at **08:45 UAE time**; a later check-in is *late*, AMBS warns him and asks why. Sundays and approved days off are never late.
- **Start break / End break**: breaks are not counted in the hours.
- **Day log**: write what happened and *Attach photo or file* (pictures or PDF, up to 6 MB each). Visits appear in the log by themselves.
- **End shift**: the timer and the route stop. If he forgets, the shift closes at 18:00 of that day when he checks in next, and it is marked *forgot*.
- **Correct my hours** and **Ask for a day off** go to the owner.

**The owner**
- *Today*: who checked in, who is late, not checked in, did not end the shift, day off. Click a number to see only these people; the paper plane next to it opens a message: the people of that group are already chosen, tap a name to add or remove somebody, or **Everyone**.
- *Map*: the route of each salesman with the place and time of check in and end of shift. Today it refreshes by itself every 15 seconds. Click a name for his whole day: route, visits, notes and files.
- *Timesheets*: hours per day and week, late days, Export to Excel. *Requests*: approve or deny corrections and days off.
- The work hours are set in **Sales Control › Time limits**.

**Who sees it**: a salesman sees only his own hours and route. The owner and the administrators see everybody. Office staff see none of it. Routes are kept for 90 days.

**AMBS Sales app (Android)**: the same system as an app. Only the app can follow the route while the phone is locked. It reminds at 08:35 and 08:45 and shows notifications (a message, an answered request). Choose *Allow all the time* for Location. In a normal phone browser the route is only followed while AMBS is open on the screen.

## Daily visits, check in and check out (Dec 2026) 📍
Keywords: visit, visits, daily visit, log a visit, plan a visit, daily potential, potential, check in, check-in, check out, check-out, checkin, checkout, attendance, location, gps, map, arrived, postpone visit, cancel visit, reason, where is the salesman, hours worked

**CRM › Daily Visits** (salesman). The week is on top: tap a day to see its visits (the number under a day is how many). Below: visits not closed yet, the visits of the day, the next visits, *Good to visit* (customers without contact for a long time) and past visits.
- **Check in** at the start of the day and **End shift** at the end (see *Time Clock*). **Log a visit** (also on the customer, the project and the opportunity): one form. Choose the customer (or an opportunity), the **contact** you met and the **project**, tap the **result** (*Wants a quotation, Interested, Follow up later, Nobody there, Not interested*) and save: the visit is done. The note is optional. *Wants a quotation* opens the quotation after you save; *Follow up later* and *Nobody there* fill the next activity. **Not there yet?** Leave the result empty: the visit is saved for today, and after it you click **Visit done** in Daily Visits and tap the result. Choose a **later day** to plan a visit instead. The potential (HIGH, MED, LOW), the value and the next activity are optional. *Potential today* adds the values up.
- A planned visit: **I am here** at the customer, then **Visit done** with the result. **Postpone** or **Cancel** always needs a written reason.
- The place is saved at check in (location is required), at a visit and at the end of the shift, and the route in between. Nothing is saved before check in or after End shift. A visit without location still works and shows *no location*.
- The owner and administrators do not check in or log visits: **CRM › Visits & check-ins** shows each salesman's day: in, out, hours, visits done, places on a map, results and reasons (tabs Visits, Check in & out, Timesheets, Requests).

## Visits & check-ins, project contact, assign a project, Sales orders for Operations (Dec 2026) 🔗
Keywords: visits and check-ins, team day, owner check in, owner visits, where is time clock, where are daily visits, job position, project contact person, contact person of the project, assign project, give project, share project, give customer, move customer, sales orders, so, lpo, po, utrkash, operations orders, confirmed orders

- **The owner does not check in or log visits.** His menu has **CRM › Visits & check-ins**: tabs **Visits** (every salesman's day, with his check-in time), **Check in & out** (who is at work, late, the places and the route), **Timesheets** and **Requests**. On the phone it is the **Team day** tab.
- **Salesmen** find **Daily Visits** and **Time Clock** inside the **CRM** folder. Check in is also on their Dashboard.
- **Project contact person**: **Contact person name** and **Job position** are two boxes (like a contact of the customer), then the phone and the personal number. A known name fills the job and numbers; a new one is added to the customer's contacts.
- **A customer stays with the salesman who added it.** He cannot give it to anybody; only the owner or the office can move it. He **can assign a project** to another salesman: **Assign to** in New project or on the project line of the customer form, or **Assign** on the project page. Both then see the project, its drawings and quotations.
- **Sales orders for Operations**: when a salesman confirms a quotation it becomes a sales order. Utrkash sees it at once in **Overview › Sales orders** (and under Deliveries › Waiting for a driver): customer, project and address, the customer's **PO / LPO**, salesman, items without prices, drawings. **Assign driver** makes the trip, **Track** follows it on the map.

## Products quoted: how much each salesman quoted (Dec 2026) 🧮
Keywords: products quoted, how much quoted, quantity quoted, safety nets quoted, nets per salesman, quoted this month, colour report, color report, red yellow blue, sanoob noman quoted, product report, quantity per salesman

**CRM › Forecast & Reports › Products quoted** (owner). Choose the dates (From / To, or **This month** / **Last month**), the **Product group** (for example *Safety net*) and the **Colour** (Red, Yellow, Blue …). The table shows per salesman how many of it were on his quotations, split by colour, with the number of quotations, how many became an order (**Won**) and the value. **Per item** shows each net size. Click any number to see the quotations behind it. A quotation counts on its quotation date, won, lost or still open; a request without a price is not counted. The colour comes from the item's Color field or the colour word in its name.

## Choose an existing customer from Create Customer (Dec 2026) ✅
Keywords: create customer, customer already exists, already in ambs, choose customer, choose existing, existing customer, duplicate customer, create and edit

On a quotation, **Customer › Create and edit…** opens the Create Customer window. While you type the name, **Already in AMBS** lists the customers that exist. Each has **Choose** and **Open**: **Choose** puts that customer on the quotation and closes the window (nothing new is made); **Open** shows the customer's page. In the normal *New customer* form there is only **Open**.

## The delivery note in the company format (Dec 2026) 🚚
Keywords: delivery note, delivery note pdf, delivery note format, dn, received date, store keeper signature, customer signature, contact number, shipping date, customer reference

The **delivery note** (Delivery page, trip, Print) is printed like the company's own: the logo and our name, address, Tel and TRN on top; **Customer Address** (name, address, phone, VAT/TRN) and **Delivery Address** (the project and its site contact); **Delivery Note No** in red; **Order**, **Shipping Date**, **Customer Reference** (the customer's PO) and the driver; **PRODUCT · DELIVERED** between two thick lines; remarks, lots and what is still to come; then **Received Date, Name, Signature, Contact Number**, left empty for the customer's store keeper to fill by hand. The address, phone and TRN come from Settings › Companies; the tagline of Document layout prints as an extra address line (for example the Operation office).

## New project window like Create Customer (Dec 2026) 🏗️
Keywords: new project, add project, create project, edit project, project form, project window, delivery address, google maps, contact person, consultant, drawings

**New project** (and Edit project) looks like the Create Customer window, as in Odoo: the **project name** in large letters on top, under it the **delivery address**, the **Google Maps link** and the customer; then two columns, **Contact person / Job position** and **Phone / Personal number**; then tabs: **Other Info** (Consultant, Assign to), **Notes** and **Drawings** (new projects only). The name and the delivery address are required; everything else can wait.

## Quotation lines: description, photo, red words, FOC (Dec 2026) 🖼️
Keywords: long description, line description, description on the paper, product photo, picture on quotation, photo on a line, upload photo, red words, red text, highlight, foc, free of charge, free item, product code

On a quotation, under each product line:
- **Description**: a box with the text that prints under the product name on the paper. It is filled with the product's Sales Description (or dimensions if empty) when you choose the product; change it for this quotation as you like. Put a word between stars, like *UV protected*, to print it in **red**.
- **Photo**: choosing an item with a picture turns Photo on. Replace or remove it for this quotation only. Drag **Picture height**, choose left, right, above or below the text, or use **Auto size** to restore automatic sizing. **Format default** restores the original placement. New product lines start with the height of the previous enabled photo in this quotation. You can resize each one independently.
- Expand **Product details & extra pictures** to add a customer explanation and up to three more pictures. **Print product details** includes them after the quotation. Click an extra thumbnail to remove it.
- **FOC**: tick it for a free line. The unit price still shows on the paper, the total says **FOC**, and the line is not counted in the total (or in the invoice).
The product **code** prints in bold before the name.

## The quotation paper in the AM format (Dec 2026) 🧾
Keywords: quotation pdf, quotation format, quotation paper, am format, stamp, signature, company stamp, logo, print quotation, quotation layout, rev, revision, foc, amount in words, terms and conditions

Every **quotation** (PDF, Preview, the paper beside the form, Send) is printed like the company's own quotations: the AM logo top left and the product group top right (for example SAFETY NET), **COMPANY ADDRESS** (company, address, TEL. with the salesman's DIRECT phone, QUOTE number with REV1, REV2 … after it was sent, the date) and **QUOTATION ADDRESSED TO** (M/S. customer, LOCATION. project, TO contact, Tel., E-MAIL). Then one boxed table **Item / Description / UOM / QTY. / UNIT PRICE / TOTAL PRICE**; a line with price 0 shows **FOC**. Sections and notes added with *More › Add Section / Add Note* print inside the table (for example the System Specs.). Under it **Sub Total, VAT 5%, Total (AED)** with the amount in words, then **TERMS, AND CONDITIONS** (payment terms, delivery date, validity, location, pricing, 3rd party, scope, notes) with the **stamp and signature**, and the thank-you footer.
- The logo, **Stamp** and **Signature** are uploaded once by an administrator in **Settings › General Settings › Configure Document Layout**. Without them the paper is printed without them.
- The footer line "Should you have any enquiries…" uses the **Footer** text of Document layout; when it is empty it names the salesman and his phone (Employees).
- **Sales orders** keep their own paper (with deliveries and signatures).

## The Dashboard: one clear order (Dec 2026) 🧭
Keywords: dashboard, home page, overview, cards, sorted, layout, sold this month, quotations waiting, needs your attention, deliveries, trucks, sales targets, sales today, who worked today, what happened last

The **Dashboard** reads from top to bottom: a greeting line with the quick buttons, **four numbers**, then sections, each a row of two cards of the same height:
- **Today**: *Needs your attention* (urgent first, *Show more* for the rest) and *Deliveries* (deliveries of the last 7 days, then the trucks out and waiting).
- **Sales** (owner): *Sales targets* of the month and *Sales today* (check-ins and visits of each salesman).
- **Team** (owner): *Who worked today* and *What happened last*. Other users see **Stock** (latest stock movements) instead.
The owner's four numbers are AED sold this month (without VAT), quotations waiting for an answer, orders waiting for a driver and trucks on the road. Click a number or a line to open it.

## Settings like Odoo, and the quotation beside its paper (Dec 2026) ⚙️
Keywords: settings, odoo settings, general settings, company settings, settings search, save settings, discard, purchase approval, document layout, users, import, split screen, half half, quotation and pdf side by side, see the pdf, back and save, quotation paper

**Settings** (`#/settings`) now looks like Odoo: **Save** and **Discard** and a **search box** on top, the apps on the left (**General Settings**, **CRM**, **Purchase**, **Data**; other users see only General Settings) and grey bands with the settings in two columns. Type in the search box to keep only the settings with that word. Company name, phone, email, address and TRN and the purchase approval limit are typed right on the page and kept with **Save** on top; **Discard** puts them back. Every other setting has a green **→ link** that opens its page (Manage Users, Configure Document Layout, Manage Locations, Import …).

**A new quotation on a computer** opens in **two halves**: the form to fill on the left and the live quotation paper (PDF) on the right, without the menu. On top is one slim bar: **Back** (leave without saving) and **Save** on the left, **Send**, **Confirm**, **Preview** and the steps (Quotation, Quotation Sent, Sales Order) small in the middle. The form and the paper are the same size and as tall as the screen; each scrolls by itself. After Save the normal screen with the menu comes back. On a phone the quotation opens as before.

## Pipeline, quotation colours, shared projects (Dec 2026) 📊
Keywords: pipeline, crm, kanban, pipeline of each salesman, employees pipeline, all teams, assign salesperson, board, drag, drag and drop, pull card, move card, stage, stages, new, qualified, proposition, won, clock, activity, activities, stars, priority, expected revenue, ask salesman, question to salesman, forecast, chance, probability, opportunity, old quotation, quotation warning, one week, 7 days, turn off quotation, assign, share project, shared project, ask for a project, quote project of other salesman, postpone, cancel project

**CRM › Pipeline** (`#/pipeline`) works like Odoo CRM: one card per opportunity, in four columns (the owner can add more in **CRM Configuration › Stages**): **New** (10% chance), **Qualified** (30%), **Proposition** (60%, they have our quotation) and **Won** (this month). On top of each column is the total expected revenue.
- **New** (or **+** on a column) opens a small card in the column: customer, opportunity, email, phone, expected revenue, stars. **Add** saves it, **Edit** saves it and opens the full page.
- **Pull a card** (drag and drop) to another column. On a phone hold the card for a moment first. Escape puts it back.
- The card also moves **by itself**: to Proposition when a quotation is made for it, and to Won when the order is confirmed. Pulling a quotation to Won confirms the order and shows the **Deal won!** card (it goes away by itself; a click closes it).
- **Won cards can be moved back** to any column. An opportunity moves at once. A confirmed order asks once, then it is a quotation again and its planned trips are cancelled. It stays in Won when something is already delivered, a truck is on the way, or an invoice is confirmed.
- The **clock** on a card is the next activity: **green** planned, **orange** today, **red** late, **grey** nothing planned. Click it to plan one. The coloured bar on top of a column counts them. The **stars** are the priority.
- **Click a card** to open the opportunity (see *Leads: possible customers and follow-ups*). A quotation made without an opportunity is a card too and opens the quotation.
- The buttons at the top right change the view: **cards, list, forecast** (one column per month of the expected closing; pull a card to another month). Next to the search you filter by activity, stars, question or **Lost**.
- **See the pipeline of one salesman** (owner and administrators): click **All Teams** at the top left of the Pipeline. It lists every team and every salesperson with how many opportunities are open and their value. Click a name to see only those cards; click **All Teams** to see everything again. The owner also finds **Manage Teams** there. A new opportunity made while one salesperson is chosen belongs to that person.
- **Give a card to another salesman** (owner and administrators): click the round face at the bottom right of the card and choose the person. The team is written beside it.
- **Ask** (owner, administrator), on the page of the opportunity or quotation: a question to the salesman. He gets a notification and answers on the same page. Only he, the owner and the administrators see it.
- **Quotation warning**: a quotation with no update for **7 days** warns the salesman: change it, log a note, or **turn it off** with the reason.
- **Assign** (on the project's page) shares the project with the other salesman. Both see its drawings, quotations and orders. The customer's other projects stay private.
- **Ask for a project** (Customers or Permissions): tap **who you ask** (the other salesman), write the customer, the project and why, then **Send request**. Only that person and the owner get it. They open **Permissions**, choose which of their projects it is and tap **Approve** (or **Deny**); then you both see the project and you get a notification.
- **Postpone or cancel** a customer, opportunity or project: the reason is required and the owner reads it. **Make active again** brings it back.

## Marketing: email to many contacts (Dec 2026) 📣
Keywords: marketing, campaign, bulk email, mass email, newsletter, ads, advertisement, gmail, outlook, bcc, send email to all, check emails, wrong email, unsubscribe, no marketing

**CRM › Marketing** (only the super admin, Moaath): 1. choose who gets it (customers, leads, priority, interest), 2. write the subject and message, 3. open it in **Gmail**, **Outlook** or the **Email app** and press Send there. AMBS prepares the email; your own mailbox sends it.
- The addresses go in **BCC**, 40 in each email, so nobody sees the others.
- **Check all emails** tests every address and lists the wrong ones.
- *Does not want marketing emails* (contact → Change) leaves a contact out. A salesman writes only to his own contacts.

## Leads: possible customers and follow-ups (Dec 2026) 🎯
Keywords: opportunity, opportunities, leads, lead, add a lead, new lead, create a lead, how do I add a lead, new opportunity, sales lead, crm, prospect, prospects, possible customer, potential customer, follow up, follow-up, call back, activity, schedule activity, mark done, log note, send message, visit, sales visit, won, lost, restore, reopen, عميل محتمل, متابعة, زيارة

A lead is now called an **opportunity** and lives on **CRM › Pipeline** (`#/pipeline`).
- **Add one**: click **New** on the Pipeline, type the customer, the opportunity (e.g. *Safety nets for Tower B*) and the expected revenue, then **Add**.
- **The page of an opportunity**: click its card. Type on the page: title, expected revenue, customer, contact, email, phone, salesperson, expected closing, stars, tags, notes. **Every box saves by itself** (✓ Saved).
- **Stages** are at the top right: New, Qualified, Proposition, Won. Click one to move it.
- **New Quotation** opens a quotation with the customer filled in. A company that is not a customer yet becomes one when the quotation is saved. The opportunity moves to Proposition, and it is **Won** when the order is confirmed. The box **Quotation** on the page opens it.
- **Won** marks it as won without a quotation. **Lost** asks for the reason (not interested, price too high, chose another supplier, no project now, no answer, other). **Restore** brings a lost one back; find them with the filter **Lost** on the Pipeline.
- **The column on the right** keeps everything that happened: **Send message** (WhatsApp or email), **Log note**, and **Activity** (call, meeting, email or to do, with a date). **Mark done** asks what happened and plans the next one. Late activities show as a red number on the **Pipeline** menu and on the Dashboard.
- **Meetings** (the box on top) lists the visits and plans a new one.
- ⚙ Actions: log a visit, postpone or cancel, move to another salesman (administrators), delete (administrators).
- The owner sees and can change everything, and can **Ask** the salesman.

## Project page: drawings and proposals (Dec 2026) 📁
Keywords: project drawings, project files, proposal, proposals, proposal sent, upload proposal, add proposal, upload drawings, project details, project page, what did we send, old offer, project notes, remember, customer project

Everything about a customer's project is on one page: **CRM › Customers** → open the customer → click the project under **Projects**.
- **Details**: address and map, contact person and phone, **Consultant** and **Notes** (change them with **Edit project**).
- **Project drawings**: **Add drawings** uploads the project's drawings (PDF or picture, up to 6 MB each, with an optional note). They can also be attached while creating the project. Drawings attached to a request of this project are listed here too.
- **Proposals sent**: **Add proposal** uploads a proposal file that was sent to the customer, with the date it was sent and a note (e.g. the price offered). Save Word or Excel files as PDF first. Every **quotation sent from AMBS** for this project is listed here by itself: revision, date, value and the customer's answer.
- **Requests, quotations and orders** and **Deliveries** of the project are below.
- **Open** shows a file in a new tab; **Remove** takes it off the project. The customer's list of projects shows how many drawings and proposals each one has.
- A salesman sees only the projects of his own customers; the owner sees all of them and can open the files but not change them.

## The customer box and the opportunity page (Dec 2026)

- **Customer box** (pipeline card, opportunity, quotation, company of a person): type a few letters and choose. **Create “name”** adds a customer with only that name. **Create and edit…** opens the full customer form in a window on top of the page; Save puts the customer in the box. **Search more…** lists all customers with email, phone, activities and sales, with **Create New**. The arrow → opens the chosen customer. On a new pipeline card the opportunity's name, email and phone fill themselves.
- **Opportunity page**: smart buttons **Meeting**, **Quotations** and **Similar Leads** (same customer, email or phone), the time spent in each stage, an editable **Probability** (it counts in the forecast while the card stays in that column), and “Stage changed: New → Qualified” in the messages.

## Customer request → quotation → customer's PO (Dec 2026) 📨
Keywords: customer request, drawing, drawings, upload drawing, attach drawing, quantity from drawing, materials only, without price, no price, price optional, consultant, consulter, request for quotation, rfq, enquiry, inquiry, quotation, quote, send quotation, revision, rev 1, price too high, lower price, negotiate, customer accepted, customer declined, cancel quotation, lost, customer po, purchase order from customer, lpo, expiration, payment terms, catalog, طلب عرض سعر, عرض سعر, تخفيض السعر

The quotation works like in Odoo. It is **one document with one number** (SO-…) and three statuses at the top right: **Quotation → Quotation Sent → Sales Order**.
1. **Make it**: **New Quotation** on an opportunity, or **New** on Quotations & Orders (see *Create a sales order*).
2. **Send**: a window opens with **To**, **Cc**, **Subject**, the message and the PDF. **Send** opens Gmail, Outlook or the email program with everything written; **WhatsApp** opens the chat. The PDF is saved on the device: attach it there. The message stays in the column on the right of the quotation. Every paper has the AMBS format (red and yellow). An administrator changes the logo, colours, text, address, tagline and footer under ⚙ **Actions → Document layout** on a quotation, or in **Settings → Company profile → Document layout**; it counts for all documents. Salesmen do not change it. The PDF says **QUOTATION** with the revision, the expiration date and the payment terms. AMBS keeps exactly what was sent. **Preview** shows the PDF first.
3. **The customer answers**:
   - **Wants another price or quantity** → change it on the same page and click **Send** again. That is the next revision (**Rev 1**, Rev 2 …).
   - **Accepts** → click **Confirm**: one click. Type the **Customer PO** number and date on the order when you have them. The quotation becomes a Sales Order, its opportunity is **Won**, and AMBS plans what is missing.
   - **Says no** → click **Cancel** and choose the reason. **Set to Quotation** opens it again if they come back.
4. **The column on the right** lists every step: each revision sent with its total, notes, activities, the PO, or why it was lost. **Send message**, **Log note** and **Activity** work here too.

- **No prices yet?** Save it anyway and add the prices later. Before Send or Confirm every line needs a price, or tick **Materials only** under **Other Info**: then the PDF shows only code, description and quantity.
- **Drawings** (tab on the quotation): PDF or pictures, up to 6 MB each. With drawings you can save before the products are known. AutoCAD (DWG) files must be exported as PDF first.
- **Consultant**: the form **New project** (on the customer) has an optional **Consultant name**; it shows on the project.
- **Confirm** also works on a quotation that was never sent (e.g. a regular customer sends a PO without asking for a price).
- Tabs of Quotations & Orders: **All, Quotations, Sales Orders, To Invoice, Late**. The Dashboard shows requests waiting for a price, quotations to send and quotations waiting for the customer.
- Quotations count as expected orders in Purchase Planning (see *Quotations as expected orders and Purchase Planning*).

## Create a sales order
Keywords: new sales order, add sales order, record customer order, create order for customer, make a quotation, new quotation, how to make a quotation, save quotation, discard, add a product, catalog, PO from customer, طلبية جديدة, اضافة طلب

1. Open **Quotations & Orders** (`#/sales`) and click **New** (or **New Quotation** on an opportunity). The page is the quotation itself: type on it.
2. Choose the **Customer** and the **Project** (where it is delivered). A new customer? Type the name and click **Create “…”** in the list, then the phone.
3. Choose the product (the next empty line appears by itself; on a phone click **Add Line**), choose each **option** (Colour, Finish, Support…) and type the quantity. The **unit price** fills itself (sales price + option extras). **Catalog** shows the products as pictures with + and −. Under **More**, **Add Section** and **Add Note** put a title or a text between the lines, and the dots in front of a line move it. **Tax Excl. / Tax Incl.** switches the amounts of the lines.
4. The untaxed amount, VAT 5% and the total add up at the bottom. Terms or a note for the customer go in the box on the left.
5. Optional: **Expiration** (30 days by itself) and **Payment terms** at the top; under **Other Info** the **Salesperson**, delivery date, **Expected month**, customer reference and invoice address.
6. **Save**. You cannot lose it: it also saves with every button of the page and when you leave the page. What cannot be saved yet (no customer, no product) waits on the list as **Not saved yet** → **Continue**. **Discard** undoes the changes.

When the customer accepts, click **Confirm**: AMBS checks free stock and makes draft production orders and purchase requests for what is missing (see *Confirm a sales order*). A confirmed order appears automatically in **Deliveries → Waiting for a driver**.

## Deliver a sales order (full or partial)
Keywords: deliver sales order, ship order, send to customer, partial delivery, give customer, deduct stock, delivery note, تسليم طلبية, تسليم جزئي, شحن للزبون

**Normal way — with a driver:** confirm the order → **Deliveries → Waiting for a driver → Assign driver** → on the trip **Start trip** → **Delivered**. Delivered takes the outstanding quantities out of the chosen store and the order becomes **Delivered**. See "Assign a driver to an order" and "Start a trip and mark it delivered".

**Without a driver / part of the order now:** open the order → **⚙ Actions → Partial delivery**:
1. Choose **Ship from (custody location)**: the store the goods leave from. **Available at source** shows the stock there for each line.
2. Enter **Delivery note / reference** (required and new for this order).
3. For each line, enter the quantity delivered now (up to the outstanding quantity). Leave 0 for lines not shipped yet.
4. Delivering less than is open shows **No backorder**: tick it to close the rest instead of keeping it to deliver later.
5. Click **Confirm Delivery**.

The stock is deducted from that location immediately and a **Sales delivery** movement appears in **Inventory**. The order becomes **Partially delivered** or **Delivered**.

Errors:
- "Insufficient stock for … at …": receive or transfer stock to that location first.
- "Delivery exceeds the outstanding quantity for …"
- "This order already has a delivery with that reference."
- "Confirm this order before delivering."

## Sales order statuses
Keywords: sales order status, draft, confirmed, partially delivered, delivered, cancelled, cancel sales order, حالة الطلبية

- **Quotation / Quotation Sent** (not confirmed yet): type on the page to change it. **Send**, **Confirm** (one click), **Preview**. **Paper**, on the right (under the form on a phone), shows the real PDF the customer will get; it changes while you type, before you save. Click the paper to open it large (zoom, bigger, read it). **Messages** next to it shows the messages and notes. ⚙ Actions → **Download PDF**, **Duplicate**, **Cancel quotation** (asks the reason), **Delete**. The quotation date is under **Other Info**.
- **Confirmed**: ready to ship — it is in **Deliveries → Waiting for a driver**. The status is **Sales Order**. **Assign driver**, **Create invoice**, **Cancel**; you can type on it until the first delivery and while it has no invoice; ⚙ Actions → **Partial delivery**, **Packing list**, **Delivery note**, **Remove / replace parts**, **Delete** (no deliveries yet).
- **Partially delivered**: some quantity shipped. Assign a driver or use **Partial delivery** for the rest, or click **Close the rest (no backorder)**. It can no longer be edited, cancelled or deleted.
- **Delivered**: everything shipped (or the rest closed with no backorder).
- **Cancelled**: only possible while nothing is delivered and no invoice is confirmed. A quotation the customer declined is Cancelled with the reason (lost). **Set to Quotation** brings it back.

The order page shows each line's ordered, delivered and outstanding quantities, total stock on hand, prices and the delivery history; **PDF** is under **⚙ Actions**. The sales order PDF has the customer, delivery site, dates and status at the top, every line with its **Code** and **Description**, ordered / delivered / outstanding quantities and prices, the order total, a **Deliveries** section (date, trip, store, driver and the items delivered) and signature lines.

## Example: receive 20 safety nets and deliver 13 to a customer
Keywords: receive 20 give 13, part of stock to customer, split stock, sell some nets, deliver some, جزء من الكمية, استلمت وبدي اعطي

1. **Receive the 20**: on **Purchasing** (`#/purchase`) click **New** for the safety net with quantity 20, open it → **Mark ordered**, then **Receive** when it arrives. Stock = 20 at your custody location.
2. **Record the customer's order**: on **Quotations & Orders** (`#/sales`) click **New**, choose the customer, add the safety net with quantity 13 and click **Confirm**.
3. **Deliver**: **Assign driver** → trip **Start trip** → **Delivered** (or ⚙ Actions → **Partial delivery** with 13). Stock = 7.

You can also deliver 8 now and 5 later; the order shows **Partially delivered** until all 13 are shipped.

## Create a dispatch job 🚚
Keywords: dispatch, delivery, packing, ship, send to customer, DSP, job, شحن, تسليم, توصيل

1. Open **Packing & Dispatch** (`#/dispatch`) and click **New**.
2. Fill **Reference / project** (required) and choose the **Source custody location** where the goods leave from.
3. Choose the **Customer** and the **Customer delivery site**. The customer must have at least one active location in its record.
4. Choose the **Fulfilment**: **Pack from parts** or **Finished stock** (see the next section).
5. Optionally tick **Keep delivered stock tracked at customer site**.
6. In **Item to dispatch**, choose a **product, part (or variant) or raw material**. For a product, **Requested quantity** fills with the product's Quantity; a single **Parts to pack** table appears under it with one row per part: **Standard** (from the Product BOM), an editable **Adjusted** quantity (zero is allowed; a changed row turns light yellow), the size / colour pick when the part has variants, and **Available at source** (a red *Short* tag when the store doesn't have enough). A part or raw material ships as it is, straight from stock — the **Fulfilment** field is hidden for it.
7. Review the panel: road distance from the source location, destination with its 📍 map link, plus **From stock** availability for *Finished stock* (for *Pack from parts* the parts table above already shows availability).
8. Click **Save Job**. The job is **Open**, with a number starting **DSP-**, and appears in **Deliveries → Waiting for a driver**.
9. Open it → **Print packing list** for the store team, then **Assign driver**.

Each job holds one item, and appears in **Deliveries → Waiting for a driver**. Errors include "Enter a dispatch reference.", "Select a delivery site belonging to this customer." and "Save the Product BOM for … first."

## The Packing & Dispatch page
Keywords: dispatch list, jobs list, dispatch timeline, packing page

The page shows four numbers (open jobs, jobs without a driver, partly delivered, delivered this month), then **Dispatch jobs** as a timeline grouped by the day each job was created. Each job is one card, coloured by status: blue *open*, orange *partly delivered*, green *delivered*, grey *cancelled*. A card shows the job no. and reference, source store → customer · site (📍), the item with its photo and how it ships, the quantity, a progress bar with *delivered / left*, and the trip and driver (or *No driver yet*). Buttons on the card: **Assign driver**, **Packing list** and **Open**. Search by job no., reference, customer or item, or filter by status.

## Fulfilment: Pack from parts vs Finished stock
Keywords: fulfilment, pack from parts, finished stock, kit, deduct parts, تجهيز

The **Fulfilment** choice on a dispatch job decides which stock is deducted when you confirm a delivery:

- **Pack from parts** (default): deducts the exact part and variant SKUs from the product's BOM (with your adjusted quantities) at the source location. Partial deliveries take a proportional share of each part. Use this when products are packed as kits of nets, aluminium rounds and accessories.
- **Finished stock**: deducts complete product units from the product's own stock at the source. You can use it only if the standard BOM quantities are kept and no variants are chosen. Otherwise: "Pack from component stock when variants or job-specific quantities are selected."

Finished product stock exists only if you added it through **Correct a quantity**, **Count stock** or **Move stock**. See "How do I get finished product stock?".

## Track delivered stock at the customer site
Keywords: track at customer site, consignment, customer custody, delivered stock tracking, مخزون الموقع

When **Keep delivered stock tracked at customer site** is ticked on a dispatch job, each delivery **moves** the stock from the source location to the customer delivery site instead of removing it from the books. The stock stays visible as a balance at "Customer / Site".

Requirements:
- The customer delivery site must be a stock custody location. Edit the customer and tick **Use as AMBS stock custody location** on that site. Otherwise: "Enable stock custody on this customer site before tracking delivered stock there."
- The source and the site must differ: "Choose different source and customer-site custody locations."

When the box is not ticked, delivered stock leaves AMBS stock completely ("Delivered out").

## Record a delivery (confirm dispatch)
Keywords: confirm delivery, deliver, delivery note, partial delivery, record delivery, تأكيد التسليم

Normally the job is delivered by its trip (**Start trip → Delivered**). To post a delivery by hand (e.g. part of the quantity, or collected by the customer):
1. Open the job on **Packing & Dispatch** (`#/dispatch`) → **⚙ Actions → Partial delivery**.
2. Enter **Quantity delivered (outstanding N)**, a whole number up to the outstanding quantity.
3. Enter **Delivery note / reference** (required, and new for this job).
4. Check the **Stock posting preview**: Exact SKU, To deduct, Available at source, and Customer site after if tracked.
5. Click **Confirm Delivery**.

A "Customer delivery" event is posted. The job becomes **Partially delivered** or **Delivered**.

Errors:
- "Insufficient stock for … at …" Receive, produce or transfer the stock first.
- "Delivery exceeds the outstanding quantity."
- "Enter a new delivery reference." The reference is empty or already used on this job.
- "This dispatch job is closed."
- "This delivery changed in another tab. Reopen it to review current quantities."

## Packing list (print for the truck)
Keywords: packing list, print packing list, PL number, loading list, delivery note, what goes on the truck, signatures, قائمة التعبئة

A packing list shows exactly what goes on the truck for one delivery.
1. Create the dispatch job (**Packing & Dispatch → New**): customer, delivery site, product and quantity. AMBS fills the parts from the product's BOM; adjust quantities if this job needs more or less.
2. **Deliveries → Waiting for a driver → Assign driver**. The trip gets a packing-list number **PL<year>-<month>-<nnn>**.
3. Open the dispatch job or the trip and click **Print packing list**. (On a sales order it is under **⚙ Actions → Packing list**.)

The PDF header has two columns. Left: **From** (always *AM Building Solutions*), **Location** (only an *Open in Google Maps* link to the store it leaves from — its name and address are not printed), **Customer**, **Contact number** (the project's contact person and phone; older customers without projects: their *Store Keeper* contact, first contact or phone) and **To Location** (the customer's project: its name and delivery address, with an *Open in Google Maps* link; an old delivery site from before projects is replaced by the customer's project when they have exactly one). Right: **Packing No**, **Reference**, **Date** and **Driver** (the driver's name only). Below the header: the product (with its photo) and quantity, then every part sorted by code with its **very large picture** (the code is a small line inside the picture box), item, quantity and unit, and signature lines for **Packed by**, **Driver** and **Received by (customer)**. Before a driver is assigned it still prints, with "Not assigned yet". After delivery it prints exactly what was delivered on that trip.

## Dispatch job statuses and cancelling
Keywords: dispatch status, open, partially delivered, delivered, cancelled, cancel job, إلغاء الشحنة

- **Open**: no deliveries yet. **Assign driver**, **Print packing list**, **Edit**; ⚙ Actions → **Partial delivery**, **Cancel job**, **PDF**, **Delete**.
- **Partially delivered**: some quantity delivered. **Edit** and **Delete** are gone ("Jobs with confirmed deliveries cannot be edited."). **Partial delivery** and **Cancel job** remain.
- **Delivered**: delivered quantity equals ordered quantity.
- **Cancelled**: **Cancel** → **Cancel remaining delivery** closes the outstanding balance. Confirmed deliveries and posted stock stay recorded.

The list shows Requested, Delivered and Outstanding. The job page shows the delivery site, map, saved packing configuration and delivery history (with **View stock posting**). "A job with deliveries cannot be deleted."

## How do I get finished product stock?
Keywords: product stock, finished goods, produce product, assemble product, make product stock, مخزون المنتج النهائي

Production orders manufacture **parts** only, and production plans never post stock. There is no "assemble product" transaction: an AMBS product is a kit. Sales orders deliver sets **as their parts** by themselves. For dispatch jobs you have two options:

1. **Usual way: dispatch from parts.** Keep the parts in stock (purchased, received or manufactured) and use **Pack from parts** on the dispatch job. The parts are deducted on delivery, and no product stock is needed.
2. **Hold finished products as stock.** Record them with **Inventory** → **Correct a quantity** (a positive quantity with a reason) or **Count stock**. Then use **Finished stock** fulfilment on dispatch.

Note that option 2 doesn't consume the parts automatically. If you assemble kits physically, also record negative adjustments for the parts used, so the part balances stay correct.

## End-to-end workflow: sell → plan → buy → make → deliver → invoice → get paid
Keywords: workflow, process, step by step, full cycle, how to start, دورة العمل

1. **Setup** (once): company profile, store (**Settings → Locations → Add Custody Location**), attributes, raw materials, work centers, vendors and subcontractors, customers with projects, drivers, parts and products with their BOMs. See *Get started*.
2. **Sell**: **Quotations & Orders → New** with the customer, project and the sets in each configuration → **Confirm**.
3. **Plan**: confirming makes draft production orders and draft purchase requests for what is missing (open the order → **Created by this order**). Replenishment adds drafts for items below their minimum.
4. **Buy**: check the purchase drafts → **Mark ordered** → **Receive** with the vendor's delivery note.
5. **Make**: **Release** the production orders → **Send materials** to subcontractors → **Start** / **Done** on the work steps → **Receive pieces**.
6. **Deliver**: **Deliveries → Assign driver** → send the trip request → print the packing list and delivery note → **Start trip** → **Mark as delivered** → attach the signed copy. Sets go out as their parts.
7. **Invoice**: on the order **Create invoice** → **Create Draft** → check → **Confirm** (INV/2026/00001).
8. **Get paid**: **Register payment**; bank and cheque show **In Payment** until you **Reconcile** → **Paid**.
9. **Control**: count with the count sheet, scrap losses, and review **Reports** (stock value, planned vs actual, cost, transport).

## Reports page and exports 📈
Keywords: reports, stock report, export, CSV, Excel, PDF, ledger export, تقرير, تصدير

**Reports** (`#/reports`) shows:
- **Stock status**: every item, custody location and physical balance.
- **Stock value**: on hand × average cost per item and place, and the total.
- **Production: planned vs actual**, **Production cost: BOM vs real** and **Work center efficiency** (see the Reports section above).
- **Reserved demand shortages**: reserved demand that stock does not cover.
- **Movement ledger**: all stock events.

Buttons at the top right (also **VAT return**: the FTA VAT 201 boxes for a period — see *Reverse-charge VAT and the VAT return*):
- **Stock PDF** downloads "AMBS_Stock_status.pdf" with the company header and logo.
- **Stock CSV** downloads "AMBS_stock.csv", which opens in Excel.
- **Ledger CSV** downloads "AMBS_ledger.csv" with one row per event line: Date, Event, SKU, Location, Quantity change, Unit, Related company, Related site, Processor, Processing site, Document, Reference, By.

Reports for chosen dates: the **Transport report** (Deliveries), a driver's trips (driver page), and the item and company reports by dates (their pages). Filter the CSV in Excel for anything else.

## Download PDF of a plan, order, purchase, delivery or movement
Keywords: pdf, download pdf, print, print order, print purchase, export record, طباعة, تحميل

Open the record and click **⚙ Actions → PDF** (plans: **Download PDF**). **Photos are printed only in the packing list** (for the driver). Every other PDF (sales order, purchase, production order / plan, stock movements, item and company reports, deliveries, Stock PDF) lists items by **Code** and name only, in standard wording: Opening balance / Received / Issued / Closing balance, Transaction, Stock, Period summary, Monthly summary. The company logo from Settings is printed in the header. Available for production plans and orders, purchases, sales orders, dispatch jobs, stock movements and drivers. Dispatch jobs and trips also have **Print packing list** at the top. The PDF opens in a new tab and is saved to **Downloads**.

## Stock alerts and warnings ⚠️
Keywords: alerts, warnings, low stock, reorder, shortage alert, safety stock alert, تنبيه

The app raises two kinds of alerts. They appear on the **Dashboard** (*Needs your attention*), in the **bell**, and as red numbers on the menu:

1. **Below the reorder minimum**: an item whose **forecast** (on hand + being made or bought − what open orders need) is below the **Reorder at (min)** of its reordering rule. It is listed on **Inventory → Replenishment** with the quantity **To order**; **Create drafts** makes the draft production orders and purchase requests (Auto rules do it by themselves once a day). Nothing is ordered until a person confirms the drafts.
2. **Reserved demand shortage**: at a given location, the material reserved by **Released** production orders and **Reserved** plans exceeds the physical balance there (Reports → **Reserved demand shortages**).

To clear them, confirm the drafts, receive stock, move it to the right location, or change the rule on the item's **Edit** form.

## Company profile settings (name, logo, operator)
Keywords: company profile, logo, company name, TRN, tax, operator name, user name, address, الشركة, الشعار

1. Open **Settings** (`#/settings`).
2. Click **Company profile**.
3. Edit **Company** (required), **Operator name** (required), **Address**, **Phone**, **Email**, **Tax registration** and **Image** (the logo).
4. Click **Save**.

The company name appears in the sidebar footer and PDF headers. Address, phone, email and TRN appear on PDFs and the tax invoice, and the logo is printed in the PDF header. On the website every save and movement records the **signed-in person**; **Operator name** (default "Store Keeper") is used only in the browser demo.

"Company and operator name are required." In the cloud workspace only an admin can save this form.

## Export a backup (JSON) 💾
Keywords: backup, export, save data, download data, copy data, move computer, نسخة احتياطية

1. Open **Settings** (`#/settings`).
2. In **Back up and restore**, click **Export Backup (JSON)**.
3. A file named **AMBS_Backup_YYYY-MM-DD.json** downloads. It contains all master data, operations, the stock ledger, settings, Product Calculator take-offs and the legacy archive.

Export regularly, especially in the **browser workspace**, where clearing browser data or changing computer loses everything. Keep the file safe, because it contains all company records, including images.

## Import a backup
Keywords: import, restore backup, load backup, upload JSON, merge data, استيراد, استرجاع

1. Open **Settings** (`#/settings`) and click **Import Backup**.
2. Choose an AMBS backup **.json** file (up to 100 MB).
3. **Preview Backup Import** lists how many records each collection contains ("Existing records are retained. A conflicting record stops the entire import.").
4. Click **Confirm Import**.

The import **merges**: new records are added and identical records are skipped. If the workspace was empty, the company settings come from the backup. Old-format backups (version 1) go into the **Legacy migration review**.

Errors:
- "Choose a valid AMBS JSON backup."
- "Backup exceeds 100 MB."
- "Conflicting record in … (id). Review the conflicting record before importing." The same record ID exists with different content, so nothing is imported.
- "The backup produces an invalid or negative stock balance."

In the cloud workspace, imports that change the legacy archive need an admin.

## Legacy migration review
Keywords: legacy, migration, old data, verify opening, classify, review required, البيانات القديمة

After importing an old-format backup, **Settings** (`#/settings`) shows **Legacy migration review**, and the Dashboard shows a reminder.

- **View original** shows the old record. **Download PDF** is also available there.
- **Verify Opening** (old materials with balances) opens **Verify legacy opening stock**. Choose the **Custody location**, enter the **Verified opening quantity (zero to close without posting)** and the **Verification reason / reference**, tick **I verified this balance**, and click **Confirm Review**. If the SKU already has movements, you see "This SKU already has stock events. Use physical stock counts to reconcile it, then close this review with zero."
- **Classify** (old products) lets you mark each one as **Part**, **Complete Product** or **Keep in legacy history**, with a **Code / SKU**. Converted parts get an unapproved Part BOM from the old formulas. Review it and approve it on the BOM page.

Old plans, purchases, receipts, movements and stock checks appear read-only as "Legacy …" sections on their pages.

## Cutting menu: calculators and nesting 🧮
Keywords: tools, calculators, utilities, steel tools, أدوات

The **Cutting** menu has four engineering utilities:

1. **Steel Weight Calculator** (`#/steel`): the weight of standard and custom steel profiles.
2. **Market Sections** (`#/market`): browse standard steel sections and sizes.
3. **Product Calculator** (`#/prodcalc`): save product take-offs with weights, costing and cutting lists.
4. **Product Nesting** (`#/nesting`): optimize bar cuts against stock lengths.

These tools are separate from stock. They never post stock movements. Product Calculator take-offs are saved in the workspace and included in backups.

## Steel Weight Calculator
Keywords: steel weight, kg per meter, tonnage, calculate weight, SHS, RHS, beam weight, plate weight, وزن الحديد

On **Steel Weight Calculator** (`#/steel`):

1. Choose the **Family**. Options include hollow sections (SHS, RHS, CHS pipe), beams (IPE, IPN, HEA, HEB, HEM, UB, UC), channels (UPN, PFC), angles (equal and unequal), and plates and bars (plate/sheet, chequered plate, flat, round, square and hexagonal bar).
2. Choose the **Material**: mild steel, stainless 304, cast iron, aluminium, brass or copper. The density scales the weight.
3. Choose a size and wall thickness, or a designation, or type dimensions for plates and bars.
4. Choose the **Length**: 6 m, 12 m or **Custom…**.
5. Enter the **Number of pieces** and optionally the **Tonnage rate** (AED/Ton).

**Result** shows Weight per metre, Single piece, Total, Total tonnage and Total cost (when a rate is entered). A dimensioned cross-section sketch is shown. **Browse Market Sections** opens the catalogue. Results aren't saved. Use the Product Calculator to save them.

## Market Sections catalogue
Keywords: market sections, steel catalogue, section sizes, available sizes, browse steel, كتالوج

**Market Sections** (`#/market`) is a browse-only catalogue of standard steel sections:

1. Pick a family on the left, under Hollow sections, Beams & columns, Channels, Angles, or Plates & bars.
2. Search sizes with the box, for example "100x50" or "200".
3. Choose the **Stock length**: **6 m** or **12 m**.
4. Each card shows the sketch, standard, outer size, thickness and length.
5. Click **Add to Product Calc** to open the Product Calculator's **Add section** dialog pre-filled with that size.

Plates and bars are made to order, so their card offers **Open in Product Calculator** instead.

## Product Calculator (take-offs and costing)
Keywords: product calculator, take-off, costing, estimate, weight take-off, WGT, cost estimate, حساب المنتج, تسعير

**Product Calculator** (`#/prodcalc`) lists saved take-offs (numbers start **WGT-**) with Date, Product / project, Lines, Total weight and Total cost. Actions are View, PDF, Edit and Delete, and there is a search box.

1. Click **Create new**, or **Load sample product** when the list is empty.
2. Fill in the tabs:
   - **Product Info**: **Product name** (required), Project / client reference, Revision, Date, Prepared by, **Sets / units to manufacture**, notes.
   - **Steel Lines**: **Add steel section**.
   - **Plate Parts**: **Add plate part**.
   - **Cost Centres**: **Add cost item**, for paint, galvanizing, labour and similar.
   - **Nesting**, **Purchase**, **Reports**.
3. Click **Save** (top right). "Product saved" confirms it.

Errors: "Enter a product name" and "Add at least one section, plate or cost item". **Close** returns to the list. Unsaved changes are lost.

## Product Calculator: steel lines, plates and cost centres
Keywords: add section, manual section, override kg/m, plate part, cost item, galvanizing, paint, labour

- **Add steel section** dialog: choose the **Section family**. For SHS, RHS and CHS, choose an **Input mode**: **Catalogue section** or **Manual custom section** (kg/m calculated from your dimensions). Then choose the **Material**, size, **Cut length, L (m)**, **Standard stock length** (used by nesting), **Quantity (pcs)** and an optional **Tonnage rate** (AED/Ton). **Override kg/m manually** sets your own weight per metre and shows a warning. Click **Add section** or **Update section**.
- **Plate Parts** (rectangular plates for 2D nesting): Part name, Length (mm), Width (mm), Thickness (mm), Quantity / set, Material grade, Tonnage rate (AED/Ton), Stock plate size (mm) (entered as L×W), Rotation mode (Auto (best) / 90° only / Lock orientation / Grain locked) and Remarks.
- **Add cost item**: Category, Unit, Description, Quantity, Unit cost (AED) and Remarks. "Enter category, unit, quantity and unit cost".

The totals show weight and cost per unit, and everything is multiplied by **Sets** for batch totals.

## Product Calculator: nesting, purchase list and reports
Keywords: nesting tab, cutting list, DXF, purchase list, print report, kerf, off-cut, قائمة القص

- **Nesting** tab: set **Kerf — saw/cut width (mm)**, **Min. reusable off-cut (mm)**, **Plate margin (mm)**, **Rotation mode** and **Default plate stock size** (or Custom). Then click **Run full nesting (1D + 2D)**. Results show bars and plates needed, utilization, waste and cutting patterns.
- **Purchase** tab: steel long products (bars to buy), plates, and non-steel cost items with totals.
- **Reports** tab: **Print / preview** opens printable reports in a new window. The reports are Product costing summary, Full product breakdown, Steel weight calculation, 1D nesting report, 2D plate nesting report, Plate wastage report, Cutting list, Purchase list, Supervisor production report, Cost centre / consumables and Full project estimation. Allow pop-ups: "Allow pop-ups to print reports".
- **Exports**: **Export PDF**, **Export DXF** (all sheets) and **Export DXF ×N** (one per sheet). Run nesting first ("Run nesting first").
- **Run heavy self-test** builds a large test product and replaces the unsaved one.

## Product Nesting page (bar cutting optimization)
Keywords: nesting, cutting optimization, bars to buy, cut plan, offcuts, utilization, تحسين القص

**Product Nesting** (`#/nesting`) works on take-offs saved in the Product Calculator. If none exist, create one first.

1. Choose the **Product (from Product Calculator)**.
2. Enter **Sets to manufacture**, **Kerf — saw cut width (mm)** and **Minimum usable off-cut (mm)**.
3. In **Stock length & rate per section**, set each section's **Stock length (m)**, existing **Off-cuts in stock** (comma-separated metres), **Rate basis** (per kg or per bar) and **Rate (AED)**. Values come from a linked raw material when one matches.
4. Click **Run nesting**.

Results show bars to buy, utilization, weight, cost, waste and bar cutting maps. Buttons:
- **Download cutting plan PDF**.
- **Purchase list**, which prints from a pop-up.
- **Purchase N × [material code]** for linked materials. It opens a **New Purchase Request** pre-filled with that raw material and bar count.

## Link a raw material to the calculators
Keywords: section profile, stock length, rate per kg, rate per piece, link material nesting

Raw materials can feed the nesting tools with their stock length and price:

1. Open **Raw Materials** (`#/materials`) and click **Edit** on a material, for example an SHS tube.
2. Set **Section profile (links to calculators)** to the matching family, for example "Hollow section — square (SHS)".
3. Set **Stock length (m)** (default 6), **Rate (AED per kg)** and/or **Rate (AED per piece)**.
4. Click **Save changes**.

On **Product Nesting** (`#/nesting`), a section of that family shows "↔ code name" and uses the material's stock length and rate. A **Purchase N × code** button then appears in the results. If no material is linked, the row shows "no linked raw material" and defaults to 6 m and rate 0.

## Error: "Insufficient stock for … Available …"
Keywords: insufficient stock, not enough stock, negative stock, available, stock error, لا يوجد مخزون كافي

Full message: "Insufficient stock for [item] at [location]. Available [qty] [unit]."

The app never allows a balance below zero at any location. It appears on transfers, negative adjustments, production order completion (raw materials) and delivery confirmation (parts or products).

How to fix it:
1. Check the balance per location on **Inventory** (`#/inventory`). The stock may be at a **different location**. Use **Move stock**.
2. Make sure you picked the right **SKU**. For parts with variants, stock is per variant (size or color).
3. Receive pending purchases (**Purchasing** → open the purchase → **Receive**) or complete production orders.
4. If the physical stock really exists, record a count (**Count stock**) with the counted quantity.
5. For dispatch, lower the quantity or the adjusted part quantities, or use the other **Fulfilment** option.

## Error: "Select an active stock custody location." and other selection errors
Keywords: select an active record, active stock SKU, custody location error, selection error, اختر موقع

- **"Select an active stock custody location."** The chosen location is archived, is not marked for stock custody, or belongs to an archived company. Pick another location or fix it. See "Why is the custody location list empty?".
- **"Select an active record."** A chosen supplier, customer, product, part, material or location is archived or was deleted, or nothing was picked in a searchable field. Re-select from the list by clicking a suggestion.
- **"Select an active stock SKU. Parts with variants use the specific variant SKU."** Choose the variant (size or color) SKU instead of the generic part, or restore the archived item.
- **"Choose a company for the linked site."**, **"Choose a site belonging to the selected company."**, **"Choose a related company for this site."** and **"Choose a site belonging to the related company."** Pick the company first, then one of its own sites.

## Error: "This code or SKU is already in use." and required fields
Keywords: duplicate code, code in use, SKU exists, code and name required, كود مكرر

- **"This code or SKU is already in use."** Codes must be unique (case-insensitive) across all raw materials, parts, products and variants together. Companies are checked within their own type (customers among customers, and so on). Choose another code, or find the existing record with the list search.
- **"Code and name are required."** Fill both **Code** and **Name**.
- **"Enter a stock unit using letters, numbers, spaces, / or -."** See "Units of measure".
- **"Quantity must be a whole number."** / **"… must be zero or greater."** A product's Quantity can be 0 or any whole number.
- **"bundle must be zero or greater."** (also stockLen, rateKg, ratePc). The message uses the internal field name. **Bundle quantity**, **Stock length (m)** and the **Rate** fields can't be negative or empty.

## Error: "This record changed. Reopen it before saving." (conflicts)
Keywords: record changed, reopen, another tab, another employee, conflict, refresh, تعارض

The app protects against two people (or two browser tabs) overwriting each other's work. Typical messages:
- "This record changed. Reopen it before saving." / "… before deleting."
- "This plan changed. Reopen it before saving."
- "This request changed or has receipts. Reopen it before saving."
- "This order changed or has posted stock. Reopen it before saving."
- "This job changed or has deliveries. Reopen it before saving."
- "This company’s locations changed. Reopen it before saving."
- "The Product BOM changed. Reopen the product before saving."
- "Another tab saved a change. Refresh before saving again." (browser workspace)
- "Another employee saved a change. Reload before saving again." / "The workspace changed. Reload before saving again." (cloud)

Fix: **Cancel** the form, click **Refresh** in the top bar (or reload the page), reopen the record and redo your change.

## Error: cannot archive or delete
Keywords: cannot delete, cannot archive, used elsewhere, linked history, delete failed, لا يمكن الحذف

- "This record is used elsewhere. Remove its links first, or archive it." The record is referenced by a BOM, movement, operation or location. **Archive** it instead.
- "This record has linked history and cannot be deleted."
- "Completed production orders cannot be deleted."
- "A purchase with receipts cannot be deleted." **Cancel** it instead.
- "A job with deliveries cannot be deleted." **Cancel** it instead.
- "Move, consume or reconcile remaining stock before archiving this SKU." Bring the balance to zero first, with Transfer, Adjustment or Stock Check.
- "Remove this item from active BOMs before archiving it."
- "This record is used in an open operation." Finish or cancel the open plan, order, purchase or dispatch first.
- "Resolve balance and open operations at this location first."

## Error: BOM not ready ("Approve the Part BOM…" / "Save the Product BOM…")
Keywords: BOM missing, approve BOM, product BOM error, standard BOM changed, BOM not approved

- **"Approve the Part BOM for [part] first."** A Manufactured part used in an order or plan has no Part BOM, or it isn't approved. Go to **Bill of Materials** (`#/bom`) → **Edit BOM** → tick **Approve for operational use** → **Save BOM**. If the part is actually bought, change its **Part source** to Purchased or Stocked.
- **"Save the Product BOM for [product] first."** The product has no approved Product BOM. Enter part quantities in the product form, or create or approve it on the BOM page.
- **"The standard BOM changed. Reload the product to use the latest recipe."** / **"The standard BOM changed. Reload the product."** The BOM was edited while your form was open. Close the form and start again.
- **"Select a variant belonging to that part."** / **"The selected variant belongs to a different part."** Re-pick the variant.

## Errors in purchasing and receiving
Keywords: purchase error, receipt error, outstanding, mark ordered first, purchase line error, خطأ الشراء

- "Add at least one line and use one line per SKU." You have no lines, or the same item twice. Combine the quantities on one line.
- "Choose a raw material or a purchased or stocked component." Manufactured parts and products can't be purchased. Change the part source if you buy it.
- "Purchased component quantity must be a whole number." Use whole numbers for count units.
- "This purchase status has changed." Click **Refresh**.
- "Mark this request ordered before confirming a receipt."
- "Receipt exceeds the outstanding quantity for …" You can't receive more than ordered. Create a new purchase request for extra goods.
- "Enter a received quantity." / "Enter a receipt reference."
- "This purchase already has a receipt with that reference." Use a different delivery note number.
- "Select an active stock custody location." The receiving location was archived. Choose another.

## Errors in dispatch and delivery
Keywords: dispatch error, delivery error, delivery site empty, customer site missing, خطأ التسليم

- **Customer delivery site list is empty.** The customer has no active location. Edit the customer and click **Add Location**.
- "Select a delivery site belonging to this customer." Re-select the site after changing the customer.
- "Enter a dispatch reference."
- "Enable stock custody on this customer site before tracking delivered stock there."
- "Choose different source and customer-site custody locations."
- "Pack from component stock when variants or job-specific quantities are selected." Switch to **Pack from parts** or restore the standard quantities.
- "Jobs with confirmed deliveries cannot be edited." Cancel the remainder and create a new job if needed.
- "Delivery exceeds the outstanding quantity." / "Enter a new delivery reference." / "This dispatch job is closed."
- "Insufficient stock for …" The source location lacks the parts or products. Transfer, receive or produce them first.

## Errors with variants and part sources
Keywords: variant error, generic part stock, reconcile generic, source change error

- "Reconcile generic stock for this part before enabling variant stock." The part has a balance as a generic SKU. Use **Correct a quantity** to bring it to zero, then add variants and re-enter the stock on the right variants.
- "Close open operations using the generic part SKU before adding variants." Finish or cancel draft or released orders, reserved plans or open dispatch jobs that use the generic part.
- "Reconcile the generic part balance first." This appears when restoring a variant while the generic part holds stock.
- "Archive this part’s variants first." Archive each variant (**Variants** → **Archive**) before archiving the part.
- "Close open production orders before changing this part’s source."
- "Multiple inventory SKUs match … Keep one matching SKU before saving." Two parts or variants have the same packing name and unit. Archive or rename one.
- "This part uses variants. Create a variant SKU named … with the workbook unit first."

## Plan to order, part lead times and the Quality page (Dec 2026) 🗓️
Keywords: plan to order, start by, needed by, when to order, when to buy, when to make, lead time, transport days, spare days, overdue, arrives late, quality page, new check, failed goods, rejected, corrective action
- **Planning › Plan to order** works back from the delivery date of every **confirmed** order (each scheduled delivery): ready in our store = delivery date − **Days for dispatch** − **Spare days** (both at the top of the page, remembered in this browser). Stock is used first, then open purchases and production orders, and the rest is listed as **Buy**, **Make** or **Subcontract**, through every level of the bills of materials.
- **Start by** = needed by − the item's lead time. **Overdue** = the start day has passed; **This week** = within 7 days; **Arrives late** = already ordered, but expected after it is needed; **Confirm draft** = a draft exists and must be confirmed by that day; **Time missing** = the item has no lead time.
- **Make draft** (one line) or **Make drafts for this week** makes draft purchase requests (one per 1st-choice vendor) and draft production orders. Nothing is ordered until someone confirms them. Quotations and minimum stock are not counted here; use Purchase Planning and Replenishment for those.
- **Planning › Part lead times**: calendar days per part or raw material: **Making / vendor**, **Transport**, **Checking**, **Spare**. An empty first box uses the vendor's lead time (bought) or the BoM's days to prepare + manufacturing lead time (made). **Fill many at once** sets the days for all items of one vendor, everything made in house, or all items with no time.
- **Inventory › Quality**: every quality check in one list (received goods and checks by hand), with tabs **Failed, still open**, **Failed** and **Passed**. **New check**: choose the item, the store, the quantity checked and the quantity failed; failed goods move to **Rejected (QC)**. On a failure click **Decide what to do** (repair, return to vendor, scrap, use as it is, make again), with a person and a date, then **Done**. **Move** and **Scrap** at the bottom record where the failed goods go.

## Things the app cannot do
Keywords: limitation, not possible, missing feature, can't, unsupported, غير ممكن

The current version does **not** support:
- Assembling finished products from parts as a stock transaction. A product is a kit: sales orders deliver it as its parts. See "How do I get finished product stock?".
- Editing or deleting posted stock movements. Correct them with **Correct a quantity** or **Count stock**.
- Sending WhatsApp messages by itself. **Send to driver** opens WhatsApp with the text ready; you press send.
- Accounting beyond customer invoices and payments (no vendor bills, journals or general ledger).
- More than one product per dispatch job (a sales order can have many lines).
- Managing users, roles or invitations inside the app. Members are set up by the administrator.
- Pictures on locations. (Companies can have a logo.)
- Syncing a browser demo workspace between computers. Use the website, or **Export Backup (JSON)** and **Import Backup**.

It **does** (since Dec 2026): invoices with VAT and payments, stock value and cost reports, automatic draft purchases and production from reordering rules and confirmed sales orders, the signed-in person's name on every movement, and reports by dates.

## Notifications 🔔
Keywords: notification, bell, reminder, alert, voice, sound, unsaved draft, continue draft, mute, تنبيه, اشعار

- The **bell** at the top right shows a number: your **unsaved drafts** plus the things that **need attention** (orders waiting for a driver, trips ready to leave, purchases to receive, production orders, delivery notes to approve, items below their minimum).
- Click the bell to see the list. Click a **draft** to go straight back into that form, with everything you typed. Click any other line to open that page.
- When a colleague adds something important (for example a new order waiting for a driver), a **New in AMBS** card comes up right away.
- There is no sound, no voice and no repeated reminder.

## Odoo-style look, search and PDF viewer (Dec 2026)
Keywords: home, apps, search, filter, facet, keyboard, type to search, pdf viewer, view pdf, download pdf, whatsapp, driver route sheet, copy text, quick add address, add contact, stock adjustment part, بحث, واتساب

- **Home apps**: the Odoo-style launcher mirrors the top-level sidebar entries in their existing order. Folders such as CRM, Purchase and Manufacturing have one tile each; standalone entries such as Contact List and Quotation List keep their own tiles. Only the apps allowed for your role appear. Click a tile to open its first available page, then use the sidebar for the other menus.
- **Home** (`#/home`): start typing a page or menu name in the search box. Matching page paths appear; Enter opens the highlighted page immediately. The apps button in the top bar opens Home.
- **Top search bar**: press **/** or **Ctrl+K** to jump to it; type a page name to open it (see *Search bar*).
- **Type anywhere to search**: on any list page, when you are not typing in a box, just start typing — the letters go into the page's search box.
- **Search like Odoo**: the list **filters while you type**. Type in a list's search box → a menu shows **Search All for: …**, **Search Name for: …**, **Search Phone for: …** (one line per column), and under them **Suggestions** — the first matching records (name with code / phone). Click a suggestion (or ↓ to it and Enter) to open that record straight away. **Enter** on a *Search … for* line makes a filter (the first line is chosen by default). The choice becomes a **filter chip** (e.g. `Name  aroma ×`). Add more chips to narrow down: two values of the same field = either one (OR), different fields = both (AND). **Backspace** in the empty box removes the last chip; **×** removes one chip. Every table in the website has a search box (driver trips, movements, panels on record pages …).
- **PDFs**: every PDF is **A4 vertical** and has two buttons: **View PDF** opens it in the **PDF viewer** (then **Download PDF**, **Open in new tab**, or close with Esc), and **Download PDF** (or the PDF button) saves it straight to Downloads. Only the packing list has pictures; it **fits on at most 2 pages** (pictures shrink when there are many lines).
- **Driver route sheet** (open a trip → **View PDF** next to **Driver route sheet**): a black-and-white page with only **From** (name, address, Google Maps link) → **To** (name, address, map link), the route type (AM → Customer, Customer → AM, AM → Vendor, Vendor → AM) and the **distance**. In the viewer: **Copy text** (paste it in WhatsApp), **WhatsApp** (opens WhatsApp to the driver's number with the text), **Share PDF** (phones: send the PDF file to WhatsApp).
- **Driver PDF** (driver page → ⚙ Actions → PDF): each trip has its own **From** and **To** columns, km, **Price (AED)** and status; the **Packing No.** is a link that opens that trip on the website.
- **Customers**: on the customer page the **Projects** tab has **+ Project** and an **Edit** button on each project. **Vendors**: next to **Factory addresses** there is **+ Add factory address** and an **Edit** button on each line — no need to edit the whole record.
- **Parts**: every part card, list row and part page has a **Stock adjustment** button; it opens the stock adjustment with that part and the location holding most of it already filled in.
- **Trip price**: each trip has **Price (AED)** (trip form, Assign driver form, or typed in the driver's trips table).

## User roles and purchase approval (Dec 2026) ✅
Keywords: roles, user roles, manager, approve, approval, approval limit, send for approval, send back, to approve, purchase limit, permission, موافقة
- **Settings → Users & sign-ins** (administrators only): give each person a role — **Manager, Operations, Purchase, Sales, Store, Driver, Accounts** — and set the **approval limit** (default **5,000 AED before VAT**; 0 switches approval off). On the website the person is their sign-in email; in this browser it is the operator name. **Operations** = parts, products, raw materials, purchasing (also approving), production, stock, customers, vendors, drivers and deliveries. No quotations, sales prices, invoices, CRM, accounting or settings: those are not even sent to their computer, and they cannot delete customers or contacts.
- With no roles set, everybody works as a Manager, so nothing changes until an administrator sets roles. Administrators always count as Managers.
- When someone who is not a Manager clicks **Mark ordered** on a purchase at or above the limit, the button says **Send for approval** and the purchase goes to **To approve** (new tab on the Purchasing page). It still counts as planned stock but cannot be received yet.
- A Manager sees a reminder, opens the purchase and clicks **Approve** (it becomes Ordered and shows *Approved by*) or **Send back** with a reason (back to Draft, the reason shows on the purchase).
- If a non-manager later edits an approved purchase and raises its amount above the limit, it goes back to To approve. The server refuses approvals by anyone who is not a Manager.

## Vendor bills and landed costs (Dec 2026) 🧾
Keywords: vendor bill, supplier invoice, bill, create bill, pay vendor, pay supplier, landed cost, freight, customs duty, clearing, to bill, فاتورة مورد
- **Vendor bills** (Purchase → Vendor Bills, and on each purchase): once goods are received, open the purchase and click **Create bill**. Only **received** quantities can be billed (Odoo "received quantities" policy). The draft bill takes the received quantities and the purchase prices; VAT is 5%, or 0 for an import vendor (reverse charge).
- On the draft: **Edit** to type the vendor's own invoice number (Vendor reference), dates, quantities and prices → **Confirm** gives it a number BILL/year/00001 → **Register payment** (Bank, Cash, Cheque or Letter of credit; partial payments allowed) → Paid. A bill without payments can be cancelled.
- The purchase shows **Billing: To bill / Fully billed**. The Vendor Bills page shows the purchases still to bill and the total left to pay; past-due bills appear in the reminders.
- **Landed costs**: on an ordered or received purchase click **Add landed cost** (Freight, Customs duty, Clearing & port, Insurance, Local transport, Other), with the amount, who it was paid to and the reference. It is split over the lines **by value**, **by quantity**, **by weight (kg)** or **by volume (m³)** (type the total of each line; the last weights are filled in again); the purchase then shows each line's **landed unit cost** (price + share). The cost goes into the stock value by itself: the part of pieces still in stock is added to their average cost, the part of pieces already sold is cost of sales, dated the day you record it. **Use as item cost** copies the landed unit cost to the item's typed cost (raw material rate, or part cost), which is used for margins and price suggestions; it does not change the stock value. A saved landed cost cannot be changed or deleted: the owner, an administrator or the Accounts role clicks **Reverse** and records the right one.

## Containers, balance and upcoming shipments (Dec 2026) 🚢
Keywords: container, containers, shipment, bl, bill of lading, booking, vessel, eta, etd, dispatch container, receive container, receive a container, container arrived, cancel balance, upcoming shipments, حاوية
- When the vendor ships part of an ordered purchase, open it and click **Dispatch container**: container no., bill of lading (BL), booking no., shipping line, vessel, voyage no., the two ports, **ETD** and **ETA**, and the quantity of each item inside. A purchase can have several containers.
- **Purchasing → Upcoming shipments** lists every container on the way by ETA (late ones in red) with **Download sheet** (CSV for Excel). When a container arrives, click **Receive** on it: the receipt is filled with the container's quantities and reference; change them if the count differs.
- What is neither received nor in a container is the **balance**. If the vendor will not send it, click **Cancel balance** (Odoo "no backorder"): the ordered quantities become what was received or shipped, and the purchase closes once everything has arrived. A container can be edited or cancelled while it is on the way.

## Vendor offers, new arrival dates and freight bills (Dec 2026) ⚖️
Keywords: vendor offer, offers, compare vendors, compare prices, best price, cheapest, tender, currency, exchange rate, dollar, new date, container late, change eta, delay, many dates, paste, freight bill, split freight, weight, kg, volume, cbm

- **Vendor offers** (`#/offers`, Purchase): click **Compare a new item**, choose the item, the quantity and the day you need it, and type the first vendor's offer. **Add offer** adds the other vendors. An offer has the price in the vendor's currency and the exchange rate, freight, tooling, the most they can supply, expected rejects and the day the goods are here.
- AMBS adds pieces for rejects and shows the **Total (AED)**. **Best offer** = enough pieces and in time, then the lowest total. **Choose** makes a **draft purchase request**; freight and tooling are written in its notes and must be added as landed costs when the bill comes. If that purchase is cancelled or deleted, the offers are open again.
- **New date** (Purchasing → Upcoming shipments, or on the purchase): type the new arrival date and why. The first date and every change stay on record. A container that is on several purchases gets the new date on all of them.
- **Change many dates** (Upcoming shipments): paste one line per container: container number (or BL / booking), date (27/01/2027 or 2027-01-27), note. If one line is wrong, nothing is changed.
- **Split a freight bill** (Purchasing): one freight or customs bill for goods of several purchases. Type the amount, tick the purchases and choose weight, volume, value or quantity. Every purchase gets its part as a landed cost, exact to the fil. A bill number can be used once for the same company and cost type. To correct it, use **Reverse** on each purchase.

## Container tracking by the shipping lines (Dec 2026) 🛰️
Keywords: tracking, track container, container tracking, shipment tracking, automatic eta, shipping line, shipsgo, vessel position, where is my container, map, check now

- AMBS asks the shipping lines (through ShipsGo) about every container that is **On the way**, by itself every 6 hours while AMBS is open on any computer. Salesmen are never part of it.
- When the line gives a new arrival date, the ETA changes with **Shipping line (name of the line)** as the reason, so the first date and every change stay on record. Vessel, voyage, the two ports and the line are filled in too.
- **Purchasing → Upcoming shipments** shows under the vessel what the line says now, e.g. *Sailing · Left the port NINGBO 11 Dec*, and a **Map** link. **Check now** asks at once. Receiving is still done by hand with **Receive**.
- A container needs its container number (4 letters + 7 digits), or a BL / booking number. Each container uses one ShipsGo credit the first time; later checks are free.
- **Tracking is off** means the ShipsGo key is not on the server yet. It works on the website only, not in the local copy.

## Stock holds, barcode labels and load planning (Dec 2026) 📦
Keywords: hold, hold stock, held, reserve, reserve stock, reservation, keep stock for a project, allocate, release, free stock, barcode, label, labels, print labels, sticker, scan, scanner, piece, load, loads, load planning, truck, trucks, weight, kg, m3, shared truck

- **Stock holds** (`#/holds`, Inventory): **Hold stock** keeps a quantity of one item in one of our stores for a customer: for a sales order, or for a customer (and project) when there is no order yet. Only free stock can be held (in the store and not held for somebody else).
- Held stock cannot be delivered to another customer, transferred, sent to a subcontractor or used in production; the message names the hold. Counts, scrap and returns are never stopped. The delivery of that order (or to that customer and project) takes the held stock and the hold goes down by itself. A hold ends when it is used up, when its order is delivered or cancelled, or with **Release**. Held stock also counts as reserved in the production material check.
- **Barcode labels** (Lots & Serials): **Print labels** prints one label for each lot or serial number of an item in stock (label printer 100 × 50 mm, or A4 sheet of 12), with a Code 128 barcode of the number. One lot: open it → **Print label**. The box at the top of Lots & Serials takes a scan (or typed number) and opens that lot with its history; an item code opens the item. Lot numbers must use plain letters, digits and signs to be printed as a barcode.
- **Load planning** (`#/loads`, Transport): the deliveries waiting for a driver, with weight (kg) and space (m³). Choose the truck (its capacity fills in, change it if needed), tick the deliveries, check the area and click **Make loads**: deliveries of the same area go together, heaviest first, within the truck's weight and space. A delivery too big for one truck is named. On each truck, **Assign driver** makes the trip of the first delivery; **Put … on …** adds the others to the same truck (shared trip, cost split). The weight of one piece is kept on the item: KG and T items need none, a set adds up its parts, and **Item weights** asks once for what is missing.

## Change orders, alerts, record history and two approvals (Dec 2026) 🛡️
Keywords: change order, eco, engineering change, bom change, change control, controlled bom, drawing, revision, release, reject, withdraw, alert, alerts, rule, due, late, overdue, notify, history, record history, audit, audit trail, who changed, changed by, log, second approval, two approvals, approval limit, approve twice

- **Change orders** (`#/ecos`, Manufacturing): to change a BOM line, open the BOM and click **Propose a change**: the line, the change (another quantity, another component, or remove the line), the drawing revision, the date it starts and the reason. The BOM is then under change control (a "Change control" chip on it): only an admin can still edit it directly; everybody else proposes a change. Another Manager (never the person who proposed it) clicks **Release** to apply it from its start date, or **Reject** with a reason; the proposer can **Withdraw** it. One line has one waiting change at a time. If the BOM was changed after the proposal, Release refuses and the change must be proposed again. Released and rejected change orders stay under the **Decided** tab.
- **Alerts** (`#/alerts`, Overview): an admin clicks **New alert** and chooses the documents (sales orders, quotations, purchases, containers, production orders, bills), the condition (due within … days or late, has no date, worth at least … AED, open for more than … days) and who sees it (everybody except salesmen, or one role). Matching documents appear in the bell and on the Alerts page; an alert can be switched off or removed. Alerts are silent: no sound, no repeated reminder.
- **Record history**: every save is recorded: who, when, which record and each field from the old value to the new one (a very large import is one line with the count). Open a record and click the **History** clock at the top; the owner sees everybody's changes in **Team activity**. Nobody can change or delete the history. Operations sees it without prices or quotation lines; salesmen do not receive it.
- **Two approvals**: Settings › **Second approval** is an amount (AED, before VAT; empty = off; it must be at least the first approval limit). A purchase at or above it needs two different Managers: the first approval keeps it **To approve** and shows who approved; the second makes it **Ordered**. The same person cannot approve twice. If the amount of an approved purchase goes up, the approvals start again.

## Quality check (QC) and lot certificates (Dec 2026) 🔍
Keywords: quality check, qc, inspection, pass, fail, reject, receive anyway, certificate, mill certificate, en 1263, lot certificate, فحص
- **Quality check**: set the store's receipts to **3 steps** (Input → Quality Control → Stock). After a vendor receipt is moved from Input to Quality Control, the check waits on **Inventory › Quality** and the Purchasing page (**Waiting for quality check**) and in the reminders. Open it (or the INT transfer) and choose:
  - **Pass** — the goods move to stock.
  - **Fail** — type the failed quantity and what is wrong; the failed quantity goes to the store's **Rejected (QC)** location (return it to the vendor or scrap it), the rest goes to stock.
  - **Receive anyway** — the goods go to stock with the reason recorded (e.g. accepted by the site engineer).
  The transfer shows the result (Passed / Failed / Partly failed / Received anyway) and the reason.
- **Lot certificates**: open a lot (Inventory → Lots & Serials → a lot) and click **Add certificate**: standard (EN 1263-1 for safety nets, EN 1263-2, EN 10204 3.1 mill test certificate, ISO 1461 galvanizing, other), certificate no., issued by, date, valid until, Pass/Fail and notes. The lot list shows **Certified / Expired / Failed**.

## Contacts and documents (Dec 2026) 📇
Keywords: short name, lead time, employees, department, send, whatsapp, email, sent log, statement of account, soa, print movements, كشف حساب
- **Customer short name** (customer form → Short name, e.g. "Emaar"): shown on the customer page and used to greet them in messages. **Vendor lead time** (vendor form → Lead time, days): used by Replenishment to plan when to order.
- **Employees** (System → Employees): name, department (Management, Sales, Purchase, Store, Production, Transport, Accounts, Site / installation, Other), job title, phone, email and joining date; tabs by department; archive people who left. Their app role comes from Settings → Users & sign-ins (matched by email).
- **Send** (on a sales order, purchase order or confirmed invoice): choose **WhatsApp** or **Email**, check the number/address and the message, click Send. AMBS downloads the PDF (attach it), opens WhatsApp (wa.me) or the mail program with the message ready, and keeps a **Sent** log on the document (who, when, channel, to). There is no automatic WhatsApp sending yet.
- **Statement of account** (button on a customer or vendor page): choose the period → PDF with the opening balance, every confirmed invoice (or vendor bill) and payment, a running balance and the closing balance; past-due invoices are listed. Tick "Send it…" to send it by WhatsApp or email.
- **Print movements** (button on a raw material, part or product page): choose the period and the location → PDF of every stock movement of that item with In, Out and the running balance, and signature boxes for the store keeper.

## Delivery plan, reservation by date and print revisions (Dec 2026) 📅
Keywords: delivery plan, change plan, scheduled delivery, schedule, split delivery, deliver in parts, ready, short, print plan, revision, changed after printing
- On a confirmed sales order click **Change plan** to split what is still to deliver into **scheduled deliveries** (date, optional note like "Phase 2", quantity per item), or to move quantities to another date. What is not planned stays "Not scheduled" at the requested delivery date.
- **Stock is reserved by scheduled date** across all orders: the earliest delivery gets the stock first (finished sets, then their parts). Each scheduled delivery shows **Ready** or **Waiting · Short: item × qty**; when the stock is in the store but given to an earlier delivery it adds "(x for earlier deliveries)". The **Delivery schedule** (late dates in red) is on the Quotations & Orders page and on **Inventory › Deliveries**, with filters **All / Waiting / Ready**.
- **Print** a scheduled delivery → picking / delivery sheet with **Rev 0**. If the plan changes after printing, it shows **Changed after printing**; printing again makes **Rev 1**, Rev 2 … so the store knows which sheet is current.
- **Partial delivery** fills in the first scheduled delivery's quantities, **up to what is in the store at the chosen location** (they refill when you change the location). If that delivery is still waiting for stock, a warning lists what is short. **Fill what can leave now** fills every line with the most that can leave (a set only when all its parts are there). Stock never goes below zero. What is delivered is taken off the earliest scheduled deliveries. Plan changes are logged in the order's Changes.

## Customer returns and credit notes (Dec 2026) ↩️
Keywords: return, customer return, returned goods, good, repair, damaged, repaired, scrap, credit note, draft credit note, post credit note, refund customer, rinv, single part, return parts, return from delivery, مرتجع
- On a sales order with delivered goods click **Return**: date, the store it comes back into, the reason (e.g. RMA no.), and per item the **returned quantity** and its **condition**:
  - **Good** → back into the store's stock.
  - **Needs repair** → the store's **Repair** location; later click **Repaired** (back to stock) or **Scrap** (written off with an SP/ number) on the return.
  - **Damaged** → scrapped straight away: it gets an **SP/** number and shows on the **Scrap** list.
  - For a **set** (kit), return whole sets, or open **Single parts of …** to return parts one by one (e.g. 4 main bodies), each with its own condition. Single parts are not credited.
  You can also start a return from a delivered **trip** (Deliveries → the trip → **Return**).
  The return gets a number RET-00001, is listed under **Returns & credit notes** on the order, and is logged in its Changes. You cannot return more than was delivered.
- **Create credit note** (on an invoiced return): makes a **Draft** credit note; click **Post** when the amount is agreed with the customer (drafts are listed on the **Invoices** page and on the dashboard, and count in the statement and VAT return only once posted). It refunds what was invoiced of the returned sets at the **price and VAT % on the invoice** (free extras credit nothing). If the pieces were invoiced at different prices, a window shows each price with its invoice and asks how many belong to each. An older draft marked **Wrong price** is made again with **Use the invoice price**, then it can be posted. Number RINV/year/00001, **PDF** as a tax credit note. Credit notes reduce the customer's balance on the **statement of account**.

## Confirmed invoices, credit notes and vendor bills are closed (Dec 2026) 🔒
Keywords: confirmed invoice, change invoice, delete invoice, wrong invoice, change payment, delete payment, closed, locked, cannot be changed
- When an invoice, credit note or vendor bill is confirmed, its **subtotal, VAT and total are saved on it**. Every screen, PDF, report and the ledger show those amounts.
- After that nobody, the owner too, can change its number, date, lines, prices or VAT, delete it, or delete its order or purchase. A recorded payment cannot be changed or deleted.
- Still possible: add a payment, reconcile a payment, **reverse a payment**, cancel an invoice or bill **without payments** (or with all payments reversed), and make a credit note. Drafts can be changed and deleted freely.
- A mistake on a confirmed invoice: no payment yet → **Cancel invoice** and make a new one; goods came back → **credit note**.
- **Clear data** and importing a backup with confirmed documents: administrators only.

## Reverse a payment: typing mistake or bounced cheque (Dec 2026) ↩️
Keywords: reverse payment, wrong payment, mistyped payment, wrong amount paid, bounced cheque, returned cheque, undo payment, delete payment, correct payment
- Open the confirmed invoice or vendor bill and click **Reverse payment** beside the payment. Choose the date and the reason (**Typing mistake**, **Bounced cheque**, **Other**); a note is optional.
- The payment is not deleted. A linked reversal is added, with who did it, and the invoice or bill is due again. Then register the right payment.
- A payment still waiting for the bank goes out of *Payments in transit*; a reconciled payment goes out of the bank. A bill paid by **Advance** gives the amount back to the advance of the purchase; a payment by letter of credit gives it back to the LC.
- The VAT return does not change, because it follows invoices and bills, not payments.
- A payment can be reversed only once. Only the owner, administrators and the **Accounts** role can do it.
- When all payments are reversed, the invoice or bill can be cancelled, unless a posted credit note belongs to it.

## VAT rounding and the rounding check (Dec 2026) 🧮
Keywords: rounding, round, half a fil, 1 fil, 0.01, fils difference, vat difference, rounding check, accountant list
- Half a fil always rounds up: 171.50 AED at 5% is 8.575, so the VAT is **8.58**. This counts for quotations, drafts and everything confirmed from now on.
- Documents confirmed before keep the amounts they had. **Reports → VAT return → Show → Rounding check** lists the confirmed invoices, credit notes and vendor bills whose VAT is 1 fil different, for the accountant. It only shows them; nothing is changed. The owner can download it as CSV.

## Adding an attribute to a part already in use (Dec 2026) 🧩
Keywords: add attribute, new attribute, part in use, variant conversion, existing stock, generic part, part gets sizes, new lengths, variants later, add sizes
- Open the part → **Variants** → **Add attribute**. Choose the attribute (e.g. Finish), tick the values the part comes in, and say **what you have now is** (e.g. Galvanised).
- Existing variants keep their SKU, stock and history and simply get that value (their name gets it too). A part that had stock **without variants** gets one variant for that value and its stock is moved into it (shown in Stock Movements as *Variant conversion*). The other ticked values become new variants (or are made when an order needs them, if the attribute is Dynamically).
- For a part **without variants**, everything that used it follows the value of what you have now (example: ANCHOR BOLT M12, 200 in stock, now 100 / 110 / 120 MM → the 200 become 110 MM):
  - **BOM lines** that use the part (without their own *Apply on*) now use that variant, so kits keep delivering. Lines for other lengths: set *Apply on* or use **Remove / replace parts** on an order.
  - **Open purchases** not received yet (a part-received line is split), **draft production order** materials and **open sales lines** move to that variant.
  - The part's **min / max** (reorder rule) moves to that variant. The new values start with 0 stock and **no rule**: set one per length.
- The form lists the BOMs that use the part, so you can check their lines afterwards. The attribute itself is created in Products → Attributes.

## Quotations as expected orders and Purchase Planning (Dec 2026) 📊
Keywords: quotation, expected month, salesperson, purchase planning, planning grid, rfq, ordered to rfq, freeze, forecast
- A **draft sales order is a quotation**. On the sales order form you can set the **Salesperson** (suggested from Employees in the Sales department) and the **Expected month** (when the customer is expected to confirm). Both show on the order.
- **Planning → Purchase Planning**: one row per item that open orders need (a set is counted as its parts), with columns **by customer** (short names) or **by month** (requested delivery, or the expected month for quotations), then **Total need, On hand, On order, Short** and the vendor. Choose **With quotations** (expected orders count) or **Confirmed only**.
- **Ordered → RFQ** puts every short *bought* item on a draft purchase request (RFQ) for its 1st vendor (merged into that vendor's open draft). Review quantities and prices there, then Mark ordered. Items we make show "Make".
- **Supplier plans** (long lead times, e.g. a China supplier, 120 days): on Purchase Planning click **New plan** and choose the supplier → **PLAN/0001**. Only the items it sells first (1st vendor) are listed, for the months of its lead time (vendor › Lead time). Columns per customer (short name) are filled from quotations and can be typed; **Add a prospect** adds a column for a customer that is not a contact yet. Per row: **Per month** (expected monthly sales × months) and **Min** (from the reorder rule). **Need** = expected + per month × months + min; **To order** = need + **Promised** (confirmed orders) − **On hand** − **On the way** (open purchases, containers, balances), rounded up to the purchase multiple. Sets in stock and parts we make cover their share first, so raw material is not bought twice. **Confirm** freezes the numbers for that day; **Reset to Draft** works them out again with today's stock. Type what the supplier confirmed in **Ordered**, then **Create RFQ**. **Export Excel** for the meeting or the supplier.
- **Freeze** keeps a copy of the grid (with a note, e.g. "Monthly meeting") to compare later — the frozen copies are linked on the page; **Download sheet** gives a CSV for Excel.

## Planning sheets and Today at a glance (Dec 2026) 🟨🟦🟩
Keywords: planning sheet, order status, waiting deliveries, what is missing, today at a glance, needs your attention, dashboard cards, excel colours
- **Planning → Planning Sheets** has two sheets in the Excel layout (both with **Download sheet**):
  - **Planning sheet**: one column per open quotation or order (salesperson, order no. · customer PO, customer, month; click the head to open the order). The **whole column is filled with its status colour**, like the Excel sheet — grey *Expected (quotation)*, white *Waiting for material*, blue *All material included* (every delivery of it is Ready), purple *Part of one LPO* (several scheduled deliveries), yellow *Balance for delivery* (part delivered), red *Still at the galvanizer* (a subcontract production order of it is running), green *Delivered*. Three boxes on top count expected orders, confirmed orders and parts to order. Rows are parts with a small picture (or **Sets as sold**), grouped by category, then Expected (quotations), On hand, Promised (confirmed, shown as −), On the way, Min and **To order = Expected + Min − (On hand − Promised + On the way)**; the To order column stays pinned on the right.
  - **What waiting deliveries need**: per item what confirmed orders still need, and where it is — In store, Being made (open production orders), At subcontractors, On the way (open purchases) — and what is **Missing**.
- **Dashboard → Needs your attention**: the same list also counts scheduled deliveries ready / short, changed after printing, orders to invoice, quotations past their expected month, RFQs to confirm, purchases to approve, containers late / arriving in 30 days, receipts waiting for QC, purchases to bill, returned items in repair and items below minimum. Click a card to open its page; cards with nothing to do are hidden.

## Long lead-time suppliers, container sheet, delivery-day changes and BARE orders (Dec 2026) 🧭
Keywords: supplier plan, long lead time, china, months, prospect, per month, min stock, to order, ordered, create rfq, reset to draft, container sheet, items by container, balance at the vendor, delivery day change, changed after printing, rev, name on delivery papers, untreated steel, bare, before finishing
- **Supplier plan** (Planning → Purchase Planning → **New plan**): one plan per supplier with a long lead time. See *Quotations as expected orders and Purchase Planning* for the columns. Draft → **Confirm** (frozen) → type **Ordered** → **Create RFQ** (the plan becomes *Ordered* and links the RFQ).
- **Upcoming shipments → Sheet: items × containers**: items down the side, one column per container on the way (with ETA, late ones marked), then **Still at the vendor** (ordered but not shipped) and the total on the way.
- **Changes on the delivery day**: open the trip (Deliveries) → **Remove / replace parts** (replace the 110 MM anchors by 120 MM, extra spare bolts, no slings). The trip's packing list prints **Rev 0, 1, …**; after a change the trip button says **Changed after printing · print again**. Mark as delivered (Close the rest = no backorder for removed parts). The delivery note lists the changes as remarks. Extra parts are not invoiced by themselves: add them to the sales order if the customer pays.
- **Name on delivery papers** (part form): a customer-facing name, e.g. for *MAIN BODY (BEFORE FINISHING)* used on BARE sets. The packing list and delivery note print it.
- **BARE (untreated steel) orders**: the BARE finish has its own extra price; its kit lines use the before-finishing parts, so confirming makes no coating or galvanizing order. **Confirm** asks you to tick *The customer accepted untreated steel in writing*; the order shows *Untreated steel (BARE): accepted in writing*. Couplers are still electro-plated. Keep a few bare sets: Min / Max on the before-finishing parts.

## Advance payments and letters of credit (Dec 2026) 🏦
Keywords: advance, advance payment, down payment, deposit, pay advance, refund advance, lc, letter of credit, open lc, bank, expiry, latest shipment, اعتماد مستندي, دفعة مقدمة
- **Pay advance** on a purchase records money paid to the vendor before the bill: amount in AED or a percentage of the purchase total (e.g. *30%*), date, method (Bank, Cash, Cheque) and reference. All advances together cannot be more than the purchase total.
- When you **Register payment** on a vendor bill of that purchase, the method **Advance** is offered first (with the amount still left). It uses the advance — no new money is paid. Advance left after the purchase is cancelled or fully billed can be returned with **Refund advance** (in the *Advance payments* section of the purchase). A recorded advance or refund cannot be changed or deleted: the owner, an administrator or the Accounts role clicks **Reverse** (date, reason) and the opposite row is added. An advance already used on a bill cannot be reversed; reverse the bill payment first.
- **Open LC** on a purchase records the letter of credit: LC number, issuing bank, amount, opened on, expiry date, latest shipment date and notes. Bill payments with the method **Letter of credit** are drawn from it and cannot go above its amount. **Edit LC** changes it or sets the status to Closed or Cancelled.
- **Purchase → Advances & LCs** lists every letter of credit (amount, paid by LC, left, expiry, latest shipment, status) and every purchase with advances (paid, used on bills, left, *to refund* when cancelled).
- The bell warns when an LC expires within 14 days or a purchase passed its LC's latest shipment date; the Dashboard shows *letters of credit expiring in 14 days* and *advances to get refunded*.
- The vendor's **Statement of account** shows advance payments and refunds; payments made from an advance are not counted twice.
- The old free-text fields are now **Advance terms** (e.g. "30% before shipping") on the purchase form, and **LC note** (only on older purchases that have one).

## Reverse-charge VAT and the VAT return (Dec 2026) 🧾
Keywords: reverse charge, vat return, make the vat return, file the vat return, how to make the vat return, vat 201, fta, tax return, import vat, customs value, box 6, box 10, net vat, payable, refundable, الإقرار الضريبي
- A vendor ticked **Import supplier** (outside the UAE) charges no VAT. Its purchases and bills show **VAT (import: reverse charge)** = 0, plus a line **Reverse-charge VAT 5% (on your VAT return)**: 5% that you declare as tax due (box 6) and recover as input tax (box 10) on the same return, so it nets to 0 — but it must be declared.
- A bill for an import vendor is made with **Reverse charge** ticked. On a draft bill, **Edit** lets you tick or untick it (ticked = VAT 0%) and type the **Customs value for VAT** (CIF + duty, from the customs declaration); empty = the bill's untaxed amount.
- **System → Reports → VAT return**: choose the period (this quarter is suggested). It adds up confirmed documents dated in the period into the FTA VAT 201 boxes: **1** standard-rated sales (invoices at 5%, minus credit notes), **4** zero-rated sales (invoices at 0%), **6** imports under reverse charge, **8** totals, **9** standard-rated expenses (local vendor bills at 5%), **10** reverse charge recoverable, **11** totals, then **12** due tax, **13** recoverable tax and **14** net VAT payable or refundable. The documents behind each box are listed; **PDF** and **CSV** export it.
- It is a summary to check before filing on the FTA portal: box 1 must be split by emirate there; if you paid the VAT at customs instead of using your TRN, that import belongs in box 9 (untick Reverse charge and set VAT 5% on the bill); landed costs and expenses not entered as vendor bills are not included.

## Accounting: general ledger, profit and loss, balance sheet (Dec 2026) 📒
Keywords: accounting, general ledger, ledger, journal, journal entry, trial balance, profit and loss, P&L, income statement, balance sheet, chart of accounts, debit, credit, net profit, expenses, salaries, rent, capital, opening balance, accounts receivable, accounts payable, bookkeeping, محاسبة, دفتر الأستاذ, قيد, ميزان المراجعة, أرباح وخسائر, ميزانية
- **Accounting → Accounting** (for the Manager and Accounts roles) keeps the books by itself. Nothing is typed twice: every confirmed document gives one balanced journal entry, worked out fresh each time the page opens, so the ledger can never disagree with the documents.
- **What posts by itself**: a confirmed **invoice** (debit 1200 Accounts receivable; credit 4000 Sales and 2200 VAT payable); a posted **credit note** (the reverse, on 4100 Sales returns); a **customer payment** (Cash goes to 1000 Cash at once; Bank or Cheque waits in 1150 Payments in transit until **Reconcile**, then moves to 1010 Bank); a confirmed **vendor bill** (debit 5000 Purchases, or 5100 Subcontracting for a subcontractor service, and 1300 VAT recoverable; credit 2000 Accounts payable; a reverse-charge bill also debits 1300 and credits 2200); a **bill payment** (debit 2000; credit 1010 Bank, 1000 Cash or 1250 Advances to vendors for the method Advance); an **advance** to a vendor (debit 1250) and its refund; a **landed cost** (debit 5200; credit 2100 Accrued expenses); goods **received but not billed yet** (debit Purchases, credit 2050 on the day of the receipt; taken back on the day of the bill); and the **value of every stock movement** (1400 Inventory against 5900 Change in stock, opening stock against 3900 Opening balance equity).
- **Stock value (average cost)**: every stock movement keeps the cost it had on its day, so a new price or cost today never changes an older month. Each item has one average cost for the whole company: a receipt at a new purchase price moves the average, a delivery leaves at the average, and a customer return comes back at the cost of its delivery. Example: 100 pieces at 90 and 100 at 110 give an average of 100; after 120 are delivered, 80 are worth 8,000 AED. Inventory in the balance sheet always equals Reports → Stock value. Movements from before this was added got the cost of that day and are marked **Estimated**. Cost of sales = purchases + subcontracting + landed costs − the increase in stock.
- If a vendor bill has another price than the purchase, the difference goes to cost of sales, not to the stock value.
- **Tabs**: **Profit & loss** (income, cost of sales, gross profit, expenses, net profit), **Balance sheet** (assets = liabilities + equity, with the profit to date), **Trial balance** (opening, debit, credit, closing per account), **General ledger** (every line of one account with a running balance; choose the account at the top right), **Journal** (every entry, newest first) and **Accounts** (the chart of accounts with balances). **View** on a line opens that account in the General ledger.
- **Period**: This month, This quarter, This year, All time, or type From and To. The balance sheet is as of the To date.
- **New journal entry** (JV/2026/00001) is for what AMBS cannot know: opening balances (against 3900 Opening balance equity), owner’s capital (debit 1010 Bank, credit 3000), salaries (debit 6000, credit 1010), rent (debit 6100), loans, bank charges, hired transport, and paying a landed cost (debit 2100, credit 1010). Each line is a debit or a credit; total debits must equal total credits. A saved entry cannot be changed or deleted: open it from the Journal tab (**View**) and click **Reverse** (owner, administrators and the Accounts role); the opposite entry is made, then type the right one. Entries that come from a document cannot be edited: change the document.
- **New account** (Accounts tab): a 4-digit code, a name and a type. 1xxx assets, 2xxx liabilities, 3xxx equity, 4xxx income, 5xxx cost of sales, 6xxx expenses. The built-in accounts cannot be changed; your own account can be deleted while it has no entries.
- **PDF** and **Download sheet** (CSV) export the tab you are looking at.
- Not posted by itself: salaries, rent and other expenses without a vendor bill, hired transporters’ trip prices, and depreciation. Type them as journal entries. Cancelling an invoice or bill removes its entry.
- **Keep me signed in on this device** (tick box on the sign-in page): ticked, the device stays signed in for 30 days, in every tab, even after closing the browser (handy on the phone, and needed for the status QR code). It is ticked by default on phones and unticked on computers — leave it unticked on a shared computer. **Sign out** ends it at once.

## Duplicates: the same customer, vendor or item twice
Keywords: duplicate, duplicates, double, twice, same customer, copy, merge, data imbalance, import twice, different values, clean data

**While importing from Excel** (Import from Excel, step 3) AMBS finds what is already there: a company by its name (with or without LLC, dots, spaces), TRN, phone or email; a person by name, number or email; an item by its code, or by its name and dimensions.
- Not sure? It asks **Same** or **Different** (*All the same* / *All different* answer everything). Import works after the questions are answered. The answer is remembered for the next file.
- Different values (phone, email, TRN, address, job, cost, price, **stock**): both are shown, *AMBS* and *File*. Click the right one, or **Use the file** for all. AMBS stays as it is unless the file is chosen. Choosing the stock of the file records a stock correction.
- The same file twice adds nothing.

**Copies that are already in AMBS**: System › **Duplicates** (super admin and administrators, also in Settings › Data). Tabs Customers, Vendors, Items. Click the circle of the one that stays, then **Merge into one**: contacts, projects, quotations, visits, opportunities, purchases and notes go to it. A safety copy is saved first (Settings › Export and backup). **Different** = not the same, not shown again. **Merge all … with the same name** does many at once.
- The sales of the copy go to the salesman of the customer that stays.
- An item with stock movements cannot be merged away: let that one stay. Items with different units cannot be merged.

**While typing** a new customer, vendor, raw material or part, AMBS warns when it is already there. Really a different one? Press Save again.

## Contacts & Addresses: one list of companies and people, like Odoo (Dec 2026) 👥
Keywords: contacts and addresses, contact person, related contacts, invoice address, delivery address, same name, rename contact, archive contact, delete contact, customer and vendor, also a vendor, also a customer, individual, company, works at, contact of a company, partner

- **One list**: customers, vendors and processing companies are one list of companies. The **Customers**, **Vendors** and **Processing Companies** pages show the companies with that role. A company can have more than one role: tick **Also a vendor** (customer form, tab Sales & Purchase) or **Also a customer** (vendor form). It keeps one record, with a customer code and a vendor code. A role cannot be taken away while the company has documents of that role (quotations or projects for customers, purchase orders for vendors).
- **Contacts & Addresses**: on a company, each person and each **Invoice**, **Delivery** or **Other** address is its own record. Click a card to open it, change it and **Save & Close**.
- **Linked, not typed**: a quotation (Contact and Invoice Address), a project (Contact person), an opportunity and a visit remember **which** person they name. Two people with the same name at two companies stay apart, and renaming a person changes every document that names that person, and nothing else.
- **Pickers**: the Contact box shows only the people of the chosen customer, plus **Create "name"** and **Create and edit…**. Typing in the Customer box also finds people, shown as "Company, Person": choosing one fills both.
- **Individual or company**: a new contact can be an **Individual** or a **Company**. An individual that works at a company is saved as that company's contact.
- **Remove**: a person nobody uses is removed. A person on a quotation, project, opportunity or visit is **archived** instead (the button says **Archive**), so the documents still show the right name.
- **Salesmen**: the people of a customer follow the customer: a salesman sees and adds people only on his own (or floating) customers. A person's personal number stays locked after 24 hours, like before.
- **Older backups** and the browser demo are converted automatically when opened: names on quotations and projects are matched to the people of the same company (exact name); a name that is not found is added as a new contact.

## Quotation paper formats (Dec 2026) 📄
Keywords: format, paper format, quotation format, layout, boxed table, clean list, system specs, amount in words, no stamp, Q902, Q905, Q918, Q923

Every quotation has a **Paper format** box (under Project). It changes only how the PDF looks; the live paper next to the form changes at once. The next new quotation starts with the format you used last.
The AM ONE formats include **Executive**, **Visual catalogue** (two cards per row), **Tender BOQ** (itemized rates), **Project proposal**, **Trade quote**, **AM Classic** and **Executive · company** (company contact header). The six original sample papers are also available.
- **Shaft Gate (Q904)**: boxed table, the photo inside the item's box, Sub Total, VAT and Total with the amount in words, stamp and signature.
- **Loading Platform (Q903, Q906)**: boxed table, each line's photo in its own big row under that line.
- **Safety Net (Q902, Q916)**: boxed table plus a **System Specs** block after the priced lines (FOC lines such as Training or Transportation stay under it). Type the specs in the box that appears under the lines, one per line as `Label: text`, e.g. `Adjustment: High adjustment up to 4.2m height`. A line without a label continues the one above.
- **Vertical Netting (Q905)**: clean list, no grid lines, bold item names with the description under them, Total Price AED, stamp and signature.
- **ALBA Shaft Gate (Q918)**: clean list, the photo centred under its line, the amount in words beside the total, terms without colons, no stamp.
- **Innovo Safety Net (Q923)**: compact clean list with small description text, a bold **line above the total** (type it in the box under the lines, e.g. the warranty), the amount in words, no stamp.

## Move and resize photos, stamps and signatures on the quotation paper (Dec 2026) 🖼️
Keywords: move photo, drag picture, resize image, bigger, smaller, corner, stamp, signature, another stamp, second signature, plus, remove stamp, picture size, same size

On the live paper beside a quotation you are writing, every photo, stamp and signature has a thin blue frame.
- **Move**: drag it anywhere on its page. A moved photo leaves its line and stays where you put it; **↩** puts it back on its line.
- **Bigger or smaller**: drag a corner; the picture keeps its shape. A photo made bigger or smaller on its line stays on its line (its Picture height changes too).
- **Another stamp or signature**: click **+** on the stamp or the signature: **Same stamp** (or signature) or **Another…** to upload a different picture. **×** removes one. When all are removed, **+ Stamp** / **+ Signature** at the top of the paper puts one back.
- **Same size for the next one**: the last size you changed (photo, stamp or signature) is the size of the next stamp, signature or line photo you add.
- The PDF you send or download looks exactly like the paper on the screen. The ALBA (Q918) and Innovo (Q923) formats have no stamp.

## Product form like Odoo (Dec 2026) 📦
Keywords: product form, sales description, description on quotation, barcode, tags, product type, service, combo, sales purchase tick, track inventory

Products, parts and raw materials open like Odoo's product form: the big name with **Sales** and **Purchase** ticks under it and the photo on the right; tabs **General Information** (Product Type Goods / Service / Combo, Track Inventory by quantity / lots / serial number, Quantity On Hand, Unit of measure, Sales Price with the price incl. 5% VAT, Cost, Category, Reference, Barcode, Tags, Internal Notes), **Sales** (shown while Sales is ticked: **Sales Description** and the name on delivery papers), **Purchase** (while Purchase is ticked: the reordering rule; materials also bundle and section rates), **Attributes & Variants** (parts) or **Options** (products) and **Inventory** (route, dimensions, putaway, removal, opening stock; products: quantity and the product parts).
- The **Sales Description** fills the description of every new quotation line for that item, so it is typed once. It can still be changed on each quotation. A word between *stars* prints red. Internal Notes never print.
- Untick **Sales** and the item is no longer offered on new quotation lines or in the Catalog.
- A **Service** (e.g. Training, Transportation) shows no "in stock" text on the quotation.

## Factory floor: work clock, scrap, close job, capacity plan and What if? (Dec 2026) 🏭
Keywords: start step, pause, worker, good pieces, scrap, scrapped, close job, lock job, planned and real, capacity, machine hours, holiday, machine stopped, late container, what if

- **Work steps**: open a released production order. **Start** asks who does the work (optional) and starts the clock. **Pause** stops it and asks why; pieces finished so far can be counted. **Continue** starts it again. **Done** asks **Good pieces**, **Scrapped pieces** and **Actual minutes** (filled in from the clock). One worker cannot be on two running steps.
- **Scrapped pieces**: they are filled in on **Receive pieces**. Their raw material leaves the stock, they do not come into stock, and their cost goes to the good pieces. To make them again, use a new production order (Plan to order shows what is missing).
- **Close job**: on a completed production order. **Planned and real** compares pieces, material, time and cost (Operations does not see cost). Steps without a real time are asked. An open quality check of the job must be finished first. After closing nothing on the job can change; only an administrator can press **Open again**.
- **Working hours**: Manufacturing → **Work Centers** (`#/workcenters`) → open one → machines, workers, working hours a day, working days. Without hours the plan counts 1 machine, 8 hours, Monday to Saturday.
- **Capacity plan** (`#/capacity`, Planning): how full each work center is for the next 6 weeks, and for every job its start, finish, what it waits for and whether it is late. The job needed first goes first; a step starts when the step before it is finished. **Machine stopped or holiday** records days that do not count.
- **What if?** (a tab on Capacity plan): a purchase or container is late, or a machine stops. It shows which deliveries move and by how many days. Nothing is saved.

## Bill check, stock counts, checklists, forecast, maintenance, piece register, server alerts, two-step sign-in (Dec 2026) 🛡️
Keywords: bill price check, tolerance, same bill number, alternative BOM sign off, stock count, recount, blind count, checklist, steps before, forecast, freeze plan, maintenance, service due, piece mark, heat number, off-cut, recall, scanner, closed alerts, two-step sign-in, authenticator, 2FA, lost phone

- **Bill check**: posting a vendor bill compares it with its purchase. The same bill number twice for one vendor is refused. A line priced above the purchase price by more than **Settings › Purchase › Bill price check** (%) is posted only by a Manager, who types the reason.
- **Alternative BOMs**: made by one person, signed off (**Sign off** on the BOM) by another Manager before they are used.
- **Stock counts** (`#/counts`, Inventory): **Start a count** for one store. The counter types what is on the shelf without seeing the system number. Lines that differ are counted again by another person; a Manager decides each line and posts. Each changed line becomes a stock check with the counted and system number.
- **Checklists** (`#/flows`, Overview, administrators make them): steps for purchases (order, receive), sales (deliver), bills (post) and production orders (complete). A step that starts with "Manager:" is ticked by a Manager. One checklist is on per kind. Until every step on the document is ticked, the move is refused. Rework: a Manager starts the list again with a reason.
- **Forecast** (`#/forecast`, Planning): expected sales by item, month and chance (%). AMBS turns them into parts, from free stock, for 6 months. **Freeze** the plan; another Manager approves it; the next plan shows the difference.
- **Maintenance** (`#/services`, Manufacturing): a service for a work center every so many days. When it is due, no new step starts on that work center and the capacity plan leaves it out. Done by anybody, signed off by a Manager; the next service is planned by itself.
- **Piece register** (`#/marks`, Inventory): one mark per piece (item, lot, drawing, length). Quality releases it (Manager), then it can be cut (the part, the loss and the off-cut get marks ending -1 and -2), joined, moved, put on hold, scrapped, dispatched. **Recall** lists every piece made from a lot. Scanner files: one line per read (mark, station, time with a tab or ;); one wrong line changes nothing. The register moves no stock.
- **Server alerts**: the server checks the alert rules at every save and keeps since when each alert is open; **Closed alerts** on the Alerts page lists the last 300 that closed. There is no timer: nothing is checked while nobody saves.
- **Two-step sign-in** (Settings › Security): **Turn on**, scan the QR code with Google or Microsoft Authenticator, type the 6-digit code. From then on AMBS asks for the code after the password. Lost phone: the super admin opens the same setting, **Remove a code**, and types the person's email. Only on the website, not in the local copy, and not in the phone apps yet.
