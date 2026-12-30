import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Reservation } from '../types/travel';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  homeBase?: string;
}

function clampString(val: string, max: number) {
  return val.trim().slice(0, max);
}

function sanitizeId(raw: string) {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
}

export async function ensureUserProfile(user: User): Promise<UserProfile | null> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      return {
        uid: data.uid,
        displayName: data.displayName,
        email: data.email,
        photoURL: data.photoURL,
        homeBase: data.homeBase,
      };
    }

    if (!user.emailVerified || !user.email) {
      return {
        uid: user.uid,
        displayName: clampString(user.displayName || user.email?.split('@')[0] || 'Traveller', 80),
        email: clampString(user.email || '', 120),
        photoURL: user.photoURL ? clampString(user.photoURL, 500) : undefined,
      };
    }

    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName: clampString(user.displayName || user.email.split('@')[0] || 'Traveller', 80),
      email: clampString(user.email, 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user.photoURL) {
      payload.photoURL = clampString(user.photoURL, 500);
    }

    await setDoc(ref, payload);
    return {
      uid: user.uid,
      displayName: String(payload.displayName),
      email: String(payload.email),
      photoURL: payload.photoURL ? String(payload.photoURL) : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName: string; homeBase: string; email: string; photoURL?: string }
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const cleanName = clampString(updates.displayName || 'Traveller', 80);
    const cleanHome = clampString(updates.homeBase, 80);
    const payload: Record<string, unknown> = {
      displayName: cleanName,
      homeBase: cleanHome,
      updatedAt: serverTimestamp(),
    };
    if (updates.photoURL) {
      payload.photoURL = clampString(updates.photoURL, 500);
    }
    await updateDoc(ref, payload);
    return {
      uid,
      displayName: cleanName,
      email: updates.email,
      homeBase: cleanHome,
      photoURL: updates.photoURL,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadSavedStays(uid: string): Promise<string[]> {
  const path = `users/${uid}/saved`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().destinationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addSavedStay(uid: string, destinationId: string): Promise<void> {
  const cleanId = sanitizeId(destinationId);
  const path = `users/${uid}/saved/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'saved', cleanId), {
      destinationId: cleanId,
      userId: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeSavedStay(uid: string, destinationId: string): Promise<void> {
  const cleanId = sanitizeId(destinationId);
  const path = `users/${uid}/saved/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'saved', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadReservations(uid: string): Promise<Reservation[]> {
  const path = `users/${uid}/reservations`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          confirmationCode: String(data.confirmationCode),
          destinationId: String(data.destinationId),
          destinationTitle: String(data.destinationTitle),
          region: String(data.region),
          roomName: String(data.roomName),
          checkIn: String(data.checkIn),
          checkOut: String(data.checkOut),
          nights: Number(data.nights),
          guests: Number(data.guests),
          totalPrice: Number(data.totalPrice),
          guestName: String(data.guestName),
          guestEmail: String(data.guestEmail),
          status: data.status === 'cancelled' ? 'cancelled' : 'confirmed',
          createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        } as Reservation & { status: 'confirmed' | 'cancelled' };
      })
      .filter((r) => r.status !== 'cancelled')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveReservation(
  uid: string,
  reservation: Reservation
): Promise<void> {
  const path = `users/${uid}/reservations/${reservation.confirmationCode}`;
  try {
    await setDoc(doc(db, 'users', uid, 'reservations', reservation.confirmationCode), {
      confirmationCode: reservation.confirmationCode,
      userId: uid,
      destinationId: sanitizeId(reservation.destinationId),
      destinationTitle: clampString(reservation.destinationTitle, 100),
      region: clampString(reservation.region, 100),
      roomName: clampString(reservation.roomName, 100),
      checkIn: reservation.checkIn,
      checkOut: reservation.checkOut,
      nights: Math.min(90, Math.max(1, Math.round(reservation.nights))),
      guests: Math.min(12, Math.max(1, Math.round(reservation.guests))),
      totalPrice: Math.min(200000, Math.max(1, Math.round(reservation.totalPrice))),
      guestName: clampString(reservation.guestName, 80),
      guestEmail: clampString(reservation.guestEmail, 120),
      status: 'confirmed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function cancelReservationDoc(
  uid: string,
  confirmationCode: string
): Promise<void> {
  const path = `users/${uid}/reservations/${confirmationCode}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'reservations', confirmationCode), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function subscribeNewsletterEmail(email: string): Promise<void> {
  const cleanEmail = clampString(email.toLowerCase(), 120);
  const subId = `sub_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 80)}`;
  const path = `newsletter/${subId}`;
  try {
    await setDoc(doc(db, 'newsletter', subId), {
      email: cleanEmail,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
