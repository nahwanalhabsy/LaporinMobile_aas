import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';

// Fallback untuk development (in-memory storage)
let memoryStorage: Record<string, string> = {};

export const storage = {
  setToken: async (token: string): Promise<void> => {
    try {
      await AsyncStorage.setItem('token', token);
    } catch (error) {
      console.warn('AsyncStorage failed, using memory storage');
      memoryStorage['token'] = token;
    }
  },
  
  getToken: async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem('token');
    } catch (error) {
      console.warn('AsyncStorage failed, using memory storage');
      return memoryStorage['token'] || null;
    }
  },
  
  removeToken: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem('token');
    } catch (error) {
      console.warn('AsyncStorage failed, using memory storage');
      delete memoryStorage['token'];
    }
  },
  
  setUser: async (user: User): Promise<void> => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.warn('AsyncStorage failed, using memory storage');
      memoryStorage['user'] = JSON.stringify(user);
    }
  },
  
  getUser: async (): Promise<User | null> => {
    try {
      const user = await AsyncStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.warn('AsyncStorage failed, using memory storage');
      const user = memoryStorage['user'];
      return user ? JSON.parse(user) : null;
    }
  },
  
  removeUser: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.warn('AsyncStorage failed, using memory storage');
      delete memoryStorage['user'];
    }
  },
  
  clear: async (): Promise<void> => {
    try {
      await AsyncStorage.multiRemove(['token', 'user']);
    } catch (error) {
      console.warn('AsyncStorage failed, using memory storage');
      delete memoryStorage['token'];
      delete memoryStorage['user'];
    }
  },
};