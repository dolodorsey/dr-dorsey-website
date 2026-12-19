'use client';
import { useEffect, useState } from 'react';
import styles from './AppDownloadPrompt.module.css';

export default function AppDownloadPrompt(){
  const [href,setHref]=useState('');
  useEffect(()=>{
    const {hostname,pathname}=location;
    if (/^\/(app|auth|ops-os|consult|kollective\/consult)(\/|$)/.test(pathname) ||
      matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && navigator.standalone)) return;
    if (/^(www\.)?(thekollectivehospitality|doctordorsey)\.com$/.test(hostname) || hostname.endsWith('.vercel.app'))
      setHref(pathname.startsWith('/kollective') ? '/kollective/get' : '/get');
  },[]);
  return href ? <button className={styles.floating} onClick={()=>location.assign(href)} type="button">ADD TO HOME SCREEN</button> : null;
}
