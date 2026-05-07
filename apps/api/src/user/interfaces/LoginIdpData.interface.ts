import { LoginIdp } from '../enums/login-idp.enum';

export interface LoginIdpData {
  email: string;
  givenName: string;
  familyName: string;
  idp: LoginIdp;
  verifiedEmail: boolean;
}
