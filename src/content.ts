export const github='https://github.com/Roopkumar213'
export const work=[
 {name:'DukaanSaathi',repo:'DukaanSaathi',type:'Voice commerce',stack:'Java 21 / Spring Boot / MySQL / React',
 problem:'A shopkeeper needs to record a sale without stopping to fill in a form.',
 decision:'I kept pricing and stock changes on the server. An extra confirmation step protects the ledger when a voice command is misunderstood.',
 result:'In development · 25+ secured endpoints and 30+ tests.',
 flow:['Merchant','WebSocket','AI intent','Stock check','Checkout'],
 notes:['“Sell two packets of rice.”','The session carries the request to the backend.','The model identifies the product and quantity.','The server checks stock and calculates the price.','After confirmation, a transaction updates the sale. Duplicate payment events are ignored.']},
 {name:'KEC BusConnect',repo:'Kec-Bus-Connect-Backend',type:'Live transport',stack:'Java 21 / WebSocket / STOMP / MongoDB',
 problem:'Students need to know where their bus is, even when GPS updates arrive late.',
 decision:'I used one subscription channel per bus. Clients maintain a connection, saving repeated requests for unchanged locations.',
 result:'40+ REST endpoints · Four roles · 250 m stop radius.',
 flow:['Bus GPS','Backend','ETA','Bus channel','Student'],
 notes:['The bus reports its latest coordinates.','The server classifies readings using 30 and 180 second freshness thresholds.','Distance and travel direction inform the arrival estimate.','STOMP publishes a trip update to the relevant bus channel.','Subscribed students receive the update. This route is illustrative.']},
 {name:'Loan underwriting',repo:'ARMEK-Financial-Services',type:'Research prototype',stack:'Python / FastAPI / Generative AI',
 problem:'A lending workflow can waste checks by processing applicants who fail early eligibility rules.',
 decision:'I split onboarding and verification into workers. A central coordinator tracks every session and decides when to stop.',
 result:'47% fewer simulated bureau checks versus two baselines across 1,000 synthetic applications.',
 flow:['Applicant','Coordinator','Identity','Eligibility','Outcome'],
 notes:['Start an application.','The master assigns work and saves session state.','A worker performs identity checks.','An early rejection skips later checks.','Eligible cases continue to assessment. This is a research simulation.']},
 {name:'URL Shortener',repo:'UrlShortner',type:'Developer tools',stack:'Java / Spring Security / MySQL / Docker',
 problem:'Link analytics should not keep a visitor waiting for a redirect.',
 decision:'I moved analytics writes onto a separate thread pool. Counts can lag behind redirects, so the request can finish sooner.',
 result:'10,000 unique IDs in a 20-thread concurrency test, with zero observed collisions.',
 flow:['Request','Alias','Lookup','Redirect','Analytics'],
 notes:['A visitor opens a short link.','Resolve a custom alias or a Base62 code.','Find the stored destination.','Return the destination to the browser.','A separate executor records the visit asynchronously.']}
]
export const career=[
 ['Nov 2026 – Present','Full Stack Developer Intern','Arvin Software LLP','Building features and resolving defects for a bus booking platform.'],
 ['2024 – 2027 · Expected','B.Tech in Computer Science','Kuppam Engineering College','My focus is Java backend development, distributed workflows and AI integration.'],
 ['Jan – Jul 2024','Quality Inspector','Tata Electronics Systems Solutions via Neha Associates','Inspected products and documented defects for root-cause analysis and audits.'],
 ['2021 – 2024','Diploma in Electronics and Communication','Kuppam Engineering College','CGPA 7.5 / 10']]
export const skills=[['Backend','Java, Spring Boot, Spring Security, REST, WebSocket, STOMP'],['Data','MySQL, MongoDB, Spring Data JPA, Hibernate'],['AI Integration','Spring AI, LLM integration, MCP servers, Python, FastAPI'],['Delivery','React, Docker, Linux, GitHub Actions, Postman']]
export const lines=["Hi, I’m Roop Kumar.","I started in electronics, curious about how things work.","Now I build Java backends that track buses in real time","and help shopkeepers record sales by voice.","Let me show you how they work."]
