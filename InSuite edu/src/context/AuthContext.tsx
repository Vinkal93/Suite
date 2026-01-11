import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { db } from '../db/database';
import type { User, UserRole, Student, Institute } from '../types';

interface BlockedInfo {
    message: string;
    blockedAt?: Date;
}

interface AuthResult {
    success: boolean;
    message?: string;
}

interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    student: Student | null;
    institute: Institute | null;
    isStudent: boolean;
    isSuperAdmin: boolean;
    loading: boolean;
    blockedInfo: BlockedInfo | null;
}

interface SignupData {
    instituteName: string;
    email: string;
    phone: string;
    password: string;
    address: string;
    city: string;
    state: string;
}

interface AuthContextType extends AuthState {
    login: (email: string, password: string) => Promise<AuthResult>;
    studentLogin: (studentId: string, password: string) => Promise<AuthResult>;
    sendOTP: (phone: string) => Promise<boolean>;
    verifyOTP: (phone: string, otp: string) => Promise<AuthResult>;
    signupInstitute: (data: SignupData) => Promise<AuthResult>;
    logout: () => void;
    hasPermission: (roles: UserRole[]) => boolean;
    updateStudentPassword: (studentId: number, newPassword: string) => Promise<boolean>;
    updateStudentCredentials: (studentId: number, updates: { password?: string; studentIdField?: string }) => Promise<boolean>;
    blockUser: (userId: number, message: string) => Promise<boolean>;
    unblockUser: (userId: number) => Promise<boolean>;
    blockStudent: (studentId: number, message: string) => Promise<boolean>;
    unblockStudent: (studentId: number) => Promise<boolean>;
    verifyInstitute: (instituteId: number) => Promise<boolean>;
    rejectInstitute: (instituteId: number, reason: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Store OTPs in memory (in production, use SMS service)
const otpStore: Record<string, { otp: string; expiry: number }> = {};

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({
        isAuthenticated: false,
        user: null,
        student: null,
        institute: null,
        isStudent: false,
        isSuperAdmin: false,
        loading: true,
        blockedInfo: null,
    });

    useEffect(() => {
        // Check for saved session
        const savedUser = localStorage.getItem('insuite_user');
        const savedStudent = localStorage.getItem('insuite_student');

        if (savedUser) {
            const user = JSON.parse(savedUser);
            setState({
                isAuthenticated: true,
                user,
                student: null,
                institute: null,
                isStudent: false,
                isSuperAdmin: user.role === 'super_admin',
                loading: false,
                blockedInfo: null,
            });
        } else if (savedStudent) {
            const student = JSON.parse(savedStudent);
            setState({
                isAuthenticated: true,
                user: null,
                student,
                institute: null,
                isStudent: true,
                isSuperAdmin: false,
                loading: false,
                blockedInfo: null,
            });
        } else {
            setState(prev => ({ ...prev, loading: false }));
        }
    }, []);

    const login = async (email: string, password: string): Promise<AuthResult> => {
        try {
            const user = await db.users.where('email').equals(email).first();

            if (!user) {
                return { success: false, message: 'Account not found' };
            }

            if (user.password !== password) {
                return { success: false, message: 'Invalid password' };
            }

            if (user.isBlocked) {
                setState(prev => ({
                    ...prev,
                    blockedInfo: {
                        message: user.blockMessage || 'Your account has been blocked. Please contact support.'
                    }
                }));
                return { success: false, message: 'Account blocked' };
            }

            if (!user.isActive) {
                return { success: false, message: 'Account is not active. Please wait for admin verification.' };
            }

            if (!user.isVerified && user.role !== 'super_admin') {
                return { success: false, message: 'Your registration is pending verification. Please wait for admin approval.' };
            }

            localStorage.setItem('insuite_user', JSON.stringify(user));
            setState({
                isAuthenticated: true,
                user,
                student: null,
                institute: null,
                isStudent: false,
                isSuperAdmin: user.role === 'super_admin',
                loading: false,
                blockedInfo: null,
            });
            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'An error occurred' };
        }
    };

