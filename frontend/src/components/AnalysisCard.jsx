import React from 'react';
import { Plus } from 'lucide-react';
import ChartComponent from './ChartComponent';
import './AnalysisCard.css';

const AnalysisCard = ({ analysis, onAdd }) => {
    const { title, insight, chart_type, parameters, data } = analysis;

    return (
        <div className="card analysis-card animate-fade-in">
            <div className="analysis-card-header">
                <h3 className="analysis-title">{title}</h3>
                <div className="analysis-insight">
                    💡 {insight}
                </div>
            </div>

            <div className="analysis-chart-container">
                <ChartComponent
                    type={chart_type}
                    data={data}
                    xKey={parameters.x_axis}
                    yKey={parameters.y_axis}
                    title={title}
                />
            </div>

            <div className="analysis-footer">
                <button
                    className="btn btn-primary"
                    onClick={() => onAdd(analysis)}
                    disabled={!data}
                    style={{ opacity: !data ? 0.6 : 1, cursor: !data ? 'not-allowed' : 'pointer' }}
                >
                    <Plus size={18} style={{ marginRight: '8px' }} />
                    {data ? 'Add to Dashboard' : 'Loading Data...'}
                </button>
            </div>
        </div>
    );
};

export default AnalysisCard;
