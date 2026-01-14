// src/pages/auth/RegisterAppOwner.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import { Building, Mail, Lock, User, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
// import { ErrorToast } from '../../components/shared/ErrorToast';

const RegisterAppOwner: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError(''); // Clear error on change
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.name.trim()) {
      setError('Please enter your name');
      return;
    }

    if (!formData.email.trim()) {
      setError('Please enter your email');
      return;
    }

    if (!formData.password) {
      setError('Please enter password');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.registerAppOwner(
        formData.email,
        formData.password,
        formData.name
      );

      if (response.success) {
        // Auto-login successful, redirect to App Owner dashboard
        navigate('/dashboard/app-owner');
      } else {
        setError(response.message || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md bg-slate-800/50 backdrop-blur-sm border-slate-700">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-xl bg-purple-600 flex items-center justify-center">
              <Building className="h-6 w-6 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">Create Platform Account</h1>
          <p className="text-slate-400 mt-2">Register as Platform Administrator</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-200 px-4 py-3 rounded-md">
              {error}
            </div>
          )}
          
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">
              Full Name
            </label>
            <Input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              required
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
              leftIcon={<User className="w-4 h-4 text-slate-400" />}
            />
          </div>
          
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">
              Email Address
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@company.com"
              required
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
              leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
            />
          </div>
          
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1">
              Password
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              required
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
              leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
            />
          </div>
          
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-300 mb-1">
              Confirm Password
            </label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
              leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
            />
          </div>
          
          <div className="p-4 bg-purple-900/20 border border-purple-800 rounded-lg">
            <p className="text-sm text-purple-200">
              <span className="font-semibold">Platform Administrator:</span> You will have full access to create and manage all organizations on the platform. This account cannot be deleted.
            </p>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 text-white"
            isLoading={isLoading}
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Create Platform Account'}
          </Button>
          
          <div className="text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
              Sign in here
            </Link>
          </div>
          
          <div className="pt-4 border-t border-slate-700">
            <Link 
              to="/" 
              className="flex items-center justify-center text-slate-400 hover:text-slate-300 text-sm"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default RegisterAppOwner;