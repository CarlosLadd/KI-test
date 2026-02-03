# Backend - Instant Analysis Dashboard

This is the Python/FastAPI backend for the Instant Analysis Dashboard application.

## Prerequisites

- Python 3.9+
- Google Gemini API Key (Get one from [Google AI Studio](https://aistudio.google.com/))

## Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Create a virtual environment (optional but recommended):**
    ```bash
    python3 -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    ```

3.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

4.  **Environment Variables:**
    Create a `.env` file in the `backend/` directory and add your Gemini API Key:
    ```
    GEMINI_API_KEY=your_gemini_api_key_here
    ```

## Running the Server

Start the development server using uvicorn:

```bash
uvicorn main:app --reload
```

Or if you are using the virtual environment directly:

```bash
./venv/bin/uvicorn main:app --reload
```

The API will be available at `http://127.0.0.1:8000`.
API Documentation (Swagger UI) is available at `http://127.0.0.1:8000/docs`.

## API Endpoints

-   `POST /upload`: Upload a .csv or .xlsx file for analysis. Returns a `file_id` and AI-generated chart suggestions using Google Gemini.
-   `POST /chart-data`: Retrieve processed data for a specific chart using the `file_id` and chart parameters.

## Troubleshooting

-   **Limit Errors (429):** If you hit API rate limits (common on the free tier), the system will automatically retry. If it persists, wait a few minutes or verify your quota on Google AI Studio.
-   **Model Not Found (404):** Ensure you are using a supported model. The application is configured to use `gemini-flash-latest` which falls back to the current stable Flash model.

## Prompt Strategy

The application uses a structured prompting strategy to generate high-quality insights and chart suggestions from Google Gemini.

### Strategy Overview

1.  **Role Definition**: The model is instructed to act as an "expert data analyst."
2.  **Context**: A comprehensive summary of the dataset is provided, including:
    -   Column names and data types
    -   Sample data rows
    -   Statistical summaries (mean, min, max, etc.) for numerical columns
3.  **Instruction**: The model is tasked with identifying 3 to 5 interesting patterns or relationships.
4.  **Structured Output**: The model is strictly constrained to return a raw JSON array. This ensures the response can be programmatically parsed and used by the frontend without additional processing.

### Output Schema

The prompt enforces the following JSON structure for each suggestion:

```json
{
  "title": "Title of the chart",
  "chart_type": "bar" | "line" | "pie" | "scatter" | "area",
  "parameters": {
    "x_axis": "column_name",
    "y_axis": "column_name",
    "category": "optional_column"
  },
  "insight": "Brief analysis of the finding"
}
```

