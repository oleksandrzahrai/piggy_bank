<template>
  <q-layout view="lHh Lpr lFf">
    <q-header bordered class="bg-grey-3 text-primary">
      <q-toolbar>
        <q-toolbar-title class="text-center">
          <q-avatar>
            <img src="../piggy-bank.png" />
          </q-avatar>
          СКАРБНИЧКА НА МРІЮ
        </q-toolbar-title>
        <div>
          <q-btn
            v-if="!isLoggedIn"
            style="background: #ff0080; color: white"
            :href="getGoogleUrl(from)"
            label="Увійти"
          />
          <q-btn
            v-if="isLoggedIn"
            style="background: #ff0080; color: white"
            label="Вийти"
            @click="clearSessionStorage()"
            :href="logOut()"
          />
        </div>
      </q-toolbar>
    </q-header>

    <q-page-container v-if="isLoggedIn">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useUserStore } from '../stores/user';
import { SessionStorage } from 'quasar';

const userStore = useUserStore();
const user = ref();
const isLoggedIn = userStore.isLoggedIn;

onMounted(async () => {
  user.value = await userStore.fetchUser();
});

const from = '/';
const getGoogleUrl = (from: string): string => {
  const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
  const options: Record<string, string> = {
    redirect_uri: import.meta.env.VITE_GOOGLE_OAUTH_REDIRECT_URL as string,
    client_id: import.meta.env.VITE_GOOGLE_OAUTH_CLIENT_ID as string,
    access_type: 'offline',
    response_type: 'code',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ].join(' '),
    state: from,
  };
  const qs = new URLSearchParams(options);
  return `${rootUrl}?${qs.toString()}`;
};

const clearSessionStorage = (): void => {
  SessionStorage.clear();
};
const logOut = (): string => {
  return `${import.meta.env.VITE_LOGOUT_URL}`;
};
</script>
