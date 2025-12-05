import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { RefreshCw, Bell, Globe, Moon, Monitor, Sun, Users, Shield, Plus, Edit, Trash2, Ban, CheckCircle, Search, Lock, User as UserIcon } from 'lucide-react';

interface SettingsProps {
  currentUser: User | null;
  users: User[];
  onUpdateSettings: (settings: any) => void;
  onUpdateUser: (user: User) => void;
  onCreateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({ currentUser, users, onUpdateSettings, onUpdateUser, onCreateUser, onDeleteUser }) => {
  const [activeTab, setActiveTab] = useState<'GENERAL' | 'USERS'>('GENERAL');
  
  // Settings State
  const [localSettings, setLocalSettings] = useState(currentUser?.settings || {
    theme: 'light', language: 'tr', notificationsEnabled: true
  });

  // User Management State
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '', 
    username: '', 
    password: '', 
    role: UserRole.EMPLOYEE as UserRole
  });

  const handleChange = (key: string, value: any) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    onUpdateSettings(newSettings);
  };

  // User Management Helpers
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        username: user.username,
        password: '', 
        role: user.role
      });
    } else {
      setEditingUser(null);
      setFormData({ name: '', username: '', password: '', role: UserRole.EMPLOYEE });
    }
    setIsModalOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.username.trim()) {
      alert("Lütfen ad soyad ve kullanıcı adı alanlarını doldurun.");
      return;
    }
    
    // Create Mode
    if (!editingUser) {
      if (!formData.password) {
        alert("Yeni kullanıcı için şifre zorunludur.");
        return;
      }
      const newUser: User = {
        id: Date.now().toString(),
        name: formData.name,
        username: formData.username,
        password: formData.password,
        role: formData.role,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random`,
        isActive: true,
        settings: { theme: 'light', language: 'tr', notificationsEnabled: true }
      };
      onCreateUser(newUser);
    } 
    // Edit Mode
    else {
      const updatedUser: User = {
        ...editingUser,
        name: formData.name,
        username: formData.username,
        role: formData.role,
        ...(formData.password ? { password: formData.password } : {})
      };
      onUpdateUser(updatedUser);
    }
    
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Ayarlar</h2>
        
        {/* Tab Switcher (Only for Admin) */}
        {currentUser?.role === UserRole.ADMIN && (
          <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
            <button 
              onClick={() => setActiveTab('GENERAL')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'GENERAL' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Monitor className="w-4 h-4" /> Genel Ayarlar
            </button>
            <button 
              onClick={() => setActiveTab('USERS')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'USERS' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Users className="w-4 h-4" /> Kullanıcı Yönetimi
            </button>
          </div>
        )}
      </div>

      {activeTab === 'GENERAL' ? (
        <div className="max-w-4xl mx-auto w-full space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Interface Settings */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
               <div className="flex items-center gap-3 mb-6">
                 <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                   <Monitor className="w-5 h-5" />
                 </div>
                 <h3 className="font-semibold text-slate-800">Arayüz Tercihleri</h3>
               </div>
               
               <div className="space-y-6">
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-3">Tema</label>
                   <div className="grid grid-cols-2 gap-3">
                     <button 
                       onClick={() => handleChange('theme', 'light')}
                       className={`flex items-center justify-center gap-2 p-3 rounded-lg border ${localSettings.theme === 'light' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 hover:bg-slate-50'}`}
                     >
                       <Sun className="w-4 h-4" /> Açık Mod
                     </button>
                     <button 
                       onClick={() => handleChange('theme', 'dark')}
                       className={`flex items-center justify-center gap-2 p-3 rounded-lg border ${localSettings.theme === 'dark' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 hover:bg-slate-50'}`}
                     >
                       <Moon className="w-4 h-4" /> Koyu Mod
                     </button>
                   </div>
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">Dil Seçimi</label>
                    <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg">
                       <Globe className="w-5 h-5 text-slate-400" />
                       <select 
                         value={localSettings.language}
                         onChange={(e) => handleChange('language', e.target.value)}
                         className="flex-1 bg-transparent outline-none text-slate-700"
                       >
                         <option value="tr">Türkçe (TR)</option>
                         <option value="en">English (EN)</option>
                       </select>
                    </div>
                 </div>
               </div>
            </div>

            {/* Notification Settings */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
               <div className="flex items-center gap-3 mb-6">
                 <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                   <Bell className="w-5 h-5" />
                 </div>
                 <h3 className="font-semibold text-slate-800">Bildirimler</h3>
               </div>
               
               <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">Sistem Bildirimleri</p>
                    <p className="text-xs text-slate-500">Stok uyarıları ve işlem onayları</p>
                  </div>
                  <button 
                    onClick={() => handleChange('notificationsEnabled', !localSettings.notificationsEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${localSettings.notificationsEnabled ? 'bg-blue-600' : 'bg-slate-300'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${localSettings.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
               </div>
            </div>
          </div>
          
          <div className="text-center text-slate-400 text-sm pt-10">
            <p>Trackly &copy; 2025. Sürüm 1.0 (Enterprise Edition)</p>
          </div>
        </div>
      ) : (
        /* USERS TAB CONTENT */
        <div className="flex-1 flex flex-col h-full animate-fade-in">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6 flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Kullanıcı ara..."
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Yeni Kullanıcı
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex-1 overflow-hidden flex flex-col">
            <div className="overflow-auto flex-1">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-6 py-4">Kullanıcı</th>
                    <th className="px-6 py-4">Rol / Yetki</th>
                    <th className="px-6 py-4">Durum</th>
                    <th className="px-6 py-4 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={u.avatar} className="w-9 h-9 rounded-full" alt="" />
                          <div>
                            <p className="font-medium text-slate-900">{u.name}</p>
                            <p className="text-xs text-slate-500">@{u.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-semibold
                          ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 
                            u.role === 'WAREHOUSE_MANAGER' ? 'bg-amber-100 text-amber-700' :
                            u.role === 'VIEWER' ? 'bg-gray-100 text-gray-600' :
                            'bg-blue-50 text-blue-700'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {u.isActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                            <CheckCircle className="w-3 h-3" /> Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <Ban className="w-3 h-3" /> Pasif
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                         <div className="flex justify-end gap-2">
                           <button 
                             onClick={() => handleOpenModal(u)}
                             className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                             title="Bilgileri Düzenle"
                           >
                             <Edit className="w-4 h-4" />
                           </button>
                           <button 
                             onClick={() => onUpdateUser({...u, isActive: !u.isActive})}
                             className={`p-2 rounded-lg transition-colors ${u.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                             title={u.isActive ? "Kullanıcıyı Pasife Al" : "Kullanıcıyı Aktif Et"}
                           >
                             {u.isActive ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                           </button>
                           <button 
                             onClick={() => onDeleteUser(u.id)}
                             className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                             title="Kullanıcıyı Sil"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
             <div className="p-6 border-b border-slate-100">
               <h3 className="text-lg font-bold text-slate-800">
                 {editingUser ? 'Kullanıcıyı Düzenle' : 'Yeni Kullanıcı Oluştur'}
               </h3>
             </div>
             <form onSubmit={handleSaveUser}>
               <div className="p-6 space-y-4">
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Ad Soyad</label>
                   <div className="relative">
                      <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        className="w-full border rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={formData.name} 
                        onChange={e => setFormData({...formData, name: e.target.value})} 
                        placeholder="Ad Soyad"
                        required
                      />
                   </div>
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Kullanıcı Adı (Giriş için)</label>
                   <input 
                     type="text" 
                     className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                     value={formData.username} 
                     onChange={e => setFormData({...formData, username: e.target.value})} 
                     placeholder="kullaniciadi"
                     required
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">
                     {editingUser ? 'Şifre (Boş bırakılırsa değişmez)' : 'Şifre'}
                   </label>
                   <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="password" 
                        className="w-full border rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={formData.password} 
                        onChange={e => setFormData({...formData, password: e.target.value})} 
                        placeholder={editingUser ? '••••••' : 'Şifre belirleyin'}
                      />
                   </div>
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Yetki Rolü</label>
                   <div className="relative">
                     <Shield className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                     <select 
                       className="w-full border rounded-lg pl-10 pr-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none appearance-none" 
                       value={formData.role} 
                       onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                     >
                       <option value={UserRole.ADMIN}>Yönetici (Admin)</option>
                       <option value={UserRole.WAREHOUSE_MANAGER}>Depo Müdürü</option>
                       <option value={UserRole.EMPLOYEE}>Çalışan</option>
                       <option value={UserRole.VIEWER}>İzleyici (Salt Okunur)</option>
                     </select>
                   </div>
                 </div>
               </div>
               <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-xl">
                 <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg">İptal</button>
                 <button 
                   type="submit"
                   className="px-6 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-500/30"
                 >
                   {editingUser ? 'Güncelle' : 'Oluştur'}
                 </button>
               </div>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};