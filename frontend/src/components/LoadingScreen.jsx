import React from 'react';
import { Loader2 } from 'lucide-react';
import './LoadingScreen.css';

const LoadingScreen = () => {
    return (
        <div className="loading-container animate-fade-in">
            <Loader2 className="loading-spinner animate-spin" size={64} />
            <h2 className="loading-text animate-pulse">
                Analyzing your data...
            </h2>
            <p className="loading-subtext">
                Our AI is crunching the numbers to find insights.
            </p>
        </div>
    );
};

export default LoadingScreen;
