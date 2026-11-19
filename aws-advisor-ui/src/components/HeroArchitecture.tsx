import { WORKLOAD_EXAMPLES, type WorkloadPattern } from "@/lib/workloadExamples";

const PATTERNS = {
  shop: {
    traffic: "Flash sale",
    trace: "0,21 12,21 18,18 24,20 31,5 35,18 42,13 46,2 50,18 58,15 64,20 76,20",
    description: "Example architecture: Users connect to an Application Load Balancer and reach an EC2 Auto Scaling group containing Amazon EC2. The application uses Amazon ElastiCache and Amazon RDS. The architecture is delivered as generated Terraform in main.tf.",
    caption: "what you get: a reasoned architecture and Terraform",
  },
  api: {
    traffic: "Steady traffic",
    trace: "0,16 8,15 15,17 22,13 29,15 36,12 43,15 50,13 58,15 65,12 72,15 76,14",
    description: "Example architecture: API clients reach Amazon EC2, which reads and writes to Amazon RDS. For a repository with a Dockerfile, InfraMind can also compare Amazon ECS on AWS Fargate.",
    caption: "For an API with a Dockerfile, the report can also compare Fargate task sizing with EC2.",
  },
  batch: {
    traffic: "Nightly run",
    trace: "0,21 20,21 24,20 27,4 41,4 45,20 49,21 76,21",
    description: "Example architecture: A nightly 10 GB CSV file is processed at 02:00 by a single Amazon EC2 worker, producing transformed records.",
    caption: "One EC2 worker handles the nightly file. The schedule and input size come from the sample workload.",
  },
  inference: {
    traffic: "Real-time requests",
    trace: "0,18 6,9 11,17 17,6 23,18 29,9 35,15 41,5 47,15 52,8 58,16 65,6 71,14 76,10",
    description: "Example architecture: A GPU-backed Amazon EC2 instance returns an image classification to callers. The sample workload targets 200 requests per second.",
    caption: "The workload targets 200 requests per second. Model latency and GPU throughput need a benchmark.",
  },
} as const;

function Service({ icon, label, className = "", detail }: {
  icon: string;
  label: string;
  className?: string;
  detail?: string;
}) {
  return (
    <div className={`landing-service ${className}`}>
      <img src={`/aws-icons/${icon}.svg`} alt="" width="48" height="48" />
      <div>
        <span>{label}</span>
        {detail && <small>{detail}</small>}
      </div>
    </div>
  );
}

function Connectors({ paths }: { paths: string[] }) {
  return (
    <svg className="landing-connectors" viewBox="0 0 400 356" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {paths.map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

function ShopFlow() {
  return (
    <>
      <Connectors paths={["M184 38H216", "M308 76V89H200V102", "M200 200V213H92V226", "M200 213H308V226", "M92 302V315H308V302", "M200 315V328"]} />
      <Service icon="users" label="Users" className="landing-users" />
      <Service icon="elastic-load-balancing" label="Application Load Balancer" className="landing-balancer" />
      <div className="landing-scaling-group">
        <Service icon="ec2-auto-scaling" label="EC2 Auto Scaling group" className="landing-scaling-label" />
        <Service icon="amazon-ec2" label="Amazon EC2" className="landing-compute" />
      </div>
      <Service icon="amazon-elasticache" label="Amazon ElastiCache" className="landing-cache" />
      <Service icon="amazon-rds" label="Amazon RDS" className="landing-database" />
      <code className="landing-terraform">main.tf</code>
    </>
  );
}

function ApiFlow() {
  return (
    <>
      <Connectors paths={["M184 38H216", "M308 76V89H200V102"]} />
      <Service icon="users" label="API clients" />
      <Service icon="amazon-ec2" label="Amazon EC2" className="landing-compute" />
      <Service icon="amazon-rds" label="Amazon RDS" detail="Relational data" className="landing-single landing-database" />
      <div className="landing-container-option">
        <p>Container alternative <span>with a Dockerfile</span></p>
        <div>
          <Service icon="amazon-ecs" label="Amazon ECS" />
          <span aria-hidden="true">→</span>
          <Service icon="aws-fargate" label="AWS Fargate" />
        </div>
      </div>
    </>
  );
}

function ComputeFlow({ batch }: { batch: boolean }) {
  return (
    <>
      <Connectors paths={["M92 76V103H200V130", "M308 76V103H200", "M200 230V284"]} />
      <div className="landing-input-node">
        <span>{batch ? "Run window" : "Request target"}</span>
        <strong>{batch ? "02:00" : "200 req/s"}</strong>
      </div>
      <div className="landing-input-node">
        <span>{batch ? "CSV input" : "Model input"}</span>
        <strong>{batch ? "10 GB" : "Image"}</strong>
      </div>
      <Service icon="amazon-ec2" label="Amazon EC2" detail={batch ? "Single batch worker" : "GPU inference worker"} className="landing-single landing-compute" />
      <div className="landing-single landing-output-node">
        <span>{batch ? "Job output" : "API response"}</span>
        <strong>{batch ? "Processed records" : "Predicted class"}</strong>
      </div>
    </>
  );
}

export function HeroArchitecture({ pattern = "shop" }: { pattern?: WorkloadPattern }) {
  const computeOnly = pattern === "batch" || pattern === "inference";
  return (
    <div role="img" aria-label={PATTERNS[pattern].description} className={`landing-flow${computeOnly ? " landing-flow-compute" : ""}`}>
      {pattern === "shop" && <ShopFlow />}
      {pattern === "api" && <ApiFlow />}
      {computeOnly && <ComputeFlow batch={pattern === "batch"} />}
    </div>
  );
}

export function ArchitecturePreview({ pattern, onChange }: {
  pattern: WorkloadPattern;
  onChange: (pattern: WorkloadPattern) => void;
}) {
  const selected = PATTERNS[pattern];
  return (
    <figure className="landing-architecture">
      <div className="landing-architecture-heading">
        <h2>Architecture preview</h2>
        <span className="landing-signal">
          {selected.traffic}
          <svg viewBox="0 0 76 24" width="58" height="22" aria-hidden="true" focusable="false">
            <polyline key={pattern} points={selected.trace} pathLength="100" />
          </svg>
        </span>
      </div>
      <fieldset className="landing-patterns">
        <legend className="sr-only">Example architecture</legend>
        {WORKLOAD_EXAMPLES.map((example) => (
          <label key={example.id}>
            <input type="radio" name="architecture-pattern" checked={pattern === example.id} onChange={() => onChange(example.id)} className="sr-only" />
            <span>{example.title}</span>
          </label>
        ))}
      </fieldset>
      <div className="landing-drawing">
        <HeroArchitecture pattern={pattern} />
      </div>
      <figcaption className="landing-architecture-caption">{selected.caption}</figcaption>
    </figure>
  );
}
