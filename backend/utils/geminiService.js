import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;

if (apiKey && apiKey !== 'your_gemini_api_key_here') {
  genAI = new GoogleGenerativeAI(apiKey);
}

// Check if Gemini is active
const isGeminiActive = () => genAI !== null;

// Clean Gemini JSON Response (strips markdown formatting if present)
const parseJSONResponse = (text) => {
  try {
    let cleanText = text.trim();
    if (cleanText.startsWith('```json')) {
      cleanText = cleanText.substring(7);
    }
    if (cleanText.endsWith('```')) {
      cleanText = cleanText.substring(0, cleanText.length - 3);
    }
    return JSON.parse(cleanText.trim());
  } catch (error) {
    console.error('Failed to parse Gemini JSON output:', text);
    throw error;
  }
};

/**
 * 1. Resume Parsing
 */
export const parseResumeText = async (text) => {
  if (!isGeminiActive()) {
    return getMockParsedResume();
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are an expert resume parser. Analyze the following unstructured text extracted from a resume and parse it into a structured JSON object.
      You must respond ONLY with the JSON object, matching this format:
      {
        "name": "Candidate Name",
        "email": "candidate@example.com",
        "phone": "123-456-7890",
        "location": "City, Country",
        "bio": "A short professional summary",
        "skills": ["Skill 1", "Skill 2"],
        "experience": [
          {
            "title": "Job Title",
            "company": "Company Name",
            "location": "City, State",
            "startDate": "Month Year",
            "endDate": "Month Year or Present",
            "current": false,
            "description": "Responsibility details..."
          }
        ],
        "education": [
          {
            "school": "University Name",
            "degree": "Degree (e.g. BS, MS)",
            "fieldOfStudy": "Major",
            "startDate": "Year",
            "endDate": "Year"
          }
        ],
        "projects": [
          {
            "title": "Project Title",
            "description": "Details about project",
            "technologies": ["Tech 1", "Tech 2"],
            "link": "https://..."
          }
        ]
      }

      Resume Text:
      ${text}
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    });

    return parseJSONResponse(result.response.text());
  } catch (error) {
    console.error('Gemini Resume Parsing Error:', error);
    return getMockParsedResume();
  }
};

/**
 * 2. ATS Score Calculation
 */
export const calculateATSScore = async (resumeText, targetJobSkills = []) => {
  if (!isGeminiActive()) {
    return getMockATSAnalysis(targetJobSkills);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are an ATS (Applicant Tracking System) optimizer. Analyze the following resume text.
      Compare it against these standard industry target skills: ${targetJobSkills.join(', ')}.
      Evaluate the resume quality, formats, key phrase density, and missing items.
      Respond ONLY with a JSON object of this structure:
      {
        "atsScore": 85, // Number between 0 and 100
        "missingKeywords": ["keyword1", "keyword2"],
        "suggestions": [
          "Include a projects section to demonstrate hands-on experience.",
          "Describe achievements using active verbs and metrics."
        ]
      }

      Resume Text:
      ${resumeText}
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    });

    return parseJSONResponse(result.response.text());
  } catch (error) {
    console.error('Gemini ATS Scoring Error:', error);
    return getMockATSAnalysis(targetJobSkills);
  }
};

/**
 * 3. AI Job Matching
 */
export const matchJob = async (resumeText, jobDescription) => {
  if (!isGeminiActive()) {
    return getMockJobMatch();
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are an AI recruiting screening agent. Grade the match between the resume text and the job description.
      Compute a match score (0 to 100), explain the score, and list key strengths and weaknesses.
      Respond ONLY with a JSON object of this structure:
      {
        "matchScore": 78,
        "matchExplanation": "Detailed explanation of why the candidate fits or does not fit...",
        "strengths": ["Strong Node.js background", "Relevant cloud experience"],
        "weaknesses": ["Lacks Docker containerization experience", "No production Kubernetes exposure"]
      }

      Job Description:
      ${jobDescription}

      Resume Text:
      ${resumeText}
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    });

    return parseJSONResponse(result.response.text());
  } catch (error) {
    console.error('Gemini Job Matching Error:', error);
    return getMockJobMatch();
  }
};

/**
 * 4. Skill Gap Analysis & Roadmap
 */
