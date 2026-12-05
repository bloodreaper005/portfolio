// ─────────────────────────────────────────────────────────────
// CONTENT. Edit this file to change what the site says.
// (Colours, times and the Marathi background words live in stations.ts.)
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Sanat Pednekar",
  role: "Mechanical Engineer",
  degree: "M.S. Mechanical Engineering · UC San Diego",
  location: "San Francisco, CA",
  status: "Available now",
  lookingFor: "Full-time roles in robotics, aerospace and hardware",
  tagline: "Building autonomous flight systems and intelligent machines.",
  email: "sanatmphjs@gmail.com",
  // Put the PDF at public/Sanat_Pednekar_Resume.pdf so this link works.
  resume: "/Sanat_Pednekar_Resume.pdf",
};

// The opening "film" at the top of the page.
export const hero = {
  eyebrow: "Mechanical engineer · San Francisco · Available now",
  line1: "Sanat Pednekar",
  line2: "builds things that move.",
  board: {
    dest: "SAN FRANCISCO",
    ticker: "MECHANICAL ENGINEER · ROBOTICS · AEROSPACE · EMBEDDED SYSTEMS · M.S. UC SAN DIEGO · AVAILABLE NOW",
  },
  signal: [
    { word: "Model it.", note: "CAD · FEA · CFD" },
    { word: "Build it.", note: "Composites · 3D printing · GD&T" },
    { word: "Test it.", note: "NDT · flight tests · telemetry" },
    { word: "Fly it.", note: "VTOL · gliders · UAVs" },
  ],
  trainLine: "Hardware, firmware, and everything in between.",
  trainNote: "Mumbai → San Diego → San Francisco",
  trackLine: "What I work on, nearest first.",
  trackWords: ["Robotics", "Aerospace", "Embedded", "CAD · FEA", "ROS2", "ESP32"],
  goldenLine: "Six stops. One scroll.",
  goldenNote: "A portfolio in one scroll · Next stop: About",
};

export const about = [
  "I'm a mechanical engineer finishing my M.S. at UC San Diego, working at the intersection of robotics, aerospace, and embedded systems. I build things that move, sense, and adapt — from autonomous UAVs to contact-rich manipulation robots.",
  "My work spans ESP32 firmware, ROS2 manipulation pipelines, CNT-based structural health monitoring, and VTOL flight control. I care about systems that perform reliably under real-world constraints, not just in simulation.",
  "Before UCSD, I led hardware teams in SAE AeroDesign (5th globally), interned at Air India on GE90 and GEnx engine overhaul, and built embedded medical systems at Racing Upshots. I'm now based in San Francisco and looking for full-time roles in robotics, aerospace, and hardware.",
];

// Read one by one as you scroll through About.
export const aboutLines = [
  "A robot arm threads a cable by feel.",
  "A tilt-rotor swings from hover into flight.",
  "An ESP32 streams 14 channels at 350 Hz.",
  "Thirty engineers finish fifth in the world.",
];
export const aboutLast = "One engineer, end to end.";

export const socials = [
  { label: "GitHub",   href: "https://github.com/sanatpednekar",                icon: "Github"   },
  { label: "LinkedIn", href: "https://linkedin.com/in/sanat-pednekar",           icon: "Linkedin" },
  { label: "Email",    href: "mailto:sanatmphjs@gmail.com",                       icon: "Mail"     },
];

