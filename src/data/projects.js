export const projects = [
  {
    id: "oct",
    title: "OCT Retinal Disease Classifier",
    important: true,
    date: "Apr 2026 - May 2026",
    metadata: "Python • TensorFlow • CNN • Image Processing",
    thumbnail: "/images/projects/oct_thumbnail.png",
    description:
      "Deep learning pipeline for classifying retinal diseases from OCT images.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Built deep learning pipeline achieving 95% accuracy in classifying retinal diseases from 109,000+ OCT images across 4 categories (CNV, DME, DRUSEN, Normal)",
          "Designed preprocessing pipeline with multi-scale Gaussian denoising and CLAHE contrast enhancement, improving DRUSEN detection precision by 6%",
          "Implemented class-weighted loss functions to handle 5:1 class imbalance, achieving clinical-grade performance (0.82 F1-score) on rare pathologies",
          "Authored research paper analyzing architecture depth vs. preprocessing trade-offs; published code and documentation on GitHub"
        ]
      },
      { 
        type: "text", 
        content: "This was a semester project and research paper for BMI/CS 567: Biomedical Image Analysis, a class which focused on image processing and machine learning for medical imaging. \
          \n \
          \n \
          I wanted to choose a dataset that used a form of optical coherence tomography (OCT), so I went with retinal scans. \
          Since I got to design the paper, I decided to explore the impact of preprocessing techniques and architecture depth on model performance, which ended up being a really interesting analysis. \
          \n \
          \n \
          What I found out was that smart preprocessing can actually be more effective than just adding more layers to a CNN. \
          This was the case even when the weakest class (DRUSEN) was defined by very small features that wer easily drowned out by data augmented noise and Gaussian blur. \
          These results show that preprocessing can have a significant impact on model performance, and the combination of the two is often more powerful than either alone. \
          \n \
          \n \
          This was a fun project to work on since I got to write a full paper which you can read below!"},
      { type: "image-left", src: "/images/projects/oct_image_pipeline.png", caption: "Sample images with preprocessing applied", 
        text: "Here you can see two sample images of classes NORMAL and CME respectively. Since the data augmentation was applied in the kaggle source dataset, the preprocessing steps were crucial for improving model performance. \
          You can read more about the pipeline itself in the paper, but it involves a multiblur fusion, CLAHE contrast, and object removal. \
          More examples can also be seen in the paper. " },
      { type: "image-right", src: "/images/projects/oct_cs_photo.jpg", caption: "Photo in the old CS building", 
        text: "Here's a photo I took of me and my friend who was also in BMI 567 in the old and deserted CS Building. \
          This is also the day I found out that the smallest of my models took 40 minutes to train on the 109,000+ image dataset, which was not a fun surprise. \
          The larger models with ~1M parameters took around 90 minutes to train. Luckily we went for pizza so I could leave my computer open. "}, 
      { type: "pdf", header: "Check out my research paper!", src: "/images/projects/OCT_Retinal_Scan_Research_Paper.pdf", caption: "Research paper", height: "1000px" },
      { type: "github", url: "https://github.com/rtfeng101/oct-retinal-classifier" }
    ]
  },



  {
    id: "computer-networks",
    title: "Computer Networks: Virtual Switch, Router & TCP",
    important: true,
    date: "Oct 2025 - Dec 2025",
    metadata: "Java • Mininet • UDP • TCP • Routing • Networking",
    thumbnail: "/images/projects/networks_thumbnail.png",
    description:
      "Implementations of a learning switch, virtual router, and TCP over UDP.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Implemented a learning Ethernet switch with MAC-based forwarding and timeout aging in Java using Mininet and POX",
          "Built a virtual IP router with longest-prefix-match route lookups, IPv4 checksum verification, TTL decrement, and ARP caching",
          "Extended the router with RIPv2 distance-vector routing, including heartbeats, triggered responses, and route expiry for dynamic topology convergence",
          "Implemented TCP Tahoe over UDP, including slow start, congestion avoidance, and fast retransmit"
        ]
      },
      { 
        type: "text",
        content: "This was a three-part semester project for CS 640: Introduction to Computer Networks, where each assignment built on the last to create a more complete networking stack from scratch.\
          \n \
          \n \
          The first two parts focused on the data and network layers. My team implemented a learning Ethernet switch that builds its own MAC address table by snooping on incoming frames, and times out stale entries after 15 seconds. \
          From there we built a virtual IP router on top of it, handling longest-prefix-match lookups, checksum verification, and TTL decrement. \
          The third assignment replaced the static route table with a live RIPv2 implementation, so routers could discover each other, share distance vectors every 10 seconds, and converge automatically when a link went down. \
          Testing failover on many different topology configurations with downed and cycled routers was a great way to see it actually working.\
          \n \
          \n \
          The final assignment was the most involved: implementing TCP from scratch on top of raw UDP sockets. \
          That meant writing the three-way handshake, sliding window flow control, retransmission timeouts using an exponentially weighted RTT estimate, and fast retransmit on three duplicate ACKs. \
          We tested it by transferring files across a Mininet topology with a router configured to randomly drop 5% of packets, and verified the received file matched the original byte-for-byte using sha256sum."
      },
    ]
  },




  {
    id: "asteroids",
    title: "Asteroids",
    important: true,
    date: "Feb 2025 - Apr 2025",
    metadata: "React • CSS • JavaScript • Spring Boot • Java • Maven • JDBC • phpMyAdmin • GitLab",
    thumbnail: "/images/projects/asteroids_thumbnail.png",
    description:
      "Full-stack Asteroids game with user accounts, stats, and leaderboards.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Collaborated in a team of 6 to build a full-stack Asteroids game with user accounts, stat tracking, and leaderboards",
          "Defined the full tech stack (React, REST, Spring Boot, JDBC, MySQL) and contributed to cross-layer architecture decisions",
          "Designed and implemented the gameplay interface in React and integrated real-time game state via REST APIs"
        ]
      },
      {
        type: "text",
        content: "This was a semester-long team project for CS 506, where a group of six of us \
          built a full-stack rogue-like Asteroids game across three agile sprints.\
          \n \
          \n \
          My biggest contribution in the early sprints was defining the tech stack. \
          I researched REST APIs alongside Elias who covered gRPC, and we went with my approach. \
          I put together a demo using React/Vite, Spring Boot, and MySQL with RESTful communication \
          that became the skeleton the whole team built on. \
          From there I owned the frontend API layer, wiring up all the HTTP calls to the backend \
          endpoints that the team were building.\
          \n \
          \n \
          The most interesting part of the project was figuring out how to actually run the game. \
          After a lot of discussion, we decided to treat the React frontend purely as a rendering layer, \
          driven by a singleton game manager one of my teammates built in Java. \
          It sent each object's coordinates, travel angle, and sprite info as JSON, \
          and I rendered it all in React. I also created sprites for every object in the game \
          and did a lot of bug fixing on score submission toward the end of the final sprint.\
          \n \
          \n \
          I also organized a team-wide code review at the start of sprint 3 that doubled as a \
          planning session — we wrote deliverables, played planning poker, and filed issues all in one \
          sitting, which kept the last sprint on track. \
          \n \
          \n \
          We also used Scrum and extensive GitLab which was a fun learning experience. I also designed all of our assets and art.\
          I learned a lot about the iterative process and how communication and collaboration work in a software development team. \
          Pivoting and adapting to changing requirements (and deadlines) was a crutial part of this project. \
          Grinding and scrambling at the last second was fun and stressful since I was scrum master, but we pulled through with one of the best projects in the class."
      },
      {
        type: "image-grid",
        images: [
          { src: "/images/projects/asteroids_gameplay.png", caption: "Gameplay screenshot" },
          { src: "/images/projects/asteroids_main_menu.png", caption: "Main menu" },
          { src: "/images/projects/asteroids_asteroid.png", caption: "My asteroid sprite" },
        ]
      }
    ]
  },


  {
    id: "card-scanner",
    title: "Pokemon Card Scanner",
    date: "Jun 2025 - Jul 2025",
    metadata: "TensorFlow • React • Node.js • Python • Computer Vision • API",
    thumbnail: "/images/projects/card_scanner_thumbnail.png",
    description:
      "Full-stack app that identifies Pokemon TCG cards using computer vision and live market data.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Developed a full-stack application that identifies Pokemon TCG cards using computer vision and machine learning",
          "Implemented client-side image processing with TensorFlow.js and matched predictions against the Pokemon TCG API",
          "Integrated external APIs to fetch card attributes including rarity, set, and market value",
          "Designed a batch training pipeline using Python and Node.js to incrementally update models while optimizing storage usage"
        ]
      },
      { 
        type: "text", 
        content: "I was in China visiting family when I started this project.\
        This was also a bit after I got back into collectiong. So when trying to catalog my cards, I found out you have to PAY for visual recongition on apps.\
        So I took it in my own hands to create my own. I used tensorflow for training models in batches since my Macbook didn't have enough memory to run the entire model at once.\
        \n \
        \n \
        While this was a pretty small project, I learned two important lessons about visual recognition.\
        First, there must be some image processing and card isolation techniques to ensure accurate detection.\
        Second, because I was doing batch training locally, I would have a different model for every set of cards.\
        What I should have done was host the models on a cloud platform for better scalability and management like gcp."
      },
    ]
  },


  {
    id: "old_portfolio",
    title: "Old Personal Portfolio Website",
    date: "Aug 2024 - Sept 2024",
    metadata: "React • Next.js • TypeScript • CSS • JavaScript • Netlify",
    thumbnail: "/images/projects/old_portfolio_thumbnail.png",
    description:
      "Personal portfolio website designed and built from scratch, deployed at richardfeng.dev.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Designed and developed a personal portfolio website using React, Next.js, and TypeScript; deployed on Netlify",
          "Integrated custom-designed visual assets and responsive layouts for a clean, professional presentation"
        ]
      },
      {
        type: "text",
        content: "This was my first and old portfolio website that I built from scratch watching tutorials. \
          It became very boilerplate-y and hard to maintain as I added more projects and pages, which is what motivated me to build this new one.\
          Because this was my first large React project, I learned that hardcoding is bad (surprise). \
          This led me to stop updating it because it was very frustrating to update, which also motivated me to create this new portfolio after I graduated."
      },
      {
        type: "image-left",
        src: "/images/projects/old_portfolio_1.jpeg",
        caption: "Poorly cropped hero section",
        text: "Here's an example of what my old portfolio looked like. \
          It was very plain and not a fraction as creative or asthetic as the current portfolio. \
          It's actually so plain that I chose to not include an image grid of it because I'm at a lost for words to describe how mid it looks."
      },
      { type: "github", url: "https://github.com/rtfeng101/website" }
    ]
  },


  {
    id: "portfolio",
    title: "Minecraft Portfolio",
    important: true,
    date: "Jun 2026 - Jun 2026",
    metadata: "React • JavaScript • Vite • CSS • Netlify",
    thumbnail: "/images/projects/portfolio_thumbnail.png",
    description: "A Minecraft-inspired developer portfolio featuring custom UI design, interactive animations, and responsive project showcases.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Designed and developed a fully custom Minecraft-themed portfolio from the ground up using React and Vite",
          "Created reusable data-driven project, experience, and about-page components to simplify content management and low technical debt",
          "Implemented animated backgrounds, custom UI elements, and game-inspired styling while maintaining responsive layouts",
          "Deployed and maintained the site through Netlify with a custom domain and Git-based updates"
        ]
      },
      {
        type: "text",
        content: "This portfolio serves as both a personal website and a limit test of my front-end development skills. \
        \n \
        \n \
        I spent a long time debating about how to make my portfolio stand out and I landed on a Minecraft theme since it has all the elements I wanted. \
        The project was built with React, Vite, and vanilla CSS. \
        Learning from my past mistakes with my first portfolio, I emphasized reusable components and a data-driven architecture. \
        Project entries, experience sections, and personal information are defined through structured data objects, allowing new content to be added without modifying page logic.\
        \n \
        \n \
        A major focus of the project was balancing visual creativity with usability. \
        Features such as animated backgrounds, custom navigation, responsive layouts, and interactive project pages were details to create a more immersive and custom experience. \
        The result is a portfolio that is fun to create and look at while being a showcase of my development skills and projects.\
        \n \
        \n \
        I won't add any images of the portfolio here since you're looking at it right now (no way) and you should go explore it yourself! \
        \n \
        \n \
        And the panorama is my Minecraft house, yes it's made of birch, yes it is nice."
      },
      { type: "github" , url: "https://github.com/rtfeng101/new-portfolio" }
    ]
  },


  {
    id: "croptails",
    title: "CropTails",
    date: "Jan 2026 - Feb 2026",
    metadata: "Godot • GDScript • Game Development",
    thumbnail: "/images/projects/croptails_thumbnail.png",
    description: "A 2D farming game developed with Godot and GDScript",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Designed and implemented a modular game architecture in Godot using reusable state machines and component-based systems",
          "Built extensible entity behavior logic (player, NPCs, interactables) with minimal coupling between systems",
        ]
      },
      {
        type: "text",
        content: "I wanted to experiment with game dev since it was something I was always interested in.\
        I found a series of tutorials on Youtube that walked through building this game and follwowed along. \
        It was fun to work on and learning about game development was interesting because of how coupled and dependent the systems and scripts are.\
        \n \
        \n \
        I'm about half way through, and once I have less on the mental stack, I might return back to it. The code that I've got is on Github (somewhere)."
      },
      { type: "github", url: "https://github.com/rtfeng101/croptails"}
    ]
  },


  {
  id: "discord-bot",
  title: "Lobby Organizer Discord Bot",
  date: "Jun 2024 - Jul 2024",
  metadata: "Python • Discord API",
  thumbnail: "/images/projects/discord_thumbnail.png",
  description:
    "Discord bot that streamlines game lobby creation and player matchmaking.",
  sections: [
    {
      type: "bullets",
      heading: "Overview",
      items: [
        "Built a Discord bot that streamlines lobby creation for games, allowing users to create lobbies and find players via the Discord API",
        "Built commands that allow users to display and create lobbies with game title and starting time",
        "Increased ease of use through reactions and voice channel commands for a simple and clean UI",
      ]
    },
    { type: "text", content: "An old project. This exists only because it is on github." },
    { type: "github", url: "https://github.com/rtfeng101/lobby-assistant" }
  ]
},


