import React from 'react';
import { X } from 'lucide-react';
import ChartComponent from './ChartComponent';
import './DashboardGrid.css';

const DashboardGrid = ({ items, onRemove }) => {
    if (!items || items.length === 0) {
        return (
            <div className="dashboard-grid">
                <div className="dashboard-empty">
                    <p>Your dashboard is empty. Add charts from the analysis below!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-grid">
            {items.map((item, index) => (
                <div key={`${item.title}-${index}`} className="card dashboard-item animate-fade-in">
                    <div className="dashboard-item-header">
                        <h3 className="dashboard-item-title">{item.title}</h3>
                        <button
                            className="dashboard-remove-btn"
                            onClick={() => onRemove(index)}
                            title="Remove from dashboard"
                        >
                            <X size={20} />
                        </button>
                    </div>
                    <div style={{ flex: 1 }}>
                        <ChartComponent
                            type={item.chart_type}
                            data={item.data}
                            xKey={item.parameters.x_axis}
                            yKey={item.parameters.y_axis}
                            title={item.title}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default DashboardGrid;
