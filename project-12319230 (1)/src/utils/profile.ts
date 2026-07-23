export interface ProfileData {
  username: string;
  bio: string;
  avatarUrl: string;
  createdAt: string;
}

interface CodeProfiles {
  [code: string]: ProfileData;
}

export const getCurrentCode = (): string | null => {
  return sessionStorage.getItem('cybersim_code');
};

export const loadCodeProfiles = (): CodeProfiles => {
  const stored = localStorage.getItem('cybersim_profiles');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return {};
    }
  }
  return {};
};

export const saveCodeProfiles = (profiles: CodeProfiles) => {
  localStorage.setItem('cybersim_profiles', JSON.stringify(profiles));
};

// Map each access code to its fixed default username (matches admin panel names)
const codeToUsername: Record<string, string> = {
  'M9N8-O7P6-Q5R4-S3T2': 'Yönetici',
  'X7K9-P2M4-Q8N3-L5W1': 'ShadowPhantom',
  'A1B2-C3D4-E5F6-G7H8': 'DarkNetOps',
  'Z9Y8-X7W6-V5U4-T3S2': 'NeonCipher',
  'J3K4-L5M6-N7O8-P9Q0': 'ByteReaper',
  'C3D4-E5F6-G7H8-I9J0': 'ZeroDayHunter',
  'S9T8-U7V6-W5X4-Y3Z2': 'KernelPanic',
  'I9J0-K1L2-M3N4-O5P6': 'RootKitty',
  'Y5Z6-A7B8-C9D0-E1F2': 'NullByte404',
  'O1P2-Q3R4-S5T6-U7V8': 'PacketStorm',
  // Standard
  'R7T3-F5G2-H9K1-D6L4': 'CipherWolf',
  'V8W2-N5B6-X3C7-Y1M9': 'DataWraith',
  'P4Q7-J2R8-K9S1-T6U3': 'HexBaron',
  'D9F1-G4H7-L2M5-N8O3': 'SynAck',
  'B6C2-E8W4-Z7X1-A5Y9': 'GlitchHound',
  'U2M8-H3T9-R5L6-N1K4': 'VortexNet',
  'Q7W9-E3R5-T1Y8-P2A6': 'AshDragon',
  'F4G8-J9K2-H6D3-S5L7': 'ToxiCore',
  'W1X6-C5V8-B3N9-Z7M2': 'RazorEdge',
  'L8P3-O6I4-U2Y9-T5R7': 'NyxWalker',
  'K9H1-F3D6-S8A4-Q2E7': 'BlitzKode',
  'N5M7-V1C9-X4Z6-B8L3': 'VoidSeeker',
  'T2R9-W6Q3-P7J5-O1K8': 'IronPulse',
  'G4F8-H9D2-A6S5-L3E1': 'ZenCrack',
  'Y7U3-I8O2-R4T6-W9P5': 'FrostBit',
  'C1V9-B5N7-M3X8-Z2L6': 'RogueNode',
  'J8K4-H6G3-F1D9-S7A2': 'EchoPhreak',
  'E5R9-T4Y8-U2I6-O3P7': 'DuskMarauder',
  'Q1W3-N5M9-L7K2-V4C8': 'PixelBreach',
  'X6Z8-B2F4-D9H7-J1G5': 'NitroGhost',
  'R4T9-Y3P6-S8A1-O5L2': 'SonicSpike',
  'M7K3-U9I5-E2W8-C6V4': 'AbyssWalker',
  'L1N8-G9F5-H3D7-B6X2': 'CobaltCrow',
  'T5R2-P8J6-Q4O9-W7Y1': 'VenomHash',
  'A3S9-K1Z7-V5C8-M2F4': 'NeonBlitz',
  // Premium
  'E8R4-T6Y1-U3I5-O2P9': 'ObsidianCore',
  'W7Q5-N4M2-L9K8-J6H3': 'PhotonStrike',
  'C2X8-Z9B1-V4F6-D5G7': 'LynxProtocol',
  'P3O6-I9U7-Y5T2-R8E4': 'ReaperSquad',
  'S1A9-K4L7-M6N3-H2J5': 'TitanWire',
  'F8D6-G3H9-W5X2-C7V1': 'OracleHex',
  'B4N8-Z6M5-Q1T9-Y3R7': 'VoltSurge',
  'L2K9-O7P4-U8W6-E5J3': 'DarkMatterX',
  'X9C5-V2B7-A4F1-D8H6': 'SpectreOps',
  'R3T7-S8G9-M5N1-P6Q2': 'NebulaCrack',
  'Y4U8-I6O3-W9E2-T1R5': 'HavocPilot',
  'J7K2-L5H8-F3D9-G6S4': 'RuneForge',
  'N1M9-V8C4-X7Z3-B2Q5': 'CypherLock',
  'E6R3-P9O2-W5Y8-U4I7': 'StormByte',
  'T2A6-D4F9-H1J5-K8L3': 'VoidBlade',
  'G7S5-Q1B8-C3X6-Z9N2': 'PyrexNova',
  'M4V8-R6T1-W3P7-O5L9': 'ZenithStrike',
  'K2J9-F7D3-H4G8-S6A5': 'NovaTrace',
  'U1I8-Y3T5-E9W2-Q4R6': 'PhantomGrid',
  'N7M2-Z8X4-C1V6-B5L3': 'StaticShock',
  'P6O9-R3T7-S2A8-D4F1': 'CortexFlux',
  'H5G9-K1J7-F8L4-W3E6': 'AetherNexus',
  'X2C7-V5B9-Z3N6-M8Q1': 'DreadNought',
  'Y4R8-T6W2-P9O3-I7U5': 'SolarWarden',
  'E1S9-D3F5-A7H6-G2J4': 'HexOmega',
};

