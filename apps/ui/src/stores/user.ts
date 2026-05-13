import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { User } from '../services/user';
import { Cookies } from 'quasar';
import { me } from '../services/userApi';

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null as User | null);
  const isLoggedIn = computed(() => !!Cookies.get('logged_in') === true);

  const setUser = (data: User | null): void => {
    user.value = data;
  };

  const fetchUser = async (): Promise<User | null> => {
    try {
      const res = await me();
      if (res.data.data) {
        const user = res.data.data.user;
        setUser(user);
        return user;
      }
      return null;
    } catch {
      return null;
    }
  };
  return { user, isLoggedIn, fetchUser, setUser };
});
