// Access codes for the application gate
// Format: XXXX-XXXX-XXXX-XXXX (16 chars, 4 groups)
export const accessCodes: string[] = [
  // --- Existing 10 codes (index 0-9) ---
  'X7K9-P2M4-Q8N3-L5W1',
  'A1B2-C3D4-E5F6-G7H8',
  'Z9Y8-X7W6-V5U4-T3S2',
  'J3K4-L5M6-N7O8-P9Q0',
  'M9N8-O7P6-Q5R4-S3T2',
  'C3D4-E5F6-G7H8-I9J0',
  'S9T8-U7V6-W5X4-Y3Z2',
  'I9J0-K1L2-M3N4-O5P6',
  'Y5Z6-A7B8-C9D0-E1F2',
  'O1P2-Q3R4-S5T6-U7V8',
  // --- 25 Standard codes (index 10-34) ---
  'R7T3-F5G2-H9K1-D6L4',
  'V8W2-N5B6-X3C7-Y1M9',
  'P4Q7-J2R8-K9S1-T6U3',
  'D9F1-G4H7-L2M5-N8O3',
  'B6C2-E8W4-Z7X1-A5Y9',
  'U2M8-H3T9-R5L6-N1K4',
  'Q7W9-E3R5-T1Y8-P2A6',
  'F4G8-J9K2-H6D3-S5L7',
  'W1X6-C5V8-B3N9-Z7M2',
  'L8P3-O6I4-U2Y9-T5R7',
  'K9H1-F3D6-S8A4-Q2E7',
  'N5M7-V1C9-X4Z6-B8L3',
  'T2R9-W6Q3-P7J5-O1K8',
  'G4F8-H9D2-A6S5-L3E1',
  'Y7U3-I8O2-R4T6-W9P5',
  'C1V9-B5N7-M3X8-Z2L6',
  'J8K4-H6G3-F1D9-S7A2',
  'E5R9-T4Y8-U2I6-O3P7',
  'Q1W3-N5M9-L7K2-V4C8',
  'X6Z8-B2F4-D9H7-J1G5',
  'R4T9-Y3P6-S8A1-O5L2',
  'M7K3-U9I5-E2W8-C6V4',
  'L1N8-G9F5-H3D7-B6X2',
  'T5R2-P8J6-Q4O9-W7Y1',
  'A3S9-K1Z7-V5C8-M2F4',
  // --- 25 Premium codes (index 35-59) ---
  'E8R4-T6Y1-U3I5-O2P9',
  'W7Q5-N4M2-L9K8-J6H3',
  'C2X8-Z9B1-V4F6-D5G7',
  'P3O6-I9U7-Y5T2-R8E4',
  'S1A9-K4L7-M6N3-H2J5',
  'F8D6-G3H9-W5X2-C7V1',
  'B4N8-Z6M5-Q1T9-Y3R7',
  'L2K9-O7P4-U8W6-E5J3',
  'X9C5-V2B7-A4F1-D8H6',
  'R3T7-S8G9-M5N1-P6Q2',
  'Y4U8-I6O3-W9E2-T1R5',
  'J7K2-L5H8-F3D9-G6S4',
  'N1M9-V8C4-X7Z3-B2Q5',
  'E6R3-P9O2-W5Y8-U4I7',
  'T2A6-D4F9-H1J5-K8L3',
  'G7S5-Q1B8-C3X6-Z9N2',
  'M4V8-R6T1-W3P7-O5L9',
  'K2J9-F7D3-H4G8-S6A5',
  'U1I8-Y3T5-E9W2-Q4R6',
  'N7M2-Z8X4-C1V6-B5L3',
  'P6O9-R3T7-S2A8-D4F1',
  'H5G9-K1J7-F8L4-W3E6',
  'X2C7-V5B9-Z3N6-M8Q1',
  'Y4R8-T6W2-P9O3-I7U5',
  'E1S9-D3F5-A7H6-G2J4',
];

// Admin code
export const adminCode = 'M9N8-O7P6-Q5R4-S3T2';

// Codes from index 5 onwards (6th code and beyond) are Premium
const PREMIUM_START_INDEX = 5;
const premiumSet = new Set(accessCodes.slice(PREMIUM_START_INDEX));

export const isAdminCode = (input: string): boolean => {
  const normalized = input.trim().toUpperCase().replace(/\s/g, '');
  const withDashes = normalized.replace(/(.{4})/g, '$1-').replace(/-$/, '');
  return (
    adminCode === normalized ||
    adminCode === withDashes ||
    adminCode.replace(/-/g, '') === normalized
  );
};

export const isPremiumCode = (input: string): boolean => {
  // Admin code is also premium
  if (isAdminCode(input)) return true;
  const normalized = input.trim().toUpperCase().replace(/\s/g, '');
  const withDashes = normalized.replace(/(.{4})/g, '$1-').replace(/-$/, '');
  return accessCodes.slice(PREMIUM_START_INDEX).some(
    (code) =>
      code === normalized ||
      code === withDashes ||
      code.replace(/-/g, '') === normalized
  );
};

export const verifyAccessCode = (input: string): boolean => {
  const normalized = input.trim().toUpperCase().replace(/\s/g, '');
  // Also accept without dashes
  const withDashes = normalized.replace(/(.{4})/g, '$1-').replace(/-$/, '');
  return accessCodes.some(
    (code) =>
      code === normalized ||
      code === withDashes ||
      code.replace(/-/g, '') === normalized
  );
};