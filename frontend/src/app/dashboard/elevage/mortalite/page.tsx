import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function MortaliteRedirectPage() {
  redirect('/dashboard/elevage');
}