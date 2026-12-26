import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/format';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/reset-password', { token, password: data.password });
      toast.success('Password reset successful. Please sign in.');
      navigate('/admin/login');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Reset failed'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-lightgrey px-4">
      <div className="w-full max-w-md card p-6 md:p-8">
        <h1 className="font-serif text-2xl font-bold text-navy">Set New Password</h1>
        <p className="mt-2 text-sm text-mutedtext">Choose a strong password for your admin account.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Minimum 8 characters' }, pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, message: 'Must include uppercase, lowercase, and a number' } })} />
            {errors.password && <p className="mt-1 text-xs text-danger">{errors.password.message}</p>}
          </div>
          <div>
            <label className="label">Confirm Password</label>
            <input type="password" className="input" {...register('confirmPassword', { required: 'Please confirm password', validate: v => v === password || 'Passwords do not match' })} />
            {errors.confirmPassword && <p className="mt-1 text-xs text-danger">{errors.confirmPassword.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? 'Resetting...' : 'Reset Password'}</button>
        </form>
        <p className="mt-4 text-center text-sm"><Link to="/admin/login" className="text-burgundy hover:text-navy">Back to login</Link></p>
      </div>
    </div>
  );
};

export default ResetPassword;
