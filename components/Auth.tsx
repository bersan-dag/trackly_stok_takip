import React, { useState, useEffect } from 'react';
import { Layers, Lock, User as UserIcon, LogIn, AlertCircle, CheckSquare, Square } from 'lucide-react';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
  existingUsers: User[];
  onFailAttempt: (username: string) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, existingUsers, onFailAttempt }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('remembered_user');
    if (savedUser) {
      setUsername(savedUser);
      setRememberMe(true);
    }
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Simulate network delay for professional feel
    await new Promise(resolve => setTimeout(resolve, 800));

    const user = existingUsers.find(
      u => u.username === username && u.password === password
    );

    if (user) {
      if (!user.isActive) {
        setError('Hesabınız pasif duruma getirilmiştir. Lütfen yönetici ile iletişime geçin.');
        onFailAttempt(username);
        setIsLoading(false);
        return;
      }

      if (rememberMe) {
        localStorage.setItem('remembered_user', username);
      } else {
        localStorage.removeItem('remembered_user');
      }
      onLogin(user);
    } else {
      setError('Kullanıcı adı veya şifre hatalı.');
      onFailAttempt(username);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="flex w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden h-[600px]">
        
        {/* Left Side - Brand / Visual */}
        <div className="hidden md:flex w-1/2 bg-blue-900 relative flex-col justify-between p-12 text-white">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80')] bg-cover bg-center opacity-20"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
               <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20">
                 <Layers className="w-8 h-8 text-white" />
               </div>
               <h1 className="text-3xl font-bold tracking-wider">TRACKLY</h1>
            </div>
            <p className="text-blue-100 text-lg leading-relaxed font-light">
              Yeni nesil stok takip sistemi ile envanterinizi <span className="font-semibold text-white">Trackly</span> hızında yönetin. Akıllı analizler, çoklu depo desteği ve daha fazlası.
            </p>
          </div>
          <div className="relative z-10 text-sm text-blue-300">
            &copy; 2025 Trackly Inc. Tüm hakları saklıdır.
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Hoş Geldiniz</h2>
            <p className="text-slate-500 mb-8">Devam etmek için hesabınıza giriş yapın.</p>

            {error && (
              <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2 border border-red-100 animate-pulse">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Kullanıcı Adı</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white"
                    placeholder="Kullanıcı adınız"
                    required
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-sm font-semibold text-slate-700">Şifre</label>
                  <button type="button" className="text-sm text-blue-600 hover:text-blue-800 font-medium" onClick={() => alert('Lütfen sistem yöneticisi ile iletişime geçin.')}>
                    Şifremi Unuttum?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 cursor-pointer" onClick={() => setRememberMe(!rememberMe)}>
                 {rememberMe ? <CheckSquare className="w-5 h-5 text-blue-600" /> : <Square className="w-5 h-5 text-slate-400" />}
                 <span className="text-sm text-slate-600 select-none">Beni Hatırla</span>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2 mt-4 shadow-lg shadow-blue-900/20 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                     Giriş Yapılıyor...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" /> Güvenli Giriş
                  </>
                )}
              </button>
            </form>
            
            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
               <p className="text-xs text-slate-500">
                 Varsayılan Yönetici: <strong>admin</strong> / <strong>admin</strong>
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};