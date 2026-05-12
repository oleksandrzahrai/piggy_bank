export const getCookie = (cookieName: string): string => {
  const name = cookieName + '=';
  const decodedCookie = decodeURIComponent(document.cookie);
  const cookieArray = decodedCookie.split(';');

  for (let i = 0; i < cookieArray.length; i++) {
    const cookie = cookieArray[i];
    if (!cookie) continue;
    const trimmed = cookie.trim();

    if (trimmed.indexOf(name) == 0) {
      return trimmed.substring(name.length); //cookie.length
    }
  }
  return '';
};

export const redirectToGoogleAuth = (): void => {
  const from = '/';
  // const tenantId = process.env.GOOGLE_OAUTH_TENANT_ID;
  const clientId = import.meta.env.VITE_GOOGLE_OAUTH_CLIENT_ID;
  const scope = [
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email',
  ].join(' ');
  const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
  const options: Record<string, string> = {
    redirect_uri: import.meta.env.VITE_GOOGLE_OAUTH_REDIRECT_URL as string,
    client_id: clientId as string,
    access_type: 'offline',
    response_type: 'code',
    scope: scope,
    state: from,
  };
  const qs = new URLSearchParams(options);
  window.location.replace(`${rootUrl}?${qs.toString()}`);
};