export const analyzeSkillGap = async (resumeSkills, jobSkills) => {
  if (!isGeminiActive()) {
    return getMockSkillGap(resumeSkills, jobSkills);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are a career development coach. Compare the candidate's skills with the job requirements.
      Identify missing skills, formulate a step-by-step learning roadmap, and suggest specific mock courses.
      Respond ONLY with a JSON object of this structure:
      {
        "missingSkills": ["Docker", "Kubernetes", "TypeScript"],
        "roadmap": [
          { "step": 1, "title": "Docker Fundamentals", "description": "Learn containerization concepts, write Dockerfiles, and manage multi-container setups using Docker Compose." },
          { "step": 2, "title": "Kubernetes orchestration", "description": "Master pods, services, deployments, ingress, and configmaps." }
        ],
        "recommendedCourses": [
          { "name": "Docker and Kubernetes: The Complete Guide", "platform": "Udemy", "link": "https://www.udemy.com" },
          { "name": "Google Cloud Architect Professional", "platform": "Coursera", "link": "https://www.coursera.org" }
        ]
      }

      Candidate Skills: ${JSON.stringify(resumeSkills)}
      Job Required Skills: ${JSON.stringify(jobSkills)}
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    });

    return parseJSONResponse(result.response.text());
  } catch (error) {
    console.error('Gemini Skill Gap Analysis Error:', error);
    return getMockSkillGap(resumeSkills, jobSkills);
  }
};

/**
 * 5. Interview Questions Generation
 */
export const generateInterviewQuestions = async (skills, jobDescription, type) => {
  if (!isGeminiActive()) {
    return getMockInterviewQuestions(type);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are a technical interviewer. Generate 5 interview questions for a candidate.
      Category: ${type} (Technical, HR, or Coding)
      Candidate Skills: ${skills.join(', ')}
      Job Description: ${jobDescription}
      
      Respond ONLY with a JSON array of this structure:
      [
        {
          "question": "The question text here...",
          "topic": "Topic area (e.g. Asynchronous JS, Redux, Systems Design)",
          "type": "${type}",
          "sampleAnswer": "Key points expected in a perfect answer..."
        }
      ]
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    });

    return parseJSONResponse(result.response.text());
  } catch (error) {
    console.error('Gemini Interview Generation Error:', error);
    return getMockInterviewQuestions(type);
  }
};

/**
 * 6. Interview Response Evaluation
 */
export const evaluateInterviewResponse = async (question, answer) => {
  if (!isGeminiActive()) {
    return getMockEvaluation(question, answer);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are a technical assessor. Evaluate the candidate's answer to the interview question.
      Provide a score (0 to 100) and actionable constructive feedback.
      Respond ONLY with a JSON object of this structure:
      {
        "score": 75,
        "feedback": "Your explanation of closures is correct, but you could mention memory leaks or garbage collection details."
      }

      Question: ${question}
      Candidate Answer: ${answer}
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    });

    return parseJSONResponse(result.response.text());
  } catch (error) {
    console.error('Gemini Evaluation Error:', error);
    return getMockEvaluation(question, answer);
  }
};

/**
 * 7. Career Suggestions
 */
export const getCareerSuggestions = async (profileText) => {
  if (!isGeminiActive()) {
    return getMockCareerSuggestions();
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are an AI Career Counselor. Analyze this candidate's profile text and output career suggestions, recommended domains, and key skills to adopt for future market growth.
      Respond ONLY with a JSON object of this structure:
      {
        "suggestions": [
          "Pivot into Full-Stack Engineering roles.",
          "Expand into AI/ML engineer by learning model fine-tuning."
        ],
        "domainRecommendations": ["Fintech", "Healthtech", "Cloud Platforms"],
        "futureSkills": ["TypeScript", "AWS Lambdas", "LLM Integration"]
      }

      Profile details:
      ${profileText}
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    });

    return parseJSONResponse(result.response.text());
  } catch (error) {
    console.error('Gemini Career Advice Error:', error);
    return getMockCareerSuggestions();
  }
};

/**
 * 8. Interactive Chat Bot
 */
