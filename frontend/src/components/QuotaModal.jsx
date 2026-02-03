import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import '../index.css';

const QuotaModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div className="glass" style={{
                padding: 'var(--spacing-6)',
                borderRadius: 'var(--radius-lg)',
                maxWidth: '500px',
                width: '90%',
                position: 'relative',
                border: '1px solid rgba(255, 100, 100, 0.2)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}>
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: 'var(--spacing-4)',
                        right: 'var(--spacing-4)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-text-muted)',
                        cursor: 'pointer'
                    }}
                >
                    <X size={24} />
                </button>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'var(--spacing-4)' }}>
                    <div style={{
                        padding: 'var(--spacing-3)',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(255, 100, 100, 0.1)',
                        color: '#ff6b6b'
                    }}>
                        <AlertTriangle size={32} />
                    </div>

                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Quota Limit Reached</h2>

                    <p style={{ color: 'var(--color-text-muted)', lineHeight: '1.6' }}>
                        To ensure fair usage for everyone, we have a temporary limit on requests.
                        Please take a short break and try again in a few minutes.
                    </p>

                    <button
                        className="btn"
                        onClick={onClose}
                        style={{
                            marginTop: 'var(--spacing-2)',
                            width: '100%',
                            backgroundColor: 'var(--color-secondary)' // Using secondary color (purple/indigo typically) for "Okay" to be friendly
                        }}
                    >
                        Understood
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuotaModal;
