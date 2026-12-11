import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { dataService } from '../../services/dataService';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Volume2, 
  Clock, 
  Plus, 
  Calendar,
  Sparkles
} from 'lucide-react';

export default function DailyRoutineView() {
  const { setActiveTab, speak, currentUser } = useApp();
  const [routines, setRoutines] = useState(dataService.getRoutines());
  const [filterPeriod, setFilterPeriod] = useState('All');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('09:00 AM');
  const [newPeriod, setNewPeriod] = useState('Morning');
  const [newCategory, setNewCategory] = useState('Medication');

  const filtered = filterPeriod === 'All' 
    ? routines 
    : routines.filter(r => r.period === filterPeriod);

  const completedCount = routines.filter(r => r.completed).length;
  const progressPercent = Math.round((completedCount / (routines.length || 1)) * 100);

  const handleToggle = (id, title, wasCompleted) => {
    sound.playCardFlip();
    const updated = dataService.toggleRoutine(id);
    setRoutines([...updated]);

    if (!wasCompleted) {
      sound.playSuccess();
      speak(`Completed: ${title}`);
    }
  };

  const handleAddRoutine = (e) => {
    e.preventDefault();
    if (!newTitle) return;

    dataService.addRoutine({
      title: newTitle,
      time: newTime,
      period: newPeriod,
      category: newCategory
    });

    setRoutines(dataService.getRoutines());
    setIsAdding(false);
    setNewTitle('');
    sound.playSuccess();
    speak(`Added reminder: ${newTitle}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
      
      {/* Sleek Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-apple">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('patient-home')}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Daily Living Routine
            </h1>
            <p className="text-xs text-slate-500">
              Medication, hydration, and activity checklist
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => speak(`You have completed ${completedCount} of ${routines.length} daily activities.`)}
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          {currentUser.role === 'caregiver' && (
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Reminder</span>
            </button>
          )}
        </div>
      </div>

      {/* Apple Health Style Progress Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 border border-slate-200/80 dark:border-slate-800 shadow-apple flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Completion</span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
            {completedCount} of {routines.length} Tasks
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {progressPercent === 100 ? 'All scheduled items completed for today' : 'Daily items on track'}
          </p>
        </div>

        <div className="w-32 bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-indigo-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Segmented Period Tabs */}
      <div className="flex p-1 rounded-full bg-slate-100 dark:bg-slate-800 max-w-sm mx-auto text-xs font-semibold">
        {['All', 'Morning', 'Afternoon', 'Evening'].map((period) => (
          <button
            key={period}
            onClick={() => setFilterPeriod(period)}
            className={`flex-1 py-1.5 rounded-full transition-all ${
              filterPeriod === period
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {period}
          </button>
        ))}
      </div>

      {/* Routine Rows */}
      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => handleToggle(item.id, item.title, item.completed)}
            className={`cursor-pointer p-5 rounded-2xl border transition-all flex items-center justify-between gap-4 select-none ${
              item.completed
                ? 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-75'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
            }`}
          >
            <div className="flex items-center gap-4">
              <button type="button" className="shrink-0 focus:outline-none">
                {item.completed ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-slate-300 dark:border-slate-600"></div>
                )}
              </button>

              <div>
                <h3 className={`text-base font-bold tracking-tight ${
                  item.completed 
                    ? 'line-through text-slate-400 dark:text-slate-500' 
                    : 'text-slate-900 dark:text-white'
                }`}>
                  {item.title}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {item.time}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-full">
                    {item.category}
                  </span>
                </div>
              </div>
            </div>

            <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${
              item.completed 
                ? 'text-slate-400' 
                : 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950'
            }`}>
              {item.completed ? 'Done' : 'Mark'}
            </span>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-slate-800 shadow-2xl">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
              Add Routine Task
            </h3>

            <form onSubmit={handleAddRoutine} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Donepezil with dinner"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="07:30 PM"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Period
                  </label>
                  <select
                    value={newPeriod}
                    onChange={(e) => setNewPeriod(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Medication">Medication</option>
                  <option value="Wellness">Wellness / Water</option>
                  <option value="Activity">Physical Activity</option>
                  <option value="Cognitive">Cognitive Stimulation</option>
                </select>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm"
                >
                  Save Task
                </button>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="py-2.5 px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
