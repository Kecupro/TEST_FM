"use client";


import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useRouter } from 'next/navigation';
import { clearAuthData } from '../utils/authUtils';

interface AdminUser {
  _id: string;
  username: string;
  email: string;
  role: number;
  fullName: string;
  avatar?: string;
}

interface JWTUserPayload {
  userId: string;
  username: string;
  role: number;
  exp?: number;
}

interface AdminAuthContextType {
  user: AdminUser | null;
  isLoading: boolean;
  isAuthorized: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Kiểm tra xem có bỏ qua authentication không
    const skipAuth = typeof window !== 'undefined' && window.location.search.includes('skipAuth=true');
    
    if (skipAuth) {
      // Tạo user giả để bỏ qua authentication
      const mockUser: AdminUser = {
        _id: 'mock-user-id',
        username: 'figma-user',
        email: 'figma@example.com',
        role: 2, // Super admin role
        fullName: 'Figma User',
        avatar: undefined
      };
      setUser(mockUser);
      setIsAuthorized(true);
      setIsLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token) {
      try {
        const decoded = jwtDecode<JWTUserPayload>(token);
        
        const currentTime = Date.now() / 1000;
        const exp = decoded.exp;
        if (exp && exp < currentTime) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
          setIsAuthorized(false);
        } else {
          const userRole = Number(decoded.role);
          
          if (userRole === 1 || userRole === 2) {
            
            if (userData) {
              try {
                const fullUserData = JSON.parse(userData);
                
                const completeUser: AdminUser = {
                  _id: decoded.userId || fullUserData._id,
                  username: decoded.username || fullUserData.username,
                  email: fullUserData.email,
                  role: userRole,
                  fullName: fullUserData.fullName,
                  avatar: fullUserData.avatar
                };
                
                setUser(completeUser);
                setIsAuthorized(true);
              } catch (parseError) {
                console.error('AdminAuthContext: Lỗi phân tích dữ liệu người dùng:', parseError);
                const fallbackUser: AdminUser = {
                  _id: decoded.userId,
                  username: decoded.username,
                  email: 'N/A',
                  role: userRole,
                  fullName: 'N/A',
                  avatar: undefined
                };
                setUser(fallbackUser);
                setIsAuthorized(true);
              }
            } else {
              const fallbackUser: AdminUser = {
                _id: decoded.userId,
                username: decoded.username,
                email: 'N/A',
                role: userRole,
                fullName: 'N/A',
                avatar: undefined
              };
              setUser(fallbackUser);
              setIsAuthorized(true);
            }
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setUser(null);
            setIsAuthorized(false);
          }
        }
      } catch (error) {
        console.error('AdminAuthContext: Lỗi giải mã token:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthorized(false);
      }
    }
    setIsLoading(false);
  }, []);

  const login = (token: string) => {
    try {
      const decoded = jwtDecode<JWTUserPayload>(token);
      const userData = localStorage.getItem('user');
      
      localStorage.setItem('token', token);
      
      if (userData) {
        try {
          const fullUserData = JSON.parse(userData);
          
          const completeUser: AdminUser = {
            _id: decoded.userId || fullUserData._id,
            username: decoded.username || fullUserData.username,
            email: fullUserData.email,
            role: Number(decoded.role),
            fullName: fullUserData.fullName,
            avatar: fullUserData.avatar
          };
          
          setUser(completeUser);
          setIsAuthorized(true);
        } catch (parseError) {
          		console.error('Đăng nhập: Lỗi phân tích dữ liệu người dùng:', parseError);
          const fallbackUser: AdminUser = {
            _id: decoded.userId,
            username: decoded.username,
            email: 'N/A',
            role: Number(decoded.role),
            fullName: 'N/A',
            avatar: undefined
          };
          setUser(fallbackUser);
          setIsAuthorized(true);
        }
      } else {
        const fallbackUser: AdminUser = {
          _id: decoded.userId,
          username: decoded.username,
          email: 'N/A',
          role: Number(decoded.role),
          fullName: 'N/A',
          avatar: undefined
        };
        setUser(fallbackUser);
        setIsAuthorized(true);
      }
    } catch (error) {
      		console.error('Lỗi đăng nhập:', error);
    }
  };

  const logout = () => {
    // Kiểm tra xem có đang ở chế độ skipAuth không
    const skipAuth = typeof window !== 'undefined' && window.location.search.includes('skipAuth=true');
    
    if (skipAuth) {
      // Nếu đang ở chế độ skipAuth, chỉ xóa URL parameter
      const url = new URL(window.location.href);
      url.searchParams.delete('skipAuth');
      window.history.replaceState({}, '', url.toString());
      // Reload trang để tắt chế độ skipAuth
      window.location.reload();
      return;
    }
    
    clearAuthData();
    setUser(null);
    setIsAuthorized(false);
    router.push('/');
  };

  const value: AdminAuthContextType = {
    user,
    isLoading,
    isAuthorized,
    login,
    logout,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
} 