import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authAPI } from '../services/api';

const VerifyEmail = () => {
    const { token } = useParams();
    const [status, setStatus] = useState('verifying'); // verifying, success, error
    const [message, setMessage] = useState('');

    useEffect(() => {
        const verify = async () => {
            try {
                const response = await authAPI.verifyEmail(token);
                setStatus('success');
                setMessage(response.data.message);
            } catch (error) {
                setStatus('error');
                setMessage(error.response?.data?.error || 'Doğrulama işlemi başarısız');
            }
        };

        if (token) {
            verify();
        }
    }, [token]);

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gradient-to-br from-dark-50 to-primary-50 dark:from-dark-950 dark:to-dark-900">
            <div className="max-w-md w-full">
                <div className="card p-8 text-center">
                    {status === 'verifying' && (
                        <>
                            <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-500 border-t-transparent mx-auto mb-6"></div>
                            <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">
                                E-posta Doğrulanıyor...
                            </h1>
                            <p className="text-dark-600 dark:text-dark-400">
                                Lütfen bekleyin
                            </p>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">
                                E-posta Doğrulandı! ✅
                            </h1>
                            <p className="text-dark-600 dark:text-dark-400 mb-6">
                                {message}
                            </p>
                            <Link to="/login" className="btn-primary inline-block px-8 py-3">
                                Giriş Yap
                            </Link>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>
                            <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">
                                Doğrulama Başarısız ❌
                            </h1>
                            <p className="text-dark-600 dark:text-dark-400 mb-6">
                                {message}
                            </p>
                            <Link to="/register" className="btn-primary inline-block px-8 py-3">
                                Tekrar Kayıt Ol
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
