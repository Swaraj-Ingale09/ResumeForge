export interface RoleSuggestion {
  summaryTemplates: string[];
  bulletTemplates: string[];
  skillsToInclude: string[];
  commonMistakes: string[];
  atsTips: string[];
  salaryRange: string;
  demandLevel: "high" | "medium" | "low";
}

export const ROLE_SUGGESTIONS: Record<string, RoleSuggestion> = {
  "Software Engineer": {
    summaryTemplates: [
      "Results-driven Software Engineer with {years} years of experience designing, developing, and deploying scalable applications using {technologies}. Proven track record of delivering high-quality code and collaborating with cross-functional teams.",
      "Innovative Software Engineer specializing in {domain} with expertise in {technologies}. Passionate about writing clean, maintainable code and implementing best practices to improve development efficiency.",
      "Detail-oriented Software Engineer with {years} years of experience in full software development lifecycle. Skilled in {technologies} with a focus on building robust, high-performance systems.",
      "Software Engineer with {years} years of experience in {domain}. Adept at solving complex problems, mentoring junior developers, and driving technical excellence across the team."
    ],
    bulletTemplates: [
      "Designed and implemented {feature} using {technology}, improving system performance by {metric}%",
      "Collaborated with cross-functional teams to deliver {project} on time, reducing time-to-market by {metric}%",
      "Refactored legacy codebase to improve maintainability and reduced bug count by {metric}%",
      "Developed RESTful APIs serving {number}+ daily active users with 99.9% uptime",
      "Implemented automated testing pipeline increasing code coverage from {start}% to {end}%",
      "Mentored {number} junior developers, conducting code reviews and establishing coding standards",
      "Optimized database queries reducing average response time by {metric}ms",
      "Built and maintained CI/CD pipelines for {number} microservices using {tools}"
    ],
    skillsToInclude: [
      "JavaScript", "TypeScript", "Python", "Java", "C++", "React", "Node.js",
      "Git", "Docker", "Kubernetes", "AWS", "SQL", "NoSQL", "REST APIs",
      "GraphQL", "Agile", "Scrum", "CI/CD", "Test-Driven Development",
      "Object-Oriented Programming", "Data Structures", "Algorithms",
      "Microservices", "System Design", "Problem Solving"
    ],
    commonMistakes: [
      "Listing technologies without context of how they were used or impact achieved",
      "Using overly technical jargon that non-technical recruiters cannot understand",
      "Focusing only on responsibilities instead of quantifiable achievements",
      "Omitting soft skills like collaboration, communication, and teamwork",
      "Including outdated technologies that are no longer relevant to the role"
    ],
    atsTips: [
      "Use exact job description keywords such as specific programming languages and frameworks",
      "Include both spelled-out terms and abbreviations like CI/CD and Continuous Integration",
      "Quantify achievements with specific numbers, percentages, and metrics throughout",
      "Avoid graphics, tables, and complex formatting that ATS systems cannot parse",
      "Use standard section headings like Experience, Education, and Skills for parsing"
    ],
    salaryRange: "$85,000 - $160,000",
    demandLevel: "high",
  },
  "Data Scientist": {
    summaryTemplates: [
      "Data Scientist with {years} years of experience in machine learning, statistical analysis, and data visualization. Proficient in {tools} with a track record of translating complex data into actionable business insights.",
      "Analytical Data Scientist specializing in {domain} with expertise in {technologies}. Experienced in building predictive models and driving data-informed decision-making across organizations.",
      "Results-oriented Data Scientist with {years} years of experience in advanced analytics, deep learning, and natural language processing. Skilled in {tools} with a passion for solving complex business problems.",
      "Data Scientist combining strong statistical foundations with {years} years of hands-on experience in machine learning and data engineering. Proven ability to deliver end-to-end ML solutions."
    ],
    bulletTemplates: [
      "Developed machine learning model for {use_case} achieving {metric}% accuracy and generating $${value} in annual revenue",
      "Built and deployed predictive analytics pipeline processing {number}M+ records daily using {technology}",
      "Conducted A/B testing and statistical analysis leading to {metric}% improvement in {metric_name}",
      "Created automated data visualization dashboards reducing reporting time by {metric}%",
      "Implemented feature engineering pipeline improving model performance by {metric}%",
      "Collaborated with product team to identify {number} new data-driven opportunities worth ${value}M annually",
      "Developed NLP solution for {use_case} reducing manual processing time by {metric}%",
      "Presented data-driven insights to C-level executives influencing ${value}M in strategic decisions"
    ],
    skillsToInclude: [
      "Python", "R", "SQL", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas",
      "NumPy", "Machine Learning", "Deep Learning", "NLP", "Statistical Analysis",
      "Data Visualization", "Tableau", "Power BI", "Big Data", "Spark",
      "Hadoop", "A/B Testing", "Feature Engineering", "Model Deployment",
      "Cloud Platforms", "Docker", "Git", "Jupyter"
    ],
    commonMistakes: [
      "Focusing only on technical methods without connecting to business impact",
      "Listing tools without demonstrating proficiency level or project context",
      "Omitting data cleaning and preprocessing work which is critical to data science",
      "Ignoring communication skills needed to present findings to stakeholders",
      "Not mentioning deployment or productionization of models"
    ],
    atsTips: [
      "Include keywords like machine learning, deep learning, statistical modeling, and predictive analytics",
      "Mention specific tools and libraries like TensorFlow, PyTorch, and Scikit-learn",
      "Reference data sources and scale such as big data, terabytes, and millions of records",
      "Include both technical terms and business outcomes in bullet points",
      "Use standard titles like Data Scientist, Machine Learning Engineer, or Analyst"
    ],
    salaryRange: "$95,000 - $170,000",
    demandLevel: "high",
  },
  "Product Manager": {
    summaryTemplates: [
      "Strategic Product Manager with {years} years of experience leading cross-functional teams to deliver innovative digital products. Expert in {domain} with a proven track record of driving revenue growth and user engagement.",
      "Customer-focused Product Manager specializing in {domain} with {years} years of experience in product strategy, roadmap development, and agile methodologies. Skilled in translating market needs into successful products.",
      "Data-driven Product Manager with {years} years of experience launching and scaling products from concept to market. Proficient in {tools} with expertise in user research, A/B testing, and growth strategies.",
      "Results-oriented Product Manager with {years} years of experience managing {number} product lines. Adept at stakeholder management, prioritization, and delivering products that exceed business objectives."
    ],
    bulletTemplates: [
      "Led product strategy and roadmap for {product} resulting in {metric}% increase in user engagement and ${value}M in revenue",
      "Managed end-to-end product lifecycle for {feature} from ideation through launch serving {number}+ users",
      "Collaborated with engineering and design teams to deliver {number} features on time and within budget",
      "Conducted user research and A/B testing to optimize product experience, improving conversion by {metric}%",
      "Defined and tracked KPIs for product portfolio, achieving {metric}% quarter-over-quarter growth",
      "Prioritized product backlog using data-driven frameworks, reducing time-to-market by {metric}%",
      "Presented product strategy to C-suite and secured ${value}M in funding for new initiatives",
      "Led go-to-market strategy for {product} launch, acquiring {number}K+ users in first quarter"
    ],
    skillsToInclude: [
      "Product Strategy", "Roadmap Planning", "Agile", "Scrum", "User Research",
      "A/B Testing", "Data Analysis", "SQL", "Jira", "Confluence", "Figma",
      "Market Research", "Competitive Analysis", "Stakeholder Management",
      "Go-to-Market Strategy", "KPI Tracking", "Wireframing", "User Stories",
      "Prioritization Frameworks", "Cross-functional Leadership", "Communication",
      "Problem Solving", "Strategic Thinking", "P&L Management"
    ],
    commonMistakes: [
      "Listing features shipped instead of focusing on business outcomes and impact",
      "Not quantifying results with metrics like revenue, growth, or user engagement",
      "Focusing too much on technical implementation instead of strategic decisions",
      "Omitting stakeholder management and cross-functional collaboration experience",
      "Not mentioning customer research or data-driven decision making"
    ],
    atsTips: [
      "Use keywords from the job description like product strategy, roadmap, and user research",
      "Include metrics and business outcomes in every bullet point",
      "Mention specific methodologies like Agile, Scrum, Lean, and Design Thinking",
      "Reference tools like Jira, Confluence, Amplitude, and Mixpanel",
      "Highlight cross-functional leadership and stakeholder management experience"
    ],
    salaryRange: "$100,000 - $180,000",
    demandLevel: "high",
  },
  "DevOps Engineer": {
    summaryTemplates: [
      "Experienced DevOps Engineer with {years} years of experience automating infrastructure, implementing CI/CD pipelines, and optimizing cloud deployments. Proficient in {tools} with a focus on reliability and scalability.",
      "Results-driven DevOps Engineer specializing in {cloud} with expertise in infrastructure as code, containerization, and site reliability engineering. Proven track record of reducing deployment times and improving system uptime.",
      "DevOps Engineer with {years} years of experience in {domain}. Skilled in {technologies} with a passion for automation, monitoring, and building resilient production systems.",
      "Cloud-focused DevOps Engineer with {years} years of experience designing and managing scalable infrastructure. Expert in {tools} with a strong background in security and compliance."
    ],
    bulletTemplates: [
      "Implemented CI/CD pipeline using {tools} reducing deployment time from {start} hours to {end} minutes",
      "Managed and optimized {cloud} infrastructure serving {number}+ users with 99.99% uptime",
      "Automated infrastructure provisioning using {technology} reducing setup time by {metric}%",
      "Implemented monitoring and alerting system using {tools} reducing incident response time by {metric}%",
      "Containerized {number} microservices using Docker and Kubernetes, improving resource utilization by {metric}%",
      "Led migration of on-premises infrastructure to {cloud}, reducing costs by ${value}K annually",
      "Implemented security scanning and compliance automation, achieving SOC2 certification",
      "Built disaster recovery system with {metric}-minute RTO and near-zero RPO"
    ],
    skillsToInclude: [
      "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Ansible",
      "Jenkins", "GitLab CI", "GitHub Actions", "Linux", "Bash", "Python",
      "Infrastructure as Code", "CI/CD", "Monitoring", "Prometheus", "Grafana",
      "ELK Stack", "Networking", "Security", "Compliance", "Site Reliability Engineering",
      "Automation", "Cloud Architecture", "Scripting"
    ],
    commonMistakes: [
      "Focusing only on tools without explaining the business problem they solved",
      "Omitting metrics for uptime, deployment frequency, and cost savings",
      "Not mentioning security practices and compliance experience",
      "Ignoring collaboration with development and operations teams",
      "Listing certifications without demonstrating practical application"
    ],
    atsTips: [
      "Include specific cloud platforms and certifications like AWS Certified or Azure DevOps",
      "Use exact tool names from the job description such as Terraform, Kubernetes, or Jenkins",
      "Mention infrastructure as code, CI/CD, and automation keywords throughout",
      "Reference scale like number of servers, users, or deployment frequency",
      "Include both development and operations keywords for comprehensive matching"
    ],
    salaryRange: "$90,000 - $165,000",
    demandLevel: "high",
  },
  "Frontend Developer": {
    summaryTemplates: [
      "Creative Frontend Developer with {years} years of experience building responsive, accessible web applications using {technologies}. Passionate about creating exceptional user experiences and pixel-perfect implementations.",
      "Detail-oriented Frontend Developer specializing in {framework} with {years} years of experience in modern JavaScript, CSS architecture, and performance optimization. Committed to writing clean, maintainable code.",
      "Frontend Developer with {years} years of experience crafting interactive user interfaces for {domain}. Expert in {technologies} with a strong focus on accessibility, performance, and cross-browser compatibility.",
      "Performance-focused Frontend Developer with {years} years of experience building scalable applications. Skilled in {technologies} with expertise in state management, testing, and design systems."
    ],
    bulletTemplates: [
      "Built responsive web application using {framework} serving {number}K+ daily active users",
      "Improved page load performance by {metric}% through code splitting, lazy loading, and optimization",
      "Implemented accessible UI components meeting WCAG 2.1 AA standards across {number} pages",
      "Developed reusable component library reducing development time by {metric}% for new features",
      "Integrated RESTful APIs and GraphQL endpoints with {technology} for real-time data updates",
      "Led migration from {old_tech} to {new_tech}, improving bundle size by {metric}%",
      "Collaborated with designers to implement pixel-perfect UI from Figma mockups",
      "Implemented automated visual regression testing reducing UI bugs by {metric}%"
    ],
    skillsToInclude: [
      "HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Vue.js", "Angular",
      "Redux", "Next.js", "Tailwind CSS", "SASS", "Webpack", "Vite", "Git",
      "Responsive Design", "Accessibility", "Performance Optimization",
      "REST APIs", "GraphQL", "Testing", "Jest", "Cypress", "Figma",
      "Browser DevTools", "Cross-browser Compatibility", "SEO"
    ],
    commonMistakes: [
      "Listing frameworks without mentioning specific projects or impact delivered",
      "Neglecting to mention accessibility and responsive design experience",
      "Focusing only on visual implementation without discussing performance optimization",
      "Omitting testing practices and quality assurance methodologies",
      "Not mentioning collaboration with designers and backend developers"
    ],
    atsTips: [
      "Use exact framework and library names from the job posting like React, Vue, or Angular",
      "Include keywords like responsive design, accessibility, WCAG, and performance optimization",
      "Mention specific testing frameworks and methodologies used",
      "Reference build tools and modern development workflows like Webpack, Vite, and Git",
      "Include both frontend-specific and general web development keywords"
    ],
    salaryRange: "$75,000 - $145,000",
    demandLevel: "high",
  },
  "Backend Developer": {
    summaryTemplates: [
      "Experienced Backend Developer with {years} years of experience designing and building scalable server-side applications and APIs using {technologies}. Expert in database design, performance optimization, and system architecture.",
      "Backend Developer specializing in {domain} with {years} years of experience in {technologies}. Proven track record of building high-throughput systems serving millions of requests daily.",
      "Results-driven Backend Developer with {years} years of experience in microservices architecture, database management, and API design. Proficient in {tools} with a focus on reliability and scalability.",
      "Backend Developer with {years} years of experience building enterprise applications. Skilled in {technologies} with expertise in distributed systems, caching strategies, and message queues."
    ],
    bulletTemplates: [
      "Designed and implemented RESTful APIs handling {number}M+ requests daily with 99.9% uptime",
      "Optimized database queries reducing average response time by {metric}ms and improving throughput by {metric}%",
      "Built microservices architecture using {technology} serving {number}+ concurrent users",
      "Implemented caching layer using {technology} reducing database load by {metric}%",
      "Developed authentication and authorization system using {technology} for {number}+ users",
      "Designed and managed database schema supporting {number}TB+ of data with optimized query performance",
      "Built real-time data processing pipeline handling {number}K events per second",
      "Implemented automated testing suite achieving {metric}% code coverage for critical services"
    ],
    skillsToInclude: [
      "Python", "Java", "Go", "Node.js", "Ruby", "PHP", "SQL", "PostgreSQL",
      "MySQL", "MongoDB", "Redis", "REST APIs", "GraphQL", "gRPC", "Docker",
      "Kubernetes", "AWS", "Microservices", "Message Queues", "Kafka",
      "RabbitMQ", "Caching", "Security", "Performance Optimization",
      "System Design", "Data Modeling", "Testing"
    ],
    commonMistakes: [
      "Listing programming languages without context of how they were applied",
      "Omitting database design and optimization experience",
      "Not mentioning API design principles and best practices",
      "Ignoring security considerations like authentication and data protection",
      "Focusing only on individual contribution without team collaboration"
    ],
    atsTips: [
      "Include specific backend languages and frameworks from the job description",
      "Mention database technologies and experience with data modeling",
      "Reference API design and microservices architecture keywords",
      "Include performance metrics like throughput, latency, and uptime",
      "Use both general terms like backend and specific terms like server-side development"
    ],
    salaryRange: "$85,000 - $160,000",
    demandLevel: "high",
  },
  "Full Stack Developer": {
    summaryTemplates: [
      "Versatile Full Stack Developer with {years} years of experience building end-to-end web applications using {technologies}. Proficient in both frontend and backend development with expertise in database design and cloud deployment.",
      "Full Stack Developer specializing in {domain} with {years} years of experience in {technologies}. Proven ability to deliver complete solutions from concept to deployment serving {number}+ users.",
      "Results-oriented Full Stack Developer with {years} years of experience across the entire web development stack. Expert in {technologies} with a focus on scalability, performance, and user experience.",
      "Full Stack Developer with {years} years of experience building and maintaining production applications. Skilled in {technologies} with expertise in DevOps, testing, and agile methodologies."
    ],
    bulletTemplates: [
      "Developed full stack application using {frontend} and {backend} serving {number}+ daily active users",
      "Built and deployed microservices architecture reducing infrastructure costs by {metric}%",
      "Implemented end-to-end testing pipeline achieving {metric}% code coverage across frontend and backend",
      "Designed and developed RESTful API serving {number}+ mobile and web clients with 99.9% uptime",
      "Led migration from monolithic architecture to microservices, improving scalability by {metric}%",
      "Built real-time collaboration features using {technology} for {number}+ concurrent users",
      "Implemented CI/CD pipeline reducing deployment time from {start} hours to {end} minutes",
      "Mentored {number} junior developers across frontend and backend technologies"
    ],
    skillsToInclude: [
      "JavaScript", "TypeScript", "React", "Angular", "Vue.js", "Node.js",
      "Python", "Java", "SQL", "PostgreSQL", "MongoDB", "REST APIs", "GraphQL",
      "Docker", "Kubernetes", "AWS", "Git", "CI/CD", "Testing", "Agile",
      "HTML5", "CSS3", "Responsive Design", "Database Design", "System Architecture",
      "DevOps", "Performance Optimization"
    ],
    commonMistakes: [
      "Trying to list too many technologies without demonstrating depth in any",
      "Not clearly distinguishing between frontend and backend contributions",
      "Omitting database design and optimization experience",
      "Focusing only on technical skills without business impact",
      "Ignoring deployment and DevOps experience which is critical for full stack roles"
    ],
    atsTips: [
      "Include both frontend and backend keywords from the job description",
      "Mention specific technology stacks and their integration",
      "Reference end-to-end development and full lifecycle experience",
      "Include database, API, and deployment keywords for comprehensive matching",
      "Balance breadth of technologies with depth in key areas relevant to the role"
    ],
    salaryRange: "$85,000 - $155,000",
    demandLevel: "high",
  },
  "ML Engineer": {
    summaryTemplates: [
      "Machine Learning Engineer with {years} years of experience designing, building, and deploying production ML systems. Expert in {technologies} with a track record of delivering scalable machine learning solutions.",
      "Results-driven ML Engineer specializing in {domain} with {years} years of experience in deep learning, computer vision, and natural language processing. Proficient in {tools} with expertise in model optimization and deployment.",
      "ML Engineer with {years} years of experience building end-to-end machine learning pipelines. Skilled in {technologies} with a focus on model performance, scalability, and production reliability.",
      "Production-focused ML Engineer with {years} years of experience deploying models at scale. Expert in {technologies} with a strong background in MLOps, feature engineering, and A/B testing."
    ],
    bulletTemplates: [
      "Designed and deployed ML model for {use_case} achieving {metric}% accuracy and serving {number}M predictions daily",
      "Built end-to-end ML pipeline using {tools} reducing model training time by {metric}%",
      "Optimized model inference latency by {metric}% through quantization and model distillation",
      "Implemented feature store serving {number}+ features for real-time and batch predictions",
      "Developed A/B testing framework for ML models, enabling data-driven model selection",
      "Built automated model monitoring system detecting drift and triggering retraining pipelines",
      "Deployed recommendation system using {technology} increasing user engagement by {metric}%",
      "Collaborated with data scientists to productionize {number} research prototypes into scalable systems"
    ],
    skillsToInclude: [
      "Python", "TensorFlow", "PyTorch", "Scikit-learn", "Keras", "MLflow",
      "Kubeflow", "Airflow", "Docker", "Kubernetes", "AWS SageMaker", "GCP Vertex AI",
      "Feature Engineering", "Model Optimization", "MLOps", "CI/CD", "SQL",
      "Spark", "Kafka", "Deep Learning", "Computer Vision", "NLP",
      "Model Monitoring", "A/B Testing", "Statistical Analysis", "Data Pipelines"
    ],
    commonMistakes: [
      "Focusing only on model accuracy without discussing production deployment and scalability",
      "Not mentioning MLOps practices like model monitoring, versioning, and retraining",
      "Omitting infrastructure and engineering skills that are critical for ML engineering",
      "Listing research projects without demonstrating production impact",
      "Ignoring collaboration with data scientists and product teams"
    ],
    atsTips: [
      "Include keywords like machine learning, deep learning, MLOps, and model deployment",
      "Mention specific frameworks and tools like TensorFlow, PyTorch, and MLflow",
      "Reference production systems and scale like millions of predictions or real-time inference",
      "Include both research and engineering keywords for comprehensive matching",
      "Highlight experience with model monitoring, A/B testing, and continuous improvement"
    ],
    salaryRange: "$110,000 - $190,000",
    demandLevel: "high",
  },
  "Data Analyst": {
    summaryTemplates: [
      "Analytical Data Analyst with {years} years of experience transforming raw data into actionable business insights. Proficient in {tools} with expertise in SQL, data visualization, and statistical analysis.",
      "Detail-oriented Data Analyst specializing in {domain} with {years} years of experience in data modeling, reporting, and business intelligence. Skilled at communicating complex findings to stakeholders.",
      "Data Analyst with {years} years of experience in data-driven decision making. Expert in {technologies} with a proven track record of identifying opportunities that drove ${value}M in revenue.",
      "Results-focused Data Analyst with {years} years of experience in analytics, reporting, and data visualization. Proficient in {tools} with strong communication and problem-solving skills."
    ],
    bulletTemplates: [
      "Created automated reporting dashboards using {tool} reducing manual reporting time by {metric}%",
      "Analyzed customer behavior data identifying {number} key insights leading to {metric}% increase in retention",
      "Built SQL queries and data models supporting ${value}M in quarterly business decisions",
      "Developed KPI tracking system providing real-time visibility into {number} business metrics",
      "Conducted statistical analysis on {number}M+ records uncovering trends that drove ${value}K in cost savings",
      "Collaborated with product team to define and track {number} key metrics improving feature adoption by {metric}%",
      "Designed and maintained data warehouse supporting {number}+ analysts and business users",
      "Presented weekly insights to leadership team, influencing strategic decisions across {number} departments"
    ],
    skillsToInclude: [
      "SQL", "Excel", "Python", "R", "Tableau", "Power BI", "Google Analytics",
      "Data Modeling", "ETL", "Statistical Analysis", "Data Visualization",
      "Pandas", "NumPy", "Google Sheets", "Looker", "Snowflake", "BigQuery",
      "A/B Testing", "Dashboard Design", "Business Intelligence", "Data Cleaning",
      "Attention to Detail", "Communication", "Problem Solving", "Critical Thinking"
    ],
    commonMistakes: [
      "Focusing on tools and methods without connecting to business impact",
      "Omitting soft skills like communication and presentation abilities",
      "Not quantifying achievements with specific numbers and metrics",
      "Listing technical skills without demonstrating proficiency level",
      "Ignoring data cleaning and preparation work which is essential to analysis"
    ],
    atsTips: [
      "Include keywords like data analysis, SQL, data visualization, and business intelligence",
      "Mention specific tools like Tableau, Power BI, Excel, and Google Analytics",
      "Reference scale like number of records, databases, or business metrics analyzed",
      "Include both technical and business keywords for comprehensive matching",
      "Highlight communication and presentation skills alongside technical abilities"
    ],
    salaryRange: "$60,000 - $110,000",
    demandLevel: "high",
  },
  "Cloud Architect": {
    summaryTemplates: [
      "Senior Cloud Architect with {years} years of experience designing and implementing scalable cloud solutions on {cloud}. Expert in {technologies} with a proven track record of reducing infrastructure costs and improving reliability.",
      "Certified Cloud Architect specializing in {cloud} with {years} years of experience in cloud migration, infrastructure design, and cost optimization. Skilled in {tools} with expertise in security and compliance.",
      "Results-driven Cloud Architect with {years} years of experience building enterprise cloud architectures. Proficient in {technologies} with a focus on high availability, disaster recovery, and performance.",
      "Cloud Architect with {years} years of experience leading cloud transformation initiatives. Expert in {cloud} and {technologies} with a strong background in governance, security, and FinOps."
    ],
    bulletTemplates: [
      "Designed cloud architecture on {cloud} supporting {number}+ users with 99.99% availability",
      "Led cloud migration of {number} applications reducing infrastructure costs by {metric}%",
      "Implemented multi-region disaster recovery architecture achieving {metric}-minute RTO",
      "Designed and deployed microservices architecture on {cloud} serving {number}M+ requests daily",
      "Established cloud governance framework ensuring compliance with {standards} across {number} business units",
      "Implemented auto-scaling and cost optimization reducing monthly cloud spend by ${value}K",
      "Led architecture reviews for {number} projects ensuring scalability and security best practices",
      "Built cloud landing zone with {number} accounts and automated provisioning using {tools}"
    ],
    skillsToInclude: [
      "AWS", "Azure", "GCP", "Cloud Architecture", "Microservices", "Serverless",
      "Kubernetes", "Docker", "Terraform", "CloudFormation", "Networking",
      "Security", "IAM", "Compliance", "Cost Optimization", "FinOps",
      "High Availability", "Disaster Recovery", "Load Balancing", "CDN",
      "API Gateway", "Event-Driven Architecture", "Data Architecture",
      "Solution Design", "Technical Leadership", "Stakeholder Management"
    ],
    commonMistakes: [
      "Focusing only on technology without connecting to business outcomes",
      "Omitting cost optimization and FinOps experience which is highly valued",
      "Not mentioning security and compliance requirements addressed",
      "Ignoring collaboration with development and operations teams",
      "Listing certifications without demonstrating practical architecture experience"
    ],
    atsTips: [
      "Include specific cloud platforms and certifications like AWS Solutions Architect or Azure Architect",
      "Use keywords like cloud architecture, infrastructure design, and cloud migration",
      "Mention security, compliance, and governance experience throughout",
      "Reference scale like number of users, applications, or regions supported",
      "Include both technical architecture and business stakeholder management keywords"
    ],
    salaryRange: "$120,000 - $200,000",
    demandLevel: "high",
  },
  "Cybersecurity Analyst": {
    summaryTemplates: [
      "Vigilant Cybersecurity Analyst with {years} years of experience protecting organizational assets through threat detection, incident response, and security monitoring. Proficient in {tools} with certifications in {certifications}.",
      "Results-driven Cybersecurity Analyst specializing in {domain} with {years} years of experience in vulnerability management, penetration testing, and security operations. Skilled in {technologies} with a focus on proactive threat hunting.",
      "Security-focused Analyst with {years} years of experience in SOC operations, incident response, and risk assessment. Expert in {tools} with a proven track record of reducing security incidents by {metric}%.",
      "Cybersecurity Analyst with {years} years of experience in {domain}. Proficient in {technologies} with expertise in security architecture, compliance, and security awareness training."
    ],
    bulletTemplates: [
      "Monitored and analyzed security events using {tool} detecting and responding to {number}+ incidents monthly",
      "Conducted vulnerability assessments identifying and remediating {number}+ critical vulnerabilities",
      "Led incident response for {incident_type} containing threats within {metric} minutes and preventing ${value}K in damages",
      "Implemented SIEM rules and use cases improving threat detection accuracy by {metric}%",
      "Performed penetration testing on {number} applications identifying {number}+ security vulnerabilities",
      "Developed security playbooks and procedures reducing incident response time by {metric}%",
      "Conducted security awareness training for {number}+ employees reducing phishing click rates by {metric}%",
      "Managed compliance with {standards} achieving successful audits across {number} business units"
    ],
    skillsToInclude: [
      "SIEM", "Splunk", "QRadar", "Network Security", "Firewalls", "IDS/IPS",
      "Vulnerability Management", "Penetration Testing", "Incident Response",
      "Threat Hunting", "Malware Analysis", "Forensics", "Risk Assessment",
      "Compliance", "NIST", "ISO 27001", "SOC", "STIX/TAXII", "Python",
      "Linux", "Windows Security", "Active Directory", "Cloud Security",
      "Security Architecture", "Risk Management", "Security Awareness Training"
    ],
    commonMistakes: [
      "Not mentioning specific security tools and technologies used in previous roles",
      "Omitting incident response metrics and outcomes like containment time and damage prevented",
      "Ignoring compliance and regulatory experience which is critical for many roles",
      "Focusing only on technical skills without mentioning communication and training",
      "Not quantifying security improvements like reduced incidents or improved detection rates"
    ],
    atsTips: [
      "Include specific security tools and platforms like Splunk, QRadar, or CrowdStrike",
      "Mention compliance frameworks like NIST, ISO 27001, SOC 2, and PCI DSS",
      "Reference security certifications like CISSP, CEH, CompTIA Security+, or GIAC",
      "Include keywords like incident response, threat detection, and vulnerability management",
      "Highlight both technical security skills and business risk management experience"
    ],
    salaryRange: "$75,000 - $140,000",
    demandLevel: "high",
  },
  "UX Designer": {
    summaryTemplates: [
      "User-centered UX Designer with {years} years of experience creating intuitive and engaging digital experiences. Expert in {tools} with a proven track record of improving user satisfaction by {metric}%.",
      "Research-driven UX Designer specializing in {domain} with {years} years of experience in user research, interaction design, and usability testing. Skilled at translating complex requirements into elegant solutions.",
      "UX Designer with {years} years of experience designing {products}. Proficient in {tools} with expertise in design systems, accessibility, and data-driven design decisions.",
      "Results-oriented UX Designer with {years} years of experience leading design for {domain} products. Adept at user research, prototyping, and collaborating with cross-functional teams."
    ],
    bulletTemplates: [
      "Led UX design for {product} improving user satisfaction scores by {metric}% and reducing support tickets by {metric}%",
      "Conducted {number}+ user research sessions including interviews, surveys, and usability tests",
      "Designed and maintained design system with {number}+ components used across {number} products",
      "Created interactive prototypes in {tool} reducing development rework by {metric}%",
      "Improved conversion rate by {metric}% through UX optimization and A/B testing",
      "Collaborated with product and engineering teams to deliver {number} features on time",
      "Designed accessible interfaces meeting WCAG 2.1 AA standards for {number}+ users",
      "Presented design recommendations to stakeholders influencing ${value}M in product decisions"
    ],
    skillsToInclude: [
      "Figma", "Sketch", "Adobe XD", "InVision", "User Research", "Usability Testing",
      "Wireframing", "Prototyping", "Interaction Design", "Information Architecture",
      "Design Systems", "Accessibility", "WCAG", "User Personas", "Journey Mapping",
      "A/B Testing", "Data Analysis", "HTML/CSS", "Design Thinking", "Agile",
      "Stakeholder Management", "Communication", "Empathy", "Problem Solving",
      "Visual Design", "Responsive Design"
    ],
    commonMistakes: [
      "Focusing only on visual design without demonstrating user research and testing",
      "Not mentioning accessibility and inclusive design practices",
      "Omitting collaboration with product managers and engineers",
      "Listing tools without showing design thinking process and methodology",
      "Ignoring metrics and quantitative results from design improvements"
    ],
    atsTips: [
      "Include UX design keywords like user research, usability testing, and interaction design",
      "Mention specific design tools like Figma, Sketch, or Adobe XD",
      "Reference accessibility standards like WCAG and inclusive design",
      "Include both design process and business outcome keywords",
      "Highlight user research methods and data-driven design decisions"
    ],
    salaryRange: "$80,000 - $150,000",
    demandLevel: "high",
  },
  "UI Developer": {
    summaryTemplates: [
      "Pixel-perfect UI Developer with {years} years of experience building beautiful, responsive user interfaces using {technologies}. Expert in translating design mockups into production-quality code.",
      "Detail-oriented UI Developer specializing in {framework} with {years} years of experience in CSS architecture, component design, and performance optimization. Passionate about creating seamless user experiences.",
      "Frontend-focused UI Developer with {years} years of experience crafting interactive interfaces for {domain}. Proficient in {technologies} with expertise in animation, accessibility, and cross-browser compatibility.",
      "Creative UI Developer with {years} years of experience building design systems and component libraries. Skilled in {technologies} with a strong eye for detail and commitment to visual excellence."
    ],
    bulletTemplates: [
      "Implemented pixel-perfect UI from Figma designs for {product} serving {number}K+ users",
      "Built reusable component library with {number}+ components using {framework}",
      "Improved page performance by {metric}% through CSS optimization and code splitting",
      "Implemented CSS animations and micro-interactions enhancing user engagement by {metric}%",
      "Ensured WCAG 2.1 AA accessibility compliance across {number} pages",
      "Developed responsive layouts supporting {number}+ device types and screen sizes",
      "Created design tokens and theme system enabling brand consistency across {number} products",
      "Collaborated with UX designers to implement design system reducing design-to-code time by {metric}%"
    ],
    skillsToInclude: [
      "HTML5", "CSS3", "SASS", "LESS", "JavaScript", "TypeScript", "React",
      "Vue.js", "Angular", "Tailwind CSS", "Styled Components", "CSS Modules",
      "Figma", "Adobe XD", "Responsive Design", "Accessibility", "WCAG",
      "CSS Animations", "SVG", "Performance Optimization", "Cross-browser Compatibility",
      "Design Systems", "Component Libraries", "Browser DevTools", "Git",
      "Webpack", "Vite"
    ],
    commonMistakes: [
      "Not demonstrating attention to detail and pixel-perfect implementation skills",
      "Omitting accessibility and responsive design experience",
      "Focusing only on implementation without mentioning design collaboration",
      "Ignoring CSS architecture and maintainability considerations",
      "Not mentioning performance optimization techniques for frontend"
    ],
    atsTips: [
      "Use exact CSS and JavaScript framework names from the job description",
      "Include keywords like responsive design, accessibility, and cross-browser compatibility",
      "Mention design tools like Figma and collaboration with designers",
      "Reference performance optimization and CSS architecture experience",
      "Include both visual design and technical implementation keywords"
    ],
    salaryRange: "$75,000 - $140,000",
    demandLevel: "medium",
  },
  "Mobile Developer": {
    summaryTemplates: [
      "Experienced Mobile Developer with {years} years of experience building high-performance iOS and Android applications using {technologies}. Proven track record of delivering apps with {number}+ downloads and {rating}+ star ratings.",
      "Cross-platform Mobile Developer specializing in {framework} with {years} years of experience in {domain}. Expert in {technologies} with a focus on performance, user experience, and code quality.",
      "Results-driven Mobile Developer with {years} years of experience shipping {number}+ apps to App Store and Google Play. Proficient in {technologies} with expertise in CI/CD, testing, and analytics.",
      "Mobile Developer with {years} years of experience in {platform} development. Skilled in {technologies} with a strong background in UI implementation, API integration, and performance optimization."
    ],
    bulletTemplates: [
      "Developed and launched {number} mobile applications on App Store and Google Play with {number}+ downloads",
      "Built cross-platform app using {framework} reducing development time by {metric}% compared to native",
      "Optimized app performance reducing load time by {metric}% and crash rate by {metric}%",
      "Implemented push notification system reaching {number}K+ users with {metric}% engagement rate",
      "Integrated third-party APIs including {apis} improving app functionality and user satisfaction",
      "Built offline-first architecture using {technology} enabling seamless user experience without connectivity",
      "Implemented automated testing pipeline achieving {metric}% code coverage for mobile releases",
      "Led migration from {old_tech} to {new_tech} improving app performance and maintainability"
    ],
    skillsToInclude: [
      "Swift", "Objective-C", "Kotlin", "Java", "React Native", "Flutter",
      "Dart", "iOS Development", "Android Development", "Xcode", "Android Studio",
      "REST APIs", "GraphQL", "Firebase", "Push Notifications", "Core Data",
      "Room Database", "Unit Testing", "UI Testing", "CI/CD", "Fastlane",
      "App Store Optimization", "Mobile UI/UX", "Performance Optimization",
      "Memory Management", "Deep Linking"
    ],
    commonMistakes: [
      "Not distinguishing between iOS, Android, and cross-platform development experience",
      "Omitting app store presence metrics like downloads, ratings, and reviews",
      "Ignoring performance optimization and crash reduction achievements",
      "Not mentioning testing practices specific to mobile development",
      "Listing frameworks without demonstrating hands-on project experience"
    ],
    atsTips: [
      "Specify platform expertise like iOS, Android, or cross-platform",
      "Include specific frameworks like React Native, Flutter, or native SDKs",
      "Mention app store metrics and deployment experience",
      "Reference mobile-specific keywords like push notifications, deep linking, and offline support",
      "Include both development and testing keywords for mobile applications"
    ],
    salaryRange: "$85,000 - $160,000",
    demandLevel: "high",
  },
  "QA Engineer": {
    summaryTemplates: [
      "Detail-oriented QA Engineer with {years} years of experience ensuring software quality through manual and automated testing. Expert in {tools} with a proven track record of identifying critical bugs before release.",
      "Results-driven QA Engineer specializing in {domain} with {years} years of experience in test automation, performance testing, and quality assurance. Proficient in {technologies} with a focus on continuous improvement.",
      "QA Engineer with {years} years of experience in {testing_types}. Skilled in {tools} with expertise in building test frameworks and establishing quality processes across teams.",
      "Quality-focused QA Engineer with {years} years of experience in software testing. Expert in {technologies} with a strong background in agile methodologies and shift-left testing practices."
    ],
    bulletTemplates: [
      "Designed and implemented automated test suite using {tool} covering {metric}% of critical user flows",
      "Identified and documented {number}+ bugs in production preventing ${value}K in potential revenue loss",
      "Built CI/CD testing pipeline reducing regression testing time from {start} hours to {end} minutes",
      "Created and maintained {number}+ test cases covering functional, regression, and edge cases",
      "Performed load testing using {tool} identifying performance bottlenecks and improving throughput by {metric}%",
      "Established quality metrics dashboard providing visibility into test coverage and defect trends",
      "Collaborated with development team to implement shift-left testing reducing post-release bugs by {metric}%",
      "Led testing efforts for {project} release ensuring zero critical defects in production"
    ],
    skillsToInclude: [
      "Selenium", "Cypress", "Playwright", "JUnit", "TestNG", "Pytest",
      "Postman", "REST API Testing", "SQL", "Test Automation", "Performance Testing",
      "JMeter", "LoadRunner", "Manual Testing", "Regression Testing", "User Acceptance Testing",
      "Bug Tracking", "Jira", "TestRail", "Agile", "Scrum", "CI/CD",
      "Jenkins", "Git", "Python", "Java", "JavaScript"
    ],
    commonMistakes: [
      "Focusing only on manual testing without demonstrating automation skills",
      "Not quantifying testing achievements like bugs found or coverage improved",
      "Omitting performance and security testing experience",
      "Listing testing tools without explaining testing methodology and approach",
      "Ignoring collaboration with development and product teams"
    ],
    atsTips: [
      "Include specific testing tools and frameworks from the job description",
      "Mention testing types like functional, regression, performance, and security testing",
      "Reference automation experience and code coverage metrics",
      "Include both manual and automated testing keywords",
      "Highlight shift-left testing and quality process improvement experience"
    ],
    salaryRange: "$70,000 - $130,000",
    demandLevel: "medium",
  },
  "Scrum Master": {
    summaryTemplates: [
      "Certified Scrum Master with {years} years of experience facilitating agile practices and removing impediments for high-performing development teams. Expert in {methodologies} with a proven track record of improving team velocity by {metric}%.",
      "Results-oriented Scrum Master with {years} years of experience guiding teams through agile transformations. Skilled in {tools} with expertise in continuous improvement and team coaching.",
      "Experienced Scrum Master with {years} years of experience in {domain}. Adept at fostering collaboration, facilitating ceremonies, and driving agile adoption across {number}+ teams.",
      "Scrum Master with {years} years of experience in large-scale agile environments. Proficient in {methodologies} with a focus on team empowerment, transparency, and delivering value."
    ],
    bulletTemplates: [
      "Facilitated Scrum ceremonies for {number} teams resulting in {metric}% improvement in sprint velocity",
      "Coached {number} development teams through agile adoption reducing time-to-market by {metric}%",
      "Identified and removed {number}+ impediments improving team productivity by {metric}%",
      "Implemented agile metrics and reporting providing visibility into team performance and delivery",
      "Facilitated sprint planning, retrospectives, and daily standups for {number}+ cross-functional teams",
      "Led agile transformation for {department} department spanning {number} teams and {number} members",
      "Organized and facilitated {number}+ retrospectives driving continuous improvement initiatives",
      "Collaborated with Product Owners to refine backlog and improve sprint planning accuracy by {metric}%"
    ],
    skillsToInclude: [
      "Scrum", "Kanban", "SAFe", "LeSS", "Agile Methodologies", "Sprint Planning",
      "Retrospectives", "Daily Standups", "Backlog Refinement", "User Stories",
      "Jira", "Confluence", "Trello", "Facilitation", "Coaching", "Conflict Resolution",
      "Impediment Removal", "Team Building", "Continuous Improvement",
      "Servant Leadership", "Stakeholder Management", "Communication",
      "Conflict Resolution", "Change Management", "Metrics and Reporting"
    ],
    commonMistakes: [
      "Focusing on ceremony facilitation without showing impact on team performance",
      "Not quantifying improvements in velocity, delivery time, or team satisfaction",
      "Omitting experience with agile transformations and coaching",
      "Ignoring stakeholder management and cross-team coordination",
      "Listing certifications without demonstrating practical application and results"
    ],
    atsTips: [
      "Include specific agile frameworks like Scrum, Kanban, SAFe, or LeSS",
      "Mention certifications like CSM, PSM, SAFe Scrum Master, or ICAgile",
      "Reference team size and scale of agile implementation",
      "Include both facilitation and coaching keywords",
      "Highlight measurable improvements in team performance and delivery"
    ],
    salaryRange: "$80,000 - $140,000",
    demandLevel: "medium",
  },
  "Business Analyst": {
    summaryTemplates: [
      "Analytical Business Analyst with {years} years of experience bridging business needs and technology solutions. Expert in {tools} with a proven track record of delivering requirements that drive ${value}M in business value.",
      "Results-driven Business Analyst specializing in {domain} with {years} years of experience in requirements gathering, process optimization, and stakeholder management. Skilled in translating complex business needs into technical specifications.",
      "Business Analyst with {years} years of experience in {industry}. Proficient in {technologies} with expertise in data analysis, workflow automation, and business process improvement.",
      "Strategic Business Analyst with {years} years of experience driving digital transformation. Expert in {tools} with a strong background in agile methodologies and change management."
    ],
    bulletTemplates: [
      "Gathered and documented {number}+ business requirements for {project} resulting in ${value}M in revenue",
      "Conducted gap analysis identifying {number} process improvements reducing operational costs by {metric}%",
      "Created and maintained {number}+ user stories and acceptance criteria for agile development teams",
      "Facilitated {number}+ stakeholder workshops to gather requirements and align on solution design",
      "Developed business process models and workflow diagrams improving team understanding by {metric}%",
      "Led UAT coordination for {project} release ensuring {metric}% of requirements met",
      "Analyzed data using {tool} providing insights that drove ${value}K in cost savings",
      "Managed requirements traceability ensuring {metric}% alignment between business needs and delivered features"
    ],
    skillsToInclude: [
      "Requirements Gathering", "User Stories", "Acceptance Criteria", "UML",
      "BPMN", "SQL", "Excel", "Tableau", "Power BI", "Jira", "Confluence",
      "Visio", "Lucidchart", "Data Analysis", "Process Modeling", "Stakeholder Management",
      "Facilitation", "Agile", "Scrum", "Waterfall", "Business Process Improvement",
      "Change Management", "UAT", "Documentation", "Communication", "Problem Solving"
    ],
    commonMistakes: [
      "Focusing on documentation tasks without showing business impact",
      "Not quantifying achievements like cost savings or revenue generated",
      "Omitting stakeholder management and facilitation experience",
      "Ignoring technical skills like SQL and data analysis",
      "Listing requirements gathering without demonstrating analytical thinking"
    ],
    atsTips: [
      "Include keywords like requirements gathering, user stories, and business analysis",
      "Mention specific tools like Jira, Confluence, SQL, and Tableau",
      "Reference methodologies like Agile, Scrum, Waterfall, and BPMN",
      "Include both business and technical keywords for comprehensive matching",
      "Highlight stakeholder management and communication skills"
    ],
    salaryRange: "$65,000 - $125,000",
    demandLevel: "medium",
  },
  "Project Manager": {
    summaryTemplates: [
      "Certified Project Manager with {years} years of experience delivering complex projects on time and within budget. Expert in {methodologies} with a proven track record of managing ${value}M+ projects across {domain}.",
      "Results-driven Project Manager with {years} years of experience leading cross-functional teams. Proficient in {tools} with expertise in risk management, stakeholder communication, and agile delivery.",
      "Strategic Project Manager with {years} years of experience in {industry}. Adept at managing {number}+ concurrent projects with combined budgets of ${value}M while maintaining {metric}% stakeholder satisfaction.",
      "Experienced Project Manager with {years} years of experience in {domain}. Skilled in {methodologies} with a focus on team leadership, process optimization, and continuous improvement."
    ],
    bulletTemplates: [
      "Managed {number} concurrent projects with combined budget of ${value}M delivering {metric}% on time and within budget",
      "Led cross-functional team of {number} members to deliver {project} ahead of schedule saving ${value}K",
      "Implemented project management framework improving delivery predictability by {metric}%",
      "Managed stakeholder expectations for {project} resulting in {metric}% satisfaction score",
      "Identified and mitigated {number}+ project risks preventing ${value}K in potential delays",
      "Established PMO processes and templates adopted across {number} departments",
      "Facilitated project governance meetings providing visibility to C-suite on portfolio health",
      "Led agile transformation for project delivery reducing time-to-market by {metric}%"
    ],
    skillsToInclude: [
      "Project Planning", "Budget Management", "Risk Management", "Stakeholder Management",
      "Agile", "Scrum", "Waterfall", "PMP", "PRINCE2", "Jira", "MS Project",
      "Smartsheet", "Asana", "Trello", "Resource Management", "Scope Management",
      "Timeline Management", "Quality Management", "Communication", "Leadership",
      "Problem Solving", "Negotiation", "Conflict Resolution", "Change Management",
      "Reporting", "Governance"
    ],
    commonMistakes: [
      "Listing project activities without quantifying outcomes and business impact",
      "Not mentioning specific methodologies like Agile, Scrum, or Waterfall",
      "Omitting budget management and financial accountability experience",
      "Ignoring stakeholder management and communication skills",
      "Listing certifications without demonstrating practical project leadership"
    ],
    atsTips: [
      "Include specific project management methodologies like Agile, Scrum, Waterfall, and PRINCE2",
      "Mention certifications like PMP, CSM, or PRINCE2",
      "Reference project scale with budget and team size metrics",
      "Include both planning and execution keywords",
      "Highlight stakeholder management and communication achievements"
    ],
    salaryRange: "$80,000 - $150,000",
    demandLevel: "medium",
  },
  "AI Engineer": {
    summaryTemplates: [
      "Innovative AI Engineer with {years} years of experience developing and deploying artificial intelligence solutions using {technologies}. Expert in {domains} with a proven track record of building production AI systems.",
      "Results-driven AI Engineer specializing in {domain} with {years} years of experience in deep learning, natural language processing, and computer vision. Proficient in {tools} with expertise in model optimization and deployment.",
      "AI Engineer with {years} years of experience building intelligent systems for {domain}. Skilled in {technologies} with a focus on scalable ML infrastructure and responsible AI practices.",
      "Production-focused AI Engineer with {years} years of experience deploying AI models at scale. Expert in {technologies} with a strong background in MLOps, model monitoring, and continuous improvement."
    ],
    bulletTemplates: [
      "Developed and deployed AI solution for {use_case} achieving {metric}% accuracy and serving {number}M+ users",
      "Built production LLM application using {technology} reducing manual processing by {metric}%",
      "Implemented computer vision system for {use_case} achieving {metric}% accuracy in {domain}",
      "Designed and deployed conversational AI assistant handling {number}K+ daily interactions",
      "Optimized AI model inference reducing latency by {metric}% and costs by {metric}%",
      "Built RAG pipeline using {technology} improving answer accuracy by {metric}% for enterprise knowledge base",
      "Implemented AI-powered recommendation engine increasing user engagement by {metric}%",
      "Established AI monitoring framework detecting model drift and triggering retraining across {number} models"
    ],
    skillsToInclude: [
      "Python", "TensorFlow", "PyTorch", "Hugging Face", "LangChain", "OpenAI API",
      "Deep Learning", "NLP", "Computer Vision", "Generative AI", "LLMs",
      "RAG", "Fine-tuning", "Prompt Engineering", "MLOps", "MLflow", "Kubeflow",
      "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Vector Databases",
      "Embeddings", "Transformer Architecture", "Model Deployment", "AI Ethics"
    ],
    commonMistakes: [
      "Focusing on academic research without demonstrating production deployment experience",
      "Not mentioning responsible AI practices and bias mitigation",
      "Omitting infrastructure and engineering skills required for AI systems",
      "Listing AI tools without showing end-to-end solution development",
      "Ignoring cost optimization and efficiency improvements for AI workloads"
    ],
    atsTips: [
      "Include specific AI frameworks and tools like TensorFlow, PyTorch, and Hugging Face",
      "Mention generative AI, LLMs, and RAG if relevant to the role",
      "Reference production deployment and scale like millions of users or predictions",
      "Include both research and engineering keywords",
      "Highlight MLOps, model monitoring, and responsible AI practices"
    ],
    salaryRange: "$115,000 - $200,000",
    demandLevel: "high",
  },
  "Systems Administrator": {
    summaryTemplates: [
      "Experienced Systems Administrator with {years} years of experience managing and maintaining enterprise IT infrastructure. Expert in {technologies} with a proven track record of ensuring system uptime and security.",
      "Results-driven Systems Administrator specializing in {domain} with {years} years of experience in server management, network administration, and automation. Proficient in {tools} with expertise in Linux and Windows environments.",
      "Systems Administrator with {years} years of experience supporting {number}+ users across {number} locations. Skilled in {technologies} with a focus on reliability, security, and cost optimization.",
      "Detail-oriented Systems Administrator with {years} years of experience in {domain}. Expert in {technologies} with a strong background in disaster recovery, compliance, and infrastructure automation."
    ],
    bulletTemplates: [
      "Managed enterprise infrastructure supporting {number}+ users across {number} locations with 99.99% uptime",
      "Automated routine administrative tasks using {technology} saving {metric}+ hours weekly",
      "Implemented backup and disaster recovery solution reducing RTO from {start} hours to {end} minutes",
      "Managed Active Directory and DNS/DHCP services for {number}+ users and {number}+ devices",
      "Performed server migrations minimizing downtime to {metric} minutes during maintenance windows",
      "Implemented monitoring and alerting system using {tools} reducing incident response time by {metric}%",
      "Maintained security patches and compliance across {number}+ servers achieving {metric}% compliance rate",
      "Led migration from {old_tech} to {new_tech} reducing licensing costs by ${value}K annually"
    ],
    skillsToInclude: [
      "Windows Server", "Linux", "Active Directory", "DNS", "DHCP", "Group Policy",
      "VMware", "Hyper-V", "Virtualization", "Networking", "Firewalls", "TCP/IP",
      "Backup Solutions", "Disaster Recovery", "PowerShell", "Bash", "Automation",
      "Monitoring", "Nagios", "Zabbix", "SCCM", "Intune", "Security",
      "Compliance", "Patch Management", "Cloud Infrastructure", "Azure AD"
    ],
    commonMistakes: [
      "Listing technologies without explaining the business problem they solved",
      "Not quantifying achievements like uptime improvements or cost savings",
      "Omitting security and compliance experience which is critical for the role",
      "Ignoring automation and scripting skills that improve efficiency",
      "Focusing only on technical tasks without mentioning user support and communication"
    ],
    atsTips: [
      "Include specific platforms like Windows Server, Linux, or cloud providers",
      "Mention automation tools and scripting languages like PowerShell and Bash",
      "Reference security and compliance frameworks relevant to the role",
      "Include both infrastructure management and user support keywords",
      "Highlight uptime metrics and cost optimization achievements"
    ],
    salaryRange: "$55,000 - $105,000",
    demandLevel: "medium",
  },
};