export const chatCareerAdvisor = async (history, message) => {
  if (!isGeminiActive()) {
    return getMockChatResponse(message);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const chat = model.startChat({
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }],
      })),
    });

    const result = await chat.sendMessage(message);
    return result.response.text();
  } catch (error) {
    console.error('Gemini Chat Advisor Error:', error);
    return getMockChatResponse(message);
  }
};

// ==========================================
// MOCK FALLBACK DATA GENERATORS
// ==========================================

const getMockParsedResume = () => ({
  name: 'John Doe',
  email: 'johndoe@example.com',
  phone: '555-0199',
  location: 'San Francisco, CA',
  bio: 'Passionate software engineer with 3+ years of experience building high-quality, scalable web applications using React, Node.js, and modern cloud infrastructures.',
  skills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'HTML5', 'CSS3', 'Git'],
  experience: [
    {
      title: 'Associate Software Engineer',
      company: 'Tech Solutions Inc.',
      location: 'San Francisco, CA',
      startDate: 'June 2023',
      endDate: 'Present',
      current: true,
      description: 'Developed and maintained core API routes using Express and Mongoose, improving query response speeds by 30%. Created responsive React frontend dashboards using modern UI libraries.',
    },
    {
      title: 'Junior Web Developer',
      company: 'DevForge Agency',
      location: 'Remote',
      startDate: 'January 2022',
      endDate: 'May 2023',
      current: false,
      description: 'Collaborated with designers to convert wireframes into high fidelity responsive HTML/CSS/React components. Wrote integration tests for auth routes.',
    },
  ],
  education: [
    {
      school: 'California State University',
      degree: 'Bachelor of Science',
      fieldOfStudy: 'Computer Science',
      startDate: '2018',
      endDate: '2022',
    },
  ],
  projects: [
    {
      title: 'E-commerce API Engine',
      description: 'A modular, high-throughput backend service featuring JWT authentication, stripe payments integration, and automated emails.',
      technologies: ['Node.js', 'Express', 'MongoDB', 'Stripe API'],
      link: 'https://github.com/johndoe/ecommerce-engine',
    },
  ],
});

const getMockATSAnalysis = (jobSkills = []) => {
  const allTarget = jobSkills.length > 0 ? jobSkills : ['Docker', 'TypeScript', 'AWS', 'Jest'];
  return {
    atsScore: 72,
    missingKeywords: allTarget.slice(0, 3),
    suggestions: [
      'Describe specific metrics achieved (e.g. "reduced latency by 20%") instead of generic descriptions.',
      `Integrate key skills such as ${allTarget.slice(0, 2).join(' and ')} in your project descriptions to align with ATS filters.`,
      'Add a summary section at the top of your resume emphasizing cloud deployments.',
    ],
  };
};

const getMockJobMatch = () => ({
  matchScore: 82,
  matchExplanation: 'The candidate is an excellent fit for the Node.js developer role. They possess 3+ years of experience writing server-side JavaScript, managing Express routes, and working with MongoDB. However, they lack some advanced cloud architecture experience specified in the job requirement.',
  strengths: [
    'Strong server-side JS foundation (Node.js & Express).',
    'Demonstrated experience building clean REST APIs.',
    'Solid database knowledge with Mongoose and MongoDB.',
  ],
  weaknesses: [
    'No deployment or monitoring tools (e.g. Docker, AWS, Datadog) listed in experience details.',
    'Lacks unit testing coverage tools (Jest, Mocha) in projects.',
  ],
});

const getMockSkillGap = (resumeSkills = [], jobSkills = []) => {
  const missing = jobSkills.filter((s) => !resumeSkills.includes(s));
  const finalMissing = missing.length > 0 ? missing : ['Docker', 'AWS Cloud', 'TypeScript', 'Redux Toolkit'];

  return {
    missingSkills: finalMissing,
    roadmap: finalMissing.map((skill, index) => ({
      step: index + 1,
      title: `${skill} Mastery Plan`,
      description: `Understand core configurations of ${skill}, set up a local development workspace, and implement a mini-project showcasing usage in production environments.`,
    })),
    recommendedCourses: finalMissing.map((skill) => ({
      name: `${skill} Masterclass: Zero to Hero`,
      platform: 'Udemy / Coursera',
      link: 'https://www.udemy.com',
    })),
  };
};