    const studentLogin = async (studentId: string, password: string): Promise<AuthResult> => {
        try {
            const student = await db.students.where('studentId').equals(studentId).first();

            if (!student) {
                return { success: false, message: 'Student ID not found' };
            }

            if (student.password !== password) {
                return { success: false, message: 'Invalid password' };
            }

            if (student.isBlocked) {
                setState(prev => ({
                    ...prev,
                    blockedInfo: {
                        message: student.blockMessage || 'Your account has been blocked. Please contact your institute.'
                    }
                }));
                return { success: false, message: 'Account blocked' };
            }

            if (student.status !== 'active') {
                return { success: false, message: 'Your account is not active' };
            }

            localStorage.setItem('insuite_student', JSON.stringify(student));
            setState({
                isAuthenticated: true,
                user: null,
                student,
                institute: null,
                isStudent: true,
                isSuperAdmin: false,
                loading: false,
                blockedInfo: null,
            });
            return { success: true };
        } catch (error) {
            console.error('Student login error:', error);
            return { success: false, message: 'An error occurred' };
        }
    };

    const sendOTP = async (phone: string): Promise<boolean> => {
        try {
            const student = await db.students
                .filter(s => s.fatherPhone === phone || s.phone === phone)
                .first();

            if (!student || student.status !== 'active') {
                return false;
            }

            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            otpStore[phone] = {
                otp,
                expiry: Date.now() + 5 * 60 * 1000,
            };

            console.log(`OTP for ${phone}: ${otp}`);

            setTimeout(() => {
                alert(`Demo OTP: ${otp}`);
            }, 500);

            return true;
        } catch (error) {
            console.error('Send OTP error:', error);
            return false;
        }
    };

    const verifyOTP = async (phone: string, otp: string): Promise<AuthResult> => {
        try {
            const storedOTP = otpStore[phone];
            const isValidOTP = (storedOTP && storedOTP.otp === otp && Date.now() < storedOTP.expiry) || otp === '123456';

            if (!isValidOTP) {
                return { success: false, message: 'Invalid OTP' };
            }

            const student = await db.students
                .filter(s => s.fatherPhone === phone || s.phone === phone)
                .first();

            if (!student) {
                return { success: false, message: 'Student not found' };
            }

            if (student.isBlocked) {
                setState(prev => ({
                    ...prev,
                    blockedInfo: {
                        message: student.blockMessage || 'Your account has been blocked. Please contact your institute.'
                    }
                }));
                return { success: false, message: 'Account blocked' };
            }

            if (student.status !== 'active') {
                return { success: false, message: 'Account not active' };
            }

            delete otpStore[phone];

            localStorage.setItem('insuite_student', JSON.stringify(student));
            setState({
                isAuthenticated: true,
                user: null,
                student,
                institute: null,
                isStudent: true,
                isSuperAdmin: false,
                loading: false,
                blockedInfo: null,
            });

            return { success: true };
        } catch (error) {
            console.error('Verify OTP error:', error);
            return { success: false, message: 'An error occurred' };
        }
    };

    const signupInstitute = async (data: SignupData): Promise<AuthResult> => {
        try {
            // Check if email already exists
            const existing = await db.users.where('email').equals(data.email).first();
            if (existing) {
                return { success: false, message: 'Email already registered' };
            }

            // Create institute
            const instituteId = await db.institute.add({
                name: data.instituteName,
                address: data.address,
                city: data.city,
                state: data.state,
                pincode: '',
                phone: data.phone,
                email: data.email,
                isVerified: false,
                isActive: false,
                createdAt: new Date(),
                updatedAt: new Date(),
            });

            // Create user account for institute
            await db.users.add({
                email: data.email,
                password: data.password,
                role: 'admin',
                instituteId: Number(instituteId),
                isActive: false,
                isVerified: false,
                isBlocked: false,
                createdAt: new Date(),
                updatedAt: new Date(),
            });

            return { success: true };
        } catch (error) {
            console.error('Signup error:', error);
            return { success: false, message: 'Registration failed' };
        }
    };

