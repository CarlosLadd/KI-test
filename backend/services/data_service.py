import pandas as pd
import os
import tempfile

# In-memory store for file paths mapped to IDs (for MVP simplicity)
# In production, use Redis or a DB.
# Since user asked for "temp file", we will rely on the OS temp dir.
file_store = {}

def get_file_path(file_id: str) -> str:
    return file_store.get(file_id)

def save_temp_file(file_content: bytes, filename: str) -> str:
    """Saves content to a temp file and returns the file_id (path or uuid)."""
    # For simplicity, we'll use the temp path as the ID, or map a UUID to it.
    import uuid
    file_id = str(uuid.uuid4())
    suffix = os.path.splitext(filename)[1]
    
    # Create a temp file that persists until we (or OS) clean it up
    # delete=False is crucial here so we can read it again in a different request
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(file_content)
        file_store[file_id] = tmp.name
        
    return file_id

def load_dataframe(file_id: str) -> pd.DataFrame:
    path = get_file_path(file_id)
    if not path or not os.path.exists(path):
        raise FileNotFoundError("File not found or expired")
    
    if path.endswith('.csv'):
        return pd.read_csv(path)
    elif path.endswith('.xlsx'):
        return pd.read_excel(path)
    else:
        # Try CSV as default
        return pd.read_csv(path)

def get_dataframe_summary(df: pd.DataFrame) -> dict:
    """Extracts schema, types, and basic stats for the LLM."""
    desc = df.describe().to_dict()
    
    # Get dtypes
    dtypes = {k: str(v) for k, v in df.dtypes.items()}
    
    # Sample data (first 3 rows)
    sample = df.head(3).to_dict(orient='records')
    
    return {
        "columns": list(df.columns),
        "dtypes": dtypes,
        "statistics": desc,
        "sample_data": sample
    }

def aggregate_data(df: pd.DataFrame, parameters: dict) -> list:
    """
    Aggregates data based on chart parameters.
    """
    x_axis = parameters.get('x_axis')
    y_axis = parameters.get('y_axis')
    category = parameters.get('category')
    
    if not x_axis:
        return []

    # Basic aggregation logic
    # If Chart is Bar/Line/Area, we usually want to group by X and sum/avg Y
    if y_axis:
        # Check if y_axis is numeric
        if pd.api.types.is_numeric_dtype(df[y_axis]):
            if category:
                grouped = df.groupby([x_axis, category])[y_axis].sum().reset_index()
            else:
                grouped = df.groupby(x_axis)[y_axis].sum().reset_index()
        else:
            # If Y is not numeric, maybe it's a count
            grouped = df.groupby(x_axis).size().reset_index(name='count')
            y_axis = 'count' # Update y_axis name for the frontend
    else:
        # If no Y provided, just count occurrences of X
        grouped = df.groupby(x_axis).size().reset_index(name='count')
        y_axis = 'count'

    # Sort by X usually makes sense
    try:
        grouped = grouped.sort_values(by=x_axis)
    except:
        pass

    # Convert to list of dicts for JSON
    return grouped.to_dict(orient='records')