export const experiences = [
  {
    title: "ARMOR Lab, UC San Diego",
    role: "Graduate Student Researcher",
    year: "Jan 2026 – Present",
    short: "14-channel ESP32 wearable: 50 → 350 Hz, jitter 190 → 34 ms, packet loss 8.5% → 1.4%.",
    summary:
      "Increased sampling from 50 Hz to 350 Hz while reducing max jitter from 190 ms to 34 ms and packet loss from 8.5% to 1.4% by designing a 1 MB PSRAM ring buffer and a batched BLE 5.0 protocol for a 14-channel wearable sensor platform on ESP32. Cut the data pipeline from manual serial dumps to one-click capture by building Python tools (BLE live-plotter, session automator, log parser with CSV export) and a Flutter companion app with real-time charting and session recording.",
    tags: ["ESP32", "BLE 5.0", "PSRAM", "Firmware", "Python", "Flutter", "Wearables"],
  },
  {
    title: "Racing Upshots",
    role: "Embedded Engineering Intern",
    year: "Jun – Sept 2024",
    short: "Embedded C on ESP32 moving real-time medical data over BLE, HIPAA-compliant.",
    summary:
      "Developed an embedded medical system using C and ESP32 microcontrollers to transfer real-time data over Bluetooth. Implemented error handling and connection recovery over BLE, eliminating dropped packets during medical data transfers. Designed an encryption and transmission protocol compliant with HIPAA requirements for real-time patient monitoring.",
    tags: ["Embedded C", "ESP32", "BLE", "HIPAA", "Medical Devices"],
  },
  {
    title: "Air India",
    role: "Aviation Engineering Intern",
    year: "Jun – Aug 2023",
    short: "Raised engine maintenance throughput 15% on GE90 and GEnx; NDT to FAA Part 33 and DGCA.",
    summary:
      "Improved engine maintenance throughput by 15% on GE90 and GEnx platforms by identifying systemic failure patterns and optimizing overhaul workflows aligned with FAA Part 33 and DGCA airworthiness standards. Performed ultrasonic and dye-penetrant NDT on pressure vessels, landing gear, and composite airframe panels, dispositioning non-conformances against airworthiness standards.",
    tags: ["Aircraft Engines", "NDT", "FAA Part 33", "DGCA", "Composites"],
  },
  {
    title: "Team Vaayushastra",
    role: "Materials & Inventory Head, SAE AeroDesign International",
    year: "Jun 2022 – May 2023",
    short: "Led a 30-person team to 5th globally at SAE AeroDesign 2022.",
    summary:
      "Led a 30-member team through design-build-fly cycles of three vehicles (PA, PADA, GTV), managing rapid prototyping, CNC vendors, and Just-in-Time inventory to rank 5th globally at SAE 2022. Hand-laid prepreg carbon fiber composite components and fabricated 3D-printed assembly fixtures, applying DFM principles and GD&T-compliant 2D drawings while executing SolidWorks CAD and ANSYS FEA validation.",
    tags: ["Leadership", "SAE AeroDesign", "Composites", "SolidWorks", "ANSYS FEA", "GD&T"],
  },
  {
    title: "CRCE Formula Racing",
    role: "Brakes & Suspension Head, Formula Bharat",
    year: "Jun 2021 – May 2022",
    short: "Hydraulic brakes from first principles, FEA, and brake-bias tuning on track.",
    summary:
      "Engineered high-performance hydraulic braking systems from first principles, performing rigorous component sizing and FEA to ensure structural integrity and thermal stability under peak deceleration and track loading. Optimized vehicle dynamics through track testing, tuning brake bias and pedal ratios to exceed technical scrutineering standards and ensure consistent performance across high-speed dynamic events.",
    tags: ["Hydraulics", "FEA", "Vehicle Dynamics", "Formula SAE", "Brake Design"],
  },
];

