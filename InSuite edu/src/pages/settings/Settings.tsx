import { useState, useEffect } from 'react';
import { db } from '../../db/database';
import { useTheme } from '../../context/ThemeContext';
import type { Institute } from '../../types';

export default function Settings() {
    const { theme, setTheme, themeColor, themeColors, setThemeColor } = useTheme();
    const [activeTab, setActiveTab] = useState('general');
    const [institute, setInstitute] = useState<Institute | null>(null);
    const [loading, setLoading] = useState(true);

    // Erase data confirmation state
    const [showEraseModal, setShowEraseModal] = useState(false);
    const [eraseStep, setEraseStep] = useState(1);
    const [confirmText, setConfirmText] = useState('');
    const [erasing, setErasing] = useState(false);
    const CONFIRM_PHRASE = 'DELETE ALL DATA';

    useEffect(() => {
        loadInstitute();
    }, []);

    const loadInstitute = async () => {
        try {
            const inst = await db.institute.toCollection().first();
            setInstitute(inst || null);
        } catch (error) {
            console.error('Error loading institute:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEraseAllData = async () => {
        if (confirmText !== CONFIRM_PHRASE) return;

        setErasing(true);
        try {
            // Delete all data from each table
            await db.students.clear();
            await db.staff.clear();
            await db.classes.clear();
            await db.batches.clear();
            await db.sections.clear();
            await db.subjects.clear();
            await db.attendance.clear();
            await db.feeStructures.clear();
            await db.feeTransactions.clear();
            await db.discounts.clear();
            await db.exams.clear();
            await db.examSchedules.clear();
            await db.examResults.clear();
            await db.notices.clear();
            await db.messages.clear();
            await db.certificates.clear();
            await db.idCards.clear();
            await db.studentDocuments.clear();

            // Reset modal
            setShowEraseModal(false);
            setEraseStep(1);
            setConfirmText('');

            // Reload page to reflect changes
            window.location.reload();
        } catch (error) {
            console.error('Error erasing data:', error);
            alert('Error erasing data. Please try again.');
        } finally {
            setErasing(false);
        }
    };

    const closeEraseModal = () => {
        setShowEraseModal(false);
        setEraseStep(1);
        setConfirmText('');
    };

    const tabs = [
        { id: 'general', label: 'General', icon: 'settings' },
        { id: 'institute', label: 'Institute', icon: 'business' },
        { id: 'academic', label: 'Academic', icon: 'school' },
        { id: 'fees', label: 'Fee Settings', icon: 'payments' },
        { id: 'notifications', label: 'Notifications', icon: 'notifications' },
        { id: 'users', label: 'Users & Roles', icon: 'manage_accounts' },
        { id: 'backup', label: 'Backup & Data', icon: 'backup' },
    ];

    if (loading) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon">
                    <span className="material-symbols-rounded" style={{ animation: 'pulse 1s infinite' }}>hourglass_empty</span>
                </div>
                <h3 className="empty-state-title">Loading...</h3>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="settings-layout">
                {/* Sidebar */}
                <div className="card settings-sidebar">
                    <div className="card-header">
                        <h3 className="card-title">
                            <span className="material-symbols-rounded">settings</span>
                            Settings
                        </h3>
                    </div>
                    <div className="card-body" style={{ padding: 0 }}>
                        <div style={{ display: 'grid', gap: '2px' }}>
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--spacing-3)',
                                        padding: 'var(--spacing-4)',
                                        background: activeTab === tab.id ? 'var(--primary-50)' : 'transparent',
                                        border: 'none',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        transition: 'background var(--transition-fast)',
                                        borderLeft: activeTab === tab.id ? '3px solid var(--primary-500)' : '3px solid transparent',
                                        fontWeight: activeTab === tab.id ? 500 : 400,
                                        color: activeTab === tab.id ? 'var(--primary-600)' : 'var(--text-primary)',
                                    }}
                                >
                                    <span className="material-symbols-rounded" style={{ fontSize: '22px' }}>
                                        {tab.icon}
                                    </span>
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="settings-content">
                    {activeTab === 'general' && (
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">
                                    <span className="material-symbols-rounded">settings</span>
                                    General Settings
                                </h3>
                            </div>
                            <div className="card-body">
                                <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
                                    {/* Theme Mode */}
                                    <div>
                                        <h4 style={{ fontWeight: 600, marginBottom: 'var(--spacing-3)' }}>Appearance Mode</h4>
                                        <div style={{ display: 'flex', gap: 'var(--spacing-3)', flexWrap: 'wrap' }}>
                                            {(['light', 'dark', 'system'] as const).map((t) => (
                                                <button
                                                    key={t}
                                                    onClick={() => setTheme(t)}
                                                    style={{
                                                        padding: 'var(--spacing-4) var(--spacing-6)',
                                                        borderRadius: 'var(--radius-lg)',
                                                        border: `2px solid ${theme === t ? 'var(--primary-500)' : 'var(--border-light)'}`,
                                                        background: theme === t ? 'var(--primary-50)' : 'var(--bg-primary)',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'center',
                                                        gap: 'var(--spacing-2)',
                                                    }}
                                                >
                                                    <span className="material-symbols-rounded" style={{ fontSize: '24px', color: theme === t ? 'var(--primary-600)' : 'var(--text-secondary)' }}>
                                                        {t === 'light' ? 'light_mode' : t === 'dark' ? 'dark_mode' : 'monitor'}
                                                    </span>
                                                    <span style={{ fontSize: 'var(--font-size-sm)', textTransform: 'capitalize', fontWeight: theme === t ? 600 : 400 }}>
                                                        {t}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Theme Color */}
                                    <div>
                                        <h4 style={{ fontWeight: 600, marginBottom: 'var(--spacing-3)' }}>Theme Color</h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 'var(--spacing-3)' }}>
                                            {themeColors.map((color) => (
                                                <button
                                                    key={color.name}
                                                    onClick={() => setThemeColor(color)}
                                                    style={{
                                                        padding: 'var(--spacing-4)',
                                                        borderRadius: 'var(--radius-lg)',
                                                        border: `2px solid ${themeColor.name === color.name ? color.primary : 'var(--border-light)'}`,
                                                        background: 'var(--bg-primary)',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'center',
                                                        gap: 'var(--spacing-2)',
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            width: '40px',
                                                            height: '40px',
                                                            borderRadius: 'var(--radius-full)',
                                                            background: color.gradient,
                                                            boxShadow: themeColor.name === color.name ? `0 4px 12px ${color.primary}40` : 'none',
                                                        }}
                                                    />
                                                    <span style={{
                                                        fontSize: 'var(--font-size-sm)',
                                                        fontWeight: themeColor.name === color.name ? 600 : 400,
                                                        color: themeColor.name === color.name ? color.primary : 'var(--text-secondary)',
                                                    }}>
                                                        {color.name}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Language */}
                                    <div className="form-group" style={{ maxWidth: '300px' }}>
                                        <label className="form-label">Language</label>
                                        <select className="form-control">
                                            <option>English</option>
                                            <option>Hindi</option>
                                            <option>Marathi</option>
                                        </select>
                                    </div>

                                    {/* Date Format */}
                                    <div className="form-group" style={{ maxWidth: '300px' }}>
                                        <label className="form-label">Date Format</label>
                                        <select className="form-control">
                                            <option>DD/MM/YYYY</option>
                                            <option>MM/DD/YYYY</option>
                                            <option>YYYY-MM-DD</option>
                                        </select>
                                    </div>

                                    {/* Currency */}
                                    <div className="form-group" style={{ maxWidth: '300px' }}>
                                        <label className="form-label">Currency</label>
                                        <select className="form-control">
                                            <option>₹ INR (Indian Rupee)</option>
                                            <option>$ USD (US Dollar)</option>
                                            <option>€ EUR (Euro)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'institute' && (
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">
                                    <span className="material-symbols-rounded">business</span>
                                    Institute Details
                                </h3>
                            </div>
                            <div className="card-body">
                                <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">Institute Name</label>
                                            <input type="text" className="form-control" defaultValue={institute?.name || ''} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Principal Name</label>
                                            <input type="text" className="form-control" defaultValue={institute?.principalName || ''} />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Address</label>
                                        <textarea className="form-control" rows={2} defaultValue={institute?.address || ''} />
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">City</label>
                                            <input type="text" className="form-control" defaultValue={institute?.city || ''} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">State</label>
                                            <input type="text" className="form-control" defaultValue={institute?.state || ''} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Pincode</label>
                                            <input type="text" className="form-control" defaultValue={institute?.pincode || ''} />
                                        </div>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">Phone</label>
                                            <input type="tel" className="form-control" defaultValue={institute?.phone || ''} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Email</label>
                                            <input type="email" className="form-control" defaultValue={institute?.email || ''} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Website</label>
                                            <input type="url" className="form-control" defaultValue={institute?.website || ''} />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Logo</label>
                                        <div className="file-upload">
                                            <input type="file" id="logo" accept="image/*" style={{ display: 'none' }} />
                                            <label htmlFor="logo" style={{ cursor: 'pointer', display: 'block' }}>
                                                <div className="file-upload-icon">
                                                    <span className="material-symbols-rounded">cloud_upload</span>
                                                </div>
                                                <p className="file-upload-text">
                                                    <strong>Click to upload</strong> or drag and drop
                                                </p>
                                                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
                                                    PNG, JPG up to 2MB
                                                </p>
                                            </label>
                                        </div>
                                    </div>

                                    <button className="btn btn-primary" style={{ width: 'fit-content' }}>
                                        <span className="material-symbols-rounded">save</span>
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'academic' && (
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">
                                    <span className="material-symbols-rounded">school</span>
                                    Academic Settings
                                </h3>
                            </div>
                            <div className="card-body">
                                <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">Current Session</label>
                                            <input type="text" className="form-control" defaultValue="2025-26" />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Session Start</label>
                                            <input type="date" className="form-control" defaultValue="2025-04-01" />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Session End</label>
                                            <input type="date" className="form-control" defaultValue="2026-03-31" />
                                        </div>
                                    </div>

                                    <div className="form-group" style={{ maxWidth: '300px' }}>
                                        <label className="form-label">Grading System</label>
                                        <select className="form-control">
                                            <option>Percentage Based</option>
                                            <option>CGPA Based</option>
                                            <option>Grade Based</option>
                                        </select>
                                    </div>

                                    <div className="form-group" style={{ maxWidth: '300px' }}>
                                        <label className="form-label">Promote Students Method</label>
                                        <select className="form-control">
                                            <option>Manual Promotion</option>
                                            <option>Auto Promote All</option>
                                            <option>Auto Based on Result</option>
                                        </select>
                                    </div>

                                    <button className="btn btn-primary" style={{ width: 'fit-content' }}>
                                        <span className="material-symbols-rounded">save</span>
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'backup' && (
                        <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
                            <div className="card">
                                <div className="card-header">
                                    <h3 className="card-title">
                                        <span className="material-symbols-rounded">backup</span>
                                        Backup & Restore
                                    </h3>
                                </div>
                                <div className="card-body">
                                    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                                        <div
                                            style={{
                                                padding: 'var(--spacing-4)',
                                                background: 'var(--success-50)',
                                                borderRadius: 'var(--radius-lg)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 'var(--spacing-3)',
                                            }}
                                        >
                                            <span className="material-symbols-rounded" style={{ color: 'var(--success-600)' }}>check_circle</span>
                                            <div>
                                                <p style={{ fontWeight: 500, color: 'var(--success-700)' }}>Last Backup: Today, 10:30 AM</p>
                                                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--success-600)' }}>All data is safely backed up</p>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: 'var(--spacing-3)', flexWrap: 'wrap' }}>
                                            <button className="btn btn-primary">
                                                <span className="material-symbols-rounded">backup</span>
                                                Create Backup Now
                                            </button>
                                            <button className="btn btn-secondary">
                                                <span className="material-symbols-rounded">restore</span>
                                                Restore from Backup
                                            </button>
                                            <button className="btn btn-secondary">
                                                <span className="material-symbols-rounded">download</span>
                                                Export All Data
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card">
                                <div className="card-header">
                                    <h3 className="card-title">
                                        <span className="material-symbols-rounded">delete_forever</span>
                                        Danger Zone
                                    </h3>
                                </div>
                                <div className="card-body">
                                    <div
                                        style={{
                                            padding: 'var(--spacing-4)',
                                            background: 'var(--error-50)',
                                            borderRadius: 'var(--radius-lg)',
                                            border: '1px solid var(--error-200)',
                                        }}
                                    >
                                        <h4 style={{ color: 'var(--error-700)', marginBottom: 'var(--spacing-2)' }}>Reset All Data</h4>
                                        <p style={{ color: 'var(--error-600)', marginBottom: 'var(--spacing-4)', fontSize: 'var(--font-size-sm)' }}>
                                            This will permanently delete all data including students, fees, attendance, and settings. This action cannot be undone.
                                        </p>
                                        <button
                                            className="btn btn-danger"
                                            onClick={() => setShowEraseModal(true)}
                                        >
                                            <span className="material-symbols-rounded">delete_forever</span>
                                            Erase All Data
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {['fees', 'notifications', 'users'].includes(activeTab) && (
                        <div className="card">
                            <div className="empty-state" style={{ padding: 'var(--spacing-12)' }}>
                                <div className="empty-state-icon">
                                    <span className="material-symbols-rounded">{tabs.find(t => t.id === activeTab)?.icon}</span>
                                </div>
                                <h3 className="empty-state-title">{tabs.find(t => t.id === activeTab)?.label}</h3>
                                <p className="empty-state-text">
                                    Configure {tabs.find(t => t.id === activeTab)?.label.toLowerCase()} settings here. Coming soon!
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Erase All Data Confirmation Modal */}
            {showEraseModal && (
                <div className="modal-overlay" onClick={closeEraseModal}>
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: '500px' }}
                    >
                        <div className="modal-header" style={{ background: 'var(--error-50)', borderBottom: '1px solid var(--error-200)' }}>
                            <h2 className="modal-title" style={{ color: 'var(--error-700)' }}>
                                <span className="material-symbols-rounded">warning</span>
                                Erase All Data
                            </h2>
                            <button className="modal-close" onClick={closeEraseModal}>
                                <span className="material-symbols-rounded">close</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            {eraseStep === 1 && (
                                <div style={{ textAlign: 'center', padding: 'var(--spacing-4)' }}>
                                    <div style={{
                                        width: '80px',
                                        height: '80px',
                                        borderRadius: '50%',
                                        background: 'var(--error-100)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto var(--spacing-4)'
                                    }}>
                                        <span className="material-symbols-rounded" style={{ fontSize: '40px', color: 'var(--error-600)' }}>
                                            delete_forever
                                        </span>
                                    </div>
                                    <h3 style={{ marginBottom: 'var(--spacing-3)', color: 'var(--error-700)' }}>
                                        Are you sure you want to erase all data?
                                    </h3>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-4)' }}>
                                        This will permanently delete:
                                    </p>
                                    <ul style={{
                                        textAlign: 'left',
                                        background: 'var(--error-50)',
                                        padding: 'var(--spacing-4)',
                                        borderRadius: 'var(--radius-lg)',
                                        marginBottom: 'var(--spacing-4)',
                                        listStyle: 'none'
                                    }}>
                                        <li style={{ padding: 'var(--spacing-2) 0', color: 'var(--error-700)' }}>
                                            ❌ All Students & Staff records
                                        </li>
                                        <li style={{ padding: 'var(--spacing-2) 0', color: 'var(--error-700)' }}>
                                            ❌ All Fee transactions & structures
                                        </li>
                                        <li style={{ padding: 'var(--spacing-2) 0', color: 'var(--error-700)' }}>
                                            ❌ All Attendance records
                                        </li>
                                        <li style={{ padding: 'var(--spacing-2) 0', color: 'var(--error-700)' }}>
                                            ❌ All Exam results & schedules
                                        </li>
                                        <li style={{ padding: 'var(--spacing-2) 0', color: 'var(--error-700)' }}>
                                            ❌ All Notices & messages
                                        </li>
                                    </ul>
                                    <div style={{ display: 'flex', gap: 'var(--spacing-3)', justifyContent: 'center' }}>
                                        <button className="btn btn-secondary" onClick={closeEraseModal}>
                                            Cancel
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            onClick={() => setEraseStep(2)}
                                        >
                                            I understand, continue
                                        </button>
                                    </div>
                                </div>
                            )}

                            {eraseStep === 2 && (
                                <div style={{ padding: 'var(--spacing-4)' }}>
                                    <div style={{
                                        background: 'var(--warning-50)',
                                        padding: 'var(--spacing-4)',
                                        borderRadius: 'var(--radius-lg)',
                                        marginBottom: 'var(--spacing-4)',
                                        border: '1px solid var(--warning-200)'
                                    }}>
                                        <h4 style={{ color: 'var(--warning-700)', marginBottom: 'var(--spacing-2)' }}>
                                            ⚠️ Final Confirmation Required
                                        </h4>
                                        <p style={{ color: 'var(--warning-600)', fontSize: 'var(--font-size-sm)' }}>
                                            This action is <strong>irreversible</strong>. Once erased, your data cannot be recovered.
                                        </p>
                                    </div>

                                    <div style={{ marginBottom: 'var(--spacing-4)' }}>
                                        <label style={{ display: 'block', marginBottom: 'var(--spacing-2)', fontWeight: 500 }}>
                                            Type <strong style={{ color: 'var(--error-600)' }}>{CONFIRM_PHRASE}</strong> to confirm:
                                        </label>
                                        <input
                                            type="text"
                                            className="input"
                                            value={confirmText}
                                            onChange={(e) => setConfirmText(e.target.value)}
                                            placeholder="Type the confirmation phrase..."
                                            style={{
                                                width: '100%',
                                                borderColor: confirmText === CONFIRM_PHRASE ? 'var(--success-500)' : 'var(--border-medium)'
                                            }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', gap: 'var(--spacing-3)', justifyContent: 'flex-end' }}>
                                        <button className="btn btn-secondary" onClick={() => setEraseStep(1)}>
                                            Go Back
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            onClick={handleEraseAllData}
                                            disabled={confirmText !== CONFIRM_PHRASE || erasing}
                                            style={{
                                                opacity: confirmText !== CONFIRM_PHRASE ? 0.5 : 1,
                                                cursor: confirmText !== CONFIRM_PHRASE ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            {erasing ? (
                                                <>
                                                    <span className="material-symbols-rounded" style={{ animation: 'spin 1s linear infinite' }}>progress_activity</span>
                                                    Erasing...
                                                </>
                                            ) : (
                                                <>
                                                    <span className="material-symbols-rounded">delete_forever</span>
                                                    Erase All Data Permanently
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

