import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Briefcase, Users, Heart, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { Button } from '../components/shared/Button';
import { Input } from '../components/shared/Input';
import { Select } from '../components/shared/Input';
import useAuthStore from '../store/authStore';
import { cn } from '../lib/utils';

const USER_TYPES = [
  {
    id: 'student', label: 'Student', icon: GraduationCap,
    description: 'Track allowance, build savings habits, start investing small',
    color: 'from-blue-500 to-cyan-500',
    ageRange: '16–24',
  },
  {
    id: 'professional', label: 'Professional', icon: Briefcase,
    description: 'Full net worth tracking, tax planning, SIP & equity portfolio',
    color: 'from-violet-500 to-purple-500',
    ageRange: '22–45',
  },
  {
    id: 'adult', label: 'Family', icon: Users,
    description: 'Family finances, children education, insurance & real estate',
    color: 'from-emerald-500 to-teal-500',
    ageRange: '35–55',
  },
  {
    id: 'senior', label: 'Senior Citizen', icon: Heart,
    description: 'Pension tracking, medical expenses, corpus sustainability',
    color: 'from-amber-500 to-orange-500',
    ageRange: '55+',
  },
];

const ONBOARDING_FIELDS = {
  student: [
    { name: 'age', label: 'Age', type: 'number', placeholder: '20' },
    { name: 'college', label: 'College/University', type: 'text', placeholder: 'IIT Mumbai' },
    { name: 'allowance', label: 'Monthly Allowance/Stipend (₹)', type: 'number', placeholder: '15000' },
    { name: 'city', label: 'City', type: 'text', placeholder: 'Mumbai' },
  ],
  professional: [
    { name: 'age', label: 'Age', type: 'number', placeholder: '28' },
    { name: 'salary', label: 'Monthly Salary (₹)', type: 'number', placeholder: '80000' },
    {
      name: 'employerType', label: 'Employment Type', type: 'select',
      options: [
        { value: 'salaried', label: 'Salaried' },
        { value: 'self-employed', label: 'Self-Employed' },
        { value: 'freelancer', label: 'Freelancer' },
      ],
    },
    { name: 'city', label: 'City', type: 'text', placeholder: 'Bangalore' },
    { name: 'dependents', label: 'Number of Dependents', type: 'number', placeholder: '0' },
  ],
  adult: [
    { name: 'age', label: 'Age', type: 'number', placeholder: '42' },
    { name: 'householdIncome', label: 'Monthly Household Income (₹)', type: 'number', placeholder: '200000' },
    { name: 'spouseIncome', label: 'Spouse Income (₹/month)', type: 'number', placeholder: '80000' },
    { name: 'kids', label: 'Number of Children', type: 'number', placeholder: '2' },
    { name: 'city', label: 'City', type: 'text', placeholder: 'Delhi' },
  ],
  senior: [
    { name: 'age', label: 'Age', type: 'number', placeholder: '62' },
    { name: 'pension', label: 'Monthly Pension/Income (₹)', type: 'number', placeholder: '50000' },
    { name: 'city', label: 'City', type: 'text', placeholder: 'Chennai' },
    { name: 'dependents', label: 'Number of Dependents', type: 'number', placeholder: '1' },
  ],
};

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState(null);
  const [name, setName] = useState('');
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const { updateProfile } = useAuthStore();
  const navigate = useNavigate();

  const handleComplete = async () => {
    setLoading(true);
    try {
      await updateProfile({
        name,
        user_type: selectedType,
        profile_data: formData,
      });
      navigate('/dashboard');
    } catch {
      // For demo mode, just navigate
      useAuthStore.setState((state) => ({
        profile: { ...state.profile, name, user_type: selectedType, profile_data: formData },
        userType: selectedType,
      }));
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-3xl">
        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all',
                step >= s
                  ? 'gradient-primary text-white'
                  : ''
              )} style={step < s ? { background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' } : undefined}>
                {step > s ? <Check className="w-5 h-5" /> : s}
              </div>
              {s < 3 && (
                <div className="w-16 h-1 rounded-full transition-all"
                  style={{ background: step > s ? 'var(--gradient-start)' : 'var(--bg-tertiary)' }} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: User Type Selection */}
        {step === 1 && (
          <div className="animate-fade-in">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                What describes you best?
              </h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                We'll personalize your dashboard and recommendations
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children mb-8">
              {USER_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={cn(
                    'glass-card p-6 text-left transition-all duration-300 animate-fade-in relative overflow-hidden',
                    selectedType === type.id && 'ring-2 ring-primary-500 shadow-lg'
                  )}
                >
                  {selectedType === type.id && (
                    <div className="absolute top-3 right-3 w-6 h-6 rounded-full gradient-primary flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className={cn('w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4', type.color)}>
                    <type.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{type.label}</h3>
                  <p className="text-xs mb-2 font-medium text-primary-500">Age: {type.ageRange}</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{type.description}</p>
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <Button onClick={() => selectedType && setStep(2)} disabled={!selectedType} size="lg">
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Profile Details */}
        {step === 2 && selectedType && (
          <div className="animate-fade-in">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                Tell us about yourself
              </h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                This helps us give better financial insights
              </p>
            </div>

            <div className="glass-card p-8 max-w-lg mx-auto">
              <div className="space-y-5">
                <Input
                  label="Your Name"
                  type="text"
                  placeholder="Rajesh Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                {ONBOARDING_FIELDS[selectedType].map((field) => (
                  field.type === 'select' ? (
                    <Select
                      key={field.name}
                      label={field.label}
                      options={field.options}
                      placeholder="Select..."
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    />
                  ) : (
                    <Input
                      key={field.name}
                      label={field.label}
                      type={field.type}
                      placeholder={field.placeholder}
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    />
                  )
                ))}
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <Button variant="ghost" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button onClick={() => name && setStep(3)} disabled={!name} size="lg">
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Welcome */}
        {step === 3 && (
          <div className="animate-scale-in text-center max-w-lg mx-auto">
            <div className="w-24 h-24 rounded-3xl gradient-primary flex items-center justify-center mx-auto mb-6 animate-float">
              <Check className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
              Welcome, {name}!
            </h1>
            <p className="text-lg mb-2" style={{ color: 'var(--text-secondary)' }}>
              Your personalized financial dashboard is ready
            </p>
            <p className="text-sm mb-8" style={{ color: 'var(--text-tertiary)' }}>
              Start by adding your first asset or setting a financial goal
            </p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Track Assets' },
                { label: 'Set Goals' },
                { label: 'Get Tips' },
              ].map((item, i) => (
                <div key={i} className="glass-card p-4 text-center">
                  <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3 justify-center">
              <Button variant="ghost" onClick={() => setStep(2)}>
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button size="lg" loading={loading} onClick={handleComplete}>
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
