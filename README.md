# Meeting Notes Summarizer

A full-stack application that takes meeting transcripts and uses AI to extract structured information (action items, decisions, participants). Display results in an organized dashboard.

## Tech Stack

- **Backend**: Python + FastAPI
- **Frontend**: React + Redux
- **Database**: MySQL
- **LLM**: OpenAI GPT-3.5-turbo (with fallback extraction)

## Features

1. **Upload & Process Page**
   - Paste meeting transcript in textarea OR upload .txt file
   - Automatically extracts:
     - Meeting title, date, participants
     - Summary (2-3 sentences)
     - Action items (description, assignee, deadline, priority)
     - Key decisions

2. **Meetings List Page**
   - Display all meetings (title, date, participant count, action items count)
   - Search and filter by date/participants
   - Click to view details

3. **Meeting Detail Page**
   - Show meeting info, summary, participants
   - Action Items management:
     - Status dropdown (Pending | In Progress | Completed)
     - Show assignee, deadline, priority
     - Edit/delete actions
   - Key decisions section
   - Export to Markdown

## Setup Instructions

### Prerequisites

- Python 3.8+
- Node.js 16+
- MySQL 8.0+

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and set:
- `DATABASE_URL`: MySQL connection string (e.g., `mysql+pymysql://username:password@localhost:3306/meeting_transcribe`)
- `OPENAI_API_KEY`: Your OpenAI API key (optional, will use fallback if not provided)
- `SECRET_KEY`: A secret key for your application

5. Create the MySQL database:
```sql
CREATE DATABASE meeting_transcribe;
```

6. Run the backend server:
```bash
python run.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## API Endpoints

- `POST /api/meetings/upload` - Upload and process transcript
- `POST /api/meetings/{id}/process` - Re-process meeting with LLM
- `GET /api/meetings` - List all meetings (with optional filters)
- `GET /api/meetings/{id}` - Get meeting details
- `PUT /api/action-items/{id}` - Update action item
- `DELETE /api/action-items/{id}` - Delete action item
- `GET /api/meetings/{id}/export` - Export meeting to Markdown

## Database Schema

### meetings
- id (Primary Key)
- title
- meeting_date
- raw_transcript
- processed_summary
- created_at

### participants
- id (Primary Key)
- meeting_id (Foreign Key)
- name
- email
- role

### action_items
- id (Primary Key)
- meeting_id (Foreign Key)
- description
- assignee
- deadline
- status (pending/in_progress/completed)
- priority (low/medium/high)

### key_decisions
- id (Primary Key)
- meeting_id (Foreign Key)
- decision_text
- context

## Usage

1. Start the backend server (port 8000)
2. Start the frontend server (port 3000)
3. Open `http://localhost:3000` in your browser
4. Navigate to "Upload & Process" to upload a meeting transcript
5. View meetings in the "Meetings" list
6. Click on a meeting to view details and manage action items

## Notes

- If OpenAI API key is not provided, the system will use a fallback extraction method
- The fallback method provides basic extraction but may not be as accurate as LLM-based extraction
- All dates are stored in MySQL DATE format
- Action items can be updated in real-time with status changes

## License

This project is created for educational purposes.