export function getAllRoles(): string[] {
  return Object.keys(ROLE_SUGGESTIONS);
}

export function getRoleSuggestion(role: string): RoleSuggestion | undefined {
  return ROLE_SUGGESTIONS[role];
}

export function searchRoles(query: string): string[] {
  const lowerQuery = query.toLowerCase();
  return Object.keys(ROLE_SUGGESTIONS).filter(role =>
    role.toLowerCase().includes(lowerQuery)
  );
}

export function getRolesByDemand(demandLevel: "high" | "medium" | "low"): string[] {
  return Object.entries(ROLE_SUGGESTIONS)
    .filter(([, suggestion]) => suggestion.demandLevel === demandLevel)
    .map(([role]) => role);
}

export function getRolesBySalaryRange(minSalary: number): string[] {
  return Object.entries(ROLE_SUGGESTIONS)
    .filter(([, suggestion]) => {
      const match = suggestion.salaryRange.match(/\$(\d{2,3}),(\d{3})/);
      if (match) {
        const salary = parseInt(match[1] + match[2], 10);
        return salary >= minSalary;
      }
      return false;
    })
    .map(([role]) => role);
}

export function getRandomSummaryTemplate(role: string): string | undefined {
  const suggestion = ROLE_SUGGESTIONS[role];
  if (!suggestion) return undefined;
  const index = Math.floor(Math.random() * suggestion.summaryTemplates.length);
  return suggestion.summaryTemplates[index];
}

export function getRandomBulletTemplates(role: string, count: number): string[] {
  const suggestion = ROLE_SUGGESTIONS[role];
  if (!suggestion) return [];
  const shuffled = [...suggestion.bulletTemplates].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
