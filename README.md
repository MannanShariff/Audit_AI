# AuditAI Call-Scoring API

AuditAI is a lightweight, professional backend service built with Node.js and Express. It exposes an automated call evaluation endpoint that uses the Google Gemini API (leveraging strict JSON response schemas) to audit call transcripts, calculate weighted performance scores, and store the audit records in Supabase.

---

##  Features

- REST API built with Express.js
- AI-powered transcript evaluation using Google Gemini
- Weighted scoring based on predefined audit parameters
- Automatic audit status generation (Passed / Review / Failed)
- Stores audit results in Supabase
- Mock mode for AI and Database when API keys are unavailable
- Clean MVC architecture
- Easy to test using Postman

---

##  Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Backend Runtime |
| Express.js | REST API |
| Google Gemini API | AI Transcript Evaluation |
| Supabase | Database |
| dotenv | Environment Variables |
| Postman | API Testing |

---

##  Folder Structure

The project is structured following clean MVC and service-oriented patterns:
```
audit-ai/
├── config/
│   └── supabase.js       # Supabase client configuration
├── controllers/
│   └── testController.js # API request orchestration and validation
├── routes/
│   └── testCall.js       # Router mapping for /api/test-call
├── services/
│   ├── geminiService.js  # Gemini API SDK interface (with Schema constraints)
│   ├── scoreService.js   # Scoring math and status assignment rules
│   └── supabaseService.js# Supabase DB integration & mock log fallback handler
├── utils/
│   └── prompt.js         # Prompt templates and strict JSON Schema definitions
├── .env                  # Configuration variables (local only)
├── .env.example          # Template configuration
├── package.json          # Dependency definition
├── server.js             # Main application entry point
└── README.md             # Documentation
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone <repository-url>
cd audit-ai
```

### Install Dependencies

```bash
npm install
```

---

##  Environment Variables

Create a `.env` file in the project root:

| Variable | Description |
|----------|-------------|
| PORT | Server Port |
| GEMINI_API_KEY | Google Gemini API Key |
| GEMINI_MODEL | Gemini Model Name |
| SUPABASE_URL | Supabase Project URL |
| SUPABASE_KEY | Supabase Secret Key |
| SUPABASE_TABLE | Database Table Name |

Example:

```env
PORT=3000
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_secret_key
SUPABASE_TABLE=call_scores
```

> **Note:**
> - If `GEMINI_API_KEY` is not provided, the application uses **mock AI responses**.
> - If `SUPABASE_URL` or `SUPABASE_KEY` is not provided, database inserts are **mocked** and printed to the console.

---

## ▶ Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

### Server Endpoint

The server will start on:
```text
http://localhost:3000
```

---

##  API Endpoint

### POST `/api/test-call`

Evaluates a customer support transcript and returns AI-generated scores.

### Request Body Schema

```json
{
  "transcript_text": "Hello, thank you for calling ABC Support. My name is John. I understand your concern and I'm here to help. Let me verify your account details and resolve the issue immediately. Thank you for your patience. Have a wonderful day.",
  "agent_id": "AG001"
}
```

### Successful Response (200 OK)

```json
{
  "agent_id": "AG001",
  "scores": {
    "Greeting": 95,
    "Empathy": 90,
    "Compliance": 92
  },
  "weighted_total": 92,
  "status": "Passed"
}
```

### Error Responses

**Missing Transcript (400 Bad Request)**
```json
{
  "error": "Missing transcript"
}
```

**Missing Agent ID (400 Bad Request)**
```json
{
  "error": "Missing agent_id"
}
```

---

##  Testing with Postman

**Method**
```text
POST
```

**URL**
```text
http://localhost:3000/api/test-call
```

**Headers**

| Key | Value |
|-----|-------|
| Content-Type | application/json |

**Body**

Go to **Body**, select **raw**, choose **JSON** format, and paste:
```json
{
  "transcript_text": "Hello, thank you for calling ABC Support. My name is John. I understand your concern and I'm here to help. Let me verify your account details and resolve the issue immediately. Thank you for your patience. Have a wonderful day.",
  "agent_id": "AG001"
}
```

Click **Send** to receive the AI-generated evaluation and save the result to Supabase.

---

##  Sample Test Requests

###  Excellent Customer Service (Passed)

