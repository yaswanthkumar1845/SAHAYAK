
import React, { useState } from 'react';
import { EmergencyContact } from '../types';
import { User, Phone, Plus, Trash2, ShieldCheck, Heart, MapPin, AlertCircle, LogOut } from 'lucide-react';

interface UserDashboardProps {
  contacts: EmergencyContact[];
  onAddContact: (contact: Omit<EmergencyContact, 'id'>) => void;
  onRemoveContact: (id: string) => void;
  userData: {
    name: string;
    age: string;
    location: string;
    gender: string;
    phone: string;
  };
}

const UserDashboard: React.FC<UserDashboardProps> = ({ contacts, onAddContact, onRemoveContact, userData }) => {
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;
    onAddContact({ name: newName, phone: newPhone, isFavorite: true });
    setNewName('');
    setNewPhone('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Profile Header */}
      <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 flex flex-col md:flex-row items-center gap-8 shadow-xl">
        <div className="w-24 h-24 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center text-4xl font-black text-white shadow-2xl rotate-3">
          {userData.name.charAt(0).toUpperCase()}
        </div>
        <div className="text-center md:text-left flex-1">
          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
            <h2 className="text-3xl font-black text-slate-100 tracking-tight">{userData.name}</h2>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-950 px-3 py-1 rounded-full border border-slate-800">
              Age: {userData.age} • {userData.gender}
            </span>
          </div>
          <p className="text-indigo-400 text-sm font-medium mb-4 flex items-center justify-center md:justify-start gap-1">
            <MapPin className="w-3.5 h-3.5" /> {userData.location}
          </p>
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Secure Account
            </span>
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Heart className="w-3 h-3" /> Active Monitoring
            </span>
            <button 
              onClick={() => window.location.reload()}
              className="px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 hover:bg-red-500/20 transition-all"
            >
              <LogOut className="w-3 h-3" /> Log Out
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contacts Section */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col shadow-lg">
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Phone className="w-4 h-4 text-indigo-400" /> Favorite Contacts
            </h3>
            <span className="text-[10px] font-bold text-slate-500 uppercase">{contacts.length}/5 Saved</span>
          </div>
          
          <div className="flex-1 p-4 space-y-3">
            {contacts.map(contact => (
              <div key={contact.id} className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800 group transition-all hover:border-indigo-500/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-xs font-bold text-slate-400 border border-slate-800">
                    {contact.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{contact.name}</h4>
                    <p className="text-[10px] text-slate-500">{contact.phone}</p>
                  </div>
                </div>
                <button 
                  onClick={() => onRemoveContact(contact.id)}
                  className="p-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {contacts.length === 0 && (
              <div className="text-center py-8">
                <p className="text-xs text-slate-600 italic">No favorite contacts added yet.</p>
              </div>
            )}
          </div>

          <form onSubmit={handleAdd} className="p-4 bg-slate-950 border-t border-slate-800 grid grid-cols-2 gap-2">
            <input 
              placeholder="Name" 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none" 
            />
            <input 
              placeholder="Phone Number" 
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none" 
            />
            <button className="col-span-2 mt-1 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
              <Plus className="w-3 h-3" /> Add Emergency Contact
            </button>
          </form>
        </div>

        {/* Global Emergency Numbers */}
        <div className="space-y-4">
          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-4 shadow-lg">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" /> Direct Emergency Lines
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-red-500/5 rounded-xl border border-red-500/20 text-center">
                <div className="text-2xl font-black text-red-500 mb-1">112</div>
                <div className="text-[10px] font-bold uppercase text-slate-500">Universal Help</div>
              </div>
              <div className="p-4 bg-red-500/5 rounded-xl border border-red-500/20 text-center">
                <div className="text-2xl font-black text-red-500 mb-1">100</div>
                <div className="text-[10px] font-bold uppercase text-slate-500">Police Support</div>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 italic leading-relaxed text-center">
              *Your profile details (Name, Age, Location) will be automatically transmitted to dispatchers during active SOS triggers.
            </p>
          </div>

          <div className="bg-gradient-to-br from-indigo-900/20 to-slate-900 rounded-2xl p-6 border border-slate-800 flex items-center gap-4 shadow-lg">
             <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                <MapPin className="w-6 h-6 text-indigo-400" />
             </div>
             <div>
                <h4 className="text-sm font-bold text-slate-200">Continuous Location Sync</h4>
                <p className="text-[11px] text-slate-500">System maintains a high-precision GPS lock locally. Real-time sharing activates only on Level 3 alerts.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
