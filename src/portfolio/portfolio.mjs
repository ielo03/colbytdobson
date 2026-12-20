export const featured = [
  {
    "name": "Serve Receive Tracker",
    "summary": "Track serves and passes during drills. Compare players and practices.",
    "url": "/servereceive",
    "label": "Open tracker",
    "sprite": 4
  },
  {
    "name": "Questionable Cocktails",
    "homeSummary": "Expertly concocts authentic, one-of-a-kind cocktails, crafted spontaneously without the constraints of traditional recipes",
    "summary": "Pick a style, list what’s on hand, or let me surprise you.",
    "url": "/questionablecocktails",
    "label": "Mix a drink",
    "sprite": 5
  }
]

export const projects = [
  {
    "slug": "astronomical-spectra",
    "name": "Astronomical spectra",
    "tag": "Machine learning",
    "summary": "Testing how well our team’s foundation model estimates redshift and detects rare objects in noisy astronomical spectra.",
    "tech": [
      "Foundation models",
      "High-performance computing",
      "NERSC",
      "Spectroscopy"
    ],
    "bullets": [
      "Helping train and evaluate our team’s model on astronomical spectra to improve redshift estimates in noisy observations and flag rare objects during active surveys.",
      "Running controlled ablation studies and benchmarks on NERSC’s Perlmutter supercomputer using millions of spectra to isolate the effect of individual architectural changes.",
      "Training probes on the model’s embeddings to evaluate which general properties of astronomical spectra they encode.",
      "Designing interpretable prediction heads to identify the spectral features that contribute to each prediction and evaluate the tradeoff between interpretability and accuracy.",
      "Building resumable data and training pipelines to address I/O bottlenecks and automate comparisons across experiments."
    ],
    "sprite": 0
  },
  {
    "slug": "embedded-arcade",
    "name": "Embedded arcade",
    "tag": "Embedded systems",
    "summary": "Built a multiplayer arcade system around Raspberry Pi Picos with a custom display driver and timing protocol.",
    "tech": [
      "C++",
      "Pico SDK",
      "RP2040",
      "SPI",
      "DMA"
    ],
    "bullets": [
      "Implemented an ST7796S display driver with the Pico SDK for a 320 × 480 display. A single RGB565 frame requires 307,200 bytes, exceeding the RP2040’s 264 KB of SRAM.",
      "Divided each frame into four sections and alternated between two reusable buffers, overlapping pixel generation on one core with 16-bit SPI transfers via DMA.",
      "Read the display’s scanline over SPI to synchronize transfers with its refresh cycle without a dedicated timing wire. Achieved 18.7 full-screen updates per second without visible tearing in a solid-color test.",
      "Designed a fault-tolerant timing protocol to synchronize one controller and multiple players over two signal lines."
    ],
    "sprite": 1
  },
  {
    "slug": "cerberos",
    "name": "cerberOS",
    "tag": "AI infrastructure",
    "summary": "Co-designed a multi-user agent runtime with distributed task execution, tool integration, and persistent memory.",
    "tech": [
      "Go",
      "NATS",
      "PostgreSQL",
      "pgvector",
      "REST"
    ],
    "bullets": [
      "Co-architected a microservice runtime that breaks requests into tasks and coordinates planning, retrieval, and tool execution across agents.",
      "Designed REST APIs and revised NATS message routing to improve service reliability and make requests traceable across service boundaries.",
      "Implemented retrieval-augmented memory with PostgreSQL and pgvector to store user preferences and retrieve relevant context from previous sessions."
    ],
    "url": "https://github.com/ielo03/cerberOS",
    "label": "View repository",
    "sprite": 2
  },
  {
    "slug": "self-play-go",
    "name": "Self-play Go engine",
    "tag": "Reinforcement learning",
    "summary": "Built a Go engine that combines self-play, policy and value networks, and Monte Carlo tree search.",
    "tech": [
      "Python",
      "PyTorch",
      "Monte Carlo tree search",
      "PUCT"
    ],
    "bullets": [
      "Implemented a self-play pipeline that uses convolutional neural networks to rank candidate moves and estimate win probability from board positions.",
      "Integrated policy and value predictions into Monte Carlo tree search using PUCT to balance exploration with moves favored by the model.",
      "Generated training data by sampling opponents from earlier model checkpoints and built replay tools to inspect individual games.",
      "Automated candidate evaluation against the reigning champion so only stronger models advance to the next training cycle."
    ],
    "sprite": 3
  }
]