export const projects = [
  {
    title: "Robotic Cable Insertion",
    slug: "robotic-cable-insertion",
    stop: "Cable insertion",
    category: "Robotics",
    year: "Feb 2026 – May 2026",
    summary:
      "Developed a ROS2 autonomous insertion framework on a UR5e, fusing real-time force-torque feedback with vision-based optimization to resolve sub-2mm positional uncertainty during contact-rich assembly tasks. Built a Python perception-to-action pipeline with Docker-based deployment, validated in Gazebo simulation before hardware execution across varying cable geometries.",
    longDescription: "This project addresses the challenging task of autonomous cable insertion using robotic manipulation. By combining a UR5e collaborative robot arm with advanced ROS2 control frameworks, the system seamlessly fuses high-frequency force-torque data with vision-based localization. The perception-to-action pipeline is containerized using Docker for reliable deployment, ensuring deterministic performance both in the Gazebo simulation environment and on physical hardware. The result is a robust control scheme capable of handling varying cable geometries and resolving sub-2mm positional uncertainties during contact-rich interactions.",
    photos: [
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=2070&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop"
    ],
    tags: ["ROS2", "UR5e", "Force-Torque", "Vision", "Gazebo", "Docker"],
  },
  {
    title: "Tilt-Rotor VTOL QuadPlane",
    slug: "tilt-rotor-vtol",
    stop: "Tilt-rotor VTOL",
    category: "Aerospace",
    year: "Jan – Mar 2026",
    summary:
      "Spearheaded ground-up CAD design and structural optimization of a bespoke VTOL from initial BOM through aerodynamic analysis and rapid prototyping. Tuned ArduPlane control loops for hover stability and tilt-rotor transition, executing ground tests and flight envelope expansion while reviewing telemetry logs to validate VTOL-to-forward-flight handoff.",
    longDescription: "The Tilt-Rotor VTOL QuadPlane represents a complete cycle of aerospace design, from clean-sheet CAD to physical flight testing. The airframe was engineered for structural efficiency and rapid prototyping, accompanied by comprehensive aerodynamic analysis to ensure stability in both hover and forward flight regimes. Utilizing the Pixhawk flight controller running ArduPlane, complex control loops were tuned specifically to handle the critical transition phase between multirotor lift and fixed-wing flight. Extensive ground testing and telemetry log analysis were performed to validate the flight envelope and ensure reliable VTOL-to-forward-flight handoffs.",
    photos: [
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?q=80&w=2070&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1559297434-fae8a1916a79?q=80&w=2070&auto=format&fit=crop"
    ],
    tags: ["VTOL", "ArduPlane", "Pixhawk", "CAD", "Flight Testing", "Aerodynamics"],
  },
  {
    title: "Multi-Mission Pick-and-Place Robot",
    slug: "pick-and-place-robot",
    stop: "Pick-and-place",
    category: "Robotics",
    year: "Jan – May 2024",
    summary:
      "Designed a custom stainless steel chassis and integrated a 6-DOF UR5-style arm via Arduino Mega for inverse kinematics and 1 kg pick-and-place tasks. Maintained full BOM and GD&T-compliant drawings throughout the design and fabrication cycle.",
    longDescription: "Designed for versatility, this custom 6-DOF robotic manipulator was engineered to handle robust multi-mission pick-and-place operations. The system features a custom-fabricated stainless steel chassis paired with a UR5-style kinematic architecture. Powered by an Arduino Mega, the control system computes complex inverse kinematics in real-time, enabling precise manipulation of payloads up to 1 kg. Rigorous engineering standards were maintained throughout the project, including comprehensive Bills of Materials (BOM) and full GD&T-compliant 2D drawings to streamline the manufacturing process.",
    photos: [
      "https://images.unsplash.com/photo-1563805042-7684c8a9e9ce?q=80&w=2070&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?q=80&w=2070&auto=format&fit=crop"
    ],
    tags: ["6-DOF Arm", "Inverse Kinematics", "GD&T", "Arduino", "Mechanical Design"],
  },
  {
    title: "Powered Glider with Autonomous Control",
    slug: "powered-glider",
    stop: "Powered glider",
    category: "Aerospace",
    year: "2022 – 2024",
    summary:
      "Designed a 16-oz powered glider using CFD simulations with ANSYS Fluent and XFLR5. Implemented YOLO-v4 vision processing on a Raspberry Pi for autonomous landing, achieving 90% landing accuracy in flight tests.",
    longDescription: "This project involved the development of a lightweight, 16-oz powered glider integrating advanced aerodynamic design with edge-computing vision systems. The airframe design was iteratively optimized using Computational Fluid Dynamics (CFD) simulations in ANSYS Fluent and XFLR5 to maximize lift-to-drag ratios. For autonomous operation, a Raspberry Pi was integrated onboard to run a custom YOLO-v4 vision processing pipeline. This vision system enabled real-time target recognition for autonomous landing sequences, successfully achieving a 90% landing accuracy during physical flight tests.",
    photos: [
      "https://images.unsplash.com/photo-1521404176465-b1a9ecde57a6?q=80&w=2070&auto=format&fit=crop"
    ],
    tags: ["CFD", "ANSYS Fluent", "XFLR5", "YOLO-v4", "Raspberry Pi", "Autonomous Flight"],
  },
  {
    title: "Phishing Detection via Federated Learning",
    slug: "phishing-detection",
    stop: "Phishing detection",
    category: "Machine learning",
    year: "2023 – 2024",
    summary:
      "Developed a federated learning model for detecting phishing attacks with over 96% accuracy. Reduced training latency by 25% through adaptive client sampling while preserving user privacy across distributed clients.",
    longDescription: "Addressing critical challenges in cybersecurity, this project introduced a privacy-preserving federated learning architecture tailored for phishing attack detection. By training the model collaboratively across distributed edge clients, the system inherently protects sensitive user data while achieving a robust detection accuracy of over 96%. A key innovation of the framework was the implementation of adaptive client sampling strategies, which actively monitored resource availability to reduce overall training latency by 25% without compromising model convergence.",
    photos: [
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop"
    ],
    tags: ["TensorFlow", "Federated Learning", "Python", "Security", "Privacy"],
  },
  {
    title: "Fingerprint Image Classification",
    slug: "fingerprint-classification",
    stop: "Fingerprint CNN",
    category: "Machine learning",
    year: "2022 – 2023",
    summary:
      "Built a CNN-based classifier for fingerprint patterns using federated learning. Achieved 98% accuracy with the Adam optimizer and data augmentation across distributed training nodes.",
    longDescription: "This machine learning initiative focused on deploying Convolutional Neural Networks (CNN) in a decentralized environment for biometric classification. The model was trained specifically to classify complex fingerprint patterns across multiple distributed nodes using a federated learning paradigm, ensuring that raw biometric data never left the local devices. Utilizing the Adam optimizer and extensive data augmentation techniques (managed via OpenCV), the network achieved an impressive 98% classification accuracy.",
    photos: [
      "https://images.unsplash.com/photo-1614064641913-6b71f3016556?q=80&w=2070&auto=format&fit=crop"
    ],
    tags: ["CNN", "Deep Learning", "OpenCV", "Federated Learning", "Image Classification"],
  },
];

