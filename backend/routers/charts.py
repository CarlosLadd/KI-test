from fastapi import APIRouter, HTTPException
from models import ChartDataRequest, ChartDataResponse
from services.data_service import load_dataframe, aggregate_data

router = APIRouter()

@router.post("/chart-data", response_model=ChartDataResponse)
async def get_chart_data(request: ChartDataRequest):
    try:
        # Load the dataframe using the file_id
        df = load_dataframe(request.file_id)
        
        # Process data based on parameters
        data = aggregate_data(df, request.parameters)
        
        return ChartDataResponse(data=data)
        
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="File not found or session expired")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving data: {str(e)}")
