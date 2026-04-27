'use client';
import Image from 'next/image';
import { redirect, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  // const router = useRouter();

  // useEffect(() => {
  //   router.replace('/login');
  // }, [router]);

  // return (
  //   <div>Test</div>
  // );
  redirect('/login');
}