export const getCodeDefaultUsername = (code: string): string => {
  return codeToUsername[code] || generateDefaultUsername();
};

export const getCurrentProfile = (): ProfileData | null => {
  const code = getCurrentCode();
  if (!code) return null;
  const profiles = loadCodeProfiles();
  return profiles[code] || null;
};

export const getCurrentUsername = (): string => {
  const profile = getCurrentProfile();
  if (profile) return profile.username;
  const code = getCurrentCode();
  if (code) return getCodeDefaultUsername(code);
  const isAdmin = sessionStorage.getItem('cybersim_admin') === 'true';
  return isAdmin ? 'Admin YBOCJ' : 'Yönetici';
};

export const generateDefaultUsername = (): string => {
  const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
  return 'Operator_' + suffix;
};

export const createProfileIfMissing = (): ProfileData => {
  const code = getCurrentCode();

  if (!code) {
    const isAdmin = sessionStorage.getItem('cybersim_admin') === 'true';
    return {
      username: isAdmin ? 'Yönetici' : 'Yönetici',
      bio: '',
      avatarUrl: 'https://readdy.ai/api/search-image?query=Anonymous%20hacker%20silhouette%20with%20glowing%20green%20hood%20in%20dark%20environment%2C%20matrix%20style%20digital%20rain%20in%20background%2C%20mysterious%20cyberpunk%20aesthetic%2C%20neon%20green%20lighting%2C%20clean%20minimalist%20portrait%20composition&width=200&height=200&seq=profile-default-avatar&orientation=squarish',
      createdAt: new Date().toLocaleDateString('tr-TR'),
    };
  }

  const profiles = loadCodeProfiles();
  if (profiles[code]) {
    return profiles[code];
  }

  const defaultName = getCodeDefaultUsername(code);

  const newProfile: ProfileData = {
    username: defaultName,
    bio: '',
    avatarUrl: 'https://readdy.ai/api/search-image?query=Anonymous%20hacker%20silhouette%20with%20glowing%20green%20hood%20in%20dark%20environment%2C%20matrix%20style%20digital%20rain%20in%20background%2C%20mysterious%20cyberpunk%20aesthetic%2C%20neon%20green%20lighting%2C%20clean%20minimalist%20portrait%20composition&width=200&height=200&seq=profile-default-avatar&orientation=squarish',
    createdAt: new Date().toLocaleDateString('tr-TR'),
  };

  profiles[code] = newProfile;
  saveCodeProfiles(profiles);
  return newProfile;
};

export const saveCurrentProfile = (updated: ProfileData) => {
  const code = getCurrentCode();
  if (!code) return;
  const profiles = loadCodeProfiles();
  profiles[code] = updated;
  saveCodeProfiles(profiles);
};