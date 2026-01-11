import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../../db/database';
import type { Student, Class, FeeTransaction, Attendance } from '../../types';

export default function StudentProfile() {
    const { id } = useParams<{ id: string }>();
    const [student, setStudent] = useState<Student | null>(null);
    const [studentClass, setStudentClass] = useState<Class | null>(null);
    const [transactions, setTransactions] = useState<FeeTransaction[]>([]);
    const [attendance, setAttendance] = useState<Attendance[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        loadStudentData();
    }, [id]);

    const loadStudentData = async () => {
        try {
            if (!id) return;

            const studentData = await db.students.get(parseInt(id));
            if (studentData) {
                setStudent(studentData);

                // Load class
                const classData = await db.classes.get(studentData.classId);
                setStudentClass(classData || null);

                // Load transactions
                const trans = await db.feeTransactions
                    .where('studentId')
                    .equals(parseInt(id))
                    .reverse()
                    .toArray();
                setTransactions(trans);

                // Load attendance
                const att = await db.attendance
                    .where({ entityType: 'student', entityId: parseInt(id) })
                    .reverse()
                    .limit(30)
                    .toArray();
                setAttendance(att);
            }
        } catch (error) {
            console.error('Error loading student:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const getInitials = () => {
        if (!student) return '';
        return `${student.firstName.charAt(0)}${student.lastName.charAt(0)}`.toUpperCase();
    };

    const getAttendanceStats = () => {
        const total = attendance.length;
        const present = attendance.filter(a => a.status === 'present').length;
        const absent = attendance.filter(a => a.status === 'absent').length;
        const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
        return { total, present, absent, percentage };
    };

    if (loading) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon">
                    <span className="material-symbols-rounded" style={{ animation: 'pulse 1s infinite' }}>
                        hourglass_empty
                    </span>
                </div>
                <h3 className="empty-state-title">Loading Profile...</h3>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon">
                    <span className="material-symbols-rounded">person_off</span>
                </div>
                <h3 className="empty-state-title">Student Not Found</h3>
                <p className="empty-state-text">The student you're looking for doesn't exist.</p>
                <Link to="/students" className="btn btn-primary">
                    <span className="material-symbols-rounded">arrow_back</span>
                    Back to Students
                </Link>
            </div>
        );
    }

    const attStats = getAttendanceStats();

    return (
        <div className="animate-fade-in">
            {/* Profile Header */}
            <div
                className="card"
                style={{
                    marginBottom: 'var(--spacing-6)',
                    background: 'linear-gradient(135deg, var(--primary-600), var(--secondary-600))',
                    color: 'white',
                    border: 'none',
                }}
            >
                <div className="card-body">
                    <div style={{ display: 'flex', gap: 'var(--spacing-6)', alignItems: 'center' }}>
                        {/* Avatar */}
                        <div
                            style={{
                                width: '120px',
                                height: '120px',
                                borderRadius: 'var(--radius-xl)',
                                background: 'rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 'var(--font-size-4xl)',
                                fontWeight: 700,
                                flexShrink: 0,
                            }}
                        >
                            {student.photo ? (
                                <img
                                    src={student.photo}
                                    alt={student.firstName}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-xl)' }}
                                />
                            ) : (
                                getInitials()
                            )}
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1 }}>
                            <h1 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--spacing-1)' }}>
                                {student.firstName} {student.lastName}
                            </h1>
                            <p style={{ opacity: 0.9, marginBottom: 'var(--spacing-3)' }}>
                                {student.studentId} • {studentClass?.name || 'N/A'}
                            </p>
                            <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-1)', opacity: 0.9 }}>
                                    <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>call</span>
                                    {student.fatherPhone}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-1)', opacity: 0.9 }}>
                                    <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>calendar_today</span>
                                    Admitted: {formatDate(student.admissionDate)}
                                </span>
                                <span className={`badge ${student.status === 'active' ? 'badge-success' : 'badge-danger'}`} style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                                    {student.status}
                                </span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
                            <button className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                                <span className="material-symbols-rounded">edit</span>
                                Edit
                            </button>
                            <Link
                                to="/fees"
                                className="btn"
                                style={{ background: 'white', color: 'var(--primary-600)' }}
                            >
                                <span className="material-symbols-rounded">payments</span>
                                Collect Fee
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{ marginBottom: 'var(--spacing-6)' }}>
                <div className="stat-card attendance">
                    <div className="stat-icon">
                        <span className="material-symbols-rounded">fact_check</span>
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Attendance</p>
                        <h3 className="stat-value">{attStats.percentage}%</h3>
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                            {attStats.present}/{attStats.total} days
                        </span>
                    </div>
                </div>
                <div className="stat-card fees">
                    <div className="stat-icon">
                        <span className="material-symbols-rounded">payments</span>
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Total Paid</p>
                        <h3 className="stat-value">
                            {formatCurrency(transactions.reduce((sum, t) => sum + t.paidAmount, 0))}
                        </h3>
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                            {transactions.length} transactions
                        </span>
                    </div>
                </div>
                <div className="stat-card students">
                    <div className="stat-icon">
                        <span className="material-symbols-rounded">grade</span>
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Last Result</p>
                        <h3 className="stat-value">--</h3>
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                            No results yet
                        </span>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs">
                {[
                    { id: 'overview', label: 'Overview', icon: 'info' },
                    { id: 'fees', label: 'Fee History', icon: 'payments' },
                    { id: 'attendance', label: 'Attendance', icon: 'event_available' },
                    { id: 'documents', label: 'Documents', icon: 'folder' },
                ].map(tab => (
                    <button
                        key={tab.id}
                        className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        <span className="material-symbols-rounded" style={{ fontSize: '18px', marginRight: 'var(--spacing-2)' }}>
                            {tab.icon}
                        </span>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-6)' }}>
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">
                                <span className="material-symbols-rounded">person</span>
                                Personal Information
                            </h3>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                                <div>
                                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginBottom: '2px' }}>Date of Birth</p>
                                    <p style={{ fontWeight: 500 }}>{formatDate(student.dateOfBirth)}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginBottom: '2px' }}>Gender</p>
                                    <p style={{ fontWeight: 500, textTransform: 'capitalize' }}>{student.gender}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginBottom: '2px' }}>Blood Group</p>
                                    <p style={{ fontWeight: 500 }}>{student.bloodGroup || 'Not specified'}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginBottom: '2px' }}>Address</p>
                                    <p style={{ fontWeight: 500 }}>{student.address}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">
                                <span className="material-symbols-rounded">family_restroom</span>
                                Parent Information
                            </h3>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                                <div>
                                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginBottom: '2px' }}>Father's Name</p>
                                    <p style={{ fontWeight: 500 }}>{student.fatherName}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginBottom: '2px' }}>Father's Phone</p>
                                    <a href={`tel:${student.fatherPhone}`} style={{ fontWeight: 500, color: 'var(--primary-500)' }}>
                                        {student.fatherPhone}
                                    </a>
                                </div>
                                {student.motherName && (
                                    <div>
                                        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginBottom: '2px' }}>Mother's Name</p>
                                        <p style={{ fontWeight: 500 }}>{student.motherName}</p>
                                    </div>
                                )}
                                {student.motherPhone && (
                                    <div>
                                        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginBottom: '2px' }}>Mother's Phone</p>
                                        <a href={`tel:${student.motherPhone}`} style={{ fontWeight: 500, color: 'var(--primary-500)' }}>
                                            {student.motherPhone}
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'fees' && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <span className="material-symbols-rounded">receipt_long</span>
                            Fee History
                        </h3>
                    </div>
                    {transactions.length > 0 ? (
                        <div className="table-wrapper" style={{ border: 'none' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Receipt No.</th>
                                        <th>Amount</th>
                                        <th>Mode</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map(t => (
                                        <tr key={t.id}>
                                            <td>
                                                <code style={{ background: 'var(--primary-50)', color: 'var(--primary-600)', padding: '2px 8px', borderRadius: '4px' }}>
                                                    {t.receiptNumber}
                                                </code>
                                            </td>
                                            <td style={{ fontWeight: 600, color: 'var(--success-600)' }}>
                                                {formatCurrency(t.paidAmount)}
                                            </td>
                                            <td>
                                                <span className="badge badge-neutral" style={{ textTransform: 'uppercase' }}>
                                                    {t.paymentMode}
                                                </span>
                                            </td>
                                            <td>{formatDate(t.paidDate)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="empty-state" style={{ padding: 'var(--spacing-10)' }}>
                            <span className="material-symbols-rounded" style={{ fontSize: '48px', color: 'var(--text-tertiary)' }}>
                                payments
                            </span>
                            <h4 style={{ marginTop: 'var(--spacing-4)' }}>No Fee Records</h4>
                            <p style={{ color: 'var(--text-tertiary)' }}>No fee payments recorded yet.</p>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'attendance' && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <span className="material-symbols-rounded">event_available</span>
                            Recent Attendance
                        </h3>
                    </div>
                    {attendance.length > 0 ? (
                        <div className="card-body">
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-2)' }}>
                                {attendance.map(a => (
                                    <div
                                        key={a.id}
                                        title={formatDate(a.date)}
                                        style={{
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: 'var(--radius-sm)',
                                            background: a.status === 'present' ? 'var(--success-100)' :
                                                a.status === 'absent' ? 'var(--error-100)' :
                                                    'var(--warning-100)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: 'var(--font-size-xs)',
                                            fontWeight: 600,
                                            color: a.status === 'present' ? 'var(--success-600)' :
                                                a.status === 'absent' ? 'var(--error-600)' :
                                                    'var(--warning-600)',
                                        }}
                                    >
                                        {a.status === 'present' ? 'P' : a.status === 'absent' ? 'A' : 'L'}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state" style={{ padding: 'var(--spacing-10)' }}>
                            <span className="material-symbols-rounded" style={{ fontSize: '48px', color: 'var(--text-tertiary)' }}>
                                event_busy
                            </span>
                            <h4 style={{ marginTop: 'var(--spacing-4)' }}>No Attendance Records</h4>
                            <p style={{ color: 'var(--text-tertiary)' }}>No attendance marked yet.</p>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'documents' && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <span className="material-symbols-rounded">folder</span>
                            Documents
                        </h3>
                        <button className="btn btn-primary btn-sm">
                            <span className="material-symbols-rounded">upload</span>
                            Upload
                        </button>
                    </div>
                    <div className="empty-state" style={{ padding: 'var(--spacing-10)' }}>
                        <span className="material-symbols-rounded" style={{ fontSize: '48px', color: 'var(--text-tertiary)' }}>
                            folder_open
                        </span>
                        <h4 style={{ marginTop: 'var(--spacing-4)' }}>No Documents</h4>
                        <p style={{ color: 'var(--text-tertiary)' }}>Upload student documents here.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
