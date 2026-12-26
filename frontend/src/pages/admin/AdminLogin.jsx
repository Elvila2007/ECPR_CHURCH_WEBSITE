import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/format';

const logoSrc = '/logo/ecpr-logo.png';

const AdminLogin = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showForgot, setShowForgot] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const forgotForm = useForm();

  if (isAuthenticated) return <Navigate to="/admin/dashboard" replace />;

  const onSubmit = async ({ email, password }) => {
    try {
      await login(email, password);
      toast.success('Welcome back');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Login failed'));
    }
  };

  const onForgot = async ({ email }) => {
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('If that email exists, a reset link has been sent.');
      forgotForm.reset();
      setShowForgot(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not process request'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-lightgrey px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-gold bg-white">
            <img src={logoSrc} alt="ECPR Logo" className="h-full w-full object-cover" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-navy">Admin Portal</h1>
          <p className="mt-2 text-mutedtext">ECPR Church Management & Information System</p>
        </div>
        <div className="card p-6 md:p-8">
          {!showForgot ? (
            <>
              <h2 className="text-xl font-semibold text-navy">Sign in</h2>
              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                <div>
                  <label className="label">Email</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedtext" />
                    <input type="email" className="input pl-9" placeholder="admin@ecpr.org" {...register('email', { required: 'Email is required' })} />
                  </div>
                  {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedtext" />
                    <input type="password" className="input pl-9" placeholder="Enter password" {...register('password', { required: 'Password is required' })} />
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-danger">{errors.password.message}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? 'Signing in...' : 'Sign In'}</button>
              </form>
              <button onClick={() => setShowForgot(true)} className="mt-4 text-sm font-medium text-burgundy hover:text-navy">Forgot password?</button>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-navy">Reset password</h2>
              <p className="mt-2 text-sm text-mutedtext">Enter your admin email and we will send a reset link.</p>
              <form onSubmit={forgotForm.handleSubmit(onForgot)} className="mt-6 space-y-4">
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" placeholder="admin@ecpr.org" {...forgotForm.register('email', { required: 'Email is required' })} />
                  {forgotForm.formState.errors.email && <p className="mt-1 text-xs text-danger">{forgotForm.formState.errors.email.message}</p>}
                </div>
                <button type="submit" disabled={forgotForm.formState.isSubmitting} className="btn-primary w-full">{forgotForm.formState.isSubmitting ? 'Sending...' : 'Send Reset Link'}</button>
              </form>
              <button onClick={() => setShowForgot(false)} className="mt-4 text-sm font-medium text-burgundy hover:text-navy">Back to sign in</button>
            </>
          )}
        </div>
        <p className="mt-6 text-center text-sm text-mutedtext"><Link to="/" className="text-burgundy hover:text-navy">Back to website</Link></p>
      </div>
    </div>
  );
};

export default AdminLogin;