export const stats = [
  { value: "5+", label: "Years Engineering", suffix: "" },
  { value: "5", label: "Global Rank SAE", suffix: "th" },
  { value: "15+", label: "Projects Shipped", suffix: "" },
  { value: "30+", label: "Engineers Led", suffix: "" },
];

export const skillCategories = [
  {
    title: "Design & Simulation",
    skills: ["SolidWorks", "CATIA", "ANSYS", "XFLR5", "NX Nastran", "MATLAB"],
  },
  {
    title: "Programming",
    skills: ["Python", "Embedded C", "ROS2", "TensorFlow", "OpenCV", "Docker"],
  },
  {
    title: "Hardware",
    skills: ["ESP32", "Raspberry Pi", "Arduino", "Pixhawk", "UR5e", "3D Printing"],
  },
  {
    title: "Domains",
    skills: ["Aerodynamics", "CFD", "FEA", "Robotics", "Structural Health Monitoring", "HVAC"],
  },
];

export const education = [
  {
    school: "UC San Diego",
    degree: "M.S. Mechanical Engineering",
    period: "2024 – 2026",
    location: "La Jolla, CA",
    city: "La Jolla",
    deva: "ला होया",
  },
  {
    school: "University of Mumbai",
    degree: "B.E. Mechanical Engineering, Honors in Robotics",
    period: "2020 – 2024",
    location: "Mumbai, India",
    city: "Mumbai",
    deva: "मुंबई",
  },
];

/** Vertical Japanese on each card, the way natsu's summer cards carry their greeting. */
export const PROJECT_JP: Record<string, string> = {
  "robotic-cable-insertion": "ケーブル挿入",
  "tilt-rotor-vtol": "垂直離着陸機",
  "pick-and-place-robot": "ロボットアーム",
  "powered-glider": "自律グライダー",
  "phishing-detection": "連合学習",
  "fingerprint-classification": "指紋分類",
};
