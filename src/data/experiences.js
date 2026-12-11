export const experiences = [
  {
    id: "SoS",

    title: "Software Engineer @ Seeds of Success",
    important: true,
    date: "Jan 2026 - Present",
    metadata:
      "Next.js • React • TypeScript • Python • FastAPI • OpenSearch • PostgreSQL • OpenLDAP • AWS S3 • Docker",

    thumbnail: "./images/experiences/sos_logo.jpg",

    description:
      "Building full-stack apps for KARA, Invisible Children's research and policy platform on child neglect.",

    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Spearheaded 3 full-stack apps for KARA, Invisible Children's research and policy platform on child neglect, as 1 of 2 developers",
          "Engineered an OpenSearch-powered document search (Next.js, TypeScript, FastAPI) with full-text queries and detailed filters (location, time period, sensitivity and topic tags), giving researchers and policymakers precise access to child neglect studies",
          "Architected a staged PDF upload pipeline that saves drafts in PostgreSQL, moves files to S3 through presigned URLs (boto3), and holds documents for admin review before indexing them in OpenSearch",
          "Implemented 3-tier role-based access control in an OpenLDAP-backed user and project directory, with an interface built for both small research teams and large university classes",
          "Established the frontend architecture, coding standards and data schemas that let the team grow from 2 to 4 engineers",
        ]
      },
      { type: "image-grid", images: [
        { src: "/images/experiences/sos_logo.jpg", caption: "Seeds of Success" },
        { src: "/images/experiences/kara_logo.jpg", caption: "Invisible Children: Kids at Risk Action (KARA)" },
      ]},
      { type: "text",
        content: "Seeds of Success is a nonprofit that provides advocacy and technical services to nonprofits serving underserved communities.\
          I volunteer there as a software engineer, and most of my work is for our client KARA (Kids at Risk Action), a division of Invisible Children that supports the people, policies, and programs improving the lives of abused and neglected children.\
          I also help manage our development workflow and research how AI can fit into our information systems.\
          \n \
          \n \
          KARA is a platform that helps researchers, data scientists, students, professors, and policymakers study child neglect and shape policy around it.\
          For most of my time on the project, the dev team was just me and KARA's lead developer, and I built three full-stack apps on the platform starting from a bare skeleton codebase.\
          Insight Search lets users find child neglect research through full-text search and detailed filters like location, time period, sensitivity, and topic tags, all powered by OpenSearch.\
          Insight Upload guides users through uploading a PDF and describing it in detail. Drafts are saved in PostgreSQL, files move to S3 through presigned URLs, and admins review each document before it's indexed for search.\
          Directory lets users look up people and projects, like a research group or a professor's class, with separate permissions for admins, team leads, and regular users.\
          My favorite challenge there was designing an interface that works just as well for a five-person research team as it does for a large university class.\
          \n \
          \n \
          All three apps use Next.js, React, and TypeScript on the frontend and Python with FastAPI on the backend, with sign-in handled by our own identity provider built on Node.js.\
          I also set the frontend architecture and coding standards, designed the LDAP and OpenSearch schemas, and set up the backend containers, which made it much easier for the team to grow from 2 to 4 engineers.\
          Before a designer joined, I handled the UI/UX myself through demos.\
          Building KARA taught me what a production-grade full-stack app really looks like: how to structure a backend, and how to write code that stays maintainable, scalable, and low on tech debt as a team grows.\
          \n \
          \n \
          Next up is dataset search for data scientists, with the same detailed filtering as Insight Search and, down the line, Jupyter integration and embedded web IDEs.\
          Project members will also be able to see the documents and datasets tied to their projects.\
          KARA is launching with university partners across the U.S., and I'll add metrics and links once it's live, so stay tuned!"
      },
    ]
  },




  {
    id: "Senra",

    title: "Computer Science Capstone @ Senra Systems",
    important: true,
    date: "Feb 2026 - Apr 2026",
    metadata:
      "React • TypeScript • Flask • PostgreSQL • ChromaDB • Node.js • Claude AI",

    thumbnail: "./images/experiences/senra_logo.webp",

    description:
      "Built an AI-powered tool that automates initial workflows for wire harness manufacturing as a CS capstone project.",

    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Designed and built a tool that automates initial workflows for wire harness manufacturing by extracting an iterable graph of connectors from visual schematics and utilizing RAGs for preliminary design review and manufacture instructions",
          "Architected and implemented a PostgreSQL database to support persistent data storage across the application, including schema design and integration with backend services and RAG data retrieval",
          "Built full stack features end-to-end, including user authentication and persistent project saving",
          "Turned 3 days of work into 30 minutes at ~$0.25 per harness table and ~$5 per Engineering Master with 40% part spec accuracy",
        ]
      },
      {
        type: "text",
        content: "Senra Systems was my CS capstone client a wire harness manufacturing company looking to automate the tedious, manual process of ingesting engineering documents into their systems.\
          Over 3 months, we interviewed, designed, and iterated until we finalized our product: an AI-powered snipping tool to generate a master design document that contained all the details that any engineer working on this harness would need.\
          \n \
          \n \
          The project is a pnpm monorepo with four components: a React + TypeScript frontend (Vite), a Flask backend, a PostgreSQL database, and a Node.js AMP integration adapter.\
          Users upload engineering images (BOMs, wire lists, RFQ pages, drawings) and JSON files through the frontend. \
          We then prompt the user to snip out relevant sections (like the snipping tool for screenshots) and pass this to the backend.\
          The backend uses Claude to extract raw JSON from each image, then runs a per-table fill pass against 17 canonical schemas and writes the results into PostgreSQL.\
          When working instructions are requested, the project data queries a ChromaDB RAG of past projects for few-shot examples, a draft is generated, and then refined against IPC-WHMA-A-620E compliance chunks from a second collection.\
          Final markdown instructions are persisted per project and rendered in the UI.\
          \n \
          \n \
          This was a great experience building a production-minded full-stack application with real client constraints and a tangible impact on manufacturing workflows. \
          In the end, we were able to deliver a product that reduced manual work time from 3 days to 30 minutes at a cost of ~$0.25 per harness table and ~$5 per Engineering Master with 40% part spec accuracy, which was a huge win for the team and Senra.\
          Photos not included for confidentiality reasons, but happy to discuss the project in more detail if you're interested!"
      },
    ]
  },
];