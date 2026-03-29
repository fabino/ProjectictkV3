import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth';
import { api } from '../api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, ShieldCheck, ShieldAlert, Check } from 'lucide-react';

export default function Notifications() {
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [interval, setIntervalValue] = useState(user?.notification_interval || 60);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (user?.notification_interval) {
      setIntervalValue(user.notification_interval);
    }
  }, [user?.notification_interval]);

  const updateProfileMutation = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: (_, variables) => {
      if (user) {
        updateUser({ ...user, ...variables });
      }
      queryClient.invalidateQueries({ queryKey: ['user'] });
      if (variables.notification_interval !== undefined) {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
    },
  });

  const handleToggle = (enabled: boolean) => {
    updateProfileMutation.mutate({
      notifications_enabled: enabled ? 1 : 0,
    });
  };

  const handleSaveInterval = () => {
    updateProfileMutation.mutate({
      notification_interval: Number(interval),
    });
  };

  const isEnabled = user?.notifications_enabled === 1;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-8 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-brand-50 dark:bg-brand-900/20 rounded-xl flex items-center justify-center text-brand-600 dark:text-brand-400">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Timer Notifications</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Stay focused and track your time accurately</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3">
                {isEnabled ? (
                  <ShieldCheck className="w-5 h-5 text-brand-500 dark:text-brand-400" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                )}
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Reminder Check-in</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">We'll ask if you're still working while the timer is running.</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(!isEnabled)}
                disabled={updateProfileMutation.isPending}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
                  isEnabled ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'
                } ${updateProfileMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Reminder Interval (minutes)</label>
              <div className="flex gap-3">
                <input
                  type="number"
                  min="1"
                  className="flex-1 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={interval}
                  onChange={(e) => setIntervalValue(Number(e.target.value))}
                />
                <button
                  onClick={handleSaveInterval}
                  disabled={updateProfileMutation.isPending}
                  className="px-6 py-2 bg-brand-500 text-white font-bold rounded-xl hover:bg-brand-600 transition-all shadow-lg shadow-brand-100 dark:shadow-none flex items-center gap-2 disabled:opacity-50"
                >
                  {showSuccess ? <Check className="w-4 h-4" /> : 'OK'}
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Set how often you want to be reminded (e.g., 60 for every hour).</p>
            </div>
          </div>
        </div>

        <div className="p-8 bg-gray-50/50 dark:bg-gray-800/20">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wider">How it works</h3>
          <ul className="space-y-4">
            <li className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-xs font-bold text-gray-400 dark:text-gray-500 shrink-0">1</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Start a timer for any project as usual.</p>
            </li>
            <li className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-xs font-bold text-gray-400 dark:text-gray-500 shrink-0">2</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Every {user?.notification_interval || 60} minutes, a browser dialog will appear asking if you are still working.</p>
            </li>
            <li className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-xs font-bold text-gray-400 dark:text-gray-500 shrink-0">3</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">If you click "No", the timer will automatically stop and save your progress.</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
