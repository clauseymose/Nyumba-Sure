// Placeholder for push notifications or in-app alerts
export async function notifyLandlordNewBooking(landlordId: string, bookingId: string) {
  console.log(`[NOTIFY] New booking ${bookingId} → landlord ${landlordId}`);
}

export async function notifyAdminNewLandlord(landlordEmail: string) {
  console.log(`[NOTIFY] New landlord registered: ${landlordEmail}`);
}