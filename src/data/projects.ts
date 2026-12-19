export type Project = {
  id: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  github?: string;
  image?: string;
  imageAlt?: string;
};
const asset = (name: string) => `${import.meta.env.BASE_URL}projects/${name}`;
export const projects: Project[] = [
  {
    id: "keliri",
    name: "Keliri Advertising Platform",
    category: "Mobile & full-stack",
    description:
      "A mobile advertising experience and administrative portal for managing ads, publishers, and accounts. Built during my Vinidra Softtech internship.",
    tags: ["React Native", "React", "Next.js", "Spring Boot", "AWS"],
    image: asset("keliri.jpeg"),
    imageAlt: "Actual Keliri application screenshot from Vinith’s portfolio",
  },
  {
    id: "docquery",
    name: "DocQuery",
    category: "Applied AI",
    description:
      "Ask questions of your PDFs and trace answers back to their source pages. A React client, Express gateway, and Node RAG engine using Pinecone and Groq.",
    tags: ["React", "Node.js", "Express.js", "Pinecone", "RAG", "LLM APIs"],
    github: "https://github.com/Vinithsaireddy/DocQuery",
  },
  {
    id: "chipzo",
    name: "ShopChipzo",
    category: "Freelance / commerce",
    description:
      "An electronics storefront with a product catalogue, cart, checkout, and order tracking. Connected to a Node.js backend and vendor dashboard.",
    tags: ["React", "Node.js", "MongoDB", "Cloudflare R2"],
    github: "https://github.com/Vinithsaireddy/Chipzo",
    image: asset("chipzo.png"),
    imageAlt: "Actual ShopChipzo interface screenshot from Vinith’s portfolio",
  },
  {
    id: "camera",
    name: "Forensic Camera Model Identification",
    category: "Computer vision",
    description:
      "Exploring camera-source identification through convolutional neural networks, sensor-pattern noise, and signal processing.",
    tags: ["Python", "CNN", "PRNU", "Signal processing"],
  },
  {
    id: "driver",
    name: "Smart Driver Monitoring",
    category: "Computer vision",
    description:
      "A driver-monitoring project combining YOLO-based visual detection with a Flask application.",
    tags: ["Python", "YOLO", "Flask"],
  },
  {
    id: "stocks",
    name: "AI Stock Analysis System",
    category: "Machine learning",
    description:
      "A stock-analysis project using XGBoost for modelling and SHAP to explain model outputs, served through Flask.",
    tags: ["Python", "XGBoost", "Flask", "SHAP"],
  },
  {
    id: "diastema",
    name: "Diastema Teeth Gap Analysis",
    category: "Computer vision",
    description:
      "Analysing tooth gaps using object detection and image segmentation.",
    tags: ["YOLO", "Image segmentation", "Computer vision"],
  },
  {
    id: "leaf",
    name: "Leaf Disease Detection",
    category: "Deep learning",
    description:
      "A two-stage pipeline combining leaf-region detection with DenseNet121 and EfficientNet-B0 classification on the PlantVillage dataset.",
    tags: ["Python", "TensorFlow", "YOLO", "OpenCV"],
  },
  {
    id: "heart",
    name: "Heart Disease Prediction",
    category: "Machine learning",
    description:
      "An exploratory machine-learning project using clinical parameters and scikit-learn pipelines for heart-disease prediction.",
    tags: ["Python", "scikit-learn", "Pandas"],
    github: "https://github.com/Vinithsaireddy/Al-Heart-Disease-Prediction",
  },
  {
    id: "forensic",
    name: "Forensic Analyzer",
    category: "Hackathon project",
    description:
      "An image and video authenticity analysis tool combining deep learning and computer vision.",
    tags: ["Next.js", "Node.js", "OpenCV", "Deep learning"],
  },
];
