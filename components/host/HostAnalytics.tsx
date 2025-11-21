
import React from 'react';
import { motion } from 'framer-motion';
import { PackageStats } from '../../types';
import { ICONS } from '../../constants';

interface HostAnalyticsProps {
    packages: { title: string; stats: PackageStats }[];
}

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; trend: string }> = ({ title, value, icon, trend }) => (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-light-card-bg dark:bg-dark-card-bg p-6 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF]"
    >
        <div className="flex justify-between items-start">
            <div>
                <p className="text-light-text-secondary dark:text-dark-text-secondary text-sm font-bold uppercase">{title}</p>
                <h3 className="text-3xl font-extrabold text-light-text-primary dark:text-dark-text-primary mt-2">{value}</h3>
            </div>
            <div className="p-3 bg-accent/10 dark:bg-dark-accent/10 rounded-lg text-accent dark:text-dark-accent">
                {icon}
            </div>
        </div>
        <p className="mt-4 text-sm font-medium text-green-500 flex items-center gap-1">
            <ICONS.BrainCircuitIcon className="w-4 h-4" />
            {trend}
        </p>
    </motion.div>
);

const HostAnalytics: React.FC<HostAnalyticsProps> = ({ packages }) => {
    // Aggregate stats
    const totalRevenue = packages.reduce((acc, p) => acc + p.stats.revenue, 0);
    const totalBookings = packages.reduce((acc, p) => acc + p.stats.bookingsCount, 0);
    const totalViews = packages.reduce((acc, p) => acc + p.stats.views, 0);
    const avgRating = packages.length > 0 
        ? (packages.reduce((acc, p) => acc + p.stats.averageRating, 0) / packages.length).toFixed(1) 
        : "N/A";

    // Mock data for chart
    const topPackages = [...packages].sort((a, b) => b.stats.revenue - a.stats.revenue).slice(0, 3);

    return (
        <div className="space-y-8">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Revenue" 
                    value={`$${totalRevenue.toLocaleString()}`} 
                    icon={<ICONS.DollarSignIcon className="w-6 h-6" />}
                    trend="+12% from last month"
                />
                <StatCard 
                    title="Total Bookings" 
                    value={totalBookings.toString()} 
                    icon={<ICONS.BriefcaseIcon className="w-6 h-6" />}
                    trend="+5 bookings this week"
                />
                <StatCard 
                    title="Package Views" 
                    value={totalViews.toLocaleString()} 
                    icon={<ICONS.EyeIcon className="w-6 h-6" />}
                    trend="+124 views today"
                />
                <StatCard 
                    title="Avg. Rating" 
                    value={avgRating} 
                    icon={<ICONS.StarIcon className="w-6 h-6" />}
                    trend="Consistent top performance"
                />
            </div>

            {/* Performance Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-light-card-bg dark:bg-dark-card-bg p-8 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary">
                    <h3 className="text-xl font-bold text-light-text-primary dark:text-dark-text-primary mb-6">Top Performing Packages</h3>
                    <div className="space-y-6">
                        {topPackages.length > 0 ? topPackages.map((pkg, i) => (
                            <div key={i}>
                                <div className="flex justify-between mb-2">
                                    <span className="font-bold text-light-text-primary dark:text-dark-text-primary truncate w-3/4">{pkg.title}</span>
                                    <span className="font-mono text-light-text-secondary dark:text-dark-text-secondary">${pkg.stats.revenue.toLocaleString()}</span>
                                </div>
                                <div className="w-full bg-light-divider dark:bg-dark-divider h-3 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-accent dark:bg-dark-accent" 
                                        style={{ width: `${(pkg.stats.revenue / totalRevenue) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        )) : (
                            <p className="text-light-text-secondary dark:text-dark-text-secondary">No performance data available yet.</p>
                        )}
                    </div>
                </div>

                <div className="bg-light-card-bg dark:bg-dark-card-bg p-8 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary">
                     <h3 className="text-xl font-bold text-light-text-primary dark:text-dark-text-primary mb-6">Recent Activity</h3>
                     <ul className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <li key={i} className="flex gap-4 items-start">
                                <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-full text-blue-600 dark:text-blue-400">
                                    <ICONS.UsersIcon className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-light-text-primary dark:text-dark-text-primary">New booking request</p>
                                    <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">From user "Traveler {i}" for "Japan Adventure"</p>
                                    <p className="text-xs text-light-text-secondary/60 dark:text-dark-text-secondary/60 mt-1">{i} hours ago</p>
                                </div>
                            </li>
                        ))}
                     </ul>
                </div>
            </div>
        </div>
    );
};

export default HostAnalytics;
