import React, { useState, useEffect } from 'react';
import { User, UserProfile } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { motion } from 'framer-motion';

interface ProfileViewProps {
    user: User;
    onUpdateProfile: (profileData: UserProfile) => Promise<void>;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateProfile }) => {
    const [profileData, setProfileData] = useState<UserProfile>({
        name: user.name,
        email: user.email,
        profilePicUrl: user.profilePicUrl,
    });
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setProfileData({
            name: user.name,
            email: user.email,
            profilePicUrl: user.profilePicUrl,
        });
        setIsEditing(false);
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        await onUpdateProfile(profileData);
        setIsSaving(false);
        setIsEditing(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="max-w-screen-md mx-auto"
        >
            <div className="bg-light-card-bg dark:bg-dark-card-bg p-6 md:p-8 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF]">
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                    <img
                        src={profileData.profilePicUrl || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(profileData.name)}`}
                        alt="Profile"
                        className="w-24 h-24 rounded-full object-cover border-4 border-light-text-primary dark:border-dark-text-primary p-1 bg-light-bg dark:bg-dark-bg"
                    />
                    <div>
                        <h2 className="text-3xl font-bold text-light-text-primary dark:text-dark-text-primary">{user.name}</h2>
                        <p className="text-light-text-secondary dark:text-dark-text-secondary">{user.email}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Input
                        label="Name"
                        name="name"
                        value={profileData.name}
                        onChange={handleInputChange}
                        disabled={!isEditing || isSaving}
                    />
                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        value={profileData.email}
                        onChange={handleInputChange}
                        disabled={!isEditing || isSaving}
                    />
                     <Input
                        label="Profile Picture URL"
                        name="profilePicUrl"
                        value={profileData.profilePicUrl}
                        onChange={handleInputChange}
                        disabled={!isEditing || isSaving}
                    />

                    <div className="flex justify-end gap-4 mt-8 pt-6 border-t-2 border-light-text-primary/20 dark:border-dark-text-primary/20">
                        {isEditing ? (
                            <>
                                <Button type="button" variant="outline" onClick={() => { setIsEditing(false); setProfileData(user); }} disabled={isSaving}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </>
                        ) : (
                            <Button type="button" onClick={() => setIsEditing(true)}>
                                Edit Profile
                            </Button>
                        )}
                    </div>
                </form>
            </div>
        </motion.div>
    );
};

export default ProfileView;