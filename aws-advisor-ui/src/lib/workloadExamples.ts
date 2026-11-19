export const WORKLOAD_EXAMPLES = [
  {
    id: "shop",
    title: "Web shop",
    label: "flash-sale e-commerce",
    prompt:
      "Flash-sale e-commerce site. We expect 50 000 registered users and up to 2 000 concurrent shoppers during sale windows. Traffic is very bursty. We need a database and probably a cache layer.",
  },
  {
    id: "api",
    title: "SaaS API",
    label: "steady SaaS API",
    prompt:
      "B2B SaaS REST API with about 500 registered customers. Traffic is steady, roughly 80 req/s at peak. Needs a relational database, no GPU.",
  },
  {
    id: "batch",
    title: "Batch job",
    label: "nightly batch processor",
    prompt:
      "Nightly CSV batch job that processes 10 GB of transaction data. Runs once at 2 AM, single concurrent job, no real-time users. No persistent database needed.",
  },
  {
    id: "inference",
    title: "Inference",
    label: "ML inference service",
    prompt:
      "Real-time ML inference endpoint for image classification. About 200 req/s, low latency required, GPU acceleration needed. No database.",
  },
] as const;

export type WorkloadPattern = (typeof WORKLOAD_EXAMPLES)[number]["id"];
