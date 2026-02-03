import pandas as pd
from google import genai
import json
import os
from tenacity import retry, stop_after_attempt, wait_exponential
from .data_service import get_dataframe_summary

class AnalysisService:
    def __init__(self):
        # Configure Gemini Client
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            print("Warning: GEMINI_API_KEY not found in environment variables.")
        
        self.client = genai.Client(api_key=api_key)

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=4, max=10))
    async def analyze_dataframe(self, df: pd.DataFrame) -> list:
        """
        Analyzes the dataframe summary using Gemini to generate chart suggestions.
        """
        summary = get_dataframe_summary(df)
        
        prompt = self._create_prompt(summary)
        
        try:
            # Use the new SDK method
            # Using gemini-flash-latest as it is often more stable/efficient for production
            response = self.client.models.generate_content(
                model="gemini-flash-latest",
                contents=prompt
            )
            
            content = response.text
            
            # Cleanup markdown code blocks if present
            if "```json" in content:
                content = content.replace("```json", "").replace("```", "")
            elif "```" in content:
                content = content.replace("```", "")
            
            # Clean up any potential leading/trailing whitespace
            content = content.strip()

            suggestions = json.loads(content)
            return suggestions
            
        except Exception as e:
            print(f"Error calling Gemini or parsing response: {e}")
            raise e # Create exception to trigger retry

    def _create_prompt(self, summary: dict) -> str:
        return f"""
        You are an expert data analyst. Your goal is to analyze data schemas and statistics to uncover insights.
        
        Analyze the following dataset summary (columns, types, sample data, stats):
        {json.dumps(summary, indent=2)}

        Identify 3 to 5 interesting patterns or relationships in this data.
        For each, suggest a visualization.
        
        Return ONLY a raw JSON array of objects (no markdown, no extra text). Each object must look like this:
        {{
            "title": "Title of the chart",
            "chart_type": "bar" | "line" | "pie" | "scatter" | "area",
            "parameters": {{
                "x_axis": "column_name_for_x",
                "y_axis": "column_name_for_y_or_metric",
                "category": "column_for_color_segmentation_optional"
            }},
            "insight": "A brief 1-sentence analysis of what this reveals."
        }}
        
        Make sure the column names in 'parameters' exactly match the names in the summary.
        """
