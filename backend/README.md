# Backend - Meeting Notes Summarizer

FastAPI backend for the Meeting Notes Summarizer application.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Configure environment variables in `.env`:
```
DATABASE_URL=mysql+pymysql://username:password@localhost:3306/meeting_transcribe
OPENAI_API_KEY=your_openai_api_key_here
SECRET_KEY=your_secret_key_here
```

3. Create MySQL database:
```sql
CREATE DATABASE meeting_transcribe;
```

4. Run the server:
```bash
python run.py
```

The API will be available at `http://localhost:8000`

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