```json
{
  "transcript_text": "Hello, thank you for calling ABC Support. My name is John. I understand your concern and I'm here to help. Let me verify your account details and resolve the issue immediately. Thank you for your patience. Is there anything else I can help you with today? Have a wonderful day.",
  "agent_id": "AG001"
}
```

---

###  Good Customer Service (Passed)

```json
{
  "transcript_text": "Good morning. My name is Sarah from ABC Support. I understand your issue with the payment. Let me quickly check your account. I appreciate your patience while I investigate. The issue has now been resolved. Thank you for contacting us.",
  "agent_id": "AG002"
}
```

---

###  Average Customer Interaction (Review)

```json
{
  "transcript_text": "Hello. Can you tell me your account number? Okay, I found your details. Your issue has been fixed. Thank you.",
  "agent_id": "AG003"
}
```

---

###  Weak Customer Interaction (Review)

```json
{
  "transcript_text": "Hi. Tell me the problem. Okay, I have noted it. Please wait while I check. The issue has been resolved.",
  "agent_id": "AG004"
}
```

---

###  Poor Customer Service (Failed)

```json
{
  "transcript_text": "Yeah. What's your problem? Give me your account number. Okay. I'll check later.",
  "agent_id": "AG005"
}
```

---

###  Minimal Conversation (Failed)

```json
{
  "transcript_text": "Account number? Okay. Done.",
  "agent_id": "AG006"
}
```

---

##  Database Schema

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key (auto-generated) |
| agent_id | Text | Unique identifier for the agent |
| transcript_text | Text | Full transcript text |
| parameter_scores | JSONB | Individual scores and justifications |
| total_score | Integer | Calculated weighted score |
| status | Text | Audit status (Passed/Review/Failed) |
| created_at | Timestamp | Record creation timestamp |

---


##  Production Workflow

To scale this into a production pipeline, the complete system begins when a customer call ends and Knowlarity sends a webhook containing the recording information. The backend validates the request and downloads the call recording. The audio is then transcribed using AssemblyAI to generate text. The transcript is sent to an AI model such as Claude or Gemini, which evaluates the conversation based on predefined audit parameters. The backend calculates the final weighted score, stores the results in Supabase, and updates the dashboard so supervisors can immediately view the latest audit results and agent performance.

---

##  System Architecture for the production

The application follows a simple AI-powered backend workflow. Customer transcripts are evaluated by Gemini, scored using predefined audit parameters, and the results are stored in Supabase for future analysis.

```text
                        CUSTOMER
                            │
                            ▼
                 Customer Support Call
                            │
                            ▼
                  Knowlarity Platform
          (Call Recording + Call Metadata)
                            │
                            ▼
                 Webhook Notification
                            │
                            ▼
                  Express Backend API
                            │
                            ▼
             Validate Webhook Secret
                            │
                            ▼
              Download Call Recording
                            │
                            ▼
             AssemblyAI Speech-to-Text
                            │
                            ▼
                Transcript Generated
                            │
                            ▼
             Gemini / Claude Evaluation
                            │
                            ▼
          JSON Scores & Justifications
                            │
                            ▼
        Weighted Score Calculation
                            │
                            ▼
         Determine Audit Status
      (Passed / Review / Failed)
                            │
                            ▼
          Store Results in Supabase
                            │
                            ▼
        Supabase Realtime Updates
                            │
                            ▼
        React Dashboard for Managers
```


##  Notes

- This implementation uses **Google Gemini API** instead of Claude because Gemini provides a free developer API while maintaining the same evaluation workflow.
- The architecture remains compatible with Claude by replacing only the AI service layer.
- API keys are managed securely using environment variables.


## Postman Output Screenshots and Supabase DB records

### 1. API Testing – Example 1

The API successfully evaluates the transcript and returns the parameter scores, weighted total, and final audit status.

<p align="center">
    <img src="./Output/postman_1.png" width="900">
</p>

---

### 2. Audit Record Stored in Supabase – Example 1

The evaluated transcript and scoring details are successfully stored in the `call_scores` table.

<p align="center">
    <img src="./Output/supabase_1.png" width="900">
</p>

---

### 3. API Testing – Example 2

Testing another transcript with different conversation quality to verify scoring consistency.

<p align="center">
    <img src="./Output/postman_2.png" width="900">
</p>

---

### 4. Audit Record Stored in Supabase – Example 2

The second evaluation is successfully inserted into Supabase with the calculated score and audit status.

<p align="center">
    <img src="./Output/supabase_2.png" width="900">
</p>