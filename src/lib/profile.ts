/** Demo profile shared by the app header and the Settings panel. */
export interface UserProfile {
  name: string;
  subtitle: string;
}

export const USER_PROFILE: UserProfile = {
  name: 'Alex Morgan',
  subtitle: 'Personal finance workspace',
};
