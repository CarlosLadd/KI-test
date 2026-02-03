from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class ChartParameters(BaseModel):
    x_axis: str
    y_axis: Optional[str] = None
    category: Optional[str] = None
    # Add other potential parameters as needed (e.g., aggregation type)
    aggregation: Optional[str] = "sum" # sum, count, average, etc.

class ChartSuggestion(BaseModel):
    title: str
    chart_type: str  # 'bar', 'line', 'pie', 'scatter', 'area'
    parameters: Dict[str, Any]
    insight: str

class AnalysisResponse(BaseModel):
    file_id: str
    suggestions: List[ChartSuggestion]

class ChartDataRequest(BaseModel):
    file_id: str
    parameters: Dict[str, Any]

class ChartDataResponse(BaseModel):
    data: List[Dict[str, Any]]