{
  id: "minirel",
  title: "Minirel Database",
  date: "Mar 2024 - Apr 2024",
  metadata: "C++ • UNIX • DBMS • SQL",
  thumbnail: "/images/projects/minirel_thumbnail.png",
  description:
    "Single-user DBMS built in C++ capable of executing SQL queries over a custom storage engine.",
  sections: [
    {
      type: "bullets",
      heading: "Overview",
      items: [
        "Jointly designed and developed a single-user DBMS in C++ capable of executing SQL queries on remote UNIX machines",
        "Designed database architecture through relation tables and relational graphs in partnership with a peer",
        "Implemented a buffer manager, heapfile manager, and relational operators using pages, linked-list heapfile scanners, and SQL filter operations",
      ]
    },
    { type: "text", content: "An old project. It is a simple database management system built in C++." },
    ]
  },

  {
    id: "fruit-fly",
    title: "FlyBrain 2048: A Real Fruit Fly Connectome Learns to Play 2048",
    important: true,
    date: "Sept 2026 – Dec 2026",
    metadata: "Python • PyTorch • CUDA • Reinforcement Learning • NumPy • Pygame • neuPrint API",
    thumbnail: "/images/projects/fruit_fly_thumbnail.png",
    description:
      "A reinforcement learning agent whose neural network is wired from the real fruit fly connectome, trained with PPO to play 2048, with a real-time visualizer of the brain thinking through each move.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Built a reinforcement learning agent that plays 2048 using a recurrent network wired from the real fruit fly connectome: 4,632 neurons and 585,890 connections pulled from the Janelia FlyEM male CNS dataset via the neuPrint API",
          "Constrained the model to the biology: which neurons connect and whether each synapse excites or inhibits are fixed by the connectome, and only synapse strengths, time constants, biases, sensory input and motor readout are learned",
          "Trained with PPO and generalized advantage estimation in PyTorch/CUDA over batches of 128 parallel games, using a critic that reads its value estimate only from the circuit's 64 real dopamine neurons",
          "Reached a mean score of 11,900 over 200 evaluation games (~12× a random-move baseline), reaching the 1,024 tile in 56% of games",
          "Built a real-time Pygame visualizer that draws every neuron's traced branches at its true position in the fly, with signals pulsing along the real wiring and gradient-based attribution showing why each move was chosen",
          "Moved the 3D renderer to the GPU in PyTorch, drawing 13× more points (4M) at 3× the frame rate (48 to 15 ms per frame)"
        ]
      },
      {
        type: "text",
        content: "The question behind this project was simple: what happens if you take a real animal's wiring diagram and ask it to learn a task it never evolved for? \
          This project was also heavily inspired by what others have done with the fruit fly's connectome. \
          \n \
          \n \
          The network isn't a standard neural net with an invented architecture. Every neuron and connection comes from the fruit fly's nervous system. \
          Board cells feed sensory neurons, signal spreads through 4,000 interneurons over 8 recurrent time steps of 'thinking', \
          and the move is read from 64 descending neurons, the bottleneck that carries the fly's motor commands from its brain to its body. \
          Training can make a synapse stronger or weaker, but it can never add a connection or turn an excitatory synapse inhibitory, \
          because strengths are learned as positive multipliers on the connectome's synapse weights. \
          For the critic, I used the circuit's real dopamine neurons. In the fly these are thought to signal reward-prediction errors, \
          'that went better or worse than expected', which is the same signal PPO learns from. \
          \n \
          \n \
          The most surprising result came from data augmentation. 2048 plays the same when the board is rotated or mirrored, \
          so training on random rotations looked like free extra data. Instead, after the same 6,400 games, the fly averaged about 1,200 points with it and 2,600 without it. \
          An earlier run's motor readout showed why: the fly had developed a favourite direction (right outweighed left about 2.5 to 1.5), \
          pushing tiles into one corner, a classic 2048 strategy. Random rotation makes any fixed direction useless, \
          so the fly would have had to learn a much harder strategy that works from any orientation. \
          \n \
          \n \
          The visualizer turned out to be as much work as the model. The real neuron shapes add up to nearly 18 million skeleton segments, too many to redraw every frame on the CPU. \
          The flat views are precomputed as sparse pixel-by-neuron matrices, so lighting up the whole brain is a single matrix multiply, \
          and the rotating 3D view runs entirely in PyTorch on the GPU. \
          \n \
          \n \
          The project is still in progress. The agent reaches the 1,024 tile in more than half its games, but the 2,048 tile in only 1% so far. \
          Next I plan an ablation that freezes synapse strengths, to measure how much the raw wiring does on its own, \
          and a shuffled-connectome control, to test whether real fly wiring learns faster than a random network with the same statistics. \
          \n \
          \n \
          Along the way I learned to use Tailscale to connect my MacBook to my Windows laptop, so I could develop on the Mac and train on the laptop's GPU. \
          Once the concept was proven, this cut training time dramatically, and setting it up was a fun side project. \
          "
      },
      { type: "image-center", src: "/images/projects/fruit_fly_main.png", caption: "The fly brain playing 2048 in real time", large: true },
            { type: "image-list", items: [
        { src: "/images/projects/fruit_fly_front.png", caption: "Front view: activity spreading through the circuit",
          text: "Every neuron is drawn at its real position using its traced branches, colored by role: sensory (blue), interneuron (grey), \
            motor (orange) and dopamine (magenta). Over 8 time steps per move, activity spreads from sensory to motor neurons \
            as the probability of each move builds up below." },
        { src: "/images/projects/fruit_fly_top.png", caption: "Top view: signal paths along the real wiring",
          text: "The 60 strongest connections at each time step glow, with pulses following the signal's real route: \
            along the sending neuron's branches to the synapse, then along the receiving neuron's branches to its cell body." },
        { src: "/images/projects/fruit_fly_side.png", caption: "Side view: why the fly chose this move",
          text: "Each neuron's color shows how much it pushed the brain toward or away from its chosen move, \
            computed as firing rate times the gradient of that move's log-probability." },
        { src: "/images/projects/fruit_fly_3d.png", caption: "Rotating 3D view rendered on the GPU",
          text: "The whole circuit turns in perspective, rendered in PyTorch on CUDA: \
            4 million branch points at 15 ms per frame, compared with 300,000 points at 48 ms on the CPU." },
      ] },
      { type: "github", url: "https://github.com/rtfeng101/2048-fruit-fly", playUrl: "/projects/fruit-fly/play" }
    ]
  },

  {
    id: "lead-radar",
    title: "Lead Radar: AI Sales Intelligence for Roofing",
    important: true,
    date: "Sept 2026",
    metadata: "Python • FastAPI • PostgreSQL • React • LLM Agents • OpenAI API • Playwright",
    thumbnail: "/images/projects/lead_radar_thumbnail.png",
    description:
      "Full-stack pipeline that finds roofing contractors near a ZIP code, uses an LLM to grade how well each one fits a manufacturer, and writes an account brief for each lead.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Built a sales intelligence tool that finds GAF-certified roofing contractors near any ZIP code and ranks them as leads",
          "Designed a Postgres job queue with retries, backoff and crash recovery, scaling across concurrent workers with no double-processing",
          "Built a two-stage LLM matching engine that scores contractors against a 6-criterion rubric, citing evidence for each score",
          "Combined evidence from GAF profiles, NYC permit and license data, and Google reviews, matching records by phone number and business name",
          "Cached LLM grades by an input hash, so re-running unchanged data makes zero LLM calls",
          "Built a React + TypeScript UI with ranked leads, score breakdowns and rep notes, backed by 90+ pytest tests"
        ]
      },
      { type: "image-center", src: "/images/projects/lead_radar_main.png", caption: "Lead Radar dashboard", large: true },
      {
        type: "text",
        content: "The goal of this project was to help sales reps at a roofing distributor figure out which contractors are worth calling, and what to say when they do. \
          \n \
          \n \
          The part I found most interesting was deciding what the LLM should and shouldn't do. Instead of asking a model for a single 'match score', \
          the model only judges each rubric criterion (product fit, volume, reputation, licensing, brand alignment, tenure) and has to cite the evidence it used. \
          Code then does the math: criteria with no data are left out rather than counted as zero, citations to evidence that doesn't exist are dropped, \
          and uncited scores get their confidence capped. That way the headline number is always traceable back to real reviews, permits and licenses. \
          \n \
          \n \
          Real-world data turned out to be messier than expected. Contractors file permits under their registered legal name rather than their brand name \
          (for example, 'KNA Roofing' files as 'KNA Construction Group LLC'), and many residential re-roofs are never filed at all. \
          So the system treats 'searched and found nothing' differently from 'couldn't search this area', and uses permit counts only as a lower bound on how busy a contractor is. \
          \n \
          \n \
          One new tech that I used was Playwright for scraping, which I had never tried before."
      },
      { type: "image-list", items: [
        { src: "/images/projects/lead_radar_ui.png", caption: "Ranked leads and the detail panel",
          text: "The main view is a ranked list of contractors with a color-coded fit score. Selecting one opens a panel that starts with a summary and a suggested next step, \
            then gives talking points, watch-outs, and a breakdown of how the score was calculated so reps can trust or question the ranking. \
            Notes and status changes save straight to the database." },
        { src: "/images/projects/lead_radar_match.png", caption: "Manufacturer match with cited evidence",
          text: "Each contractor gets a GAF match percentage with a confidence level, a score per criterion, and the specific reviews, permits or licenses behind each judgement. \
            Re-running a ZIP code reuses cached pages and grades within a freshness window, so only data that has changed is fetched or graded again." },
        { src: "/images/projects/lead_radar_score.png", caption: "Rubric scoring breakdown with citations",
          text: "Each contractor is scored on six weighted criteria: product fit (25%), project volume (20%), reputation & workmanship (20%), \
          licensing & compliance (20%), brand alignment (10%) and stability & tenure (5%). \
          Every score comes with the model's reasoning and links to the exact reviews, permits or licenses it relied on, \
          so the final match percentage can always be traced back to real evidence." },
      ] },
      { type: "github", url: "https://github.com/rtfeng101/lead-radar" }
    ]
  },

  {
    id: "multi-tool-chat",
    title: "Multi-Tool AI Chat Agent",
    date: "Aug 2026",
    metadata: "Python • FastAPI • OpenAI API • LLM Agents • Tool Calling",
    thumbnail: "/images/projects/multi_tool_chat_thumbnail.png",
    description:
      "Case study: an LLM agent that routes and orchestrates 191 tools across 7 services to answer natural-language requests.",
    sections: [
      {
        type: "bullets",
        heading: "Overview",
        items: [
          "Built a POST /chat endpoint for a case study that answers natural-language requests using 191 mock tools across Gmail, Google Calendar, Google Drive, Slack, Linear, GitHub, and Perplexity",
          "Designed a two-stage architecture: an LLM router narrows 191 tools to a per-turn shortlist of 12 or fewer, then a tool-calling loop runs using only those schemas",
          "Folded service selection, tool selection, and ambiguity detection into a single routing call over a compact one-line-per-tool catalog, with a keyword-based fallback if the router fails",
          "Built the orchestration loop on the OpenAI Responses API with parallel tool execution, an iteration cap, and a forced final answer when the cap is reached",
          "Fed tool errors back to the model so it recovers or explains the failure instead of claiming success, and kept already-run tool calls in the log even if the LLM connection drops partway through"
        ]
      },
      {
        type: "text",
        content: "The case study came with a FastAPI server exposing 191 mock tools across seven services, and one empty endpoint to implement.\
        Everything else was fixed: the mock services, the API wiring, and the request/response schema. I could only edit the chat handler and a helpers package.\
        The endpoint had to return the assistant's reply along with a log of every tool call it made, including arguments, results, and errors, because that log was how it would be graded.\
        \n \
        \n \
        Grading was an automated suite of about 30 hidden scenarios, with state reset between runs.\
        It mixed single-service lookups, cross-service chains like reading an email and posting a summary to Slack, and multi-step plans.\
        It also had trick cases: ambiguous prompts where the right move is to ask a clarifying question, and requests for files that don't exist, where claiming success fails the test.\
        Latency and tool-call efficiency (calls made vs. the minimum needed) were tracked on the scorecard too."
      },
      {
        type: "text",
        content: "The central problem was scale. Putting all 191 tool schemas into every model call is expensive, and the model gets worse at choosing the right tool.\
        So I split the job in two: a cheap first pass reads a one-line summary of every tool and picks the handful this request needs,\
        and the main model only ever sees those.\
        \n \
        \n \
        Two lessons stood out. First, tool selection is not the hard part of an agent. The hard part is knowing when not to act:\
        asking which project someone means, or admitting a file doesn't exist instead of reporting that it was deleted.\
        Second, the tool-call log has to reflect what really happened. If a write already went through, it stays in the log even when a later step fails."
      },
      { type: "github", url: "https://github.com/rtfeng101/logistic-mcp" }
    ] 
  },

  {
    id: "3ds-sudoku",
    title: "Sudoku for the Nintendo 3DS",
    important: false,
    date: "Nov 2026 - Dec 2026",
    metadata: "C • devkitPro • libctru • citro2d",
    thumbnail: "/images/projects/3ds_sudoku_thumbnail.png",
    description:
      "A homebrew sudoku game for the 3DS system, with the full board on the top screen, touch controls on the bottom, and new puzzles made right on the console.",
    sections: [
      {
        type: "text",
        content: "I dug up my old 2DS and modded it to give it a new life. I wanted to look for a clean sudoku app, but couldn't find one. So I decided to make my own.\
        I started this project to learn about 3DS homebrew development and to make a sudoku game for the system that I actually liked using."
      },
      { type: "image-center", src: "/images/projects/sudoku_main.png", caption: "Home screen with a saved Medium game ready to continue" },
      { type: "image-list", items: [
        { src: "/images/projects/sudoku_medium.png", caption: "Mid-game on Medium, taking pencil notes",
          text: "The top screen shows the whole board, and the bottom screen zooms in on the 3x3 box you're working in, with a number pad, a pen/pencil switch for notes, and an eraser. \
            If a number repeats in a row, column or box it turns red, and once a row, column or box is filled in correctly it locks in so you can't mess it up later. There's a timer too." },
        { src: "/images/projects/sudoku_solved.png", caption: "A solved Easy puzzle",
          text: "Puzzles aren't hardcoded. The game makes a new one every time you pick Easy, Medium or Hard, and every puzzle has exactly one answer. \
            Easy only needs the basics, while Hard makes you actually use your pencil notes." },
        { src: "/images/projects/sudoku_history.png", caption: "Solve history",
          text: "If you quit halfway, you can pick the puzzle back up from the home screen. \
            Every solve gets saved with its difficulty, time and date, and you can replay any of them from the history." },
      ] },
      { type: "github", url: "https://github.com/rtfeng101/3dsudoku" }
    ]
  },

];