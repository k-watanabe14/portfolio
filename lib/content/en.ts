import type { Content } from ".";

const history =
  "In the four months from July to October, there were 339 PRs and about 170,000 lines of code, including tests.";

export const en: Content = {
  home: {
    kicker: "AI consulting and development",
    message: "From AI concepts to working systems.",
    accents: ["AI concepts", "working systems"],
    lead: "I can handle everything from shaping the idea before requirements and scope are set to proposals, PoCs, design and development.",
    steps: ["shaping the idea", "proposals", "PoCs", "design", "development"],
    people: [
      { value: 4093, unit: "", label: "people in total have joined Hon to Tabibito sessions (through November 2026)" },
      { value: 163, unit: "", label: "sessions held" },
      { value: 332, unit: "", label: "registered app users" },
    ],
    portraitAlt: "Photo of Kazuma Watanabe",
    consulting: {
      name: "Consulting & PM",
      body: "I start before anyone decides whether to build anything, by working out what to do, then put together the requirements and design. I also manage the project.",
    },
    development: {
      name: "Development",
      body: "I design and build AI and web applications.",
    },
  },
  about: {
    lead: "I lead AI projects as a PM and consultant. After leading internal systems projects at Japan Post, I decided I needed development experience and asked to be seconded to IBM Japan. At Accenture I built demand forecasting AI, and in 2023 I went independent.",
    note: "How I went independent, on note (in Japanese)",
    career: {
      "japan-post": {
        name: "Japan Post",
        points: ["Project leader for internal systems such as file sharing (about 150 people, including vendors)"],
      },
      ibm: {
        name: "IBM Japan (secondment)",
        points: [
          "Development and presales of a machine learning product for searching and analyzing large volumes of documents",
          "After returning from the secondment, mid-term IT strategy and the rollout of the remote work environment at Japan Post",
        ],
      },
      accenture: {
        name: "Accenture",
        points: [
          "Consultant, then manager in 2022",
          "Development and accuracy improvement of demand forecasting AI in retail",
          "Test team lead for a full-scale rollout",
          "Chatbot development",
        ],
      },
      independent: {
        name: "Freelance",
        points: ["PM, consultant and developer on AI projects"],
      },
    },
    clients: {
      coopy: { name: "Coopy Inc.", role: "PM and consultant" },
      signate: { name: "SIGNATE", role: "PM and consultant" },
      "jp-digital": { name: "JP Digital", role: "Developer" },
    },
    skillsLead: "What I have used at work",
    school: [
      { year: 2014, name: "Graduated from the School of Engineering, Osaka University" },
      {
        year: 2016,
        name: "Completed the master's program at the Graduate School of Engineering, Osaka University (Electrical, Electronic and Information Engineering)",
        note: "My research was on distributed cooperative control of mobile sensor networks",
      },
    ],
    exams: [
      { year: 2017, name: "Passed the Japan Chamber of Commerce and Industry Bookkeeping Examination, Grade 2" },
      { year: 2017, name: "Passed the Registered Information Security Specialist Examination" },
      { year: 2017, name: "Passed the Network Specialist Examination" },
      { year: 2018, name: "Passed the Database Specialist Examination" },
      { year: 2019, name: "Passed the Project Manager Examination" },
      { year: 2020, name: "TOEIC Listening & Reading Test: 795" },
    ],
    hometown: "Born and raised in Hyogo, now living in Chiba",
    bookclub: {
      alt: "Members of the Hon to Tabibito book club talking about books around a table",
      lead: "Head of the book club Hon to Tabibito",
      body: "I have headed the club since July 2023. It meets once or twice a week, and by November 2026 it had held 163 sessions with 4,093 participants in total. In October 2026, NHK's Ohayo Nippon aired a segment on the club.",
      link: "Hon to Tabibito website",
    },
    triathlon: {
      alt: "Kazuma Watanabe cycling in a triathlon race",
      lead: "Triathlon",
      body: "I also compete in races.",
    },
    travel: {
      alt: "Kazuma Watanabe looking down over a mountain valley",
      lead: "Travel",
      body: "I love to travel and have visited about 25 countries.",
    },
  },
  casesLead: "From demand forecasting to generative AI. From proposal to operation.",
  contact: {
    description: "For AI consulting and development work. I reply within one business day.",
    terms: [
      {
        icon: "rate",
        term: "Rate",
        value: "From 2 million yen per person-month",
        detail: "From 12,500 yen per hour (both excluding tax)",
      },
      {
        icon: "hours",
        term: "Hours",
        value: "Up to 120 hours a month",
        detail: "Short engagements are possible. Hours per day and days per week can be adjusted.",
      },
      {
        icon: "contract",
        term: "Contract and location",
        value: "Contractor (quasi-mandate)",
        detail: "Remote by default. In person only when needed.",
      },
      { icon: "consultation", term: "First consultation", value: "Free" },
    ],
  },
  firstSteps: {
    forecasting: [
      {
        title: "Look at the data",
        body: "You share two to three years of sales, stock and order records, and I check them for gaps and quirks",
      },
      {
        title: "Compare with today",
        body: "I forecast the same period and compare its misses with how orders are decided now",
      },
      {
        title: "Decide how to proceed",
        body: "I set out the stores and products likely to benefit, how it fits into the work, and the cost and timeline",
      },
    ],
    language: [
      {
        title: "Share the documents",
        body: "Tell me which documents are hard to search, with examples of what people ask",
      },
      { title: "Try grouping them", body: "You see the groups and search results on your own documents" },
      {
        title: "Decide how to proceed",
        body: "I set out the uses, where data can live and who can see it, and the cost and timeline",
      },
    ],
    vision: [
      {
        title: "Hear about the video and the goal",
        body: "Where the cameras are, what to count and how the counts will be used",
      },
      {
        title: "Test an existing model",
        body: "On recorded footage, I measure how far it can count and where it goes wrong",
      },
      {
        title: "Decide how to proceed",
        body: "I set out the expected accuracy, a setup that keeps no video, and the cost and timeline",
      },
    ],
    optimization: [
      {
        title: "Hear how you decide today",
        body: "We write down the rules your staff carry in their heads, going through past examples",
      },
      { title: "Solve a small case", body: "I make plans for a few past days and set them beside your staff's" },
      {
        title: "Decide how to proceed",
        body: "I set out the conditions to meet, the screens, and the cost and timeline",
      },
    ],
    "generative-ai": [
      {
        title: "Hear about the work and documents",
        body: "Which tasks take time, and which documents and data can be used",
      },
      {
        title: "Try it on real material",
        body: "On your own documents or forms, I measure how good the answers or the reading are",
      },
      {
        title: "Decide how to proceed",
        body: "We settle the security conditions, the cost and timeline, and the first department to use it",
      },
    ],
    "ai-development": [
      { title: "Hear what you want to build", body: "Who uses it, in what situations, and what gets in the way today" },
      { title: "Build the first screen", body: "I build the most-used screen as working software for you to try" },
      {
        title: "Decide how to proceed",
        body: "I set out the order of the remaining features, who runs what, and the cost and timeline",
      },
    ],
  },
  cases: {
    "demand-forecasting": {
      field: "Demand forecasting",
      title: "Sales forecasts by store and product",
      short: "Demand forecasting for store products",
      kind: "Previous employer (Accenture)",
      industry: "Retail",
      role: "Developer",
      roleDetail:
        "I handled requirements definition, the migration to Python, the API implementation and forecast improvements. The team was about 50 people, with 2 reporting to me.",
      summary:
        "Moved a retailer's demand forecast from R code written for analysis into a production system that runs every day.",
      challenge:
        "The demand forecast ran on R code written for analysis, and the next step was to run it every day as a production system. Forecast accuracy for new products and event days was also an issue.",
      actions: [
        "Moved the R analysis code to a production system in Python",
        "Built the forecasting API on AWS Lambda and connected it to store ordering",
        "Analyzed forecast errors by new products, event days and stockouts, and improved the logic",
        "Supported turning other AI into systems as well, such as product display and shift optimization",
      ],
      result:
        "Demand forecasts by store × product × day now come out of production every day. Improvements were made for each source of error.",
      reasons: [
        "The R code was meant to be run by an analyst on their own machine, with no daily scheduling or monitoring. I moved it to Python, which the operations team could maintain, and switched over only after checking store by store and product by product that the old and new code gave the same forecasts.",
        "Forecasts are requested mostly during the morning ordering hours and hardly at all otherwise. Lambda runs only when called, so it cost less and needed less upkeep than a server running all day.",
        "The average error says little about what to fix. Split by cause, it became clear that stockout days were days with nothing to sell, not days nobody bought, and should be left out of training.",
        "They could reuse the same store data and the same setup for running models in production every day. I applied the migration steps from the forecast to the other models.",
      ],
      hard: [
        {
          problem: "Forecasts from R and Python, which should have matched, came out slightly different",
          fix: "Went through differences in missing-value handling and rounding one by one, and built a check that compares old and new forecasts for each store and product",
          after: "Production was switched only after the gap was confirmed to be within an acceptable range",
        },
        {
          problem: "New products had no sales history, so their forecasts missed badly",
          fix: "Applied how similar products sold right after launch, shifting toward the product's own sales as they built up",
          after: "Large misses right after launch went down",
        },
      ],
      changes: [
        { label: "Who runs the forecast", before: "An analyst, by hand", after: "Production, every day" },
        {
          label: "How errors are read",
          before: "One overall average",
          after: "By cause: new products, events, stockouts",
        },
      ],
      stack: {
        flow: [
          { role: "Sales and stock", icon: "database", tech: ["PostgreSQL"] },
          { role: "Forecasting model", icon: "model", tech: ["Python"] },
          { role: "Forecast API", icon: "api", tech: ["AWS Lambda"] },
          { role: "Ordering screen", icon: "screen", tech: ["Vue.js"] },
        ],
        base: [
          { label: "Analysis before the move", tech: ["R"] },
          { label: "Source control", tech: ["GitHub"] },
        ],
      },
    },
    "order-recommendation": {
      field: "Demand forecasting",
      title: "Full rollout of order recommendations from daily demand forecasts",
      short: "Full rollout of forecasting and order recommendations",
      kind: "Previous employer (Accenture)",
      industry: "Retail",
      role: "Developer",
      roleDetail:
        "I handled test planning, leading the team and the development guidelines. The team was about 100 people, with 4 reporting to me.",
      summary:
        "At a retailer where stockouts and waste varied from store to store, ordering staff can now check a recommended quantity before ordering.",
      challenge:
        "The demand forecast had proven effective in a trial, and the next step was to make it usable in stores' daily ordering. Order quantities depended on staff experience, and stockouts and waste varied from store to store.",
      actions: [
        "Calculated order quantities from daily demand forecasts, taking stock and safety stock into account",
        "Designed and developed six subsystems, including demand forecasting and order recommendation",
        "Set the test plan, test specifications and development guidelines, and verified with consistent quality",
        "Rolled out to production while sharing progress with the client",
      ],
      result: "Store ordering staff can now check the recommended order quantity and place their orders.",
      reasons: [
        "Ordering exactly what was forecast leads to a stockout on any day the forecast is off. Safety stock is set from the forecast's range, and store stock and delivery lead time are subtracted to get the quantity to order.",
        "Splitting ingestion, features, forecasting, order calculation, hand-off to the screens and monitoring meant a fix in one part did not ripple into the others. With a team of about 100, each team could own its own part.",
        "With many teams, each checked “correct” in its own way. I wrote down the test granularity, how to prepare data and what reviews look at, so everyone worked to the same standard.",
        "If ordering staff do not trust the recommendations, they will not use them. We started with a limited set of stores and reviewed the gap between recommended and actual orders with the client every week.",
      ],
      hard: [
        {
          problem:
            "Stock data arrived from each store at different times, and some stores missed the morning calculation",
          fix: "For late stores, stock was estimated from the previous day's stock minus that day's sales, and monitoring flagged the stores that were late",
          after: "Every store got its recommendations by the morning ordering time",
        },
        {
          problem: "Calculations for every store and product did not finish overnight",
          fix: "Ran the calculation in parallel by store with Spark, and split model training (weekly) from forecasting (daily)",
          after: "The overnight run finished within its window",
        },
      ],
      changes: [
        {
          label: "How quantities are decided",
          before: "Staff experience",
          after: "Check the recommendation, then order",
        },
        {
          label: "Differences between stores",
          before: "Uneven stockouts and waste",
          after: "Adjusted on one shared calculation",
        },
      ],
      stack: {
        flow: [
          { role: "Sales and stock", icon: "database", tech: ["SQL"] },
          { role: "Features and training", icon: "files", tech: ["Spark"] },
          { role: "Demand forecast", icon: "model", tech: ["LightGBM"] },
          { role: "Order calculation", icon: "rules", tech: ["Python"] },
          { role: "Store ordering", icon: "system" },
        ],
        base: [
          { label: "Runs on", tech: ["AWS"] },
          { label: "Model management", tech: ["MLflow"] },
          { label: "Source control", tech: ["GitLab"] },
        ],
      },
    },
    "document-analysis": {
      field: "Natural language processing",
      title: "Automatic classification, search and analysis of large volumes of documents",
      short: "Document classification, search and analysis",
      kind: "Secondment (from Japan Post to IBM Japan)",
      industry: "In-house product",
      role: "Developer",
      roleDetail: "I handled development of the classification feature and demos for clients.",
      summary: "Developed a product that groups similar documents, even for clients who cannot prepare labeled data.",
      challenge:
        "Finding what you need in large volumes of text, such as internal documents and inquiries, takes time. Many clients also could not prepare labeled data.",
      actions: [
        "Developed a product that ingests large volumes of text for search and analysis",
        "Added an unsupervised classification feature that groups documents without labeled data",
        "Set up infrastructure and automated tests to keep improving the product",
        "Gave demos to clients and proposed new ways to use the product",
        "Developed together with the development team in the United States",
      ],
      result:
        "Similar documents are now grouped automatically even without labeled data, and can be searched and analyzed from different angles.",
      reasons: [
        "Clients' documents varied in format and volume, and building something custom for each client would not last. Ingestion, indexing and analysis were split into parts so that any document went through the same flow.",
        "A classification model needs thousands of labeled examples. Many clients could not prepare them, so I chose a method that groups similar documents without labels.",
        "Checking every release by hand kept improvements slow. Docker and Kubernetes gave the same environment everywhere, and releases went out only after the automated tests passed.",
        "Unsupervised classification only shows its value when people see the results. I built demos on material close to each client's documents and decided with them how to slice the groups.",
        "The core of the product was owned by the US team. I ran design discussions and reviews in English, and turned Japanese clients' requests into changes the product could take.",
      ],
      hard: [
        {
          problem: "The number of groups was hard to get right; they came out too fine or too coarse",
          fix: "Showed representative words for each group, and let users split and merge groups",
          after: "Clients could tune the groups to fit their own work",
        },
        {
          problem: "Word boundaries were wrong in Japanese documents, which broke the groups",
          fix: "Added an industry glossary to the tokenizer, and put a group-quality metric into the automated tests",
          after: "Groups stayed stable even in documents full of technical terms",
        },
      ],
      stack: {
        flow: [
          { role: "Document ingestion", icon: "document", tech: ["Java"] },
          { role: "Index and storage", icon: "database", tech: ["PostgreSQL"] },
          { role: "Large-scale analysis", icon: "files", tech: ["Spark"] },
          { role: "Unsupervised classification", icon: "model", tech: ["Python"] },
          { role: "Search and analysis screens", icon: "screen" },
        ],
        base: [{ label: "Runs on", tech: ["Docker", "Kubernetes"] }],
      },
    },
    occupancy: {
      field: "Image recognition",
      title: "Room occupancy and air conditioning management by detecting people",
      short: "Occupancy from camera video and air conditioning",
      kind: "Client project",
      industry: "Construction",
      role: "PM and developer",
      roleDetail:
        "I handled requirements definition, data analysis, model validation and coordination with the client.",
      summary:
        "Counted people in a construction company's office from existing cameras, and found the counts usable to show free rooms and control air conditioning.",
      challenge:
        "In a construction company's office, nobody could tell how much the meeting rooms and work areas were used, and finding a free room took effort. Air conditioning was sometimes left on in empty rooms.",
      actions: [
        "Worked out with the client what to detect, at what granularity and for what use, with the cameras already installed",
        "Checked conditions that make detection hard, such as overlapping people and lighting, with recorded data",
        "Counted people with an object detection model, and validated the accuracy against counts made by eye",
        "Considered ways to use only the head count, without keeping video, to show vacant rooms and control air conditioning",
      ],
      result:
        "Established that head counts per room from video can be used to show room availability and to control air conditioning.",
      reasons: [
        "Behind “count people” were two uses, showing free rooms and controlling air conditioning, and they needed different detail. We settled first whether a count per room was enough or a count per seat was needed.",
        "Camera positions and angles could not be changed. I first listed the hard conditions from real footage, such as people overlapping at the back of a meeting room or backlight in the evening.",
        "Before training a new model, I measured how far an existing one could count. I compared it with counts made by eye and tallied the kinds of scenes where it went wrong.",
        "Storing office video means getting employees' consent and a heavy management burden. The video is turned into a head count near the camera and only the number is sent, so no video is kept.",
      ],
      hard: [
        {
          problem: "When people overlapped, two were counted as one",
          fix: "Took the highest count over a few minutes as the room's head count",
          after: "Counts during meetings fluctuated less",
        },
        {
          problem: "In rooms with windows, detection dropped at certain times of day",
          fix: "Measured accuracy separately for each time of day, and decided to fill weak periods from the counts before and after",
          after: "It became clear at which times of day the counts can and cannot drive air conditioning",
        },
      ],
      stack: {
        flow: [
          { role: "Installed cameras", icon: "camera" },
          { role: "Counting people", icon: "model", tech: ["Python"] },
          { role: "Collecting head counts only", icon: "api", tech: ["AWS"] },
          { role: "Free rooms and air conditioning", icon: "screen" },
        ],
        base: [{ label: "Source control", tech: ["GitLab"] }],
      },
    },
    seating: {
      field: "Regression analysis",
      title: "Automatic seating at a store's reception, based on predicted departures",
      short: "Departure prediction and automatic seating",
      kind: "Client project",
      industry: "Manufacturing",
      role: "PM and developer",
      roleDetail:
        "I handled coordination and planning with the client, and development of the model, the API and automatic retraining.",
      summary:
        "Built a system that predicts when tables free up and guides guests to a seat that suits how busy the store is.",
      challenge:
        "At the stores the client runs, staff at a busy reception could not tell which table would free up when, so guiding and seating guests relied on experience. The client also wanted to change which tables to offer depending on how busy the store was.",
      actions: [
        "Built a regression model that predicts departure times from arrival and departure records",
        "Designed seating logic that switches between comfort and efficiency depending on the share of free seats",
        "Built the prediction and seating API on AWS, called from the reception terminal",
        "Set up automatic, periodic retraining of the model",
        "Put admin screens and monitoring in place, and rolled it out in a form that can be operated",
      ],
      result:
        "The reception terminal now calls the prediction API and automatically assigns a seat that suits how busy the store is. The prediction model is retrained automatically on a schedule.",
      reasons: [
        "Knowing when a table will free up lets staff decide in advance where to seat waiting guests. The prediction uses only what is known at reception, such as party size, time of day and the order.",
        "The client wanted roomy tables for comfort when it was quiet, and tables matched to party size for faster turnover when it was busy. The rules switch on the share of free seats, with thresholds each store can change.",
        "The reception terminals were the stores' existing ones and could not be rebuilt. The API only needs a call from the terminal, and it responds within a second.",
        "How long guests stay changes with the menu and the season. Retraining by hand would not last, so the model retrains weekly on new records and rolls back to the previous model if accuracy drops.",
        "Stores will not hand over seating unless staff can check and change the rules. Thresholds can be changed on screen, and monitoring flags slow or failed API calls.",
      ],
      hard: [
        {
          problem: "A few guests stayed very long, which pulled predictions toward the average",
          fix: "Predicted a range, “free by this time”, rather than a single time, and used the cautious end for seating",
          after: "Fewer guests were shown to a table that was not free yet",
        },
        {
          problem: "Layouts and table counts differed by store, so one set of rules did not fit",
          fix: "Made table combinations and thresholds per-store settings, editable from the admin screen",
          after: "New stores can be added with settings alone",
        },
      ],
      changes: [
        { label: "How tables are assigned", before: "Staff experience", after: "Automatically, from predictions" },
        {
          label: "Matching how busy it is",
          before: "The same guidance every time",
          after: "Switches with the share of free seats",
        },
      ],
      stack: {
        flow: [
          { role: "Reception terminal", icon: "phone" },
          { role: "Prediction and seating API", icon: "api", tech: ["AWS"] },
          { role: "Departure prediction", icon: "model", tech: ["Python"] },
          { role: "Table assignment", icon: "rules", tech: ["Python"] },
        ],
        base: [{ label: "Source control", tech: ["GitLab"] }],
      },
    },
    "shift-optimization": {
      field: "Combinatorial optimization",
      title: "Shift optimization under complex constraints when staff are absent",
      short: "Reworking shifts when staff are absent",
      kind: "Client project",
      industry: "Transportation",
      role: "Consultant",
      roleDetail: "I handled organizing the requirements and constraints, and running the project.",
      summary:
        "In transportation, shift plans that staff reworked by hand after each sudden absence are now generated automatically.",
      challenge:
        "Shifts involve pairing main and sub staff, overnight duties, the equipment each person can handle, caps on working hours, and meetings. Every time someone was suddenly absent, staff reworked the shifts by hand.",
      actions: [
        "Mapped the current adjustment work and listed the conditions that have to be met",
        "Defined the conditions as constraints, split into “must meet” and “meet if possible”",
        "Developed an optimization model that generates a reworked plan when someone is absent",
        "Designed a flow in which staff review the plan and adjust it",
      ],
      result:
        "Conditions that had been unwritten rules are now defined as constraints, and reworked plans for absences are generated automatically.",
      reasons: [
        "Most conditions lived in the heads of the staff who made the shifts and were not written down. We went through past reworks together, and I asked why each person had been put where they were and wrote the conditions down as we went.",
        "If every condition is a must, no plan exists on days with absences. Only conditions tied to safety and regulations are musts; the rest carry weights, so plans can be compared by how much they break.",
        "Absences usually come on the morning of the day, with no time to rebuild everything. I added a condition favoring fewer changes from the current shift, so the plans with the smallest impact come first.",
        "Using an automatic plan as is would worry both the staff and the site. Each plan shows which conditions it breaks and by how much, so staff can choose one and adjust it.",
      ],
      hard: [
        {
          problem: "Different staff weighted the same conditions differently",
          fix: "Had several staff choose among candidate plans for past reworks, and aligned the weights",
          after: "Plans now follow the same thinking no matter who uses it",
        },
        {
          problem: "With so many conditions, plans took a long time to compute",
          fix: "Limited the rework to the shifts around the absence first, widening the range only when that had no solution",
          after: "Plans come out in a time staff can wait for, even on the morning of the day",
        },
      ],
      changes: [
        { label: "How shifts are reworked", before: "By hand", after: "Generated automatically, chosen by staff" },
        { label: "Conditions to meet", before: "Unwritten rules", after: "Written down as constraints" },
      ],
      stack: {
        flow: [
          { role: "Shifts and staff", icon: "files" },
          { role: "Defining conditions", icon: "rules" },
          { role: "Optimization model", icon: "model", tech: ["Python"] },
          { role: "Reviewing reworked plans", icon: "screen" },
        ],
      },
    },
    "document-reading": {
      field: "OCR + generative AI",
      title: "Reading business forms in widely varied formats",
      short: "Reading business forms",
      kind: "Client project",
      industry: "Manufacturing",
      role: "PM",
      roleDetail:
        "I handled requirements coordination and planning, and led a development team of three developers of other nationalities.",
      summary:
        "At a manufacturer, combined OCR and generative AI to extract the needed fields from invoices and delivery notes once typed in by hand.",
      challenge:
        "At a manufacturing site, staff read invoices and delivery notes, in formats that differ by business partner, by eye and typed them into a business system. Because the contents are checked on the spot when received, reading speed also mattered.",
      actions: [
        "Read the text with OCR and the layout (where each field is and what it means) with generative AI, in parallel",
        "Split the generative AI processing into stages to shorten the response time, so it could be used on the spot",
        "Reconciled the two results with a custom algorithm to settle each field's value",
        "Prepared ground-truth data, and evaluated and improved the accuracy by F-score",
        "Implemented an app that passes the extracted results to the business system",
      ],
      result:
        "Combining OCR's accurate text with generative AI's grasp of the layout, the needed fields can be extracted even from forms in different formats.",
      reasons: [
        "Generative AI alone misreads digits in amounts and similar-looking characters. OCR alone needs the position of each field set for every partner's format, which means new setup for every new partner. Accurate characters and robustness to formats were given to separate systems.",
        "Asking for every field in one call kept people waiting about 20 seconds. Since forms are checked on the spot, the first call asks only for the form type and where the headings are, and the field-by-field reading then runs in parallel.",
        "Neither result is taken as right by default. Each value is compared with the OCR text at the same spot and checked against the total, subtotal and tax. Only fields where both look doubtful go to a person as “needs checking”, which cuts the checking work.",
        "So that missed fields and wrong values could be tracked as one number. About 200 past forms were typed in by hand as ground truth, and the weakest formats were fixed first.",
        "The screen lets staff look at and fix only the “needs checking” fields. A screen for reviewing every field would take as much work as typing.",
      ],
      hard: [
        {
          problem: "On forms whose line items ran over two pages, rows were cut off midway",
          fix: "Added a step that joins column positions and continuing rows across page breaks",
          after: "Multi-page forms are now read as a single list of line items",
        },
        {
          problem: "Stamps and handwritten notes overlapped the printed text",
          fix: "Told the generative AI to ignore seal impressions, and sent characters the OCR was unsure of to “needs checking”",
          after: "Wrong values are no longer settled on forms with overlaps",
        },
        {
          problem: "Business terms did not come across well to the development team",
          fix: "Wrote the specification in English on annotated copies of real forms, with an example for each field",
          after: "Fewer questions came back on the specification, and review round trips got shorter",
        },
      ],
      changes: [
        {
          label: "How data is entered",
          before: "Every field typed in by eye",
          after: "Fix only “needs checking” fields",
        },
        { label: "Time per form", before: "About 5 min", after: "About 1 min" },
        { label: "Reading accuracy", before: "—", after: "F-score 0.9+" },
      ],
      changesNote:
        "At the test operation stage (December 2025), measured on invoices and delivery notes from about 20 business partners",
      stack: {
        flow: [
          { role: "Form image", icon: "document" },
          [
            { role: "Reading characters", icon: "text", tech: ["PaddleOCR"] },
            { role: "Reading position and meaning", icon: "spark", tech: ["Claude"] },
          ],
          { role: "Reconciling and settling", icon: "merge", tech: ["Python"] },
          { role: "Review screen", icon: "screen", tech: ["Next.js"] },
          { role: "Business system", icon: "system" },
        ],
        base: [
          { label: "Runs on", tech: ["AWS"] },
          { label: "Source control", tech: ["GitLab"] },
        ],
      },
    },
    "generative-ai": {
      field: "Generative AI (RAG)",
      title: "Developing an internal chatbot",
      short: "Internal RAG chatbot",
      kind: "Client project",
      role: "Developer",
      roleDetail:
        "I handled everything from requirements and design to implementation, including the dashboard and batch jobs.",
      summary:
        "Built a system that answers from company rules and manuals with sources, and several thousand employees use it.",
      challenge:
        "There were many internal rules and manuals, and finding the information you needed took time. The company also needed an environment where generative AI could be used safely.",
      actions: [
        "Found documents related to a question and generated an answer with sources",
        "Built a batch job that ingests internal documents and creates the search index",
        "Tracked how it is used through a usage dashboard",
        "Passed the internal security review and rolled it out to group companies",
      ],
      result:
        "Built an internal chatbot, used by several thousand employees, that answers from internal documents. Also put in place what operations and reviews require.",
      reasons: [
        "A wrong answer about company rules can do real harm. Every answer comes with the document and passage it was drawn from, so people can open the source and check.",
        "Rules and manuals are revised almost every month. Re-registering them by hand after each revision would leave stale answers, so the document store is checked every night and only changed documents are re-indexed.",
        "Without knowing which departments ask what, and where answers fall short, there is no way to decide which documents to add next. Unanswered questions are collected and sent back to the document owners.",
        "Employees' questions include information that must not leave the company. The setup keeps data inside the company's Azure environment, and evidence was prepared for each item of the review.",
      ],
      hard: [
        {
          problem: "In documents heavy with tables and lists, search picked up the wrong passages",
          fix: "Re-split documents by headings and tables, and indexed each chunk together with its heading",
          after: "Questions about specific rule clauses now bring up the right passage first",
        },
        {
          problem: "It answered plausibly even about things not in the documents",
          fix: "When no supporting document is found, it says so and returns only links to the closest documents",
          after: "Answers without a source went down",
        },
      ],
      changes: [
        { label: "Finding a rule", before: "Open documents and search", after: "Ask and get an answer with sources" },
        { label: "Who uses it", before: "—", after: "Several thousand employees" },
      ],
      stack: {
        flow: [
          { role: "Internal documents", icon: "files" },
          { role: "Indexing batch job", icon: "database", tech: ["Python"] },
          { role: "Search and answer generation", icon: "spark", tech: ["Azure"] },
          { role: "Chat screen", icon: "screen", tech: ["Next.js", "TypeScript"] },
        ],
        base: [
          { label: "Usage dashboard", tech: ["Streamlit"] },
          { label: "Admin and logs", tech: ["Django", "MySQL"] },
        ],
      },
    },
    "data-platform": {
      field: "Data platform and data analysis",
      title: "Hands-on support for using company data",
      short: "Building a data platform and data analysis",
      kind: "Client project",
      industry: "Manufacturing",
      role: "PM and consultant",
      roleDetail: "I handle interviews, organizing issues and planning, and hands-on support for the client.",
      summary:
        "At a manufacturer with data scattered across departments, created a roadmap; a platform to bring it into one place is now being built.",
      challenge:
        "Business data was scattered across each department's files and systems, so aggregating and analyzing it took effort. There was also no foundation for using generative AI in the business.",
      actions: [
        "Understood each department's data and workflow through interviews",
        "Organized the As-Is and To-Be, and designed which data to collect and how it flows",
        "Building a data platform that collects, cleans and integrates data from across the company (in progress)",
        "Next, analyze and visualize the collected data, and connect it to the use of generative AI",
      ],
      result:
        "Created a roadmap for using data across the company. Based on the As-Is and To-Be, the data platform is now being built.",
      reasons: [
        "Where the data lived could only be found by asking around. For each department, I mapped which files are made each month, by whom, and where they go.",
        "Trying to collect everything would mean never starting to use any of it. Working back from the numbers used every month in management meetings narrowed down what to collect first.",
        "Departments write the same part numbers and business partners differently. A mapping table unifies them as data is collected, so everything goes into BigQuery in one form.",
        "The aim is to stop asking someone to aggregate the numbers every time they are needed. Power BI shows the meeting numbers first; beyond that, the goal is to let people ask Gemini about company data.",
      ],
      hard: [
        {
          problem: "The same part number was recorded differently by each department",
          fix: "Built a mapping table with each department's staff, applied every time data is collected",
          after: "Totals across departments became possible",
        },
        {
          problem: "Changing how data was entered would have added to the site staff's workload",
          fix: "Started by collecting the current files as they are, without changing how data is entered",
          after: "Data collection started without adding to the site's workload",
        },
      ],
      stack: {
        flow: [
          { role: "Department files", icon: "files" },
          { role: "Collecting and cleaning", icon: "merge", tech: ["Python", "SQL"] },
          { role: "Data platform", icon: "database", tech: ["BigQuery"] },
          { role: "Meeting numbers", icon: "chart", tech: ["Power BI"] },
          { role: "Asking company data (next)", icon: "spark", tech: ["Gemini"] },
        ],
      },
    },
    hontabi: {
      field: "AI-driven development",
      title: "Building and running an app for a book club's members and organizers",
      short: "Building and running a book club app",
      kind: "My own project",
      role: "Developer and head",
      roleDetail:
        "I handle everything: planning, design, development and operation. AI agents (Claude Code) write the code. I approve the direction and specifications, check the screens and decide whether to ship, and I keep a record of what was decided.",
      summary:
        "Bringing sign-ups and check-in for the book club Hon to Tabibito into one app, built alone with AI agents.",
      challenge:
        "Sign-ups, check-in and records ran on Google Apps Script, AppSheet and spreadsheets. The setup was split across tools, updates lagged, and managing participation took effort.",
      actions: [
        "Brought sign-ups, check-in, event reports and book records into one app",
        "Built it with Next.js, Supabase and Vercel, with AI agents handling implementation and tests",
        "Put in place what keeps the AI's work at a consistent quality, such as decision records, tests and CI",
        "Use it every day to run the club, and keep improving it through Issues",
      ],
      result:
        "Sign-ups, referral records and more are now managed in the app. Check-in is reflected instantly, and organizers' tasks take a press of a button.",
      notes: [
        {
          heading: "Usage",
          body: `As of November 2026: 332 registered users, 229 monthly users and about 70 users a day (90–100 on weekends). ${history}`,
        },
        {
          heading: "Hon to Tabibito",
          body: "A book club in Tokyo, started in July 2023. It meets on weekend and holiday mornings once or twice a week, with about 30 people each time. By November 2026 it had held 163 sessions with 4,093 participants in total.",
        },
      ],
      linkLabel: "Hon to Tabibito website",
      highlight: { value: 332, unit: "", label: "registered users (as of November 2026)" },
      reasons: [
        "With three separate tools, the same person's details had to be fixed in three places, and changes showed up late. Now one database serves every member and organizer.",
        "The club is run by one person with limited time. I chose a stack with no servers to manage, left the hands-on work to AI agents, and spent my own time on specifications and checks.",
        "AI agents do not remember what was decided in earlier conversations. Decisions are written down, and tests and CI stop anything that breaks them.",
        "The people who use it meet every week, so problems show up right away. Whatever comes up becomes an Issue, and small fixes ship again and again.",
      ],
      hard: [
        {
          problem: "AI agents wrote code that went against decisions already made",
          fix: "Kept the rules in a single place in the repository's documents, had agents read them before working, and checked them with tests",
          after: "The same correction no longer has to be repeated",
        },
        {
          problem: "Members all opened the app at once at check-in, and pages slowed down",
          fix: "Reworked how the most-opened pages fetch data, and had the check-in page read only the fields it needs",
          after: "No more queue in front of check-in",
        },
      ],
      changes: [
        { label: "Sign-ups and check-in", before: "Split across three tools", after: "One app" },
        { label: "Check-in updates", before: "Showed up late", after: "Instant" },
        { label: "Organizers' tasks", before: "By hand", after: "A press of a button" },
      ],
      stack: {
        flow: [
          { role: "Members' and organizers' phones", icon: "phone" },
          { role: "Screens", icon: "screen", tech: ["Next.js", "React"] },
          { role: "Reading and writing data", icon: "api", tech: ["Prisma"] },
          { role: "Database", icon: "database", tech: ["Supabase"] },
        ],
        base: [
          { label: "Runs on", tech: ["Vercel"] },
          { label: "Source control", tech: ["GitHub"] },
          { label: "Implementation and tests", tech: ["Claude Code"] },
        ],
      },
    },
  },
};
