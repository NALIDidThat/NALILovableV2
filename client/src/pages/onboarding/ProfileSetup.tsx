import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Mail, Phone, MapPin, MessageCircle, UserPlus } from 'lucide-react';
import { useLocation } from 'wouter';
import { useTelegram } from '@/hooks/use-telegram';
import { triggerHapticFeedback } from '@/lib/telegram';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';

export default function ProfileSetup() {
  const [, setLocation] = useLocation();
  const { user: telegramUser } = useTelegram();
  
  const [formData, setFormData] = useState({
    firstName: telegramUser?.first_name || '',
    lastName: telegramUser?.last_name || '',
    email: '',
    phoneNumber: '',
    location: '',
    telegramUsername: telegramUser?.username || '',
    referredBy: ''
  });

  const [ageRange, setAgeRange] = useState('');

  // Get current user data
  const { data: userData } = useQuery({
    queryKey: ['/api/auth/me'],
  });

  // Profile update mutation
  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      const profileData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        fullName: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        location: formData.location,
        username: formData.telegramUsername,
        referredBy: formData.referredBy,
        ageRange: ageRange,
        hasCompletedOnboarding: true
      };

      const response = await apiRequest('PATCH', '/api/auth/update-profile', profileData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      triggerHapticFeedback('success');
      setLocation('/profile');
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    triggerHapticFeedback('light');
    updateProfileMutation.mutate();
  };

  const isFormValid = formData.firstName && formData.lastName && formData.email && ageRange;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-6">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md mx-auto"
      >
        <Card className="shadow-lg border-0">
          <CardHeader className="text-center pb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="w-16 h-16 bg-nali-primary/10 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <User className="text-nali-primary" size={32} />
            </motion.div>
            
            <CardTitle className="text-2xl font-bold text-gray-900">
              Set Up Your NALI Profile
            </CardTitle>
            <p className="text-gray-600">
              Complete your profile to personalize your experience
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  type="text"
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  type="text"
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                />
              </div>
            </div>

            {/* Age Range */}
            <div className="space-y-2">
              <Label htmlFor="age">Age Range *</Label>
              <Select value={ageRange} onValueChange={setAgeRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your age range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="13-17">13-17</SelectItem>
                  <SelectItem value="18-24">18-24</SelectItem>
                  <SelectItem value="25-34">25-34</SelectItem>
                  <SelectItem value="35-44">35-44</SelectItem>
                  <SelectItem value="45-54">45-54</SelectItem>
                  <SelectItem value="55-64">55-64</SelectItem>
                  <SelectItem value="65+">65+</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={formData.phoneNumber}
                  onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                <Input
                  id="location"
                  type="text"
                  placeholder="City, Country"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Telegram Username */}
            <div className="space-y-2">
              <Label htmlFor="telegram">Telegram Username</Label>
              <div className="relative">
                <MessageCircle className="absolute left-3 top-3 text-gray-400" size={18} />
                <Input
                  id="telegram"
                  type="text"
                  placeholder="@username"
                  value={formData.telegramUsername}
                  onChange={(e) => handleInputChange('telegramUsername', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Referred By */}
            <div className="space-y-2">
              <Label htmlFor="referredBy">Referred By</Label>
              <div className="relative">
                <UserPlus className="absolute left-3 top-3 text-gray-400" size={18} />
                <Input
                  id="referredBy"
                  type="text"
                  placeholder="Who referred you to NALI?"
                  value={formData.referredBy}
                  onChange={(e) => handleInputChange('referredBy', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button 
              onClick={handleSubmit}
              disabled={!isFormValid || updateProfileMutation.isPending}
              className="w-full bg-nali-primary hover:bg-nali-primary/90 text-white py-3"
              size="lg"
            >
              {updateProfileMutation.isPending ? 'Creating Profile...' : 'Complete Profile'}
            </Button>

            {/* Required Fields Note */}
            <p className="text-xs text-gray-500 text-center">
              * Required fields
            </p>

            {/* Error Display */}
            {updateProfileMutation.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">
                  {updateProfileMutation.error?.message || 'Failed to update profile'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}