const getMockInterviewQuestions = (type) => {
  if (type === 'HR') {
    return [
      {
        question: 'Tell me about a difficult technical challenge you faced and how you overcame it.',
        topic: 'Problem Solving & Conflict Resolution',
        type: 'HR',
        sampleAnswer: 'Use the STAR method: Describe the Situation, specify the Task, outline your Actions, and share the positive Results with metrics.',
      },
      {
        question: 'Where do you see yourself in five years?',
        topic: 'Career Planning',
        type: 'HR',
        sampleAnswer: 'Emphasize growth, technical specialization, and taking on leadership roles within engineering teams.',
      },
    ];
  } else if (type === 'Coding') {
    return [
      {
        question: 'Write a function that checks whether a given string is a palindrome. Explain its time and space complexity.',
        topic: 'Strings & Two Pointers',
        type: 'Coding',
        sampleAnswer: 'Use a two-pointer approach comparing start and end. O(N) time complexity, O(1) space complexity.',
      },
      {
        question: 'Explain the difference between double equals (==) and triple equals (===) in JavaScript and when to use each.',
        topic: 'JS Core Concepts',
        type: 'Coding',
        sampleAnswer: 'Double equals checks for value equality with type coercion. Triple equals checks for strict equality (value and type) without coercion. Always prefer ===.',
      },
    ];
  } else {
    return [
      {
        question: 'Explain how Node.js handles asynchronous operations behind the scenes despite being single-threaded.',
        topic: 'Event Loop & Libuv',
        type: 'Technical',
        sampleAnswer: 'Explain the Event Loop, Call Stack, Callback Queue, and Libuv thread pool handling background I/O operations.',
      },
      {
        question: 'What is the difference between SQL and NoSQL databases, and when would you choose MongoDB over PostgreSQL?',
        topic: 'System Architecture',
        type: 'Technical',
        sampleAnswer: 'SQL is relational, structured, and ACID compliant. NoSQL is document-based, flexible, and scalable. Choose MongoDB for rapid prototyping, horizontal scaling, or unstructured JSON data.',
      },
    ];
  }
};

const getMockEvaluation = (question, answer) => {
  const wordCount = answer.trim().split(/\s+/).length;
  if (wordCount < 10) {
    return {
      score: 40,
      feedback: 'Your answer is too short. Try to elaborate on the concepts, define structural points, and give a practical example to demonstrate expertise.',
    };
  }
  return {
    score: 85,
    feedback: 'Excellent answer. You correctly described the core definition and key patterns. To achieve a perfect score, you could cover edge cases and mention real-world deployment challenges.',
  };
};

const getMockCareerSuggestions = () => ({
  suggestions: [
    'Pivot towards Full Stack Engineering roles by strengthening frontend client capabilities (React/Next.js).',
    'Acquire DevOps fundamentals to stand out as a Backend/Systems Specialist.',
    'Specialize in AI integrations: learning prompt engineering and LLM integrations using APIs.',
  ],
  domainRecommendations: ['Fintech SaaS', 'Healthcare & E-health Systems', 'E-commerce Infrastructure'],
  futureSkills: ['TypeScript', 'Docker Containerization', 'AWS Cloud Architectures', 'Next.js Framework'],
});

const getMockChatResponse = (message) => {
  const lowercaseMsg = message.toLowerCase();
  if (lowercaseMsg.includes('salary')) {
    return 'For Software Engineering positions, starting salaries range between $80k to $120k depending on the region. Adding Cloud Architecture (AWS/GCP) and System Design skills typically increases matching offer brackets by 20-30%.';
  }
  if (lowercaseMsg.includes('skills') || lowercaseMsg.includes('learn')) {
    return 'I recommend focusing on three core high-demand skills: TypeScript (strongly-typed client and backend servers), Docker (standard containerization), and Cloud Deployments (like AWS Lambda or Vercel). Which of these interests you first?';
  }
  return `That is a great career path query. Emphasizing cloud backend scaling with Node.js and MongoDB will position you well for Mid-Level Engineer roles. Focus on mastering automated unit testing (Jest/Supertest) and database indexing for high efficiency. What specific domain (like Fintech, AI, or Web3) are you aiming for?`;
};
