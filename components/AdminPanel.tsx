import React, { useState } from 'react';
import { User, UserRole, AuditLog } from '../types';
import { Users, Activity, Search, Plus, Trash2, Ban, CheckCircle, Download, Edit, Lock, User as UserIcon, Shield } from 'lucide-react';

interface AdminPanelProps {
  users: User[];
  logs: AuditLog[];
  onUpdateUser: (user: User) => void;
  onCreateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ users, logs, onUpdateUser, onCreateUser, onDeleteUser }) => {
  const [activeTab, setActiveTab] = useState<'USERS' | 'LOGS'>('USERS');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '', 
    username: '', 
    password: '', 
    role: UserRole.EMPLOYEE as UserRole
  });

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLogs = logs.filter(l => 
    l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        username: user.username,
        password: '', // Şifre güvenlik gereği boş gelir, girilirse güncellenir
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
        // Eğer şifre alanı doluysa şifreyi güncelle, boşsa eski şifreyi koru
        ...(formData.password ? { password: formData.password } : {})
      };
      onUpdateUser(updatedUser);
    }
    
    setIsModalOpen(false);
  };

  const exportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "sistem_loglari.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Yönetici Paneli</h2>
        <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
           <button 
             onClick={() => setActiveTab('USERS')}
             className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'USERS' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
           >
             <Users className="w-4 h-4" /> Kullanıcı Yönetimi
           </button>
           <button 
             onClick={() => setActiveTab('LOGS')}
             className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'LOGS' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
           >
             <Activity className="w-4 h-4" /> Sistem Logları
           </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder={activeTab === 'USERS' ? "İsim veya kullanıcı adı ara..." : "Log kayıtlarında ara..."}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {activeTab === 'USERS' ? (
           <button 
             onClick={() => handleOpenModal()}
             className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm text-sm font-medium"
           >
             <Plus className="w-4 h-4" /> Yeni Kullanıcı
           </button>
        ) : (
          <button 
             onClick={exportLogs}
             className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm text-sm font-medium"
           >
             <Download className="w-4 h-4" /> Logları İndir
           </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex-1 overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1">
          {activeTab === 'USERS' ? (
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
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="px-6 py-4">Zaman</th>
                  <th className="px-6 py-4">Kullanıcı</th>
                  <th className="px-6 py-4">İşlem</th>
                  <th className="px-6 py-4">Detay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...filteredLogs].reverse().map(l => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                      {new Date(l.timestamp).toLocaleString('tr-TR')}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-700">{l.userName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold 
                        ${l.type === 'ERROR' ? 'bg-red-100 text-red-700' : 
                          l.type === 'WARNING' ? 'bg-amber-100 text-amber-700' : 
                          l.type === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
                        {l.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 truncate max-w-xs" title={l.details}>
                      {l.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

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