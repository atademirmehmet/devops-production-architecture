import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [registered, setRegistered] = useState(false);
    const [registeredEmail, setRegisteredEmail] = useState('');
    const [resending, setResending] = useState(false);

    // List of blocked/fake email domains
    const blockedDomains = new Set([
        'example.com', 'example.org', 'example.net',
        'test.com', 'test.org', 'test.net',
        'fake.com', 'fake.org', 'fake.net',
        'temp.com', 'temporary.com',
        'mailinator.com', 'guerrillamail.com', 'throwaway.com',
        'tempmail.com', 'fakeinbox.com', 'trashmail.com',
        'yopmail.com', '10minutemail.com', 'discard.email'
    ]);

    const validateEmail = (email) => {
        if (/\s/.test(email)) {
            return { valid: false, error: 'E-posta adresi boşluk içeremez' };
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return { valid: false, error: 'Geçerli bir e-posta adresi girin' };
        }
        const domain = email.split('@')[1]?.toLowerCase();
        if (!domain) {
            return { valid: false, error: 'Geçerli bir e-posta adresi girin' };
        }
        if (blockedDomains.has(domain)) {
            return { valid: false, error: 'Bu e-posta domain\'i kabul edilmiyor' };
        }
        return { valid: true };
    };

    const handleResend = async () => {
        setResending(true);
        try {
            await authAPI.resendVerification(registeredEmail);
            toast.success('Doğrulama maili tekrar gönderildi!');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Mail gönderilemedi');
        } finally {
            setResending(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!username || !email || !password || !confirmPassword) {
            toast.error('Please fill in all fields');
            return;
        }

        const emailValidation = validateEmail(email.trim());
        if (!emailValidation.valid) {
            toast.error(emailValidation.error);
            return;
        }

        if (/\s/.test(username)) {
            toast.error('Kullanıcı adı boşluk içeremez');
            return;
        }

        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await authAPI.register({ username, email, password });
            setRegisteredEmail(email);
            setRegistered(true);
            toast.success('Kayıt başarılı!');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    // Show verification message after successful registration
    if (registered) {
        return (
            <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gradient-to-br from-dark-50 to-primary-50 dark:from-dark-950 dark:to-dark-900">
                <div className="max-w-md w-full">
                    <div className="card p-8 text-center">
                        <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">
                            E-postanı Kontrol Et! 📧
                        </h1>
                        <p className="text-dark-600 dark:text-dark-400 mb-2">
                            <strong>{registeredEmail}</strong> adresine doğrulama linki gönderdik.
                        </p>
                        <p className="text-dark-500 dark:text-dark-500 text-sm mb-6">
                            Linke tıklayarak hesabını aktifleştir, sonra giriş yap.
                        </p>
                        <button
                            onClick={handleResend}
                            disabled={resending}
                            className="text-primary-600 dark:text-primary-400 font-medium hover:underline text-sm"
                        >
                            {resending ? 'Gönderiliyor...' : 'Mail gelmedi mi? Tekrar gönder'}
                        </button>
                        <div className="mt-6">
                            <Link to="/login" className="btn-primary inline-block px-8 py-3">
                                Giriş Sayfasına Git
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-dark-50 to-primary-50 dark:from-dark-950 dark:to-dark-900">
            <div className="max-w-md w-full">
                <div className="card p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <Link to="/" className="inline-flex items-center space-x-2 text-2xl font-bold gradient-text mb-6">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-8 w-8 text-primary-500"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                                />
                            </svg>
                            <span>DevBlog</span>
                        </Link>
                        <h1 className="text-2xl font-bold text-dark-900 dark:text-white">
                            Create your account
                        </h1>
                        <p className="text-dark-600 dark:text-dark-400 mt-2">
                            Start sharing your knowledge with the world
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="username" className="input-label">
                                Username
                            </label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="johndoe"
                                className="input-field"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className="input-label">
                                Email address
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="input-field"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="input-label">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-field pr-12"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
                                >
                                    {showPassword ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <p className="text-xs text-dark-500 mt-1">Must be at least 6 characters</p>
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="input-label">
                                Confirm password
                            </label>
                            <input
                                id="confirmPassword"
                                type={showPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                className="input-field"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full py-3"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                                    Creating account...
                                </div>
                            ) : (
                                'Create account'
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <p className="text-center text-dark-600 dark:text-dark-400 mt-8">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
