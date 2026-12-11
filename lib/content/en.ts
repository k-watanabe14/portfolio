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
      body: "I take projects from before requirements and scope are set, through to design. Project management is included.",
    },
    development: {
      name: "Development",
      body: "From the PoC to development, I design and build AI and web applications.",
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
        name: "Self-employed",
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
        "Move the R analysis code to a production system in Python",
        "Build the forecasting API on AWS Lambda and connect it to store ordering",
        "Analyze forecast errors by new products, event days and stockouts, and improve the logic",
        "Support turning other AI into systems as well, such as product display and shift optimization",
      ],
      result:
        "Demand forecasts by store × product × day now come out of production every day. Improvements were made for each source of error.",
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
        "Calculate order quantities from daily demand forecasts, taking stock and safety stock into account",
        "Design and develop six subsystems, including demand forecasting and order recommendation",
        "Set the test plan, test specifications and development guidelines, and verify with consistent quality",
        "Roll out to production while sharing progress with the client",
      ],
      result: "Store ordering staff can now check the recommended order quantity and place their orders.",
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
        "Develop a product that ingests large volumes of text for search and analysis",
        "Add an unsupervised classification feature that groups documents without labeled data",
        "Set up infrastructure and automated tests to keep improving the product",
        "Give demos to clients and propose new ways to use the product",
        "Develop together with the development team in the United States",
      ],
      result:
        "Similar documents are now grouped automatically even without labeled data, and can be searched and analyzed from different angles.",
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
        "Work out with the client what to detect, at what granularity and for what use, with the cameras already installed",
        "Check conditions that make detection hard, such as overlapping people and lighting, with recorded data",
        "Count people with an object detection model, and validate the accuracy against counts made by eye",
        "Consider ways to use only the head count, without keeping video, to show vacant rooms and control air conditioning",
      ],
      result:
        "Established that head counts per room from video can be used to show room availability and to control air conditioning.",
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
        "Build a regression model that predicts departure times from arrival and departure records",
        "Design seating logic that switches between comfort and efficiency depending on the share of free seats",
        "Build the prediction and seating API on AWS, called from the reception terminal",
        "Set up automatic, periodic retraining of the model",
        "Put admin screens and monitoring in place, and roll it out in a form that can be operated",
      ],
      result:
        "The reception terminal now calls the prediction API and automatically assigns a seat that suits how busy the store is. The prediction model is retrained automatically on a schedule.",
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
        "Map the current adjustment work and list the conditions that have to be met",
        "Define the conditions as constraints, split into “must meet” and “meet if possible”",
        "Develop an optimization model that generates a reworked plan when someone is absent",
        "Design a flow in which staff review the plan and adjust it",
      ],
      result:
        "Conditions that had been unwritten rules are now defined as constraints, and reworked plans for absences are generated automatically.",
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
        "Split the generative AI processing into stages to shorten the response time, so it can be used on the spot",
        "Reconcile the two results with a custom algorithm to settle each field's value",
        "Prepare ground-truth data, and evaluate and improve the accuracy by F-score",
        "Implement an app that passes the extracted results to the business system",
      ],
      result:
        "Combining OCR's accurate text with generative AI's grasp of the layout, the needed fields can be extracted even from forms in different formats.",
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
        "Find documents related to a question and generate an answer with sources",
        "Build a batch job that ingests internal documents and creates the search index",
        "Understand how it is used through a usage dashboard",
        "Pass the internal security review and roll it out to group companies",
      ],
      result:
        "Built an internal chatbot, used by several thousand employees, that answers from internal documents. Also put in place what operations and reviews require.",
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
        "Understand each department's data and workflow through interviews",
        "Organize the As-Is and To-Be, and design which data to collect and how it flows",
        "Build a data platform that collects, cleans and integrates data from across the company (in progress)",
        "Analyze and visualize the collected data, and connect it to the use of generative AI",
      ],
      result:
        "Created a roadmap for using data across the company. Based on the As-Is and To-Be, the data platform is now being built.",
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
        "Bring sign-ups, check-in, event reports and book records into one app",
        "Build it with Next.js, Supabase and Vercel, with AI agents handling implementation and tests",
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
    },
  },
};
