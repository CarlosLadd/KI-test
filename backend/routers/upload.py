from fastapi import APIRouter, UploadFile, File, HTTPException
from services.data_service import save_temp_file, load_dataframe
from services.analysis_service import AnalysisService
from models import AnalysisResponse

router = APIRouter()
analysis_service = AnalysisService()

@router.post("/upload", response_model=AnalysisResponse)
async def upload_file(file: UploadFile = File(...)):
    # Validate file type
    if not (file.filename.endswith('.csv') or file.filename.endswith('.xlsx')):
        raise HTTPException(status_code=400, detail="Invalid file format. Please upload .csv or .xlsx")

    try:
        # Read file content
        content = await file.read()
        
        # Save to temp storage and get ID
        file_id = save_temp_file(content, file.filename)
        
        # Load df for analysis
        df = load_dataframe(file_id)
        
        # Run AI analysis
        suggestions = await analysis_service.analyze_dataframe(df)
        
        return AnalysisResponse(file_id=file_id, suggestions=suggestions)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")