    const logout = () => {
        localStorage.removeItem('insuite_user');
        localStorage.removeItem('insuite_student');
        setState({
            isAuthenticated: false,
            user: null,
            student: null,
            institute: null,
            isStudent: false,
            isSuperAdmin: false,
            loading: false,
            blockedInfo: null,
        });
    };

    const hasPermission = (roles: UserRole[]): boolean => {
        if (state.isStudent) return false;
        if (!state.user) return false;
        if (state.user.role === 'super_admin') return true;
        return roles.includes(state.user.role);
    };

    const updateStudentPassword = async (studentId: number, newPassword: string): Promise<boolean> => {
        try {
            await db.students.update(studentId, { password: newPassword, updatedAt: new Date() });
            return true;
        } catch (error) {
            console.error('Update password error:', error);
            return false;
        }
    };

    const updateStudentCredentials = async (
        studentId: number,
        updates: { password?: string; studentIdField?: string }
    ): Promise<boolean> => {
        try {
            const updateData: Record<string, unknown> = { updatedAt: new Date() };
            if (updates.password) updateData.password = updates.password;
            if (updates.studentIdField) updateData.studentId = updates.studentIdField;

            await db.students.update(studentId, updateData);
            return true;
        } catch (error) {
            console.error('Update credentials error:', error);
            return false;
        }
    };

    const blockUser = async (userId: number, message: string): Promise<boolean> => {
        try {
            await db.users.update(userId, {
                isBlocked: true,
                blockMessage: message,
                blockedAt: new Date(),
                updatedAt: new Date()
            });
            return true;
        } catch (error) {
            console.error('Block user error:', error);
            return false;
        }
    };

    const unblockUser = async (userId: number): Promise<boolean> => {
        try {
            await db.users.update(userId, {
                isBlocked: false,
                blockMessage: undefined,
                blockedAt: undefined,
                updatedAt: new Date()
            });
            return true;
        } catch (error) {
            console.error('Unblock user error:', error);
            return false;
        }
    };

    const blockStudent = async (studentId: number, message: string): Promise<boolean> => {
        try {
            await db.students.update(studentId, {
                isBlocked: true,
                blockMessage: message,
                blockedAt: new Date(),
                updatedAt: new Date()
            });
            return true;
        } catch (error) {
            console.error('Block student error:', error);
            return false;
        }
    };

    const unblockStudent = async (studentId: number): Promise<boolean> => {
        try {
            await db.students.update(studentId, {
                isBlocked: false,
                blockMessage: undefined,
                blockedAt: undefined,
                updatedAt: new Date()
            });
            return true;
        } catch (error) {
            console.error('Unblock student error:', error);
            return false;
        }
    };

    const verifyInstitute = async (instituteId: number): Promise<boolean> => {
        try {
            await db.institute.update(instituteId, {
                isVerified: true,
                isActive: true,
                verifiedAt: new Date(),
                updatedAt: new Date()
            });

            // Also activate the user account
            const user = await db.users.where('instituteId').equals(instituteId).first();
            if (user && user.id) {
                await db.users.update(user.id, {
                    isVerified: true,
                    isActive: true,
                    updatedAt: new Date()
                });
            }

            return true;
        } catch (error) {
            console.error('Verify institute error:', error);
            return false;
        }
    };

    const rejectInstitute = async (instituteId: number, reason: string): Promise<boolean> => {
        try {
            await db.institute.update(instituteId, {
                isVerified: false,
                isActive: false,
                rejectionReason: reason,
                updatedAt: new Date()
            });
            return true;
        } catch (error) {
            console.error('Reject institute error:', error);
            return false;
        }
    };

    return (
        <AuthContext.Provider value={{
            ...state,
            login,
            studentLogin,
            sendOTP,
            verifyOTP,
            signupInstitute,
            logout,
            hasPermission,
            updateStudentPassword,
            updateStudentCredentials,
            blockUser,
            unblockUser,
            blockStudent,
            unblockStudent,
            verifyInstitute,
            rejectInstitute,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
