"use server";

import { revalidatePath } from "next/cache";
import { auth, signIn, signOut } from "./auth";
import { supabase } from "./supabase";
import { getBookings } from "./data-service";
import { redirect, RedirectType } from "next/navigation";

export async function updateGuest(formData) {
  const session = await auth();
  const regex = /^[a-zA-Z0-9]{6,12}$/;
  if (!session) throw new Error("you must be logged in to update your profile");

  const nationalID = formData.get("nationalID");
  const [nationality, countryFlag] = formData.get("nationality").split("%");
  if (!regex.test(nationalID))
    throw new Error(
      "National ID must be between 6 and 12 alphanumeric characters"
    );

  const updateData = { nationalID, countryFlag, nationality };

  const { data, error } = await supabase
    .from("guests")
    .update(updateData)
    .eq("id", session.user.guestId);

  if (error) {
    throw new Error("Guest could not be updated");
  }

  revalidatePath("account/profile");
  return data;
}

export async function createBooking(bookingData, formDate) {
  const session = await auth();
  if (!session) throw new Error("you must be logged in first");

  const newBooking = {
    ...bookingData,
    guestId: session.user.guestId,
    numGuests: Number(formDate.get("numGuests")),
    observations: formDate.get("observations").slice(0, 1000),
    extrasPrice: 0,
    totalPrice: bookingData.cabinPrice,
    isPaid: false,
    hasBreakfast: false,
    status: "unconfirmed",
  };

  const { error } = await supabase.from("bookings").insert([newBooking]);

  if (error) {
    console.error(error);
    throw new Error("Booking could not be created");
  }
  revalidatePath(`/cabins/${bookingData.cabinId}`);
  redirect("/cabins/thankyou");
}

export async function deleteReservation(bookingId) {
  const session = await auth();
  if (!session) throw new Error("you must be logged in");

  const guestBooking = await getBookings(session.user.guestId);
  const guestBookingIDs = guestBooking.map((booking) => booking.id);
  if (!guestBookingIDs.includes(bookingId))
    throw new Error("You are not allowed to delete this booking");

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId);

  if (error) throw new Error("Booking could not be deleted");

  revalidatePath("account/reservations");

  return session;
}

export async function upDateReservation(formData) {
  const session = await auth();

  if (!session) throw new Error("you must be logged in first");
  const bookings = await getBookings(session.user.guestId);
  const ids = bookings.map((booking) => booking.id);

  const numGuests = formData.get("numGuests");
  const observations = formData.get("observations");
  const id = formData.get("id");
  const updatedFields = { observations, numGuests };
  console.log(observations);

  if (!ids.includes(Number(id)))
    throw new Error("You have no access to delete this booking");

  const { data, error } = await supabase
    .from("bookings")
    .update(updatedFields)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error("Booking could not be updated");

  revalidatePath("account/reservations");
  redirect("/account/reservations", RedirectType.replace);
}

export async function signInAction() {
  await signIn("google", { redirectTo: "/account" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
