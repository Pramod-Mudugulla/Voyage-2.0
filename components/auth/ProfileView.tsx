import React, { useState, useEffect } from 'react';
import { User, UserProfile } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { motion } from 'framer-motion';

interface ProfileViewProps {
    user: User;
    onUpdateProfile: (profileData: UserProfile) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateProfile }) => {
    const [profileData, setProfileData] = useState<UserProfile>({
        name: user.name,
        email: user.email,
        profilePicUrl: user.profilePicUrl,
    });
    const [isEditing, setIsEditing] = useState(false);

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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdateProfile(profileData);
        setIsEditing(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="max-w-screen-md mx-auto"
        >
            <div className="bg-light-card-bg/50 dark:bg-dark-card-bg/30 p-6 md:p-8 rounded-2xl border border-light-divider dark:border-dark-divider backdrop-blur-sm">
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                    <img
                        src={profileData.profilePicUrl || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(profileData.name)}`}
                        alt="Profile"
                        className="w-24 h-24 rounded-full object-cover border-4 border-light-divider dark:border-dark-divider"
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
                        disabled={!isEditing}
                    />
                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        value={profileData.email}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                    />
                     <Input
                        label="Profile Picture URL"
                        name="profilePicUrl"
                        value={profileData.profilePicUrl}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                    />

                    <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-light-divider dark:border-dark-divider">
                        {isEditing ? (
                            <>
                                <Button type="button" variant="outline" onClick={() => { setIsEditing(false); setProfileData(user); }}>
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    Save Changes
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